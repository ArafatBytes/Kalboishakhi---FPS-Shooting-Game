"""Speaks every line in src/lines.js in Bangla and packs the clips into assets/voice/voice.json (node build.js turns that into dist/voice.js).

Voices come from the open Piper model bn_BD-google-medium: 16 real speakers from the OpenSLR 37 Bangla corpus, so officers,
gang members, workers and command each get their own speaker. Acting (shouting, fear, pain) is shaped afterwards.

    pip install piper-tts soundfile scipy          plus ffmpeg on the PATH
    python tools/voices.py path/to/bn_BD-google-medium.onnx [only=r1,c0] [keys=file with one clip name per line] [out=folder]
"""
import json, os, subprocess, sys, tempfile, base64
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, sosfilt
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'voice'); os.makedirs(OUT, exist_ok=True)
# who: (speaker, pitch in semitones, speed)
CAST = {
    'c0': (0, -1.0, 1.0), 'c1': (4, 0, 1.0), 'c2': (9, -.5, 1.04), 'c3': (1, .5, 1.0), 'c4': (6, 0, 1.06), 'hq': (8, -2.2, .97),
    'r1': (2, -1.5, 1.05), 'r2': (5, 1.0, 1.1), 'r3': (13, -2.6, 1.0), 'r4': (10, .6, 1.05), 'r5': (14, -.8, 1.04), 'r6': (7, 1.8, 1.08),
    'f1': (12, 0, 1.0), 'm1': (3, .5, .98), 'm2': (11, -1.8, .94),
}
# feeling: speed, pitch, how much livelier the melody is, noise (variation), shout drive, loudness
FEEL = {
    'calm': (1.0, 0, 1.0, .5, 0, .72), 'cmd': (1.04, 0, 1.12, .5, .15, .8), 'tense': (1.12, .8, 1.2, .55, .3, .8), 'joke': (1.0, 0, 1.3, .62, 0, .72),
    'shout': (1.12, 3.0, 1.35, .6, .85, 1.0), 'anger': (1.08, 1.8, 1.45, .62, 1.0, 1.0), 'fear': (1.18, 3.2, 1.5, .66, .35, .86), 'pain': (.98, 2.6, 1.5, .66, .7, .92),
}


def lines():
    js = subprocess.run(['node', '--input-type=module', '-e', "import {LINES,VOICES} from './src/lines.js'; console.log(JSON.stringify({LINES,VOICES}))"], cwd=ROOT, capture_output=True, check=True).stdout
    return json.loads(js.decode('utf8'))


