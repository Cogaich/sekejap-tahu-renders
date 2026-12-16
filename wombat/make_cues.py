import json, re
FPS = 30
# Wombat — naskah TERKUNCI 207 kata [9,39,47,41,44,27], tanpa CTA.
# VO asli 89,46 dtk 24kHz mono. Peta silencedetect -35dB (vo-silence.txt).
# Batas paragraf dari pemetaan kumulatif kata vs segmen bicara:
# P1 0-2,159 | P2 2,568-20,488 | P3 20,910-40,023 | P4 40,416-56,116
# P5 56,930-73,276 | P6 73,832-85,309 ("di sana" berakhir 85,309).
# EKOR: ucapan ekstra 85,731-89,46 ("terima kasih") TERBUKTI waveform+
# silence (jeda 85,309-85,731 lalu bicara lagi), dipotong hanya dari
# salinan build public/vo.wav (85,47 + fade-out), upload asli utuh.
talk = [[0.0, 2.159], [2.56825, 20.4875], [20.909542, 40.023292],
        [40.41575, 56.116458], [56.929792, 73.275667], [73.831583, 85.309208]]
words = [9, 39, 47, 41, 44, 27]
lines = open('vo-silence.txt').read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert tempo <= 4.3  # P1 hook 9 kata/2,16 dtk = 4,17, batas jeda nyata
def fmid(a, b): return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((85.309208 + 0.42) * FPS + 0.5)]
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
