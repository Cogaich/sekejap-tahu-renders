import json, re
FPS = 30
# Tarsius — naskah TERKUNCI 204 kata [14,46,37,31,49,27], tanpa CTA.
# VO asli 91,22 dtk 24kHz mono. Peta bicara silencedetect -35dB (vo-silence.txt).
# EKOR: bicara terakhir berakhir ~91,17 ("seluruhnya hewan"), TANPA ucapan
# ekstra — VO tidak dipotong, file upload asli utuh.
#   P1 0.000-6.325  P2 7.175-29.058  P3 29.853-43.085
#   P4 43.956-57.639 P5 58.437-80.448 P6 81.123-91.170
talk = [[0.0, 6.324708], [7.175333, 29.058375], [29.852958, 43.085125],
        [43.956292, 57.639], [58.437458, 80.44775], [81.123, 91.17]]
words = [14, 46, 37, 31, 49, 27]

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
cuts = [fmid(6.324708, 7.175333), fmid(29.058375, 29.852958),
        fmid(43.085125, 43.956292), fmid(57.639, 58.437458),
        fmid(80.44775, 81.123), int((91.17 + 0.42) * FPS + 0.5)]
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
