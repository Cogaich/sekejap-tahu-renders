import json, re
FPS = 30
# Kumbang Bombardier — naskah TERKUNCI 210 kata [19,20,44,48,41,38], tanpa CTA.
# VO 90,32 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt):
# P1 0-7,129 | P2 7,985-16,132 | P3 16,427-35,646 | P4 36,505-54,577
# P5 55,073-73,313 | P6 73,752-90,28 (kata terakhir "pecah" meluruh di ujung file).
# EKOR: tidak ada segmen bicara baru setelah kata terkunci terakhir — tidak ada
# jeda hening + letupan baru; RMS ekor meluruh 89,5-90,32. VO TIDAK dipotong.
talk = [[0.0, 7.129], [7.985, 16.132], [16.427, 35.646],
        [36.505, 54.577], [55.073, 73.313], [73.752, 90.28]]
words = [19, 20, 44, 48, 41, 38]
lines = open('vo-silence.txt').read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert tempo <= 4.0
def fmid(a, b): return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((90.28 + 0.42) * FPS + 0.5)]
trans = 12
scenes = [cuts[0]] + [cuts[i] - cuts[i-1] + trans for i in range(1, 6)] + [210]
abs_starts, acc = [], 0
for i, d in enumerate(scenes):
    abs_starts.append(acc); acc += d - (trans if i < len(scenes) - 1 else 0)
total = abs_starts[-1] + scenes[-1]
json.dump({"fps": FPS, "scenes": scenes, "trans": trans, "absStarts": abs_starts,
           "total": total, "totalFrames": total, "talkSegs": talk},
          open("src/cues.json", "w"), indent=1)
print("cuts:", cuts); print("scenes:", scenes, "abs:", abs_starts, "total:", total, f"= {total/FPS:.2f} s")
