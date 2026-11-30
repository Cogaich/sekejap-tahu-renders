import json, re
FPS = 30
# Rafflesia arnoldii — naskah TERKUNCI user 29 Nov 23:21 WIB
# (VO dikirim 23:19, adopsi teks final apa adanya; transkrip otomatis diabaikan).
# VO: Generated_Audio_November_29__2026_-_11_19PM.wav -> vo.wav, 94,69 dtk.
# Peta bicara dari silencedetect -40dB (public/silencedetect.txt).
# Kata per paragraf (naskah terkunci, tanpa em dash): [20, 32, 37, 44, 41, 36] = 210
# P6 dihitung 43 di audit tempo (36 kata naskah + 7 kata sign-off
# "Aku Kejap, sampai jumpa di video berikutnya!" — konvensi sama seperti
# Venus / Mars Magnet / Velociraptor: sign-off masuk segmen bicara terakhir).
#
# Pemetaan paragraf -> segmen bicara (batas dipilih dari jeda TERPANJANG yang
# membuat tempo tiap paragraf masuk 2,0-3,5 kata/dtk; outlier >4 = batas salah).
#   P1 0.0000-8.8291     (jeda akhir 8.8291-9.9079, 1,08 dtk)
#   P2 9.9079-24.2858    (jeda akhir 24.2858-25.3088, 1,02 dtk)
#   P3 25.3088-41.0673   (jeda akhir 41.0673-41.9519, 0,88 dtk)
#   P4 41.9519-58.9037   (jeda akhir 58.9037-60.1476, 1,24 dtk — jeda ganda)
#   P5 60.1476-75.4982   (jeda akhir 75.4982-76.5132, 1,02 dtk)
#   P6 76.5132-94.4230   (VO berakhir 94,69; bicara terakhir sampai 94,42)
# CATATAN: jeda 66.2697-67.1876 (0,92 dtk) adalah jeda ANTAR KALIMAT di dalam P5
# ("...lumer jadi bubur." | "Bunga ini ditemukan tahun delapan belas delapan
# belas...") — BUKAN batas P4/P5. Bukti: bila P4 dipotong di 66.27, tempo P5
# jadi 5,67 kata/dtk (outlier); potongan di 58.90 memberi P4 3,07 dan P5 3,22.
# Batas kalimat di dalam paragraf (dari jeda internal silencedetect):
#   P1: S1 berakhir ~2.518 ("Seratus sebelas sentimeter."),
#       S2 2.518-4.278 ("Segitu lebar satu bunga, lebih lebar dari ban mobil —"),
#       S3 4.278-8.829 ("dan dia tidak punya daun, batang, atau akar.").
#   P2: S1 berakhir ~11.357 ("Di hutan hujan Sumatra,"),
#       S2 11.357-14.131 ("Rafflesia arnoldii hidup nyaris tak terlihat."),
#       S3 14.702-15.203 ("Dia parasit, tanpa daun, tanpa batang, tanpa akar —"),
#       S4 15.742-24.286 ("dan seluruh hidupnya bersembunyi di dalam sulur
#       Tetrastigma, mengisap air dan makanan dari inangnya.").
#   P3: S1 berakhir ~27.320 ("Yang muncul cuma kuncupnya:"),
#       S2 27.320-31.170 ("membengkak pelan selama sembilan sampai sepuluh
#       bulan sampai segede kubis,"), S3 31.798-36.225 ("lalu mekar jadi lima
#       kelopak tebal berwarna merah-oranye berbintik putih,"),
#       S4 36.688-41.067 ("dengan mangkuk besar di tengahnya yang hampir
#       cukup besar buat bayi merangkak masuk.").
#   P4: S1 berakhir ~43.599 ("Tapi jangan dekati hidungmu:"),
#       S2 43.815-45.506 ("bunganya bau daging busuk."),
#       S3 46.077-48.214 ("Senyawa belerang di dalamnya meniru bangkai,"),
#       S4 48.732-51.543 ("dan lalat bangkai yang tertipu datang
#       berbondong-bondong —"), S5 52.093-58.904 ("tanpa sadar mereka membawa
#       serbuk sari itu dari bunga jantan ke bunga betina, yang harus mekar
#       di waktu yang sama dan tempat berdekatan.").
#   P5: S1 berakhir ~64.311 ("Setelah menunggu hampir setahun,"),
#       S2 64.311-66.270 ("mekarnya cuma bertahan tiga sampai tujuh hari —"),
#       S3 67.188-69.892 ("lalu menghitam dan lumer jadi bubur."),
#       S4 70.316-75.498 ("Bunga ini ditemukan tahun delapan belas delapan
#       belas di Bengkulu dan dinamai dari Raffles dan Arnold, dan sampai
#       hari ini tidak pernah berhasil dibudidayakan.").
#   P6: S1 berakhir ~80.512 ("Jadi bunga tunggal terbesar di dunia ini bukan
#       cuma soal besar:"), S2 80.512-82.056 ("rekornya seratus sebelas
#       sentimeter,"), S3 82.555-84.459 ("beratnya bisa sampai sebelas
#       kilogram,"), S4 85.011-86.416 ("tanpa daun tanpa akar, dan baunya
#       seperti kematian."), S5 86.919-91.477 ("Kadang, yang paling aneh
#       justru yang paling Indonesia."), sign-off 92.338-94.423
#       ("Aku Kejap, sampai jumpa di video berikutnya!").
#
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk
# harus muat di dalam jeda).
#   S1->S2: jeda 8.8291-9.9079 -> 9.37 -> 281. S1 = hook P1 (V1) murni.
#   S2->S3: jeda 24.2858-25.3088 -> 24.80 -> 744. S2 = AKSI: parasit
#           bersembunyi di sulur Tetrastigma (tak terlihat, mengisap inang).
#   S3->S4: jeda 41.0673-41.9519 -> 41.51 -> 1245. S3 = kuncup membengkak
#           9-10 bulan -> mekar 5 kelopak + mangkuk (bayi merangkak masuk).
#   S4->S5: jeda 58.9037-60.1476 -> 59.53 -> 1786. S4 = bau bangkai P4
#           (senyawa belerang + lalat tertipu bawa serbuk sari).
#   S5->S6: jeda 75.4982-76.5132 -> 76.01 -> 2280. S5 = jam mekar P5
#           (3-7 hari -> hitam lumer; 1818 Bengkulu, Raffles + Arnold).
#   S6->outro: VO berakhir 94.42; outro tampil penuh 94.84 dtk -> 2845
talk = [[0.0, 8.829125], [9.907917, 24.285833], [25.30875, 41.067292],
        [41.951917, 58.903667], [60.147583, 75.498167], [76.513167, 94.423]]
words = [20, 32, 37, 44, 41, 43]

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
cuts = [fmid(8.829125, 9.907917), fmid(24.285833, 25.30875), fmid(41.067292, 41.951917),
        fmid(58.903667, 60.147583), fmid(75.498167, 76.513167), int((94.423 + 0.42) * FPS + 0.5)]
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
