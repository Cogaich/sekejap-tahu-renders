import json, re
FPS = 30
# Layang-layang Jupiter-Mars — naskah TERKUNCI user 1 Des 21:38 WIB
# (VO dikirim 21:38, adopsi teks final apa adanya; transkrip otomatis diabaikan).
# VO: Generated_Audio_December_01__2026_-_9_38PM.wav -> vo.wav, 86,18 dtk.
# Peta bicara dari silencedetect -40dB (public/silencedetect.txt).
# Kata per paragraf (naskah terkunci, tanpa em dash): [18, 38, 39, 41, 36, 31] = 203
#
# Pemetaan paragraf -> segmen bicara (batas dipilih dari jeda TERPANJANG yang
# membuat tempo tiap paragraf masuk 2,0-3,5 kata/dtk; outlier >4 = batas salah).
#   P1 0.0000-7.3070    (jeda akhir 7.3070-8.2590, 0,95 dtk)
#   P2 8.2590-22.0360   (jeda akhir 22.0360-22.8700, 0,83 dtk)
#   P3 22.8700-39.7870  (jeda akhir 39.7870-40.6360, 0,85 dtk)
#   P4 40.6360-56.9500  (jeda akhir 56.9500-58.1780, 1,23 dtk)
#   P5 58.1780-72.3840  (jeda akhir 72.3840-73.2100, 0,83 dtk)
#   P6 73.2100-85.8720  (VO berakhir 86,18; bicara terakhir sampai 85,87)
# Batas kalimat di dalam paragraf (dari jeda internal silencedetect):
#   P1: S1 berakhir ~3.794 ("Jam empat subuh besok, empat titik cahaya
#       membentuk layang-layang."), S2 ~7.307 ("Yang paling terang — planet
#       terbesar di tata surya.").
#   P2: S1 berakhir ~10.320 ("Besok subuh, dongak ke langit timur laut."),
#       S2 ~16.603 ("...lebih kecil dari sekepal tangan."),
#       S3 ~22.036 ("...Mars yang kemerahan.").
#   P3: S1 berakhir ~28.625 ("...sebelas kali lebih terang dari Mars."),
#       S2 ~32.602 ("...yang bikin dia ketahuan."),
#       S3 ~39.787 ("...bintang ganda keemasan.").
#   P4: S1 berakhir ~52.104 ("...Algieba seratus tiga puluh tahun."),
#       S2 ~56.950 ("...kebetulan sejajar.").
#   P5: S1 berakhir ~64.410 ("...layang-layangnya bubar."),
#       S2 ~68.718 ("...nggak perlu teleskop."),
#       S3 ~72.384 ("...ngumpul di sekitarnya.").
#   P6: S1 berakhir ~80.876 ("...kurang dari sekepal tangan."),
#       S2 ~85.872 ("Besok subuh, Kamu bakal bangun ... ? Komen ya." — CTA).
#
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk
# harus muat di dalam jeda; semua jeda antar paragraf 0,83-1,23 dtk).
#   S1->S2: jeda 7.3070-8.2590 -> 7.783 -> 233. S1 = hook P1 (V3) murni.
#   S2->S3: jeda 22.0360-22.8700 -> 22.453 -> 674. S2 = AKSI: dongak ke langit,
#           empat titik + garis layang-layang + ukuran sekepal tangan.
#   S3->S4: jeda 39.7870-40.6360 -> 40.211 -> 1206. S3 = pemeran: Jupiter
#           paling terang (11x Mars), Regulus + Algieba.
#   S4->S5: jeda 56.9500-58.1780 -> 57.564 -> 1727. S4 = jarak/waktu cahaya
#           (42 mnt / 10 mnt / 79 thn / 130 thn) — kebetulan sejajar.
#   S5->S6: jeda 72.3840-73.2100 -> 72.797 -> 2184. S5 = urgensi: cuma 2 subuh
#           (2-3 Des), mata telanjang cukup, cari titik paling terang.
#   S6->outro: VO berakhir 85.872; outro tampil penuh 86.29 dtk -> 2589
talk = [[0.0, 7.307], [8.259, 22.036], [22.870, 39.787],
        [40.636, 56.950], [58.178, 72.384], [73.210, 85.872]]
words = [18, 38, 39, 41, 36, 31]

# --- audit tempo: baca jeda dari silencedetect.txt, hitung detik bicara aktif ---
with open('public/silencedetect.txt') as fh:
    lines = fh.read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert 1.9 <= tempo <= 3.5, f'P{i+1} tempo outlier!'

def fmid(a, b):
    return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(7.307, 8.259), fmid(22.036, 22.870), fmid(39.787, 40.636),
        fmid(56.950, 58.178), fmid(72.384, 73.210), int((85.872 + 0.42) * FPS + 0.5)]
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