def f0_track(x, sr, hop):
    """Pitch per frame by autocorrelation, 0 where unvoiced."""
    n = 1024; out = np.zeros(len(x) // hop + 1); lo, hi = sr // 420, sr // 70
    for i in range(len(out)):
        w = x[i * hop:i * hop + n]
        if len(w) < n or np.sqrt((w ** 2).mean()) < .02: continue
        w = w - w.mean(); f = np.fft.rfft(w, 2 * n); a = np.fft.irfft(f * f.conj())[:n]; k = lo + a[lo:hi].argmax()
        if a[k] > .45 * a[0]: out[i] = sr / k
    return out


def reshape(x, sr, semi, lively):
    """Pitch-synchronous overlap-add: moves pitch without moving the formants, and widens the melody around its middle."""
    hop = 256; f = f0_track(x, sr, hop); v = f[f > 0]
    if len(v) < 4: return x
    mid = np.median(v); f[(f > mid * 1.9) | (f < mid * .52)] = 0; k = np.arange(len(f)); g = np.interp(k, k[f > 0], f[f > 0]); g = np.convolve(np.pad(g, 2, 'edge'), np.ones(5) / 5, 'valid'); up = 2 ** (semi / 12)
    marks = []; p = 0.0
    while p < len(x) - 1: # pitch marks on local peaks
        T = sr / g[min(len(g) - 1, int(p) // hop)]; a, b = int(max(0, p - T * .3)), int(min(len(x), p + T * .3)); q = a + int(np.argmax(x[a:b])) if b > a else int(p); marks.append(q); p = max(q, p) + T
    marks = np.array(marks); y = np.zeros(len(x) + sr // 10); w = np.zeros_like(y); t = 0.0
    while t < len(x) - 1:
        fr = min(len(g) - 1, int(t) // hop); T = sr / g[fr]; want = mid * (g[fr] / mid) ** lively * up; m = marks[np.abs(marks - t).argmin()]; h = int(T); a, b = m - h, m + h
        if a >= 0 and b < len(x):
            win = np.hanning(2 * h); s = int(t) - h
            if s >= 0: y[s:s + 2 * h] += x[a:b] * win; w[s:s + 2 * h] += win
        t += sr / want if f[fr] > 0 else T
    y = y[:len(x)]; w = w[:len(x)]; return y / np.maximum(w, .35)


def act(x, sr, drive, loud):
    """A raised voice: brighter, denser, a little rough. Then trim, level and fade."""
    e = np.abs(x) > .012; i = np.flatnonzero(e)
    if len(i): x = x[max(0, i[0] - 400):i[-1] + 1400]
    x = sosfilt(butter(2, 85, 'high', fs=sr, output='sos'), x)
    if drive:
        hi = sosfilt(butter(2, [1500, 4200], 'band', fs=sr, output='sos'), x); lo = sosfilt(butter(1, 260, 'low', fs=sr, output='sos'), x); x = x + hi * 1.5 * drive - lo * .45 * drive
        env = np.sqrt(sosfilt(butter(1, 14, 'low', fs=sr, output='sos'), x ** 2).clip(1e-7)); x = x / (env + .05) ** (.45 * drive); x /= np.abs(x).max() + 1e-6; x = np.tanh(x * (1 + 2.1 * drive)) / np.tanh(1 + 2.1 * drive)
    r = np.sqrt((x[np.abs(x) > .03] ** 2).mean()) if (np.abs(x) > .03).any() else 1; x = x * (.2 * loud / r); p = np.abs(x).max(); x = x * min(1, .93 / p)
    n = min(len(x), sr // 40); x[-n:] *= np.linspace(1, 0, n); return x


def main():
    model = sys.argv[1]; only = next((a[5:].split(',') for a in sys.argv[2:] if a.startswith('only=')), None); wav = next((a[4:] for a in sys.argv[2:] if a.startswith('wav=')), None)
    voice = PiperVoice.load(model); sr = voice.config.sample_rate; D = lines(); jobs = [(v, k, i, t) for k, l in D['LINES'].items() for v in D['VOICES'][l['by']] for i, t in enumerate(l['t'])]
    kf = next((a[5:] for a in sys.argv if a.startswith('keys=')), None); keys = set(open(kf).read().split()) if kf else None; out = next((a[4:] for a in sys.argv if a.startswith('out=')), OUT)
    pack = {}; enc = ThreadPoolExecutor(8)

    def store(key, x):
        with tempfile.TemporaryDirectory() as d:
            p, o = os.path.join(wav or d, key + '.wav'), os.path.join(d, 'o.ogg'); import soundfile as sf; sf.write(p, x, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-c:a', 'libopus', '-b:a', '26k', '-application', 'voip', o], check=True)
            return key, [round(len(x) / sr, 2), base64.b64encode(open(o, 'rb').read()).decode()]

    fut = []
    for v, k, i, (bn, _, feel) in jobs:
        if only and v not in only or keys and f'{v}_{k}_{i}' not in keys: continue
        sp, semi, speed = CAST[v]; fs, fp, lively, noise, drive, loud = FEEL[feel]; 
        cfg = SynthesisConfig(speaker_id=sp, length_scale=1 / (speed * fs), noise_scale=noise, noise_w_scale=.42); x = np.concatenate([c.audio_float_array for c in voice.synthesize(bn, cfg)]).astype(np.float64)
        fut.append(enc.submit(store, f'{v}_{k}_{i}', act(reshape(x, sr, semi + fp, lively), sr, drive, loud)))
    for f in fut: k, r = f.result(); pack[k] = r
    part = next((a[5:] for a in sys.argv if a.startswith('part=')), None); p = os.path.join(out, f'part{part}.json' if part else 'voice.json')
    if not part and os.path.exists(p): pack = {**json.load(open(p, encoding='utf8')), **pack}
    save(pack, p)


def every():
    """All voices, five processes side by side, each writing its own part."""
    vs = sorted(CAST); parts = [vs[i::5] for i in range(5)]; ps = [subprocess.Popen([sys.executable, __file__, *sys.argv[1:], 'only=' + ','.join(p), f'part={i}']) for i, p in enumerate(parts)]
    if any([p.wait() for p in ps]): sys.exit('a part failed')
    pack = {}
    for i in range(5): f = os.path.join(OUT, f'part{i}.json'); pack.update(json.load(open(f, encoding='utf8'))); os.remove(f)
    save(pack, os.path.join(OUT, 'voice.json'))


def save(pack, p): json.dump(dict(sorted(pack.items())), open(p, 'w', encoding='utf8'), separators=(',', ':')); print(len(pack), 'clips', round(sum(r[0] for r in pack.values()) / 60, 1), 'min', round(os.path.getsize(p) / 1e6, 1), 'MB')


if __name__ == '__main__': main() if any(a.startswith(('only=', 'keys=')) for a in sys.argv) else every()
