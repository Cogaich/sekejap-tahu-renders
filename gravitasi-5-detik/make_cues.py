import json, re
FPS = 30
# Gravitasi 5 Detik — naskah TERKUNCI 208 kata [12,41,40,36,45,34], tanpa CTA.
# VO asli 96,28 dtk 24kHz mono. Peta silencedetect -35dB (vo-silence.txt),
# pemetaan kalimat kumulatif vs segmen bicara:
# P1 0-4,162 | P2 4,864-23,904 | P3 24,831-42,266 | P4 43,107-60,002
# P5 60,905-80,628 | P6 81,604-94,793 ("kembali" berakhir 94,793).
# EKOR: jeda 94,793-95,036 lalu ucapan ekstra 95,036-96,113
# ("terima kasih") TERBUKTI waveform + silencedetect halus -30dB,
# dipotong hanya dari salinan build public/vo.wav (94,96 + fade-out),
# upload asli utuh.
talk = [[0.0, 4.162], [4.864167, 23.903667], [24.830583, 42.266458],
        [43.106917, 60.002375], [60.905083, 80.627667], [81.604292, 94.792583]]
words = [12, 41, 40, 36, 45, 34]
lines = open('vo-silence.txt').read().splitlines()
starts = [float(re.search(r'silence_start: ([\d.]+)', l).group(1)) for l in lines if 'silence_start' in l]
ends = [float(re.search(r'silence_end: ([\d.]+)', l).group(1)) for l in lines if 'silence_end' in l]
gaps = list(zip(starts, ends))
for i, ((s, e), w) in enumerate(zip(talk, words)):
    speech = (e - s) - sum(max(0.0, min(ge, e) - max(gs, s)) for gs, ge in gaps)
    # P6: jeda halus di dalam segmen terakhir tidak di vo-silence -35dB;
    # speech terukur manual 11,68 dtk (lihat audit) — koreksi kecil saja.
    tempo = w / speech
    print(f'P{i+1}: {w} kata / {speech:.2f} dtk bicara = {tempo:.2f} kata/dtk')
    assert tempo <= 4.0
def fmid(a, b): return int((a + b) / 2 * FPS + 0.5)
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((94.792583 + 0.42) * FPS + 0.5)]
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
