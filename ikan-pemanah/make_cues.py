import json, re
FPS = 30
# Ikan Pemanah — naskah TERKUNCI 200 kata [24,24,43,39,35,35], tanpa CTA.
# VO 83,79 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt):
# P1 0-8,532 | P2 9,223-20,656 | P3 21,456-39,029 | P4 39,528-53,577
# P5 54,408-69,295 | P6 70,049-83,79 (kata terakhir "meter" di ujung file).
# EKOR bersih: bicara kontinu 80,341-83,79 = klausa terkunci terakhir,
# tidak ada segmen setelah kata terkunci terakhir. VO TIDAK dipotong
# (salinan build hanya di-pad 1,2 dtk hening).
talk = [[0.0, 8.532], [9.223, 20.656], [21.456, 39.029],
        [39.528, 53.577], [54.408, 69.295], [70.049, 83.79]]
words = [24, 24, 43, 39, 35, 35]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((83.79 + 0.42) * FPS + 0.5)]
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
