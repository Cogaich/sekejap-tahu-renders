import json, re
FPS = 30
# Platipus — naskah TERKUNCI user 7 Des 10:13 (209 kata, hook V1).
# VO: vo.wav, 96,07 dtk. Peta bicara dari silencedetect -40dB (vo-silence.txt).
# Kata per paragraf: [7, 47, 41, 48, 46, 20] = 209
# Pemetaan paragraf -> segmen bicara (jeda antar paragraf 0,95-1,15 dtk):
#   P1 0.000-4.170      (jeda 4.170-5.122)
#   P2 5.122-25.669     (jeda 25.669-26.681)
#   P3 26.681-44.720    (jeda 44.720-45.868)
#   P4 45.868-66.730    (jeda 66.730-67.712)
#   P5 67.712-85.031    (jeda 85.031-86.125)
#   P6 86.125-95.660    (VO berakhir 96,07)
# Tempo paragraf (bicara saja): 1,91 / 2,70 / 2,93 / 2,96 / 3,33 / 2,80
# kata/dtk — tanpa outlier >4.
talk = [[0.0, 4.169875], [5.122375, 25.668792], [26.681417, 44.719542],
        [45.867708, 66.730167], [67.711667, 85.030958], [86.124833, 95.660083]]
words = [7, 47, 41, 48, 46, 20]

with open('vo-silence.txt') as fh:
    lines = fh.read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert 1.8 <= tempo <= 3.8, f'P{i+1} tempo outlier!'

def fmid(a, b):
    return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(4.169875, 5.122375), fmid(25.668792, 26.681417),
        fmid(44.719542, 45.867708), fmid(66.730167, 67.711667),
        fmid(85.030958, 86.124833), int((95.660083 + 0.42) * FPS + 0.5)]
trans = 12
scenes = [cuts[0]] + [cuts[i] - cuts[i-1] + trans for i in range(1, len(cuts))] + [210]
abs_starts, acc = [], 0
for i, d in enumerate(scenes):
    abs_starts.append(acc); acc += d - (trans if i < len(scenes) - 1 else 0)
total = abs_starts[-1] + scenes[-1]
json.dump({"fps": FPS, "scenes": scenes, "trans": trans, "absStarts": abs_starts,
           "total": total, "totalFrames": total, "talkSegs": talk},
          open("src/cues.json", "w"), indent=1)
print("cuts:", cuts)
print("scenes:", scenes, "abs:", abs_starts, "total:", total, f"= {total/FPS:.2f} s")
