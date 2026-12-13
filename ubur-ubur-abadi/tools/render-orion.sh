#!/bin/bash
# Render ubur-ubur-abadi di orion-01 — 6 segmen, total 3070 frame.
# Dijalankan di mesin via: nohup bash tools/render-orion.sh > render.log 2>&1 &
# (detachment DI DALAM exec di mesin, bukan client di-background di VM).
set -e
cd ~/workspace/sekejap-tahu-renders
git pull origin main
if [ -d geminid ]; then git rm -r -q geminid && git -c user.name='Orion' -c user.email='orion@sekejap.tahu' commit -m "Remove previous project geminid" && git push origin main; fi
cd ~/workspace/sekejap-tahu-renders/ubur-ubur-abadi

export PATH="/usr/local/bin:$PATH"
echo "[render] node: $(node --version) npm: $(npm --version)"

# Install deps dulu (pin EXACT di package.json -> deterministik).
# Pre-check Remotion HANYA setelah npm install — npx tanpa node_modules
# lokal akan menggantung menunggu konfirmasi download.
npm install --no-audit --no-fund

# Pre-check: binary Remotion ada setelah npm install. (JANGAN pakai
# `remotion versions`/`--version` sebagai gate: di Remotion 4.0.240 keduanya
# exit 1 di mesin ini — versions kena bug resolve '[object Object]', dan
# --version bukan flag valid. Render tidak memakai code path itu.)
REMOTION_BIN="./node_modules/.bin/remotion"
if [ ! -x "$REMOTION_BIN" ]; then echo "[render] remotion binary missing after npm install"; exit 1; fi
echo "[render] Remotion OK: $(node -p "require('./node_modules/@remotion/cli/package.json').version")"

# Patch port-config (hindari IPv6 loopback error)
echo "exports.getHostsToTry = () => ['127.0.0.1'];" >> node_modules/@remotion/renderer/dist/port-config.js

# Decode aset biner (dikirim sebagai base64 chunk, push-files hanya UTF-8)
mkdir -p public public/sfx
cat b64/logo.png.b64.* | base64 -d > public/logo.png
cat b64/vo.flac.b64.* | base64 -d > vo.flac
ffmpeg -y -v error -i vo.flac -c:a pcm_s16le public/vo.wav
for f in b64/sfx/*.wav.b64; do base64 -d "$f" > "public/sfx/$(basename "$f" .b64)"; done
for f in b64/fonts/*.woff2.b64; do base64 -d "$f" > "public/$(basename "$f" .b64)"; done
ls -la public/ public/sfx/

# Regenerasi music.wav (deterministik dari make_audio.py)
python3 make_audio.py

mkdir -p out

# Segmen: 0-511, 512-1023, 1024-1535, 1536-2047, 2048-2559, 2560-3069
STARTS=(0 512 1024 1536 2048 2560)
ENDS=(511 1023 1535 2047 2559 3069)

for i in 0 1 2 3 4 5; do
  S=${STARTS[$i]}
  E=${ENDS[$i]}
  EXPECTED=$((E - S + 1))
  SEG="out/seg$((i + 1)).mp4"
  echo "[render] seg$((i + 1)): frames $S-$E (expect $EXPECTED)"
  "$REMOTION_BIN" render src/index.ts Main "$SEG" --frames="$S-$E" --concurrency=2 --log=error
  EXIT=$?
  if [ $EXIT -ne 0 ]; then echo "[render] seg$((i + 1)) FAILED exit=$EXIT"; exit 1; fi
  GOT=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$SEG" | tr -dc '0-9')
  echo "[render] seg$((i + 1)): ffprobe=$GOT expected=$EXPECTED"
  if [ "$GOT" != "$EXPECTED" ]; then echo "[render] seg$((i + 1)) FRAME MISMATCH"; exit 1; fi
done

echo "[render] ALL 6 SEGMENTS OK — pushing segments to repo"
git add -f out/seg1.mp4 out/seg2.mp4 out/seg3.mp4 out/seg4.mp4 out/seg5.mp4 out/seg6.mp4
git -c user.name='Orion' -c user.email='orion@sekejap.tahu' commit -m "Add rendered segments ubur-ubur-abadi (6/6, 3070 frames)"
git push origin main
echo "[render] DONE"
