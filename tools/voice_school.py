"""Teaches the voice model to talk the way Bangladeshis do when nobody has given them a script. Used by tools/voices.py.

    python tools/voice_school.py <work folder> data | train [steps] | taste | cast [secs] [seed] | pick

data:  turns real speech into training material. Put the BanSpeech files (https://huggingface.co/datasets/SUST-CSE-Speech/banspeech, CC-BY-NC 4.0)
       drama_series, celebrity_interview, political_talkshow, parliament_speech and class_lecture .parquet in <work folder>/real/
train: a small add-on (LoRA) for OmniVoice, in <work folder>/lora/. About 20 minutes on an 8 GB card.
taste: a judge that tells real conversation from this game's old, polished clips; it later picks the most human takes.
cast:  invents speakers, each a blend of two people; takes that resemble anyone in the training speech are thrown away.
pick:  hands the best of them their parts, and has each speaker record one calm and one raised sample for assets/voice/cast/.
The work folder also holds omni/ (the OmniVoice weights), zip/ (Bangla recogniser) and dns/ (DNSMOS sig.onnx and a speaker model spk.onnx).
"""
import base64, collections, glob, io, json, os, pickle, random, re, subprocess, sys, time
os.environ.setdefault('USE_HUB_KERNELS', 'NO'); os.environ.setdefault('HF_HUB_OFFLINE', '1')
import numpy as np, soundfile as sf, torch, torchaudio
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE)


def load(W, lora=True, dtype=torch.float16):
    from omnivoice import OmniVoice
    m = OmniVoice.from_pretrained(W + '/omni', device_map='cuda:0', dtype=dtype)
    if lora:
        from peft import PeftModel
        m.llm = PeftModel.from_pretrained(m.llm, W + '/lora').merge_and_unload().to(dtype)
    return m


class Human:  # logistic regression on speech features; above 0 = more like real conversation than like the old clips
    def __init__(s, m, W): s.A = m.audio_tokenizer; f = W + '/human.pkl'; s.c = pickle.load(open(f, 'rb')) if os.path.exists(f) else None
    @torch.inference_mode()
    def feat(s, x, sr=24000):  # same band, level and hiss for every clip, so the recording itself gives nothing away
        x = torch.from_numpy(np.asarray(x, dtype=np.float32)).squeeze()[None]; x = torchaudio.functional.resample(x, sr, 16000) if sr != 16000 else x; x = torchaudio.functional.highpass_biquad(x, 16000, 90); x = x / (x.pow(2).mean().sqrt() + 1e-6) * .08
        if x.shape[1] < 16000: x = torch.nn.functional.pad(x, (0, 16000 - x.shape[1]))
        x = x[:, :16000 * 8]; x = x + torch.randn_like(x) * .0012; p = next(s.A.semantic_model.parameters()); h = s.A.semantic_model(x.to(p.device, p.dtype), output_hidden_states=True).hidden_states
        return torch.cat([torch.cat([h[l][0].float().mean(0), h[l][0].float().std(0)]) for l in (4, 8)]).cpu().numpy()
    @torch.inference_mode()
    def codec(s, x, sr):
        x = torch.from_numpy(np.asarray(x, dtype=np.float32)).squeeze()[None]; x = torchaudio.functional.resample(torchaudio.functional.resample(x, sr, 16000), 16000, 24000); x = x / (x.pow(2).mean().sqrt() + 1e-6) * .1; p = next(s.A.parameters())
        return s.A.decode(s.A.encode(x[None].to(p.device, p.dtype)).audio_codes).audio_values.float().cpu().numpy().squeeze()
    def score(s, clips): return s.c.decision_function(np.array([s.feat(x) for x in clips]))


