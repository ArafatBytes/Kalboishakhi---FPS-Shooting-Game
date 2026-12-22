"""Speaks every line in src/lines.js in Bangla and packs the clips into assets/voice/voice.json (node build.js turns that into dist/voice.js).

The voice model is OmniVoice (https://github.com/k2-fsa/OmniVoice, weights CC-BY-NC), taught to talk instead of read by tools/voice_school.py,
which trains it on ordinary Bangladeshi speech from TV plays, interviews and talk shows. The speakers themselves are invented:
assets/voice/cast/ holds one calm and one raised sample of each, so a character keeps the same voice for ever. No real person is copied.
Every line is spoken many times. The takes kept are the ones that sound most like people talking and still have the right words;
studio polish counts for nothing, and nothing is pitch-shifted, cleaned or distorted afterwards.

    pip install torch torchaudio omnivoice peft scikit-learn sherpa-onnx onnxruntime soundfile scipy      plus ffmpeg on the PATH and an NVIDIA card
    python tools/voices.py <work folder> [new] [only=r1,c0] [secs=600] [part=a]
The work folder is the one voice_school.py filled. new: only lines that have no clip yet. secs: stop after that long and save; run again with "new" to go on.
part: two can work at once, each with its own only= and part=; then python tools/voices.py <work folder> merge puts the parts together.
"""
import base64, glob, hashlib, io, json, os, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
os.environ.setdefault('USE_HUB_KERNELS', 'NO')
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'voice'); SR = 24000
RAISED = {'shout', 'anger', 'fear', 'pain'}; LEVEL = {'calm': .11, 'cmd': .12, 'tense': .12, 'joke': .11, 'shout': .17, 'anger': .165, 'fear': .145, 'pain': .15}


def finish(x, feel): # trim, remove rumble, set the level
    x = sosfilt(butter(2, 70, 'high', fs=SR, output='sos'), x); p = np.abs(x).max() + 1e-9; i = np.flatnonzero(np.abs(x) > p * .022); x = x[max(0, i[0] - 900):i[-1] + 3000]; v = x[np.abs(x) > np.abs(x).max() * .08]
    x = x * LEVEL[feel] / (np.sqrt((v ** 2).mean()) + 1e-9); a = np.abs(x); x = np.where(a > .8, np.sign(x) * (.8 + .18 * np.tanh((a - .8) / .18)), x); n = 1200; x[-n:] *= np.linspace(1, 0, n); return x


