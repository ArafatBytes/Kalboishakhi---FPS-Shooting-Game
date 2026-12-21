"""Speaks every line in src/lines.js in Bangla and packs the clips into assets/voice/voice.json (node build.js turns that into dist/voice.js).

The speakers are invented: OmniVoice (https://github.com/k2-fsa/OmniVoice, weights CC-BY-NC) made them up from a description, and
assets/voice/cast/ holds one calm and one raised sample of each, so a character keeps the same voice for ever. No real person is copied.
Every line is spoken several times; a Bangla speech recogniser and a quality meter (tools/voice_judge.py) pick the clearest, most natural take.
Nothing is pitch-shifted or distorted afterwards.

    pip install torch torchaudio omnivoice sherpa-onnx onnxruntime soundfile scipy      plus ffmpeg on the PATH and an NVIDIA card
    python tools/voices.py <omnivoice folder> <judge models folder> [new] [only=r1,c0] [secs=600]
new: only lines that have no clip yet. secs: stop after that long and save; run again with "new" to go on.
"""
import base64, io, json, os, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
os.environ.setdefault('USE_HUB_KERNELS', 'NO')
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'voice'); SR = 24000
RAISED = {'shout', 'anger', 'fear', 'pain'}; LEVEL = {'calm': .11, 'cmd': .12, 'tense': .12, 'joke': .11, 'shout': .17, 'anger': .165, 'fear': .145, 'pain': .15}


def finish(x, feel): # trim, remove rumble, set the level
    x = sosfilt(butter(2, 70, 'high', fs=SR, output='sos'), x); p = np.abs(x).max() + 1e-9; i = np.flatnonzero(np.abs(x) > p * .035); x = x[max(0, i[0] - 500):i[-1] + 2200]; v = x[np.abs(x) > np.abs(x).max() * .08]
    x = x * LEVEL[feel] / (np.sqrt((v ** 2).mean()) + 1e-9); a = np.abs(x); x = np.where(a > .8, np.sign(x) * (.8 + .18 * np.tanh((a - .8) / .18)), x); n = 700; x[-n:] *= np.linspace(1, 0, n); return x


def store(x):
    with tempfile.TemporaryDirectory() as d:
        w, o = os.path.join(d, 'a.wav'), os.path.join(d, 'a.ogg'); sf.write(w, x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libopus', '-b:a', '34k', o], check=True); return [round(len(x) / SR, 2), base64.b64encode(open(o, 'rb').read()).decode()]


def main():
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf8', line_buffering=True); model, judge = sys.argv[1:3]; opt = dict(a.split('=') for a in sys.argv[3:] if '=' in a); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.environ['KB_JUDGE'] = judge
    import torch, voice_judge as J; from omnivoice import OmniVoice
    D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {LINES,VOICES} from './src/lines.js'; console.log(JSON.stringify({LINES,VOICES}))"], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf8')); T = json.load(open(os.path.join(OUT, 'cast', 'text.json'), encoding='utf8'))
    p = os.path.join(OUT, 'voice.json'); q = os.path.join(OUT, 'scores.json'); pack = json.load(open(p, encoding='utf8')) if os.path.exists(p) and ('new' in sys.argv or 'only' in opt) else {}; score = json.load(open(q)) if os.path.exists(q) and pack else {}; end = time.time() + float(opt.get('secs', 1e9))
    jobs = [(v, k, i, t) for k, l in D['LINES'].items() for v in D['VOICES'][l['by']] for i, t in enumerate(l['t']) if ('only' not in opt or v in opt['only'].split(',')) and ('new' not in sys.argv or f'{v}_{k}_{i}' not in pack)]
    jobs.sort(key=lambda j: (j[0], j[3][2] in RAISED, len(j[3][0]))); m = OmniVoice.from_pretrained(model, device_map='cuda:0', dtype=torch.float16); pool = ThreadPoolExecutor(8); print(len(jobs), 'lines to speak')

    def rate(y, t):
        y = np.asarray(y, dtype=np.float64).squeeze(); s = len(y) / SR; c = J.cer(t[0], J.hear(y, SR)); return 1 - c * 1.6 + J.mos(y, SR)[2] * .22 + (min(J.pitch(y, SR)[0], 320) / 900 if t[2] in RAISED else 0) - max(0, s / (len(t[0]) * .1 + .5) - 1.3) * .5, c, y

    def save():
        need = {f'{v}_{k}_{i}' for k, l in D['LINES'].items() for v in D['VOICES'][l['by']] for i in range(len(l['t']))}; P = {k: pack[k] for k in sorted(pack) if k in need}; json.dump(P, open(p, 'w'), separators=(',', ':')); json.dump({k: score[k] for k in sorted(score) if k in need}, open(q, 'w'), indent=0)
        print(len(P), 'of', len(need), 'clips,', round(os.path.getsize(p) / 1e6, 1), 'MB, letters misheard', round(100 * np.mean(list(score.values())), 1), '%, left', len(need - set(P)))

    prompts, B, done = {}, 4, 0 # small batches: more does not fit in 8 GB
    while jobs and time.time() < end:
        v, ra = jobs[0][0], jobs[0][3][2] in RAISED; now = [j for j in jobs[:B] if j[0] == v and (j[3][2] in RAISED) == ra]; jobs = jobs[len(now):]; r = 'loud' if ra else 'calm'; k = v + r
        if k not in prompts: prompts = {k: m.create_voice_clone_prompt(ref_audio=os.path.join(OUT, 'cast', f'{v}_{r}.ogg'), ref_text=T[r])}
        best = {}; todo = now
        for turn in range(5):
            if not todo: break
            ys = m.generate(text=[j[3][0] for j in todo for _ in range(3)], voice_clone_prompt=[prompts[k]] * len(todo) * 3, num_step=24, class_temperature=[.5, .8, 1., .3, .9][turn], language=['bn'] * len(todo) * 3)
            for (s, c, y), j in zip(pool.map(lambda a: rate(*a), [(ys[n * 3 + z], j[3]) for n, j in enumerate(todo) for z in range(3)]), [j for j in todo for _ in range(3)]):
                if j[:3] not in best or s > best[j[:3]][0]: best[j[:3]] = (s, c, y)
            todo = [j for j in now if best[j[:3]][1] > .12]
        for j, r2 in zip(now, pool.map(lambda j: store(finish(best[j[:3]][2], j[3][2])), now)): n = f'{j[0]}_{j[1]}_{j[2]}'; pack[n] = r2; score[n] = round(best[j[:3]][1], 2)
        done += len(now)
        if done % 100 < len(now): save()
        print(done, v, r, 'missed', np.mean([best[j[:3]][1] for j in now]).round(2))
    save()


if __name__ == '__main__': main()
