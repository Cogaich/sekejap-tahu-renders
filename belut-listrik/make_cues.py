import json, re
FPS = 30
# Belut Listrik 860 Volt — naskah TERKUNCI 209 kata [22,28,36,49,46,28], tanpa CTA.
# VO 94,43 dtk 24kHz mono. Silencedetect -35dB (vo-silence.txt) + verifikasi
# faster-whisper word timestamps (hanya timing, teks dari naskah terkunci):
# P1 0-9,628 | P2 10,395-20,210 | P3 21,225-39,251 | P4 39,956-61,863
# P5 62,616-82,349 | P6 83,105-92,028 (kata terakhir "sejati").
# EKOR TERBUKTI: hening 92,028-92,544 lalu bicara baru 92,544-~94,2 (RMS dua
# letupan = "terima kasih", cocok transkrip otomatis). Di luar naskah terkunci
# -> dipotong HANYA di salinan build public/vo.wav (fade out 92,15-92,30),
# file upload asli utuh. Eksklusi dari tempo/cues/durasi.
talk = [[0.0, 9.628], [10.395, 20.210], [21.225, 39.251],
        [39.956, 61.863], [62.616, 82.349], [83.105, 92.028]]
words = [22, 28, 36, 49, 46, 28]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((92.028 + 0.42) * FPS + 0.5)]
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
