import json, re
FPS = 30
# Kuda Laut — naskah TERKUNCI user 6 Des 10:47 (210 kata, hook V3).
# VO: vo.wav, 95,28 dtk. Peta bicara dari silencedetect -40dB (vo-silence.txt).
# Kata per paragraf (naskah terkunci, em dash dihitung 1 kata): [8, 42, 45, 34, 60, 21] = 210
#
# Pemetaan paragraf -> segmen bicara. Dipilih dengan pencarian partisi atas
# 38 segmen bicara + cek kalimat (semua tempo kalimat 1,75-3,84 kata/dtk,
# tanpa outlier >4 kata/dtk; dua catatan: P5 S2 "Dia berenang tegak dan
# lambat — ..." 3,84 kata/dtk — cepat tapi di bawah 4,0, batas benar;
# P6 S2 "Kamu pernah lihat kuda laut asli?" 1,75 kata/dtk — CTA dibaca
# pelan dengan sengaja, bukan batas salah).
#   P1 0.000-4.062      (jeda akhir 4.062-4.889, 0,83 dtk)
#   P2 4.889-24.320     (jeda akhir 24.320-24.860, 0,54 dtk)
#   P3 24.860-44.578    (jeda akhir 44.578-45.188, 0,61 dtk)
#   P4 45.188-60.034    (jeda akhir 60.034-60.781, 0,75 dtk)
#   P5 60.781-83.200    (jeda akhir 83.200-83.655, 0,46 dtk)
#   P6 83.655-95.020    (VO berakhir 95,28; bicara terakhir sampai 95,02)
# Cek kalimat di dalam paragraf (tempo kalimat kata/dtk):
#   P2: S1 seg 1 (2,88) | S2 seg 2-5 (2,26) | S3 seg 6-7 (2,52)
#   P3: S1 seg 8 (2,49) | S2 seg 9-11 (2,73) | S3 seg 12-14 (2,62) |
#       S4 seg 15 (3,10)
#   P4: S1 seg 16-17 (2,63) | S2 seg 18-20 (2,91) | S3 seg 21 (2,23)
#   P5: S1 seg 22-23 (2,70) | S2 seg 24-25 (3,84) | S3 seg 26-29 (2,74) |
#       S4 seg 30-32 (3,72)
#   P6: S1 seg 33-35 (2,31) | S2 seg 36-37 (1,75)
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk):
#   S1->S2: jeda 4.062-4.889 -> 4.476 -> 134. S1 = hook P1 (V3) murni.
#   S2->S3: jeda 24.320-24.860 -> 24.590 -> 738. S2 = kelahiran: kantung,
#           kontraksi, ratusan anak menyembur, sampai seribu anak.
#   S3->S4: jeda 44.578-45.188 -> 44.883 -> 1346. S3 = kantung mirip
#           plasenta: oksigen, CO2, lemak, kalsium, garam.
#   S4->S5: jeda 60.034-60.781 -> 60.408 -> 1812. S4 = 2-4 minggu, <0,5%
#           selamat, 5 dari 1000, dimakan predator / terseret arus.
#   S5->S6: jeda 83.200-83.655 -> 83.428 -> 2503. S5 = ikan kebalik-balik:
#           tegak + lambat, mata bunglon, ekor, tanpa perut, setia 1 musim.
#   S6->outro: VO berakhir 95.020; outro tampil penuh 95.44 dtk -> 2863
talk = [[0.0, 4.062], [4.889, 24.32], [24.86, 44.578],
        [45.188, 60.034], [60.781, 83.2], [83.655, 95.02]]
words = [8, 42, 45, 34, 60, 21]

# --- audit tempo ---
with open('vo-silence.txt') as fh:
    lines = fh.read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert 1.9 <= tempo <= 3.8, f'P{i+1} tempo outlier!'

def fmid(a, b):
    return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(4.062, 4.889), fmid(24.32, 24.86), fmid(44.578, 45.188),
        fmid(60.034, 60.781), fmid(83.2, 83.655), int((95.02 + 0.42) * FPS + 0.5)]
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