def data(W):
    import pandas as pd; from concurrent.futures import ThreadPoolExecutor; import voice_judge as J
    G = collections.defaultdict(list)
    for p in glob.glob(W + '/real/*.parquet'):
        k = os.path.basename(p)[:-8]
        for _, r in pd.read_parquet(p).iterrows():
            x, sr = sf.read(io.BytesIO(r['audio']['bytes']), dtype='float32'); m = re.match(r'(.*)_d_(\d+)\.wav$', os.path.basename(str(r['file_path'])))
            if m and k != 'sports' and len(x) / sr > .7: G[(k, m[1])].append((int(m[2]), str(r['transcription']).strip(), x, sr))
    def f(a): n, t, x, sr = a; y = x if len(x) > sr else np.pad(x, (0, sr - len(x))); return n, t, x, sr, J.cer(t, J.hear(x, sr)), J.mos(y, sr), J.who(y, sr)
    with ThreadPoolExecutor(10) as ex: S = {k: list(ex.map(f, sorted(v, key=lambda q: q[0]))) for k, v in G.items()}
    runs = []
    for (k, g), v in S.items():  # neighbouring clips of one speaker become one longer, natural stretch of talk
        cur = None
        for n, t, x, sr, c, m, e in v:
            if c > .45 or m[1] < 2.2 or m[0] < 2.2: cur = None; continue
            if cur and n == cur['n'] + 1 and (len(cur['x']) + len(x)) / sr < 11 and float(cur['e'] @ e) > .45: cur['x'] = np.concatenate([cur['x'], np.zeros(int(sr * .12), np.float32), x]); cur['t'] += ' ' + t; cur['n'] = n; continue
            cur = dict(k=k, g=g, n=n, t=t, x=x, sr=sr, e=e); runs.append(cur)
    pickle.dump(runs, open(W + '/real/runs.pkl', 'wb')); m = load(W, False); out = []
    for r in runs:
        if len(r['x']) / r['sr'] < 1.2: continue
        x = torchaudio.functional.resample(torch.from_numpy(r['x']).float()[None], r['sr'], 24000); x = (x / (x.pow(2).mean().sqrt() + 1e-6) * .1).clamp(-1, 1)
        with torch.inference_mode(): q = m.create_voice_clone_prompt(ref_audio=(x, 24000), ref_text=r['t'], preprocess_prompt=False)
        out.append(dict(k=r['k'], t=r['t'], tok=q.ref_audio_tokens.cpu()))
    pickle.dump(out, open(W + '/real/tokens.pkl', 'wb')); print(len(out), 'stretches,', round(sum(o['tok'].shape[1] for o in out) / 25 / 60), 'minutes')


def train(W, steps=2600):
    from omnivoice.data.processor import OmniVoiceSampleProcessor; from omnivoice.data.collator import PaddingDataCollator; from peft import LoraConfig, get_peft_model
    random.seed(1); T = [t for t in pickle.load(open(W + '/real/tokens.pkl', 'rb')) if t['tok'].shape[1] < 290]; random.shuffle(T); te, tr = T[:80], T[80:]
    K = {'drama_series': 3, 'celebrity_interview': 2, 'political_talkshow': 1.5, 'parliament_speech': .7, 'class_lecture': .8}; w = [K[t['k']] * min(1.5, t['tok'].shape[1] / 100 + .3) for t in tr]
    m = load(W, False, torch.bfloat16); m.audio_tokenizer = None; torch.cuda.empty_cache(); m.requires_grad_(False)
    m.llm = get_peft_model(m.llm, LoraConfig(r=32, lora_alpha=32, lora_dropout=.05, target_modules=['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'])); ps = [p for p in m.parameters() if p.requires_grad]
    for p in ps: p.data = p.data.float()
    P = OmniVoiceSampleProcessor(m.text_tokenizer, 8, m.config.audio_mask_id, (0., .35), (.15, 1.), .1, .85, 0., 0., .6); C = PaddingDataCollator(P, 0); opt = torch.optim.AdamW(ps, lr=1e-4, weight_decay=.01, betas=(.9, .98))
    batch = lambda q: {k: v.cuda() for k, v in C([P(dict(audio_tokens=t['tok'], label=dict(text=t['t'], language_id='bn'))) for t in q]).items()}
    def held():
        st = random.getstate(); random.seed(5); torch.manual_seed(5); m.eval()
        with torch.no_grad(), torch.autocast('cuda', torch.bfloat16): l = [m(**batch(te[i:i + 6])).loss.item() for i in range(0, len(te), 6)]
        random.setstate(st); m.train(); return np.mean(l)
    print('held-out loss before', round(held(), 4)); best = 9; torch.manual_seed(7)
    for s in range(1, steps + 1):
        for g in opt.param_groups: g['lr'] = 1.2e-4 * min(1, s / 80) * (.5 + .5 * np.cos(np.pi * s / steps) * .95)
        with torch.autocast('cuda', torch.bfloat16): loss = m(**batch(random.choices(tr, w, k=4))).loss
        loss.backward(); torch.nn.utils.clip_grad_norm_(ps, 1.); opt.step(); opt.zero_grad(set_to_none=True)
        if s % 200 == 0:
            e = held(); print(s, 'held-out loss', round(e, 4))
            if e < best: best = e; m.llm.save_pretrained(W + '/lora')


