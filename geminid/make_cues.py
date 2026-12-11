import json, re
FPS = 30
# Geminid — naskah TERKUNCI 204 kata [14,41,45,38,35,31], hook V1, tanpa CTA.
# VO 86,25 dtk. Peta bicara silencedetect -35dB (vo-silence.txt).
# Ekor: bicara terakhir berakhir 86,20 dtk = "...dua kesempatan utamanya";
# TIDAK ada ucapan ekstra setelahnya. VO tidak dipotong.
#   P1 0.000-5.129   P2 6.121-23.183  P3 24.295-41.760
#   P4 42.694-58.610 P5 59.906-73.212 P6 74.144-86.200
talk = [[0.0, 5.129167], [6.121417, 23.182792], [24.294917, 41.759667],
        [42.694292, 58.609667], [59.905667, 73.212042], [74.144125, 86.20]]
words = [14, 41, 45, 38, 35, 31]

with open('vo-silence.txt') as fh:
    lines = fh.read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert tempo <= 4.0, f'P{i+1} tempo outlier >4 kata/dtk — batas adegan salah!'

def fmid(a, b):
    return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(5.129167, 6.121417), fmid(23.182792, 24.294917),
        fmid(41.759667, 42.694292), fmid(58.609667, 59.905667),
        fmid(73.212042, 74.144125), int((86.20 + 0.42) * FPS + 0.5)]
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
