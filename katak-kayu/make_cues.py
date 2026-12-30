import json, re
FPS = 30
# Katak Kayu Alaska — naskah TERKUNCI 206 kata [24,42,36,38,33,33], tanpa CTA.
# VO 91,47 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt), batas paragraf
# dari akhir bicara terukur + jeda napas nyata:
# P1 0-12,409 | P2 13,465-28,499 | P3 28,836-43,929 | P4 44,195-63,112
# P5 63,428-78,390 | P6 78,729-91,45 (kata terakhir "kayu" berakhir di ujung file).
# EKOR: transkrip tanpa "terima kasih"; waveform membuktikan bicara kontinu
# sampai 91,45 dtk = ujung file, tidak ada segmen bicara setelah kata terkunci
# terakhir. VO TIDAK dipotong (salinan build hanya di-pad 1,2 dtk hening agar
# napas akhir + transisi outro tidak memotong kata terakhir).
talk = [[0.0, 12.409], [13.465, 28.499], [28.836, 43.929],
        [44.195, 63.112], [63.428, 78.390], [78.729, 91.45]]
words = [24, 42, 36, 38, 33, 33]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((91.45 + 0.42) * FPS + 0.5)]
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
