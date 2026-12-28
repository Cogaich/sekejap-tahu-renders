import json, re
FPS = 30
# Kadal Bertanduk — naskah TERKUNCI 210 kata [19,32,37,44,37,41], tanpa CTA.
# VO 94,80 dtk 24kHz mono. Silencedetect -40dB (vo-silence.txt) + faster-whisper
# small (multilingual) word timestamps:
# P1 0-8,620 | P2 9,365-25,155 | P3 26,054-42,272 | P4 43,204-61,200
# P5 61,904-77,044 | P6 77,878-94,66 (kata terakhir "aktif" 94,28-94,66).
# EKOR: "terima kasih" di transkrip otomatis TERBUKTI HALUSINASI — whisper
# berhenti di "aktif" 94,66, tidak ada kata/segmen bicara setelahnya; RMS
# meluruh 94,5-94,8. VO TIDAK dipotong, file upload asli utuh.
talk = [[0.0, 8.620], [9.365, 25.155], [26.054, 42.272],
        [43.204, 61.200], [61.904, 77.044], [77.878, 94.66]]
words = [19, 32, 37, 44, 37, 41]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((94.66 + 0.42) * FPS + 0.5)]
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
