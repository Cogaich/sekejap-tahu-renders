import json, re
FPS = 30
# Perihelion — naskah TERKUNCI 205 kata [28,32,40,35,45,25], tanpa CTA.
# VO 90,27 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt), batas paragraf
# dari akhir bicara terukur + jeda napas nyata:
# P1 0-11,928 | P2 12,816-27,394 | P3 28,348-40,823 | P4 41,577-53,117
# P5 54,058-76,019 | P6 76,656-90,27 (kata terakhir "musim" di ujung file).
# EKOR: tidak ada ucapan ekstra — segmen bicara terakhir 87,797-90,27 adalah
# klausa terkunci "tetapi jarak itu bukan pengatur utama musim", bicara kontinu
# sampai ujung file, tidak ada segmen setelah kata terkunci terakhir.
# VO TIDAK dipotong (salinan build hanya di-pad 1,2 dtk hening).
talk = [[0.0, 11.928], [12.816, 27.394], [28.348, 40.823],
        [41.577, 53.117], [54.058, 76.019], [76.656, 90.27]]
words = [28, 32, 40, 35, 45, 25]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((90.27 + 0.42) * FPS + 0.5)]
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
