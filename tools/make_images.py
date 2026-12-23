"""
Turns the renders from render_bottles.py into the files the site uses:
  public/bottles/NAME.webp, NAME-400.webp   product pictures
  public/og/NAME.jpg                        1200x630 previews for shared links
  public/hero/...                           hero scene

  python tools/make_images.py RENDERS_DIR
"""
import sys
from pathlib import Path

from PIL import Image

src, public = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public'
for d in ('bottles', 'og', 'hero'):
    (public / d).mkdir(parents=True, exist_ok=True)


def preview(im, name):
    """The sky is made of horizontal bands, so stretching the edge columns widens it seamlessly."""
    im = im.resize((round(im.width * 630 / im.height), 630), Image.LANCZOS)
    out = Image.new('RGB', (1200, 630))
    left = (1200 - im.width) // 2
    out.paste(im.crop((0, 0, 1, 630)).resize((left, 630)), (0, 0))
    out.paste(im.crop((im.width - 1, 0, im.width, 630)).resize((1200 - left - im.width + 1, 630)), (left + im.width - 1, 0))
    out.paste(im, (left, 0))
    out.save(public / 'og' / f'{name}.jpg', quality=84, optimize=True, progressive=True)


for f in sorted(src.glob('*.png')):
    im = Image.open(f).convert('RGB')
    if f.stem == 'hero-wide':
        im.save(public / 'hero/wide.webp', quality=90, method=6)
        im.resize((1600, 900), Image.LANCZOS).save(public / 'hero/wide-1600.webp', quality=90, method=6)
        im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(public / 'og/home.jpg', quality=84, progressive=True)
    elif f.stem == 'hero-tall':
        im.save(public / 'hero/tall.webp', quality=90, method=6)
    else:
        im.save(public / f'bottles/{f.stem}.webp', quality=92, method=6)
        im.resize((400, 500), Image.LANCZOS).save(public / f'bottles/{f.stem}-400.webp', quality=90, method=6)
        preview(im, f.stem)
