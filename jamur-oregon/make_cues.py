import json, re
FPS = 30
# Jamur Raksasa Oregon — naskah TERKUNCI 203 kata [18,22,37,45,39,42], tanpa CTA.
# VO LENGKAP 102,80 dtk 24kHz mono (file 11_55PM; file 11_40PM kurang P6, tidak dipakai).
# Peta silencedetect -35dB (vo-silence.txt) + whisper lokal small (id) per kalimat:
# P1 0-8,02 | P2 8,88-22,73 (jeda 18,92 = koma sebelum "kira-kira 1.350") | P3 23,14-38,52 | P4 38,86-60,10
# P5 60,92-83,21 | P6 83,72-102,58 (kata terakhir "jelas" meluruh ~102,58).
# TIDAK ada ucapan ekstra: "terima kasih" di transkrip auto = halusinasi,
# dibuktikan whisper (kalimat terakhir berakhir "terlihat jelas" 102,48)
# + waveform hening setelah 102,58. VO tidak dipotong.
talk = [[0.0, 8.02], [8.883, 22.734], [23.141, 38.518],
        [38.86, 60.103], [60.918, 83.209], [83.72, 102.58]]
words = [18, 22, 37, 45, 39, 42]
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
cuts = [fmid(talk[i][1], talk[i+1][0]) for i in range(5)] + [int((102.58 + 0.42) * FPS + 0.5)]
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
