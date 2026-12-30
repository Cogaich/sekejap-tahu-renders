import json, re
FPS = 30
# Udang Pistol — naskah TERKUNCI 209 kata [25,32,29,37,44,42], tanpa CTA.
# VO 89,95 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt), batas paragraf
# dari akhir bicara terukur + jeda napas nyata:
# P1 0-11,380 | P2 11,749-24,502 | P3 24,842-38,558 | P4 39,406-53,523
# P5 54,422-74,544 | P6 74,910-89,90 (kata terakhir "itu" di ujung file).
# EKOR: "terima kasih" di transkrip otomatis TERBUKTI HALUSINASI — segmen bicara
# terakhir 87,714-89,90 adalah klausa terkunci "udang dan air sekitarnya tidak
# ikut sepanas itu" (8 kata, envelope multi-suku kata kontinu, tempo P6 utuh
# 3,08 kata/dtk; kalau dipotong di 87,29 tempo P6 melonjak 3,66 dan klausa
# penutup hilang). Tidak ada segmen bicara setelah kata terkunci terakhir.
# VO TIDAK dipotong (salinan build hanya di-pad 1,2 dtk hening).
talk = [[0.0, 11.380], [11.749, 24.502], [24.842, 38.558],
        [39.406, 53.523], [54.422, 74.544], [74.910, 89.90]]
words = [25, 32, 29, 37, 44, 42]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((89.90 + 0.42) * FPS + 0.5)]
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
