# Cuts every take down to the word (a sentence before the bar in the recipe is dropped) and measures it.
# uv run --no-project --with praat-parselmouth --with numpy python scripts/measure.py
import glob, os, json, wave, numpy as np, parselmouth
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/takes'; os.makedirs(D + '/cut', exist_ok=True); rows = []

def parts(x, sr, gap):  # pieces of sound with at least this many seconds of silence between them
    n = int(sr * .01); r = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); on = np.where(r > r.max() * .03)[0]; out = []
    if not len(on): return out
    a = b = on[0]
    for i in on[1:]:
        if i - b > gap * 100: out.append((a * n, (b + 1) * n)); a = i
        b = i
    return out + [(a * n, (b + 1) * n)]

for p in sorted(glob.glob(D + '/raw/*.wav')):
    name = os.path.basename(p)[:-4]; m, v, i, _ = name.split('-'); text = json.load(open(p[:-4] + '.json'))['text']
    s = parselmouth.Sound(p); sr = int(s.sampling_frequency); x = s.values[0]; note = ''
    if '|' in text:
        sg = parts(x, sr, .22)
        if len(sg) < 2: note = 'the sentence before it is not apart'
        else:  # the longest silence in the second half stands before the word
            half = len(x) * .3; gaps = [(sg[k + 1][0] - sg[k][1], sg[k + 1][0]) for k in range(len(sg) - 1) if sg[k + 1][0] > half]
            if gaps: x = x[max(0, max(gaps)[1] - int(.03 * sr)):]
            else: note = 'no silence before the word'
    sg = parts(x, sr, .6)
    if sg: x = x[max(0, sg[0][0] - int(.02 * sr)):sg[-1][1] + int(.08 * sr)]
    w = wave.open(D + '/cut/' + name + '.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    s = parselmouth.Sound(x, sr); dur = len(x) / sr
    if dur < .25: rows.append(dict(name=name, m=m, v=v, text=text, dur=round(dur, 2), note='too short')); continue
    f = s.to_pitch_cc(0.01, 75, 15, False, 0.03, 0.45, 0.01, 0.35, 0.14, 600).selected_array['frequency']; vv = np.where(f > 0)[0]
    st = 12 * np.log2(f[vv] / 100) if len(vv) > 4 else np.zeros(5); k = max(1, len(st) // 4)
    n = int(sr * .02); r = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); act = r[r > r.max() * .05]
    h = s.to_harmonicity_cc().values; h = h[h > -100]
    loud = np.convolve(r, np.ones(3) / 3, 'same') > r.max() * .25; bursts = int(((loud[1:] == 1) & (loud[:-1] == 0)).sum() + loud[0])
    rows.append(dict(name=name, m=m, v=v, text=text, note=note, dur=round(dur, 2), pitch=round(float(np.median(st)), 1), rng=round(float(np.percentile(st, 90) - np.percentile(st, 10)), 1), slope=round(float(st[-k:].mean() - st[:k].mean()), 1), db=round(float(20 * np.log10(np.sqrt((act ** 2).mean()))), 1), voiced=round(len(vv) / max(1, len(f)), 2), hnr=round(float(h.mean()) if len(h) else 0, 1), bursts=bursts))
json.dump(rows, open(D + '/measures.json', 'w'), indent=0, ensure_ascii=False)

# how typical is a take for its own meaning, against all the others of the same voice (a straight-line classifier, the take itself left out)?
ks = ['dur', 'pitch', 'rng', 'slope', 'db', 'voiced', 'hnr', 'bursts']
for v in sorted({r['v'] for r in rows}):
    b = [r for r in rows if r['v'] == v and 'pitch' in r]; X = np.array([[np.log(r['dur']) if k == 'dur' else r[k] for k in ks] for r in b], float); X = (X - X.mean(0)) / X.std(0); Y = np.array([r['m'] for r in b]); L = sorted(set(Y)); C = np.zeros((8, 8), int)
    for i in range(len(X)):
        keep = np.arange(len(X)) != i; mu = np.array([np.median(X[keep & (Y == c)], 0) for c in L]); W = sum(np.cov(X[keep & (Y == c)].T) for c in L) / 8 + np.eye(len(ks)) * .15; P = np.linalg.inv(W)
        d = np.array([-.5 * (X[i] - q) @ P @ (X[i] - q) for q in mu]); p = np.exp(d - d.max()); p /= p.sum(); b[i]['own'] = round(float(p[L.index(Y[i])]), 3); b[i]['far'] = round(float(-2 * d[L.index(Y[i])]), 1); C[L.index(Y[i]), int(p.argmax())] += 1
    print('voice', v, 'told apart', C.trace(), 'of', len(X)); print('        ' + ' '.join('%6s' % c[:6] for c in L)); [print('%-7s' % c, ' '.join('%6d' % z for z in C[i])) for i, c in enumerate(L)]
json.dump(rows, open(D + '/measures.json', 'w'), indent=0, ensure_ascii=False)
print('notes', [(r['name'], r['note']) for r in rows if r.get('note')])
