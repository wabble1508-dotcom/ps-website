# Erzeugt kleine WebP-Versionen aller Kundenlogos (für Logo-Wand der Startseite).
# Aufruf: python3 tools/logo-thumbs.py   → public/media/logos-klein/<name>.webp (max. 360×200 px)
import os, re
from PIL import Image

src = open("src/components/LogoAndReferences.tsx", encoding="utf-8").read()
out = "public/media/logos-klein"
os.makedirs(out, exist_ok=True)
for path in sorted(set(re.findall(r'"(/media/[^"]+\.(?:png|jpe?g|webp))"', src))):
    f = "public" + path
    if not os.path.exists(f):
        print("fehlt:", f); continue
    name = os.path.splitext(os.path.basename(f))[0] + ".webp"
    im = Image.open(f)
    im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") or "transparency" in im.info else im.convert("RGB")
    im.thumbnail((360, 200), Image.LANCZOS)
    im.save(os.path.join(out, name), "WEBP", quality=85, method=6)
print("fertig")
