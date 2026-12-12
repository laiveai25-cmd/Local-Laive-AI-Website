"""Pixel-compare two screenshot folders file by file. Usage: python3 diff.py A B [out-dir]"""
import sys
from pathlib import Path
from PIL import Image, ImageChops
a, b = Path(sys.argv[1]), Path(sys.argv[2])
out = Path(sys.argv[3]) if len(sys.argv) > 3 else None
names = sorted({p.name for p in a.glob('*.png')} | {p.name for p in b.glob('*.png')})
same = 0
for n in names:
    pa, pb = a / n, b / n
    if not pa.exists() or not pb.exists():
        print(f'MISSING  {n}  (only in {"A" if pa.exists() else "B"})'); continue
    ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
    if ia.size != ib.size:
        print(f'SIZE     {n}  {ia.size} vs {ib.size}'); continue
    d = ImageChops.difference(ia, ib); box = d.getbbox()
    if box is None:
        same += 1; continue
    px = d.convert('L').point(lambda v: 255 if v else 0).histogram()[255]
    print(f'DIFF     {n}  bbox={box}  changed_px={px}')
    if out:
        out.mkdir(parents=True, exist_ok=True)
        hl = ib.copy(); hl.paste((255, 0, 255), mask=d.convert('L').point(lambda v: 255 if v else 0))
        hl.save(out / n)
print(f'identical: {same}/{len(names)}')
sys.exit(0 if same == len(names) else 1)
