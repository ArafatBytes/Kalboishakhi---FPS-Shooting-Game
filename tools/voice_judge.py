"""Scores speech without listening: words understood by a Bangla recogniser, studio quality (DNSMOS), pitch and loudness of effort."""
import re, numpy as np, onnxruntime as ort, sherpa_onnx, os
B = os.environ.get('KB_JUDGE') or os.path.dirname(os.path.abspath(__file__))
_n = lambda s: re.sub('[^ঀ-৿]', '', s.replace('ঁ', '').replace('ী', 'ি').replace('ূ', 'ু').replace('ণ', 'ন').replace('শ', 'স').replace('ষ', 'স').replace('য়', 'য').replace('ৎ', 'ত').replace('ড়', 'র').replace('ড়', 'র').replace('ঙ', 'ং').replace('ো', '').replace('ঊ', 'উ').replace('ঈ', 'ই'))
def cer(a, b):
    a, b = _n(a), _n(b); p = list(range(len(b) + 1))
    for i, x in enumerate(a):
        q = [i + 1]
        for j, y in enumerate(b): q.append(min(q[-1] + 1, p[j + 1] + 1, p[j] + (x != y)))
        p = q
    return min(1, p[-1] / max(1, len(a)))
R = sherpa_onnx.OnlineRecognizer.from_transducer(tokens=B + '/zip/tokens.txt', encoder=B + '/zip/encoder.onnx', decoder=B + '/zip/decoder.onnx', joiner=B + '/zip/joiner.onnx', num_threads=2, decoding_method='modified_beam_search', max_active_paths=6)
so = ort.SessionOptions(); so.intra_op_num_threads = 4; SIG = ort.InferenceSession(B + '/dns/sig.onnx', so)
def to16(x, sr): return np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
def hear(x, sr):
    y = to16(x, sr); s = R.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(5000), y * .8 / (np.abs(y).max() + 1e-6), np.zeros(16000)]).astype(np.float32)); s.input_finished()
    while R.is_ready(s): R.decode_stream(s)
    return R.get_result(s)
def mos(x, sr): # signal, background, overall (1..5)
    y = to16(x, sr); n = 144160
    while len(y) < n: y = np.concatenate([y, y])
    r = SIG.run(None, {'input_1': y[:n][None]})[0][0]; p = [(-.08397278, 1.22083953, .0052439), (-.13166888, 1.60915514, -.39604546), (-.06766283, 1.11546468, .04602535)]; return [a * v * v + b * v + c for v, (a, b, c) in zip(r, p)]
def pitch(x, sr):
    y = to16(x, sr); f = []
    for i in range(0, len(y) - 1024, 320):
        w = y[i:i + 1024] - y[i:i + 1024].mean()
        if np.sqrt((w ** 2).mean()) < .02: continue
        F = np.fft.rfft(w, 2048); a = np.fft.irfft(F * F.conj())[:1024]; k = 38 + a[38:230].argmax()
        if a[k] > .5 * a[0]: f.append(16000 / k)
    return (float(np.median(f)), float(np.percentile(f, 90) - np.percentile(f, 10))) if f else (0, 0)
def effort(x, sr): # raised voices carry more energy between 1.5 and 4 kHz
    y = to16(x, sr); S = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / 16000); return float(10 * np.log10(S[(f > 1500) & (f < 4000)].sum() / (S[(f > 100) & (f < 1000)].sum() + 1e-9)))
SPK = sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=B + '/dns/spk.onnx', num_threads=2)) if os.path.exists(B + '/dns/spk.onnx') else None
def who(x, sr):
    s = SPK.create_stream(); s.accept_waveform(16000, to16(x, sr)); s.input_finished(); e = np.array(SPK.compute(s)); return e / np.linalg.norm(e)
