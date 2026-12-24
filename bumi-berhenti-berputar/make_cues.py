import json, re
FPS = 30
# Bumi Berhenti Berputar — naskah TERKUNCI 201 kata [18,32,35,42,31,43], tanpa CTA.
# VO 94,39 dtk 24kHz mono. Silencedetect -35dB (vo-silence.txt), batas paragraf
# dipetakan dari struktur kalimat + jeda nyata:
# P1 0-7,389 | P2 8,760-22,645 | P3 23,576-40,996 | P4 41,737-60,098
# P5 61,214-75,633 | P6 76,722-94,30 (kata terakhir "seketika" meluruh di ujung).
# Ekor: waveform 94,0-94,39 meluruh (rms 0,029 -> 0,009), tidak ada segmen
# bicara baru setelah kata terkunci terakhir. VO tidak dipotong, file asli utuh.
talk = [[0.0, 7.389], [8.760, 22.645], [23.576, 40.996],
        [41.737, 60.098], [61.214, 75.633], [76.722, 94.30]]
words = [18, 32, 35, 42, 31, 43]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((94.30 + 0.42) * FPS + 0.5)]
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
