import json, re
FPS = 30
# What If: Matahari Lenyap — naskah TERKUNCI user 8 Des 17:43 (209 kata, hook V1).
# VO: vo.wav, 95,99 dtk. Peta bicara dari silencedetect -40dB (vo-silence.txt).
# Kata per paragraf: [11, 55, 35, 42, 43, 23] = 209
# Pemetaan paragraf -> segmen bicara:
#   P1 0.000-4.999      (jeda 4.999-5.278)
#   P2 5.278-30.572     (jeda 30.572-32.096, ada blip 31.66-31.68)
#   P3 32.096-46.894    (jeda 46.894-47.285)
#   P4 47.285-67.456    (jeda 67.456-68.516, ada blip 68.167-68.181)
#   P5 68.516-86.333    (jeda 86.333-87.341)
#   P6 87.341-95.714    (VO berakhir 95,99)
talk = [[0.0, 4.998625], [5.277583, 30.571917], [32.096458, 46.894083],
        [47.28475, 67.456125], [68.515708, 86.332875], [87.340917, 95.714167]]
words = [11, 55, 35, 42, 43, 23]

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
cuts = [fmid(4.998625, 5.277583), fmid(30.571917, 32.096458),
        fmid(46.894083, 47.28475), fmid(67.456125, 68.515708),
        fmid(86.332875, 87.340917), int((95.714167 + 0.42) * FPS + 0.5)]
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
