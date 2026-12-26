import json, re
FPS = 30
# Semut Rahang Perangkap — naskah TERKUNCI 203 kata [21,34,32,43,39,34], tanpa CTA.
# VO 80,49 dtk 24kHz mono. Silencedetect -35dB (vo-silence.txt) + faster-whisper
# word timestamps (hanya timing, teks dari naskah terkunci):
# P1 0-7,386 | P2 8,005-21,119 | P3 21,760-35,597 | P4 36,287-52,210
# P5 52,973-68,440 | P6 69,064-80,404 (kata terakhir "semutnya" 79,84-80,32).
# EKOR: "terima kasih" di transkrip otomatis TIDAK terbukti — whisper berhenti di
# "semutnya" 80,32, silencedetect bicara berakhir 80,404, tidak ada segmen baru.
# Halusinasi transkrip; VO TIDAK dipotong, file asli = salinan build utuh.
talk = [[0.0, 7.386], [8.005, 21.119], [21.760, 35.597],
        [36.287, 52.210], [52.973, 68.440], [69.064, 80.404]]
words = [21, 34, 32, 43, 39, 34]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((80.404 + 0.42) * FPS + 0.5)]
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
