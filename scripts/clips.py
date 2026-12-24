# Turns the picked takes into the clips of the page: loud and soft ones moved a little closer together, saved as mp3 without any tag.
# uv run --no-project --with praat-parselmouth --with numpy python scripts/clips.py
import json, os, subprocess, numpy as np, parselmouth
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for i, name in enumerate(json.load(open(D + '/scripts/picks.json'))):
    s = parselmouth.Sound(D + '/takes/cut/' + name + '.wav'); sr = int(s.sampling_frequency); x = s.values[0]; n = int(sr * .02)
    r = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); db = 20 * np.log10(np.sqrt((r[r > r.max() * .1] ** 2).mean())); want = -14 + (db + 13) * .4
    x = x * 10 ** ((want - db) / 20); x = np.tanh(x / .95) * .95; x[-n:] *= np.linspace(1, 0, n); x = np.concatenate([np.zeros(int(.08 * sr)), x, np.zeros(int(.15 * sr))])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-b:a', '80k', '-id3v2_version', '0', '-write_xing', '0', D + '/public/clips/' + str(i + 1) + '.mp3'], input=(np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
    print(i + 1, name, 'from', round(db, 1), 'to', round(want, 1), 'dB,', round(len(x) / sr, 2), 's')
