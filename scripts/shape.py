# The outline of each clip, 40 times a second: how loud and how high. The word on the page moves with it.
# uv run --no-project --with praat-parselmouth --with numpy python scripts/shape.py
import json, os, re, subprocess, numpy as np, parselmouth
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/public'; who = re.findall(r"b\('(\w+)'", open(D + '/story.js').read()); out = []
for i, w in enumerate(who):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/clips/' + str(i + 1) + '.mp3', '-ar', '24000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
    n = 600; r = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); loud = np.clip((20 * np.log10(r + 1e-6) + 38) / 30, 0, 1)
    p = parselmouth.Sound(x, 24000).to_pitch_cc(0.01, 75, 15, False, 0.03, 0.45, 0.01, 0.35, 0.14, 600); lo, hi = (150, 520) if w == 'tara' else (75, 330); high = []; last = .3
    for k in range(len(loud)):
        f = p.get_value_at_time((k + .5) * .025)
        if f == f: last = float(np.clip(np.log(f / lo) / np.log(hi / lo), 0, 1))
        high.append(last)
    h = parselmouth.Sound(x, 24000).to_harmonicity_cc(0.01).values[0]; h = h[h > -100]
    if h.mean() < 4 and loud.max() < .95: loud = loud * .45  # a whisper has no tone: its letters stay thin
    high = np.convolve(np.pad(high, 2, 'edge'), np.ones(5) / 5, 'valid'); out.append([[int(round(v * 99)) for v in loud], [int(round(v * 99)) for v in high]])
json.dump(out, open(D + '/shapes.json', 'w'), separators=(',', ':')); print([round(max(o[0])) for o in out], len(out), 'clips', os.path.getsize(D + '/shapes.json'), 'bytes')
