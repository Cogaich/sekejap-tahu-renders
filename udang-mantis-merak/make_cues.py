import json, re
FPS = 30
# Udang Mantis Merak — naskah TERKUNCI user 4 Des 22:00 (210 kata, hook V2).
# VO: vo.wav, 92,47 dtk. Peta bicara dari silencedetect -40dB (vo-silence.txt).
# Kata per paragraf (naskah terkunci, em dash dihitung 1 kata): [10, 49, 41, 38, 44, 26] = 210
#
# Pemetaan paragraf -> segmen bicara. Dipilih dengan pencarian partisi atas
# 42 segmen bicara: kandidat terbaik memberi tempo paragraf 2,56-3,21 kata/dtk
# (tanpa outlier) DAN jeda antar paragraf terpanjang (0,42-0,74 dtk).
# Cek kalimat di dalam paragraf (semua tempo kalimat 2,2-3,7 kata/dtk):
#   P2: S1 seg 1-3 (2,18) | S2 seg 4-8 (2,30) | S3 seg 9-10 (2,77) | S4 seg 11 (3,73)
#   P3: S1 seg 12 (2,49) | S2 seg 13-21 (2,69) | S3 seg 22-23 (3,43)
#   P4: S1 seg 24-26 (2,63) | S2 seg 27-28 (2,60) | S3 seg 29-31 (2,64)
#   P5: S1 seg 32-33 (3,25) | S2 seg 34-35 (2,46) | S3 seg 36-38 (2,64)
#   P6: S1 seg 39-40 (3,16) | S2 seg 41 (3,57)
#   P1 0.0000-3.4287    (jeda akhir 3.4287-3.6894, 0,26 dtk)
#   P2 3.6894-26.9223   (jeda akhir 26.9223-27.3391, 0,42 dtk)
#   P3 27.3391-47.4194  (jeda akhir 47.4194-48.0224, 0,60 dtk)
#   P4 48.0224-65.6197  (jeda akhir 65.6197-66.3625, 0,74 dtk)
#   P5 66.3625-82.6583  (jeda akhir 82.6583-83.2223, 0,56 dtk)
#   P6 83.2223-92.2536  (VO berakhir 92,47; bicara terakhir sampai 92,25)
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk):
#   S1->S2: jeda 3.4287-3.6894 -> 3.559 -> 107. S1 = hook P1 (V2) murni.
#   S2->S3: jeda 26.9223-27.3391 -> 27.131 -> 814. S2 = pukulan 83 km/jam,
#           10.400 g, pegas, 1.501 N.
#   S3->S4: jeda 47.4194-48.0224 -> 47.721 -> 1432. S3 = satu pukulan dua
#           hantaman: gelembung uap, gelombang kejut, kilat, panas.
#   S4->S5: jeda 65.6197-66.3625 -> 65.992 -> 1980. S4 = mata: 12 reseptor,
#           UV + polarisasi, mata bergerak sendiri, ukur jarak sendiri.
#   S5->S6: jeda 82.6583-83.2223 -> 82.940 -> 2488. S5 = habitat terumbu +
#           ronggeng di pasar Rp35-120 ribu/kg, "cuma lauk".
#   S6->outro: VO berakhir 92.254; outro tampil penuh 92.67 dtk -> 2780
talk = [[0.0, 3.429], [3.689, 26.922], [27.339, 47.419],
        [48.022, 65.620], [66.363, 82.658], [83.222, 92.254]]
words = [10, 49, 41, 38, 43, 26]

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
cuts = [fmid(3.429, 3.689), fmid(26.922, 27.339), fmid(47.419, 48.022),
        fmid(65.620, 66.363), fmid(82.658, 83.222), int((92.254 + 0.42) * FPS + 0.5)]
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
