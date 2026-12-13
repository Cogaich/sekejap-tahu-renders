import json, re
FPS = 30
# Ubur-ubur Abadi — naskah TERKUNCI 209 kata [9,43,46,47,43,21], hook V2, tanpa CTA.
# VO 95,41 dtk 24kHz mono. Peta bicara silencedetect -35dB (vo-silence.txt),
# batas paragraf dikonfirmasi word-timing whisper lokal (teks transkrip diabaikan).
# Ekor: bicara terakhir "rusak, menyusut, jadi polip, lalu mulai lagi" berakhir
# ~95,30 dtk; TIDAK ada ucapan ekstra. VO tidak dipotong.
#   P1 0.000-3.012   P2 3.442-26.621  P3 27.279-47.284
#   P4 48.091-68.413 P5 69.237-85.612 P6 86.515-95.300
talk = [[0.0, 3.012333], [3.442125, 26.621458], [27.279333, 47.2835],
        [48.091417, 68.412583], [69.237375, 85.612333], [86.515083, 95.30]]
words = [9, 43, 46, 47, 43, 21]

with open('vo-silence.txt') as fh:
    lines = fh.read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert tempo <= 4.0, f'P{i+1} tempo outlier >4 kata/dtk — batas adegan salah!'

def fmid(a, b):
    return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(3.012333, 3.442125), fmid(26.621458, 27.279333),
        fmid(47.2835, 48.091417), fmid(68.412583, 69.237375),
        fmid(85.612333, 86.515083), int((95.30 + 0.42) * FPS + 0.5)]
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
