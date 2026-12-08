#!/bin/bash
# Re-render segmen terdampak perbaikan glyph tofu (seg1: S1, seg6: S6).
# Dijalankan di mesin via: nohup bash tools/render-fix.sh > render-fix.log 2>&1 &
set -e
cd ~/workspace/sekejap-tahu-renders/matahari-lenyap

git pull origin main

export PATH="/usr/local/bin:$PATH"
echo "[fix] node: $(node --version) npm: $(npm --version)"

npm install --no-audit --no-fund

REMOTION_BIN="./node_modules/.bin/remotion"
if [ ! -x "$REMOTION_BIN" ]; then echo "[fix] remotion binary missing after npm install"; exit 1; fi
echo "[fix] Remotion OK: $(node -p "require('./node_modules/@remotion/cli/package.json').version")"

echo "exports.getHostsToTry = () => ['127.0.0.1'];" >> node_modules/@remotion/renderer/dist/port-config.js

mkdir -p public public/sfx
cat b64/logo.png.b64.* | base64 -d > public/logo.png
cat b64/vo.flac.b64.* | base64 -d > vo.flac
ffmpeg -y -v error -i vo.flac -c:a pcm_s16le public/vo.wav
for f in b64/sfx/*.wav.b64; do base64 -d "$f" > "public/sfx/$(basename "$f" .b64)"; done
for f in b64/fonts/*.woff2.b64; do base64 -d "$f" > "public/$(basename "$f" .b64)"; done

python3 make_audio.py

mkdir -p out

# Hanya segmen terdampak: seg1 (0-499, S1) dan seg6 (2500-2999, S6)
for spec in "1 0 499" "6 2500 2999"; do
  set -- $spec
  N=$1; S=$2; E=$3
  EXPECTED=$((E - S + 1))
  SEG="out/seg$N.mp4"
  echo "[fix] seg$N: frames $S-$E (expect $EXPECTED)"
  "$REMOTION_BIN" render src/index.ts Main "$SEG" --frames="$S-$E" --concurrency=2 --log=error
  GOT=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$SEG" | tr -dc '0-9')
  echo "[fix] seg$N: ffprobe=$GOT expected=$EXPECTED"
  if [ "$GOT" != "$EXPECTED" ]; then echo "[fix] seg$N FRAME MISMATCH"; exit 1; fi
done

echo "[fix] SEG1+SEG6 OK — pushing segments to repo"
git add -f out/seg1.mp4 out/seg6.mp4
git -c user.name='Orion' -c user.email='orion@sekejap.tahu' commit -m "Re-render seg1+seg6 matahari-lenyap (fix tofu clock glyph)"
git push origin main
echo "[fix] DONE"
