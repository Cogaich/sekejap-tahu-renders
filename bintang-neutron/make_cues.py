import json, re
FPS = 30
# Bintang Neutron — naskah TERKUNCI 206 kata [10,43,44,44,45,20], hook V2, tanpa CTA.
# VO asli 93,11 dtk 24kHz mono. Peta bicara silencedetect -35dB (vo-silence.txt).
# EKOR: kata terkunci terakhir "sisa kosmik" berakhir 90,795; ucapan ekstra
# 91,105-92,84 ("terima kasih" 2x, terbukti waveform+silence) DIPOTONG dari
# salinan build public/vo.wav (90,95 dtk, fade-out) — file upload asli utuh.
#   P1 0.000-4.999  P2 5.622-23.884  P3 24.418-41.248
#   P4 41.935-58.998 P5 59.845-83.795 P6 84.728-90.795
talk = [[0.0, 4.999333], [5.622333, 23.883583], [24.418083, 41.247875],
        [41.93475, 58.998167], [59.845167, 83.795042], [84.728375, 90.795042]]
words = [10, 43, 44, 44, 45, 20]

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
cuts = [fmid(4.999333, 5.622333), fmid(23.883583, 24.418083),
        fmid(41.247875, 41.93475), fmid(58.998167, 59.845167),
        fmid(83.795042, 84.728375), int((90.795042 + 0.42) * FPS + 0.5)]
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
