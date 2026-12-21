import json, re
FPS = 30
# Bulan Lenyap — naskah TERKUNCI 201 kata [15,32,39,36,40,39], tanpa CTA.
# VO 88,92 dtk 24kHz mono. Silencedetect -35dB (vo-silence.txt) + whisper lokal small (id):
# P1 0-5,888 | P2 6,823-20,471 | P3 21,404-38,088 | P4 38,911-53,675
# P5 54,508-74,684 | P6 75,416-88,85 (kata terakhir "hilang" meluruh ~88,85).
# "Terima kasih" transkrip auto = halusinasi: whisper kalimat terakhir berakhir
# "penstabil jangka panjangnya hilang", waveform meluruh di ujung file. VO tidak dipotong.
talk = [[0.0, 5.888], [6.823, 20.471], [21.404, 38.088],
        [38.911, 53.675], [54.508, 74.684], [75.416, 88.85]]
words = [15, 32, 39, 36, 40, 39]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((88.85 + 0.42) * FPS + 0.5)]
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
