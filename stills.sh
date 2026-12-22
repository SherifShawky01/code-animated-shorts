#!/bin/sh
# contact sheet: sh stills.sh <Comp> <frame> <frame> ...   -> out/sheet_<Comp>.jpg
comp=$1; shift
rm -rf out/_s; mkdir -p out/_s
for f in "$@"; do npx remotion still src/index.ts $comp out/_s/$(printf %05d $f).jpg --image-format=jpeg --frame=$f --scale=0.3334 --log=error > out/_s/log.txt 2>&1 || { head -c 1500 out/_s/log.txt; exit 1; }; done
python -c "
import glob;from PIL import Image
ims=[Image.open(p) for p in sorted(glob.glob('out/_s/*.jpg'))];c=Image.new('RGB',(360*len(ims),640))
for i,m in enumerate(ims):c.paste(m.resize((360,640)),(i*360,0))
c.save('out/sheet_$comp.jpg',quality=88)"
