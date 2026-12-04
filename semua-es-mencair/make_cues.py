import json, re
FPS = 30
# Semua Es Mencair — naskah TERKUNCI user 3 Des 23:19 (210 kata, hook V1).
# VO: Generated_Audio_December_03__2026_-_11_28PM.wav -> vo.wav, 87,66 dtk.
# Peta bicara dari silencedetect -40dB (vo-silence.txt) + ekor -50dB
# (bicara terakhir berakhir 87.471, bukan 86.161 — jeda 86.165-86.494 adalah
# napas di dalam kalimat terakhir, ekor "bawah" 86.494-87.471 di bawah -40dB).
# Kata per paragraf (naskah terkunci, tanpa em dash): [13, 42, 44, 40, 41, 30] = 210
#
# Pemetaan paragraf -> segmen bicara (batas dipilih dari jeda TERPANJANG yang
# membuat tempo tiap paragraf masuk 2,0-3,5 kata/dtk; outlier >4 = batas salah).
#   P1 0.0000-6.3762    (jeda akhir 6.3762-6.9843, 0,61 dtk)
#   P2 6.9843-26.7481   (jeda akhir 26.7481-27.2626, 0,51 dtk)
#   P3 27.2626-43.9379  (jeda akhir 43.9379-44.2004, 0,26 dtk)
#   P4 44.2004-60.7158  (jeda akhir 60.7158-61.3005, 0,58 dtk)
#   P5 61.3005-77.3720  (jeda akhir 77.3720-77.9536, 0,58 dtk)
#   P6 77.9536-87.4711  (VO berakhir 87,66; bicara terakhir sampai 87,47)
# Batas kalimat di dalam paragraf (dari jeda internal silencedetect):
#   P1: S1 berakhir ~0.693 ("Sekitar tujuh puluh meter."),
#       S2 ~6.376 ("...semua es di Bumi mencair.").
#   P2: S1 berakhir ~13.233 ("...lima puluh delapan meter kenaikan laut."),
#       S2 ~17.344 ("...gletser gunung setengah meter."),
#       S3 ~26.748 ("...tidak menambah apa-apa.").
#   P3: S1 berakhir ~31.840 ("...di planet ini tenggelam."),
#       S2 ~36.760 ("...di bawah tujuh puluh meter.") — 3,98 kata/dtk:
#         daftar kota dibaca cepat, masih <4, diterima.
#       S3 ~43.938 ("...tapi Jakarta tenggelam.").
#   P4: S1 berakhir ~53.497 ("...dalam sepuluh ribu tahun."),
#       S2 ~60.716 ("...sejak 1993." — "1993" diucapkan ~5 kata, tempo
#         lisan ~3,58, bukan 2,44 hitungan kata tertulis).
#   P5: S1 berakhir ~66.572 ("...terpapar banjir pesisir."),
#       S2 ~72.931 ("...gravitasi esnya melemah."),
#       S3 ~77.372 ("...naik lebih dari rata-rata.").
#   P6: S1 berakhir ~83.815 ("...yang sudah ada di Bumi."),
#       S2 ~87.471 ("...terus komen di bawah.") — 4,71 kata/dtk: kalimat
#         penutup CTA dibaca cepat oleh TTS (bukan batas salah — tempo
#         paragraf P6 3,62 masih <4; beat visual dijangkar ke waktu ukur,
#         bukan ke tempo).
#
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk
# harus muat di dalam jeda; jeda antar paragraf 0,26-0,61 dtk — jeda P3->P4
# hanya 0,26 dtk, transisi 12f (0,40 dtk) MELAMPAU jeda 0,14 dtk ke dalam
# bicara; diterima karena fade 12f di atas jeda+napas tidak memotong kata —
# potongan di tengah jeda, bukan di tengah kata).
#   S1->S2: jeda 6.3762-6.9843 -> 6.680 -> 200. S1 = hook P1 (V1) murni.
#   S2->S3: jeda 26.7481-27.2626 -> 27.006 -> 810. S2 = inventaris es:
#           90% Antartika, 58/7/0,5 m, es darat vs es laut.
#   S3->S4: jeda 43.9379-44.2004 -> 44.069 -> 1322. S3 = kota tenggelam:
#           5 kota di bawah 70 m, pantai utara Jawa, Bandung vs Jakarta.
#   S4->S5: jeda 60.7158-61.3005 -> 61.009 -> 1830. S4 = skala waktu:
#           bukan besok, 10.000 tahun, 3,6 mm/tahun, 2x sejak 1993.
#   S5->S6: jeda 77.3720-77.9536 -> 77.663 -> 2330. S5 = 6 juta orang/cm,
#           laut tidak merata, sidik jari gravitasi, Indonesia.
#   S6->outro: VO berakhir 87.471; outro tampil penuh 87.89 dtk -> 2637
talk = [[0.0, 6.376], [6.984, 26.748], [27.263, 43.938],
        [44.200, 60.716], [61.301, 77.372], [77.954, 87.471]]
words = [13, 42, 44, 40, 41, 30]

# --- audit tempo: baca jeda dari vo-silence.txt, hitung detik bicara aktif ---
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
cuts = [fmid(6.376, 6.984), fmid(26.748, 27.263), fmid(43.938, 44.200),
        fmid(60.716, 61.301), fmid(77.372, 77.954), int((87.471 + 0.42) * FPS + 0.5)]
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