def taste(W, n=260):
    from sklearn.linear_model import LogisticRegression; from sklearn.preprocessing import StandardScaler; from sklearn.pipeline import make_pipeline; from sklearn.model_selection import cross_val_predict
    m = load(W, False); H = Human(m, W); random.seed(2); R = [r for r in pickle.load(open(W + '/real/runs.pkl', 'rb')) if r['k'] in ('drama_series', 'celebrity_interview', 'political_talkshow') and 1.4 < len(r['x']) / r['sr'] < 9]; random.shuffle(R)
    V = json.load(open(W + '/voice.polished.json')); K = [k for k in V if V[k][0] > 1.2]; random.shuffle(K); dec = lambda b: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-'], input=base64.b64decode(b), capture_output=True).stdout, np.float32)
    X = np.array([H.feat(H.codec(r['x'], r['sr'])) for r in R[:n]] + [H.feat(H.codec(dec(V[k][1]), 24000)) for k in K[:n]]); y = np.r_[np.ones(len(R[:n])), np.zeros(len(K[:n]))]
    c = make_pipeline(StandardScaler(), LogisticRegression(C=.003, max_iter=3000)); print('tells them apart, cross-checked:', (cross_val_predict(c, X, y, cv=5) == y).mean().round(3)); c.fit(X, y); d = c.decision_function(X); print('real people', d[y == 1].mean().round(2), ' old clips', d[y == 0].mean().round(2)); pickle.dump(c, open(W + '/human.pkl', 'wb'))


TRY = {'calm': ['আরে ভাই, কী আর কমু, কাইলকা বাজারে গেছিলাম। মানুষের যেই ভিড়, পাও ফালানের জায়গা নাই। পরে এক কাপ চা খাইয়া বাড়ি আইয়া পড়ছি।', 'আমি তো কইছিলাম যাইস না, হুনছস আমার কথা? অহন কী হইলো? টাকাও গেল, মানুষটাও গেল। বুঝলি কিছু?'],
       'loud': ['ওই! ওই, কে রে ওইখানে? খাড়া! খাড়া কইলাম! কথা কানে যায় না? আর এক পা আগাবি না!', 'আরে মার শালারে! ধর, ধর! ওইদিক দিয়া পলাইতাছে! তাড়াতাড়ি আয় সবাই!']}


