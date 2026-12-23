import json, re
FPS = 30
# Kuda Nil — naskah TERKUNCI 203 kata [14,34,45,44,34,32], tanpa CTA.
# VO 88,49 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt), batas paragraf
# dipetakan dari struktur kalimat + jeda nyata:
# P1 0-7,279 | P2 8,222-23,085 | P3 24,216-43,327 | P4 43,939-61,294
# P5 62,096-74,628 | P6 75,410-88,42 (kata terakhir "matamu" meluruh di ujung file).
# Ekor: tidak ada ucapan ekstra setelah kata terkunci terakhir; waveform meluruh
# 88,3-88,49, tidak ada segmen bicara baru. VO tidak dipotong, file asli utuh.
talk = [[0.0, 7.279], [8.222, 23.085], [24.216, 43.327],
        [43.939, 61.294], [62.096, 74.628], [75.410, 88.42]]
words = [14, 34, 45, 44, 34, 32]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((88.42 + 0.42) * FPS + 0.5)]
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
