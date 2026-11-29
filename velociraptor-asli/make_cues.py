import json, re
FPS = 30
# Velociraptor Aslinya — naskah TERKUNCI user 29 Nov 11:21 WIB
# (VO dikirim 11:20, adopsi teks final apa adanya; transkrip otomatis diabaikan —
#  "2021" di transkrip adalah salah baca dari "dua ribu tujuh" di naskah).
# VO: Generated_Audio_November_29__2026_-_11_20AM.wav -> vo.wav, 95,54 dtk.
# Peta bicara dari silencedetect -40dB (public/silencedetect.txt).
# Kata per paragraf (naskah terkunci, tanpa em dash): [21, 38, 35, 42, 39, 34] = 209
# P6 dihitung 41 di audit tempo (34 kata naskah + 7 kata sign-off
# "Aku Kejap, sampai jumpa di video berikutnya!" — konvensi sama seperti
# Venus / Mars Magnet: sign-off masuk segmen bicara terakhir).
#
# Pemetaan paragraf -> segmen bicara (batas dipilih dari jeda TERPANJANG yang
# membuat tempo tiap paragraf masuk 2,0-3,5 kata/dtk; outlier >4 = batas salah).
#   P1 0.0000-9.6798     (jeda akhir 9.6798-10.8551, 1,18 dtk)
#   P2 10.8551-29.5053   (jeda akhir 29.5053-30.2470, 0,74 dtk)
#   P3 30.2470-44.3721   (jeda akhir 44.3721-45.2484, 0,88 dtk)
#   P4 45.2484-59.1018   (jeda akhir 59.1018-59.8836, 0,78 dtk)
#   P5 59.8836-75.1487   (jeda akhir 75.1487-75.5299, 0,38 dtk — SEMPIT,
#                          lebih pendek dari transisi 12f=0,40 dtk; potongan
#                          tetap di titik tengah jeda karena jeda berikutnya
#                          (78,05) sudah di tengah kalimat P6)
#   P6 75.5299-95.2339   (VO berakhir 95,54; bicara terakhir sampai 95,23)
# Batas kalimat di dalam paragraf (dari jeda internal silencedetect):
#   P1: S1 berakhir ~4.287 ("...hampir dua meter dan berburu berkelompok."),
#       S2 4.822-7.299 ("Raptor aslinya? Tingginya setengah meter —"),
#       S3 7.719-9.680 ("dan kemungkinan besar berburu sendirian.").
#   P2: S1 berakhir ~12.474 ("...di gurun Mongolia yang kering dan berbatu,"),
#       S2 12.764-15.044 ("Velociraptor mongoliensis kemungkinan besar
#       berburu sendirian."), S3 15.427-19.246 ("Salah satu mangsanya,
#       Protoceratops, dinosaurus bertanduk seukuran domba —"),
#       S4 19.753-29.505 ("dan satu fosil terkenal merekam keduanya terkunci
#       dalam pertarungan sampai mati.").
#   P3: S1 berakhir ~31.824 ("Senjata utamanya bukan gigi, tapi cakar sabit
#       di jari kedua kakinya."), S2 32.257-34.252 ("Dulu dikira pisau untuk
#       merobek mangsa —"), S3 34.859-36.642 ("riset terbaru bilang fungsinya
#       lebih seperti jangkar:"), S4 37.116-44.372 ("menancap dan menahan
#       mangsa sambil dimakan hidup-hidup, seperti elang masa kini.").
#   P4: S1 berakhir ~48.771 ("Lalu kenapa yang kita ingat justru monster
#       bersisik setinggi manusia?"), S2 49.511-50.728 ("Karena Jurassic
#       Park."), S3 51.177-54.089 ("Raptor di film itu dimodelkan dari
#       Deinonychus —"), S4 54.453-59.102 ("sepupunya yang jauh lebih besar,
#       hidup tiga puluh juta tahun lebih dulu, di Amerika Utara.
#       Velociraptor aslinya cuma setengah meter di pinggul.").
#   P5: S1 berakhir ~62.559 ("Bukti bulunya baru ketemu tahun dua ribu
#       tujuh:"), S2 63.255-65.587 ("enam tonjolan kecil di tulang lengan
#       fosil, tempat bulu besar menancap —"), S3 66.170-69.884 ("persis
#       seperti di sayap burung sekarang."), S4 70.393-75.149 ("Bulunya
#       bukan buat terbang, lengannya terlalu pendek, tapi buat
#       menghangatkan tubuh dan memamerkan diri.").
#   P6: S1 berakhir ~78.054 ("Jadi Velociraptor bukan monster film."),
#       S2 78.720-81.241 ("Dia predator kecil berbulu yang lincah —"),
#       S3 81.593-83.609 ("dan mungkin justru itu yang bikin dia
#       menakutkan:"), S4 84.193-86.457 ("pemburu lima belas kilogram
#       seukuran kalkun, dengan cakar sabit,"), S5 86.990-89.432 ("yang
#       tidak pernah kamu lihat datang."), sign-off 89.619-95.234
#       ("Aku Kejap, sampai jumpa di video berikutnya!").
#
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk
# harus muat di dalam jeda; pengecualian S5->S6, lihat catatan di atas).
#   S1->S2: jeda 9.6798-10.8551 -> 10.27 -> 308. S1 = hook P1 (V3) murni.
#   S2->S3: jeda 29.5053-30.2470 -> 29.88 -> 896. S2 = AKSI: fosil Fighting
#           Dinosaurs (Velociraptor vs Protoceratops terkunci bertarung).
#   S3->S4: jeda 44.3721-45.2484 -> 44.81 -> 1344. S3 = cakar sabit P3
#           (pisau lama vs jangkar baru + elang masa kini).
#   S4->S5: jeda 59.1018-59.8836 -> 59.49 -> 1785. S4 = Jurassic Park P4
#           (film vs asli: Deinonychus + skala 1,8 m vs 0,5 m).
#   S5->S6: jeda 75.1487-75.5299 -> 75.34 -> 2260. S5 = bukti bulu P5
#           (quill knobs 2007 + sayap burung).
#   S6->outro: VO berakhir 95.23; outro tampil penuh 95.65 dtk -> 2870
talk = [[0.0, 9.679833], [10.855125, 29.505333], [30.247, 44.372125],
        [45.248375, 59.101792], [59.883625, 75.148708], [75.529917, 95.233875]]
words = [21, 38, 35, 42, 39, 41]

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
    assert 2.0 <= tempo <= 3.5, f'P{i+1} tempo outlier!'

def fmid(a, b):
    return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(9.679833, 10.855125), fmid(29.505333, 30.247), fmid(44.372125, 45.248375),
        fmid(59.101792, 59.883625), fmid(75.148708, 75.529917), int((95.233875 + 0.42) * FPS + 0.5)]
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