def cast(W, secs=420, seed=1):
    from concurrent.futures import ThreadPoolExecutor; import voice_judge as J
    m = load(W); H = Human(m, W); random.seed(seed); torch.manual_seed(seed); runs = [r for r in pickle.load(open(W + '/real/runs.pkl', 'rb')) if 1.6 < len(r['x']) / r['sr'] < 5.5 and r['k'] != 'parliament_speech']; ex = ThreadPoolExecutor(8); O = W + '/cand/'; os.makedirs(O, exist_ok=True); known = np.array([r['e'] for r in pickle.load(open(W + '/real/runs.pkl', 'rb'))])
    for r, p in zip(runs, ex.map(lambda r: J.pitch(r['x'], r['sr'])[0], runs)): r['p'] = p
    men = [r for r in runs if 85 < r['p'] < 175]; women = [r for r in runs if 195 < r['p'] < 300]; t0 = time.time(); n = 0; L = []; tally = []; print(len(men), 'male and', len(women), 'female snippets')
    while time.time() - t0 < secs: # two people, half a sentence each: the model answers with a voice between the two that belongs to nobody
        sex = 'm' if random.random() < .72 else 'f'; a, b = random.sample(men if sex == 'm' else women, 2)
        if float(a['e'] @ b['e']) > .4 or abs(np.log(a['p'] / b['p'])) > .3: continue
        sh = random.choice([-1, 1]) * random.uniform(.05, .13) # a longer or shorter throat than either of them really has
        lv = lambda r: torchaudio.functional.resample(torch.from_numpy(r['x']).float(), int(r['sr'] * (1 + sh)) // 100 * 100, 24000) / (float(np.sqrt((r['x'] ** 2).mean())) + 1e-6) * .1
        q = torch.inference_mode()(m.create_voice_clone_prompt)(ref_audio=(torch.cat([lv(a), torch.zeros(2400), lv(b)]).clamp(-1, 1)[None], 24000), ref_text=a['t'] + ' ' + b['t'], preprocess_prompt=False); k = random.choice(['calm', 'loud']); i = random.randrange(2); t = TRY[k][i]; gs = random.choice([1.4, 1.8, 2.2]); ct = random.choice([.6, .8])
        ys = [np.asarray(y, dtype=np.float32).squeeze() for y in m.generate(text=[t] * 3, language=['bn'] * 3, voice_clone_prompt=[q] * 3, num_step=28, guidance_scale=gs, class_temperature=ct, denoise=False)]
        f = lambda y: (J.cer(t, J.hear(y, 24000)), J.mos(y, 24000), J.pitch(y, 24000), J.effort(y, 24000), J.who(y, 24000))
        for y, h, (c, o, p, e, w) in zip(ys, H.score(ys), ex.map(f, ys)):
            n += 1; near = float((known @ w).max())
            tally.append((c, near, h))
            if c < .3 and near < .6: z = f'{seed}_{n}'; sf.write(O + z + '.wav', y, 24000); L.append(dict(id=z, sex=sex, k=k, i=i, gs=gs, ct=ct, h=float(h), c=c, mos=o, p=p, e=e, w=w.tolist(), near=near, s=len(y) / 24000))
        if n % 30 == 0 and L: z = L[-30:]; print('  all takes: misheard, nearest, human', np.median(tally[-60:], 0).round(2)); print(n, len(L), 'human', round(np.mean([l['h'] for l in z]), 2), 'misheard', round(np.mean([l['c'] for l in z]), 2), 'polish', round(np.mean([l['mos'][2] for l in z]), 2), 'nearest real person', round(np.mean([l['near'] for l in z]), 2)); json.dump(L, open(O + f'{seed}.json', 'w'), default=float)
    json.dump(L, open(O + f'{seed}.json', 'w'), default=float); print('kept', len(L), 'of', n)


# part: sex, pitch range when talking calmly, how deep down the list of ages to look
PARTS = {'c0': ('m', 115, 165), 'c1': ('m', 120, 180), 'c2': ('f', 185, 290), 'c3': ('m', 100, 150), 'c4': ('m', 130, 190), 'r1': ('m', 110, 170), 'r2': ('m', 135, 200), 'r3': ('m', 95, 140), 'r4': ('m', 125, 185), 'r5': ('m', 105, 160), 'r6': ('m', 140, 210), 'b1': ('m', 75, 125), 'hq': ('m', 85, 130), 'm1': ('m', 105, 165), 'm2': ('m', 120, 185), 'f1': ('f', 180, 300), 'f2': ('f', 185, 310)}


def pick(W, *only): # only: recast just these parts
    from concurrent.futures import ThreadPoolExecutor; import voice_judge as J
    L = [l for f in glob.glob(W + '/cand/*.json') for l in json.load(open(f)) if 'sex' in l]; pr = lambda l: l['p'][0] / (1 if l['k'] == 'calm' else 1.08); male = lambda l: l['sex'] == 'm'
    good = [l for l in L if l['c'] < .22 and l['near'] < .6 and l['mos'][0] > 2.5 and 4 < l['s'] < 14]; good.sort(key=lambda l: -(l['h'] - l['c'] * 6 + min(l['p'][1], 120) / 80)); print(len(good), 'usable voices'); cast = {}; O = os.path.join(GAME, 'assets', 'voice', 'cast'); used = [J.who(*sf.read(f'{O}/{v}_calm.ogg', dtype='float32')) for v in PARTS if only and v not in only]; good = [l for l in good if l['sex'] == 'f' or l['p'][0] < (200 if l['k'] == 'calm' else 260)]
    for v, (sex, lo, hi) in sorted(((v, p) for v, p in PARTS.items() if not only or v in only), key=lambda x: x[1][2] - x[1][1]):  # tightest ranges choose first; nobody may sound like anybody else
        for slack in (1, 1.12, 1.25, 1.45):
            o = [l for l in good if male(l) == (sex == 'm') and lo / slack <= pr(l) <= hi * slack and all(np.dot(l['w'], u) < {1: .42, 1.12: .5, 1.25: .58, 1.45: .68}[slack] for u in used)]
            if o: cast[v] = o[0]; used.append(o[0]['w']); break
        else: print('NOBODY for', v)
    m = load(W); H = Human(m, W); ex = ThreadPoolExecutor(8); text = json.load(open(os.path.join(O, 'text.json'), encoding='utf8')) if only else {}
    for v, l in cast.items():
        x, sr = sf.read(W + '/cand/' + l['id'] + '.wav', dtype='float32'); t0 = TRY[l['k']][l['i']]; q = torch.inference_mode()(m.create_voice_clone_prompt)(ref_audio=(torch.from_numpy(x)[None], sr), ref_text=t0); other = 'loud' if l['k'] == 'calm' else 'calm'; best = None
        for i in (0, 1):
            t = TRY[other][i]; ys = [np.asarray(y, dtype=np.float32).squeeze() for y in m.generate(text=[t] * 6, language=['bn'] * 6, voice_clone_prompt=[q] * 6, num_step=28, guidance_scale=1.8, class_temperature=.8, denoise=False)]
            for y, h, (c, w, p, e) in zip(ys, H.score(ys), ex.map(lambda y: (J.cer(t, J.hear(y, 24000)), float(J.who(y, 24000) @ np.array(l['w'], dtype=np.float32)), J.pitch(y, 24000), J.effort(y, 24000)), ys)):
                s = h * .3 - c * 5 + min(w, .7) * 6 + (1 if other == 'loud' else -1) * (p[0] / 90 + e * .08); best = max(best or (-99,), (s, h, c, w, p, y, t), key=lambda z: z[0])
        for k, y, t in ((l['k'], x, t0), (other, best[5], best[6])): a = W + f'/cand/_{v}.wav'; y = y / np.abs(y).max() * .8; sf.write(a, y, 24000); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-c:a', 'libopus', '-b:a', '64k', os.path.join(O, f'{v}_{k}.ogg')], check=True); text[f'{v}_{k}'] = t
        print(v, l['id'], l['k'], 'human', round(l['h'], 1), 'pitch', round(l['p'][0]), '|', other, 'human', round(float(best[1]), 1), 'missed', round(best[2], 2), 'same voice', round(best[3], 2), 'pitch', round(best[4][0]))
    json.dump(text, open(os.path.join(O, 'text.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)


if __name__ == '__main__':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf8', line_buffering=True); W, what = sys.argv[1:3]; os.environ['KB_JUDGE'] = W; sys.path.insert(0, HERE)
    dict(data=data, train=train, taste=taste, cast=cast, pick=pick)[what](W, *[int(a) if a.isdigit() else a for a in sys.argv[3:]])
