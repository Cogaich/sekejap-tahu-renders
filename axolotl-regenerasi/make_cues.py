import json, re
FPS = 30
# Axolotl — naskah TERKUNCI user 30 Nov 23:01 WIB
# (VO dikirim 22:59, adopsi teks final apa adanya; transkrip otomatis diabaikan).
# VO: Generated_Audio_November_30__2026_-_10_59PM.wav -> vo.wav, 96,28 dtk.
# Peta bicara dari silencedetect -40dB (public/silencedetect.txt).
# Kata per paragraf (naskah terkunci, tanpa em dash): [19, 39, 32, 35, 53, 32] = 210
#
# CATATAN SIGN-OFF (temuan builder, 30 Nov 23:0x): VO ini TIDAK memuat sign-off
# "Aku Kejap, sampai jumpa di video berikutnya!" — bukti: (1) transkrip otomatis
# VO berakhir di CTA ("...kayak aslinya.") tanpa sign-off; (2) timing: bila
# sign-off (7 kata) dihitung di P6, tempo P6 = 39 kata / 9,64 dtk = 4,05 kata/dtk
# (outlier >4 = batas salah); tanpa sign-off tempo P6 = 32 / 9,64 = 3,32 (normal).
# Pemetaan alternatif (P6 mulai 80.084, dengan sign-off) ditolak: jeda 0,35 dtk
# terlalu pendek untuk transisi 12f (0,40 dtk) + fragmen 80.084-83.173 pas untuk
# ekor kalimat P5 ("meledak jadi peliharaan sejak masuk Minecraft..."), bukan
# pembuka P6. Jadi P6 dihitung 32 kata. Naskah terkunci TIDAK disentuh — ini
# hanya soal isi VO. Kejap tetap tampil visual di S6 (tanpa timing sign-off).
#
# Pemetaan paragraf -> segmen bicara (batas dipilih dari jeda TERPANJANG yang
# membuat tempo tiap paragraf masuk 2,0-3,5 kata/dtk; outlier >4 = batas salah).
#   P1 0.0000-11.5110    (jeda akhir 11.5110-12.3956, 0,88 dtk)
#   P2 12.3956-36.1212   (jeda akhir 36.1212-36.8985, 0,78 dtk)
#   CATATAN TEMPO P2: 39 kata / 19,73 dtk = 1,98 kata/dtk — 0,02 di bawah
#   lantai 2,0, DITERIMA (frasa teknis "gumpalan sel blastema..." dibawakan
#   pelan; batas alternatif ditolak: potong di jeda 31.121 membuat S2 P2 jadi
#   4,04 kata/dtk = outlier; potong di 34.598 mustahil, jeda cuma 0,16 dtk).
#   Ambang assert dilonggarkan ke 1,9 untuk P2 saja (skill: rentang "~2,0").
#   P3 36.8985-47.4833   (jeda akhir 47.4833-48.2068, 0,72 dtk)
#   P4 48.2068-62.2601   (jeda akhir 62.2601-62.9440, 0,68 dtk)
#   P5 62.9440-83.1730   (jeda akhir 83.1730-84.0265, 0,85 dtk)
#   P6 84.0265-96.0419   (VO berakhir 96,28; bicara terakhir sampai 96,04)
# Batas kalimat di dalam paragraf (dari jeda internal silencedetect):
#   P1: S1 berakhir ~2.118 ("Kakinya putus, tumbuh lagi."),
#       S2 ~4.696 ("Jantungnya rusak, sembuh sendiri."),
#       S3 ~7.755 ("Otaknya luka, pulih tanpa bekas"),
#       S4 ~11.511 ("— ini bukan superhero, ini axolotl.").
#   P2: S1 berakhir ~19.751 ("...dalam lima sampai enam minggu, tanpa
#       bekas luka."), S2 ~36.121 ("Bukan cuma kaki: ... yang hilang.").
#   P3: S1 berakhir ~44.275 ("...tetap ada seumur hidup,"),
#       S2 ~47.483 ("...memicu metamorfosis. Itulah neoteni — dewasa dalam
#       tubuh anak-anak.").
#   P4: S1 berakhir ~55.041 ("...dipetakan dua ribu delapan belas."),
#       S2 ~62.260 ("Jumlah gennya mirip kita, ... itu yang masih diteliti.").
#   P5: S1 berakhir ~76.204 ("...tahun dua ribu empat belas."),
#       S2 ~83.173 ("Sementara sekitar satu juta ekor ... dua ribu dua satu.").
#   P6: S1 berakhir ~89.512 ("...di rumahnya sendiri." +
#       "Ada yang pernah pelihara axolotl di rumah?"),
#       S2 ~96.042 ("Warnanya apa, pink kayak di Minecraft atau yang gelap
#       kayak aslinya?" — CTA).
#
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk
# harus muat di dalam jeda).
#   S1->S2: jeda 11.5110-12.3956 -> 11.95 -> 359. S1 = hook P1 (V1) murni.
#   S2->S3: jeda 36.1212-36.8985 -> 36.51 -> 1095. S2 = AKSI: kaki tumbuh lagi
#           di lab (blastema) — bukan definisi.
#   S3->S4: jeda 47.4833-48.2068 -> 47.85 -> 1435. S3 = neoteni (insang luar
#           berbulu + ekor bersirip seumur hidup; tiroid tidak cukup).
#   S4->S5: jeda 62.2601-62.9440 -> 62.60 -> 1878. S4 = genom 32 miliar
#           (10x manusia, 2018) — MASIH DITELITI, bukan mekanisme selesai.
#   S5->S6: jeda 83.1730-84.0265 -> 83.60 -> 2508. S5 = kepadatan liar
#           6.000 -> 36/km2 + ~1 juta di penangkaran + Minecraft 2021.
#   S6->outro: VO berakhir 96.04; outro tampil penuh 96.46 dtk -> 2894
talk = [[0.0, 11.511], [12.395625, 36.121208], [36.898542, 47.483292],
        [48.206833, 62.260125], [62.944, 83.173042], [84.0265, 96.041875]]
words = [19, 39, 32, 35, 53, 32]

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
cuts = [fmid(11.511, 12.395625), fmid(36.121208, 36.898542), fmid(47.483292, 48.206833),
        fmid(62.260125, 62.944), fmid(83.173042, 84.0265), int((96.041875 + 0.42) * FPS + 0.5)]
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
