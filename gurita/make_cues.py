import json, re
FPS = 30
# Gurita — naskah TERKUNCI user 5 Des 15:31 (209 kata, hook V2).
# VO: vo.wav, 86,33 dtk. Peta bicara dari silencedetect -40dB (vo-silence.txt).
# Kata per paragraf (naskah terkunci, em dash dihitung 1 kata): [10, 46, 42, 43, 48, 20] = 209
#
# Pemetaan paragraf -> segmen bicara. Dipilih dengan pencarian partisi atas
# 42 segmen bicara + cek kalimat (semua tempo kalimat 2,15-3,68 kata/dtk,
# kecuali SATU outlier: P3 S4 "Darah kita diangkut besi." 4,22 kata/dtk —
# kalimat 4 kata yang pendek dan tajam; alternatifnya (P3 12-22) malah
# menaruh kalimat koreksi "sembilan otak" 11 kata di 4,29 kata/dtk, lebih
# buruk. Batas P3/P4 diputuskan di jeda 39,778-40,5 (0,722 dtk).
#   P1 0.000-4.495      (jeda akhir 4.495-4.869, 0,37 dtk)
#   P2 4.869-22.445     (jeda akhir 22.445-23.441, 1,00 dtk — terpanjang)
#   P3 23.441-39.778    (jeda akhir 39.778-40.500, 0,72 dtk)
#   P4 40.500-57.425    (jeda akhir 57.425-58.188, 0,76 dtk)
#   P5 58.188-77.103    (jeda akhir 77.103-77.345, 0,24 dtk)
#   P6 77.345-86.030    (VO berakhir 86,33; bicara terakhir sampai 86,03)
# Cek kalimat di dalam paragraf (tempo kalimat kata/dtk):
#   P2: S1 seg 3 (3,44) | S2 seg 4-5 (3,39) | S3 seg 6-8 (3,06) |
#       S4 seg 9 (3,33) | S5 seg 10-11 (3,23)
#   P3: S1 seg 12 (3,02) | S2 seg 13-15 (3,44) | S3 seg 16-17 (3,39) |
#       S4 seg 18 (4,22 — outlier, lihat atas) | S5 seg 19-21 (3,02)
#   P4: S1 seg 22-23 (2,68) | S2 seg 24-25 (3,07) | S3 seg 26-27 (3,13) |
#       S4 seg 28-29 (3,32)
#   P5: S1 seg 30 (2,15) | S2 seg 31 (2,94) | S3 seg 32 (2,97) |
#       S4 seg 33-34 (2,48) | S5 seg 35-36 (3,68)
#   P6: S1 seg 37-39 (3,22) | S2 seg 40-41 (2,19)
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk):
#   S1->S2: jeda 4.495-4.869 -> 4.682 -> 140. S1 = hook P1 (V2) murni.
#   S2->S3: jeda 22.445-23.441 -> 22.943 -> 688. S2 = menghilang di karang:
#           santai, 200 ms, warna+pola+tekstur, kantung pigmen, buta warna.
#   S3->S4: jeda 39.778-40.500 -> 40.139 -> 1204. S3 = 3 jantung, darah
#           biru tembaga, jantung berhenti saat menyembur.
#   S4->S5: jeda 57.425-58.188 -> 57.807 -> 1734. S4 = "sembilan otak":
#           singkatan, gugus saraf lengan, 500 juta neuron, mengecap.
#   S5->S6: jeda 77.103-77.345 -> 77.224 -> 2317. S5 = pintar: toples,
#           Inky kabur lewat selokan, paruh, umur 1-2 tahun.
#   S6->outro: VO berakhir 86.030; outro tampil penuh 86.45 dtk -> 2594
talk = [[0.0, 4.495], [4.869, 22.445], [23.441, 39.778],
        [40.5, 57.425], [58.188, 77.103], [77.345, 86.03]]
words = [10, 46, 42, 43, 48, 20]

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
cuts = [fmid(4.495, 4.869), fmid(22.445, 23.441), fmid(39.778, 40.5),
        fmid(57.425, 58.188), fmid(77.103, 77.345), int((86.03 + 0.42) * FPS + 0.5)]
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
