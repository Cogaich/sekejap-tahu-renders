import json, re
FPS = 30
# Tardigrade — naskah TERKUNCI user 2 Des 20:25 WIB
# (VO dikirim 20:25, adopsi teks final apa adanya; transkrip otomatis diabaikan).
# VO: Generated_Audio_December_02__2026_-_8_24PM.wav -> vo.wav, 91,81 dtk.
# Peta bicara dari silencedetect -40dB (public/silencedetect.txt).
# Kata per paragraf (naskah terkunci, tanpa em dash): [13, 33, 45, 54, 34, 30] = 209
#
# Pemetaan paragraf -> segmen bicara (batas dipilih dari jeda TERPANJANG yang
# membuat tempo tiap paragraf masuk 2,0-3,5 kata/dtk; outlier >4 = batas salah).
#   P1 0.0000-4.6830    (jeda akhir 4.6830-5.3160, 0,63 dtk)
#   P2 5.3160-23.2460   (jeda akhir 23.2460-23.8278, 0,58 dtk)
#   P3 23.8278-41.6430  (jeda akhir 41.6430-42.3201, 0,68 dtk)
#   P4 42.3201-63.7128  (jeda akhir 63.7128-64.9143, 1,20 dtk)
#   P5 64.9143-78.3664  (jeda akhir 78.3664-79.3623, 1,00 dtk)
#   P6 79.3623-91.5969  (VO berakhir 91,81; bicara terakhir sampai 91,60)
# Batas kalimat di dalam paragraf (dari jeda internal silencedetect):
#   P1: S1 berakhir ~2.413 ("Sepuluh hari di luar angkasa, tanpa udara,
#       tanpa pelindung."), S2 ~4.683 ("Tiga ekor pulang hidup-hidup.").
#   P2: S1 berakhir ~6.980 ("Namanya tardigrade, alias beruang air."),
#       S2 ~17.020 ("...dari pegunungan sampai laut dalam."),
#       S3 ~23.246 ("...yang disebut tun.").
#   P3: S1 berakhir ~31.039 ("...sampai nyaris nol."),
#       S2 ~41.643 ("...dosis mematikan buat manusia.").
#   P4: S1 berakhir ~49.244 ("...selama sepuluh hari."),
#       S2 ~51.521 ("Vakum saja tidak membunuh mereka."),
#       S3 ~59.878 ("...banyak yang akhirnya mati juga."),
#       S4 ~63.713 ("...cuma tiga ekor yang selamat.").
#   P5: S1 berakhir ~66.821 ("Bahkan waktu pun tidak mengalahkannya."),
#       S2 ~78.366 ("...empat belas menetas sehat.").
#   P6: S1 berakhir ~83.168 ("...satu jurus: menunggu."),
#       S2 ~91.597 ("...kamu pilih yang mana?" — CTA).
#
# BATAS ADEGAN — potong di tengah jeda ANTAR paragraf (transisi 12f=0,40 dtk
# harus muat di dalam jeda; semua jeda antar paragraf 0,58-1,20 dtk).
#   S1->S2: jeda 4.6830-5.3160 -> 5.000 -> 150. S1 = hook P1 (V1) murni.
#   S2->S3: jeda 23.2460-23.8278 -> 23.537 -> 706. S2 = AKSI: lumut basah,
#           air hilang, tardigrade mengerut jadi tun.
#   S3->S4: jeda 41.6430-42.3201 -> 41.982 -> 1259. S3 = tun: 97% air hilang,
#           metabolisme ~0, rekor -272/+150/1000x.
#   S4->S5: jeda 63.7128-64.9143 -> 64.314 -> 1929. S4 = FOTON-M3: vakum,
#           68% bangun, 3 ekor selamat.
#   S5->S6: jeda 78.3664-79.3623 -> 78.864 -> 2366. S5 = 30 tahun beku:
#           1983-2016, pulih bertahap, 19 telur / 14 menetas.
#   S6->outro: VO berakhir 91.597; outro tampil penuh 92.02 dtk -> 2761
talk = [[0.0, 4.683], [5.316, 23.246], [23.828, 41.643],
        [42.320, 63.713], [64.914, 78.366], [79.362, 91.597]]
words = [13, 33, 45, 54, 34, 30]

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
cuts = [fmid(4.683, 5.316), fmid(23.246, 23.828), fmid(41.643, 42.320),
        fmid(63.713, 64.914), fmid(78.366, 79.362), int((91.597 + 0.42) * FPS + 0.5)]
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