def store(x):
    with tempfile.TemporaryDirectory() as d:
        w, o = os.path.join(d, 'a.wav'), os.path.join(d, 'a.ogg'); sf.write(w, x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libopus', '-b:a', '40k', o], check=True); return [round(len(x) / SR, 2), base64.b64encode(open(o, 'rb').read()).decode()]


def main():
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf8', line_buffering=True); W = sys.argv[1]; opt = dict(a.split('=') for a in sys.argv[2:] if '=' in a); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.environ['KB_JUDGE'] = W
    if 'merge' in sys.argv:
        for f in ('voice', 'scores'):
            o = os.path.join(OUT, f + '.json'); d = json.load(open(o)) if os.path.exists(o) else {}; [d.update(json.load(open(x))) for x in sorted(glob.glob(f'{W}/{f}.part-*.json'))]; json.dump(dict(sorted(d.items())), open(o, 'w'), **({'separators': (',', ':')} if f == 'voice' else {'indent': 0}))
        return print(len(d), 'clips')
    import torch, voice_judge as J; from voice_school import load, Human
    D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {LINES,VOICES} from './src/lines.js'; console.log(JSON.stringify({LINES,VOICES}))"], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf8')); T = json.load(open(os.path.join(OUT, 'cast', 'text.json'), encoding='utf8'))
    p = os.path.join(OUT, 'voice.json'); q = os.path.join(OUT, 'scores.json'); part = opt.get('part'); p, q = (W + f'/voice.part-{part}.json', W + f'/scores.part-{part}.json') if part else (p, q); keep = 'new' in sys.argv or 'only' in opt; pack = json.load(open(p, encoding='utf8')) if os.path.exists(p) and keep else {}; score = {k: v for k, v in json.load(open(q)).items() if isinstance(v, list)} if os.path.exists(q) and pack else {}; end = time.time() + float(opt.get('secs', 1e9))
    text = lambda t: hashlib.md5(t.encode()).hexdigest()[:8] # a line whose words changed is spoken again
    jobs = [(v, k, i, t) for k, l in D['LINES'].items() for v in D['VOICES'][l['by']] for i, t in enumerate(l['t']) if ('only' not in opt or v in opt['only'].split(',')) and not ('new' in sys.argv and f'{v}_{k}_{i}' in pack and score.get(f'{v}_{k}_{i}', [0])[-1] == text(t[0]))]
    jobs.sort(key=lambda j: (j[0], j[3][2] in RAISED, len(j[3][0]))); m = load(W); H = Human(m, W); pool = ThreadPoolExecutor(8); print(len(jobs), 'lines to speak')

    def rate(y, t, h, me): # words right, sounds human, still the same person, not dragged out, and raised voices really raised
        c = J.cer(t[0], J.hear(y, SR)); s = len(y) / SR; w = float(J.who(y, SR) @ me); pi = J.pitch(y, SR); return -c * 2.2 + h * .1 + min(w, .6) * 1.2 + (min(pi[0], 330) / 700 + J.effort(y, SR) * .012 if t[2] in RAISED else 0) + min(pi[1], 120) / 500 + min(0, J.mos(y, SR)[0] - 2.3) - max(0, s / (len(t[0]) * .085 + .5) - 1.35) * .5, c, y, h

    def save():
        need = {f'{v}_{k}_{i}' for k, l in D['LINES'].items() for v in D['VOICES'][l['by']] for i in range(len(l['t']))}; P = {k: pack[k] for k in sorted(pack) if k in need}; S = {k: score[k] for k in sorted(score) if k in need}; json.dump(P, open(p, 'w'), separators=(',', ':')); json.dump(S, open(q, 'w'), indent=0)
        new = [x for x in S.values() if isinstance(x, list)]; print(len(P), 'of', len(need), 'clips,', round(os.path.getsize(p) / 1e6, 1), 'MB, letters misheard', round(100 * np.mean([x[0] for x in new]), 1), '%, human score', round(np.mean([x[1] for x in new]), 2), ', left', len([j for j in jobs]))

    torch.cuda.set_per_process_memory_fraction(.62 if not part else .44); prompts, me, B, done = {}, {}, 3 if not part else 2, 0 # small batches: once an 8 GB card overflows, everything crawls
    while jobs and time.time() < end:
        v, ra = jobs[0][0], jobs[0][3][2] in RAISED; now = [j for j in jobs[:B] if j[0] == v and (j[3][2] in RAISED) == ra]; jobs = jobs[len(now):]; r = 'loud' if ra else 'calm'; k = v + r
        if k not in prompts: prompts = {}; f = os.path.join(OUT, 'cast', f'{v}_{r}.ogg'); prompts = {k: torch.inference_mode()(m.create_voice_clone_prompt)(ref_audio=f, ref_text=T[v + '_' + r])}; a, sr = sf.read(f); me = {k: J.who(a.astype(np.float32), sr)}
        best = {}; todo = now
        for turn in range(3):
            if not todo: break
            ys = m.generate(text=[j[3][0] for j in todo for _ in range(4)], voice_clone_prompt=[prompts[k]] * len(todo) * 4, num_step=20, guidance_scale=[1.8, 1.5, 2.2][turn], class_temperature=[.7, .9, .5][turn], denoise=False, language=['bn'] * len(todo) * 4)
            ys = [np.asarray(y, dtype=np.float32).squeeze() for y in ys]; hs = H.score(ys)
            for (s, c, y, h), j in zip(pool.map(lambda a: rate(*a), [(y, j[3], h, me[k]) for y, h, j in zip(ys, hs, [j for j in todo for _ in range(4)])]), [j for j in todo for _ in range(4)]):
                if j[:3] not in best or s > best[j[:3]][0]: best[j[:3]] = (s, c, y, h)
            todo = [j for j in now if best[j[:3]][1] > .2]
        for j, r2 in zip(now, pool.map(lambda j: store(finish(best[j[:3]][2].astype(np.float64), j[3][2])), now)): n = f'{j[0]}_{j[1]}_{j[2]}'; pack[n] = r2; score[n] = [round(float(best[j[:3]][1]), 2), round(float(best[j[:3]][3]), 1), text(j[3][0])]
        done += len(now)
        if done % 40 < len(now): save()
        print(done, v, r, 'missed', np.mean([best[j[:3]][1] for j in now]).round(2), 'human', np.mean([best[j[:3]][3] for j in now]).round(1))
    save()


if __name__ == '__main__': main()
