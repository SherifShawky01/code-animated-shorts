#!/bin/sh
# Generate every voice, music and sound-effect file (none are committed). Needs internet for the voices.
set -e
python sfx.py
for f in asteroid_rain:35 bee_sting:34 end_of_time:35 grow_forever:35 nuke_sun:35 onion_tears:34 paper_cut:34 pixel_bite:31 saturn_fall:34; do
  python chiptune.py "${f%%:*}" "${f##*:}"
done
for s in brain_night brain_night_en doorway earworm; do python prep.py stories/$s.json; done
for s in stories/whatif3d/*.json stories/gym/*.json; do python prep3d.py "$s"; done
# the cartoons use the upbeat bed instead of prep.py's soft one
for s in doorway earworm; do python bouncy.py $s; done
