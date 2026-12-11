import json, re
FPS = 30
# What If: Semua Nyamuk Punah — naskah TERKUNCI 205 kata [9,40,44,37,40,35], hook V3, tanpa CTA.
# VO 84,14 dtk. Peta bicara silencedetect -40dB (vo-silence.txt) + audit -35dB.
# Ekor: segmen terakhir 80,858-84,011 = klausa "target yang lebih masuk akal
# adalah nyamuk penular penyakitnya saja" (10 kata/3,15 dtk). TIDAK ada ucapan
# ekstra "Terima kasih" — itu halusinasi transkrip otomatis. VO tidak dipotong.
#   P1 0.000-4.215   P2 4.951-19.770   P3 20.345-35.800
#   P4 36.468-51.371 P5 51.759-68.981  P6 70.172-84.011
talk = [[0.0, 4.214583], [4.951042, 19.769917], [20.345333, 35.800458],
        [36.46825, 51.371333], [51.7585, 68.991208], [70.169375, 84.011042]]
words = [9, 40, 44, 37, 40, 35]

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
cuts = [fmid(4.214583, 4.951042), fmid(19.769917, 20.345333),
        fmid(35.800458, 36.46825), fmid(51.371333, 51.7585),
        fmid(68.991208, 70.169375), int((84.011042 + 0.42) * FPS + 0.5)]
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
