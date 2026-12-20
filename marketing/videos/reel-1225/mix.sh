#!/bin/bash
# Mixes narration, music and effects, then muxes them onto the silent render.
# usage: mix.sh <vo-dir t1..t8.wav 9.mp3> <sfx-dir> <silent.mp4> <out.mp4>   Times are the 1x timeline of index.html.
set -euo pipefail
VO=$1 FX=$2 VID=$3 OUT=$4 SPEED=1.1; D=$(python3 -c "print(round(42.2/$SPEED,3))"); T=$(mktemp -d)
in=() ; f="" ; m="" ; i=0
add(){ in+=(-i "$1"); f+="[$i:a]$4aresample=48000,aformat=channel_layouts=stereo,volume=$3dB,adelay=$(python3 -c "print(max(0,round($2/$SPEED*1000)))"):all=1[$5$i];"; m+="[$5$i]"; i=$((i+1)); }
n=1; for t in .10 3.94 8.01 15.44 19.58 26.59 29.04 37.56; do add $VO/t$n.wav $t 2 "atempo=1.06,atempo=$SPEED,highpass=f=80," v; n=$((n+1)); done
ffmpeg -v error -y "${in[@]}" -filter_complex "$f${m}amix=inputs=$i:normalize=0,apad=whole_dur=$D,atrim=0:$D[o]" -map "[o]" $T/vo.wav
in=(); f=""; m=""; i=0
k=1; for t in .2 .85 1.5 2.35 17.09 17.56 18.03 31.2 35.95 36.35; do add $FX/msg_$((k%4+1)).wav $t -9 "" s; k=$((k+1)); done
for t in 8.5 10.06 30.2; do add $FX/tap_1.wav $t -3 "" s; done
add $FX/whoosh.wav 4.85 -12 "" s; add $FX/thump.wav 13.0 -2 "" s; add $FX/slide.wav 22.6 -12 "" s; add $FX/hit.wav 37.2 -6 "" s
ffmpeg -v error -y "${in[@]}" -filter_complex "$f${m}amix=inputs=$i:normalize=0,apad=whole_dur=$D,atrim=0:$D[o]" -map "[o]" $T/fx.wav
ffmpeg -v error -y -i $T/vo.wav -i $VO/9.mp3 -i $T/fx.wav -filter_complex "[0]asplit[v][k];[1]aresample=48000,atrim=0:$D,volume=-6dB,equalizer=f=2200:t=q:w=1:g=-4,afade=t=out:st=$(python3 -c "print($D-1.3)"):d=1.3[m];[m][k]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=350[d];[d]asplit[d1][d2];[v][d1][2]amix=inputs=3:normalize=0[o]" -map "[o]" $T/mix.wav -map "[d2]" $T/bed.wav
I=$(ffmpeg -i $T/mix.wav -af ebur128 -f null - 2>&1 | awk '/I:/{x=$2} END{print x}')
G=$(python3 -c "print(-14-($I))")
ffmpeg -v error -y -i "$VID" -i $T/mix.wav -map 0:v -map 1:a -c:v copy -af "volume=${G}dB,alimiter=limit=0.74:level=0:attack=3:release=60" -c:a aac -b:a 256k -ar 48000 -t $D -movflags +faststart "$OUT"
lufs(){ ffmpeg -i $1 -af ebur128 -f null - 2>&1 | awk '/I:/{x=$2} END{print x}'; }
echo "voice $(lufs $T/vo.wav) LUFS, music bed $(lufs $T/bed.wav) LUFS"; rm -r $T
