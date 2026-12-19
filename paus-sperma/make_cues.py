import json, re
FPS = 30
# Paus Sperma Tidur Tegak — naskah TERKUNCI 203 kata [9,44,44,42,41,23], tanpa CTA.
# VO asli 87,33 dtk 24kHz mono. Peta silencedetect -35dB (vo-silence.txt):
# P1 0-4,197 | P2 4,700-24,230 | P3 25,042-42,224 | P4 43,179-60,847
# P5 61,563-77,520 | P6 78,375-87,18 (kata terakhir "sesi" meluruh ~87,18;
# waveform RMS 87,25+ ~0,001 = hening). TIDAK ada ucapan ekstra di ekor
# (transkrip juga bersih), VO tidak dipotong.
talk = [[0.0, 4.197], [4.699875, 24.229667], [25.041958, 42.2235],
        [43.1785, 60.847333], [61.56275, 77.520208], [78.375375, 87.18]]
words = [9, 44, 44, 42, 41, 23]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((87.18 + 0.42) * FPS + 0.5)]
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
