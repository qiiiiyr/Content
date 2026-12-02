#!/usr/bin/env bash
# Makes the episodes' sound bed and effects from scratch with ffmpeg, so they are ours: no licence, no Content ID claim.
# Usage: bash scripts/make-sfx.sh   ->  public/sfx/{bed,whoosh,impact}.mp3 (committed; run again only to change them)
set -euo pipefail
mkdir -p public/sfx
SR=44100

# bed: a slow Am-F-C-G pad (each chord swells in and out over 4 s) over a soft 100 bpm low pulse, with some room.
# Loops seamlessly every 16 s; 32 s long. Episode.tsx plays it quietly under the voice.
R='if(lt(mod(t,16),4),220,if(lt(mod(t,16),8),174.61,if(lt(mod(t,16),12),261.63,196)))'
T='if(lt(mod(t,16),4),261.63,if(lt(mod(t,16),8),220,if(lt(mod(t,16),12),329.63,246.94)))'
F='if(lt(mod(t,16),4),329.63,if(lt(mod(t,16),8),261.63,if(lt(mod(t,16),12),392,293.66)))'
ENV='pow(sin(PI*mod(t,4)/4),0.7)'
PAD="0.09*$ENV*(sin(2*PI*$R*t)+0.7*sin(2*PI*$T*t)+0.6*sin(2*PI*$F*t)+0.35*sin(2*PI*$R*t/2)+0.2*sin(2*PI*$R*1.003*t))"
PULSE="0.16*sin(2*PI*$R*t/4)*pow(max(0,1-mod(t,0.6)/0.4),2)"
ffmpeg -v error -y -f lavfi -i "aevalsrc=exprs='$PAD+$PULSE':s=$SR:d=32" \
	-af "aecho=0.8:0.6:90|170:0.22|0.14,lowpass=f=3200,highpass=f=40,alimiter=limit=0.8" -ac 2 -b:a 128k public/sfx/bed.mp3

# whoosh: a breath of pink noise that swells and fades, for every scene change
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.6:r=$SR" \
	-af "highpass=f=350,lowpass=f=6000,afade=t=in:d=0.38:curve=exp,afade=t=out:st=0.38:d=0.32,volume=1.6" -ac 2 -b:a 128k public/sfx/whoosh.mp3

# impact: a low thump that drops in pitch, under the first frame of the hook
ffmpeg -v error -y -f lavfi -i "aevalsrc=exprs='0.9*sin(2*PI*(110-70*t)*t)*exp(-6*t)':s=$SR:d=0.8" \
	-af "lowpass=f=900,alimiter=limit=0.9" -ac 2 -b:a 128k public/sfx/impact.mp3

ls -la public/sfx
