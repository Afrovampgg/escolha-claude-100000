"""
generate_assets.py

Gera programaticamente os banners (1600x500) e ícones (256x256) discretos
para cada um dos seis perfis RIASEC, mais um banner de fallback genérico.

Estilo: gradientes suaves de baixa saturação, motivos geométricos sutis
relacionados à temática de cada perfil, marca d'água de letra (código Holland)
bem discreta. Nada chamativo ou "clickbait".

Saída:
  public/assets/banners/{perfil}.jpg   (1600x500)
  public/assets/icons/{perfil}-icon.png (256x256, com transparência)
"""
import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_BANNERS = "public/assets/banners"
OUT_ICONS = "public/assets/icons"
os.makedirs(OUT_BANNERS, exist_ok=True)
os.makedirs(OUT_ICONS, exist_ok=True)

# Paleta alinhada às cores já usadas no produto (from-X-500 to-Y-600 do Tailwind)
PROFILES = {
    "realista": {
        "letter": "R",
        "c1": (217, 119, 6),    # amber-600
        "c2": (194, 65, 12),    # orange-700
        "motif": "gears",
    },
    "investigativo": {
        "letter": "I",
        "c1": (37, 99, 235),    # blue-600
        "c2": (67, 56, 202),    # indigo-700
        "motif": "nodes",
    },
    "artistico": {
        "letter": "A",
        "c1": (219, 39, 119),   # pink-600
        "c2": (190, 24, 93),    # rose-700
        "motif": "waves",
    },
    "social": {
        "letter": "S",
        "c1": (5, 150, 105),    # emerald-600
        "c2": (15, 118, 110),   # teal-700
        "motif": "circles",
    },
    "empreendedor": {
        "letter": "E",
        "c1": (147, 51, 234),   # purple-600
        "c2": (109, 40, 217),   # violet-700
        "motif": "arrows",
    },
    "convencional": {
        "letter": "C",
        "c1": (2, 132, 199),    # sky-600
        "c2": (14, 116, 144),   # cyan-700
        "motif": "grid",
    },
    "fallback": {
        "letter": "•",
        "c1": (71, 85, 105),    # slate-600
        "c2": (51, 65, 85),     # slate-700
        "motif": "grid",
    },
}


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make_gradient(w, h, c1, c2, angle_deg=25):
    """Gradiente diagonal suave entre duas cores."""
    base = Image.new("RGB", (w, h))
    px = base.load()
    angle = math.radians(angle_deg)
    dx, dy = math.cos(angle), math.sin(angle)
    # projeta cada pixel no eixo do gradiente e normaliza 0..1
    max_proj = w * abs(dx) + h * abs(dy)
    for y in range(h):
        for x in range(0, w, 2):  # passo 2 para performance, depois redimensiona
            proj = (x * dx + y * dy) / max_proj
            proj = max(0.0, min(1.0, proj))
            color = lerp(c1, c2, proj)
            px[x, y] = color
            if x + 1 < w:
                px[x + 1, y] = color
    return base


def draw_motif(draw, w, h, motif, color, alpha=28):
    """Desenha um motivo geométrico sutil relacionado ao perfil, em baixa opacidade."""
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    line_color = (*color, alpha)

    if motif == "gears":
        for cx, cy, r in [(w * 0.85, h * 0.25, 90), (w * 0.92, h * 0.65, 55), (w * 0.72, h * 0.55, 40)]:
            teeth = 10
            for i in range(teeth):
                a1 = 2 * math.pi * i / teeth
                a2 = a1 + math.pi / teeth
                x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
                x2, y2 = cx + (r + 14) * math.cos(a1 + math.pi / (2 * teeth)), cy + (r + 14) * math.sin(a1 + math.pi / (2 * teeth))
                od.line([(x1, y1), (x2, y2)], fill=line_color, width=3)
            od.ellipse([cx - r, cy - r, cx + r, cy + r], outline=line_color, width=3)
            od.ellipse([cx - r * 0.3, cy - r * 0.3, cx + r * 0.3, cy + r * 0.3], outline=line_color, width=2)

    elif motif == "nodes":
        random.seed(11)
        pts = [(w * (0.55 + 0.4 * random.random()), h * random.random()) for _ in range(9)]
        for i, p in enumerate(pts):
            for q in pts[i + 1:]:
                if random.random() < 0.35:
                    od.line([p, q], fill=line_color, width=2)
        for p in pts:
            od.ellipse([p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5], fill=(*color, alpha + 30))

    elif motif == "waves":
        for i in range(5):
            yoff = h * (0.2 + i * 0.18)
            pts = []
            for x in range(int(w * 0.5), w, 8):
                y = yoff + 24 * math.sin((x - w * 0.5) / 60 + i)
                pts.append((x, y))
            od.line(pts, fill=line_color, width=3, joint="curve")

    elif motif == "circles":
        random.seed(22)
        for _ in range(10):
            cx = w * (0.55 + 0.4 * random.random())
            cy = h * random.random()
            r = 18 + 40 * random.random()
            od.ellipse([cx - r, cy - r, cx + r, cy + r], outline=line_color, width=3)

    elif motif == "arrows":
        for i in range(6):
            x0 = w * 0.55 + i * 45
            y0 = h * 0.8 - i * 18
            x1 = x0 + 70
            y1 = y0 - 90
            od.line([(x0, y0), (x1, y1)], fill=line_color, width=4)
            ang = math.atan2(y1 - y0, x1 - x0)
            for da in (-0.4, 0.4):
                ax = x1 - 16 * math.cos(ang + da)
                ay = y1 - 16 * math.sin(ang + da)
                od.line([(x1, y1), (ax, ay)], fill=line_color, width=4)

    elif motif == "grid":
        step = 42
        for x in range(int(w * 0.5), w, step):
            od.line([(x, 0), (x, h)], fill=line_color, width=1)
        for y in range(0, h, step):
            od.line([(int(w * 0.5), y), (w, y)], fill=line_color, width=1)

    overlay = overlay.filter(ImageFilter.GaussianBlur(0.4))
    draw.bitmap((0, 0), overlay, fill=None) if False else None
    return overlay


def find_font(size, bold=True):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def make_banner(name, cfg):
    w, h = 1600, 500
    base = make_gradient(w, h, cfg["c1"], cfg["c2"], angle_deg=20).convert("RGBA")

    # leve textura de ruído suave via blur de camada semi-transparente escura no topo
    vign = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vign)
    vd.ellipse([-w * 0.3, -h * 0.6, w * 0.5, h * 0.9], fill=(255, 255, 255, 18))
    vign = vign.filter(ImageFilter.GaussianBlur(60))
    base = Image.alpha_composite(base, vign)

    motif_layer = draw_motif(ImageDraw.Draw(base), w, h, cfg["motif"], (255, 255, 255))
    base = Image.alpha_composite(base, motif_layer)

    # marca d'água: letra do código Holland, bem discreta, canto inferior direito
    wm = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wm)
    font = find_font(240)
    letter = cfg["letter"]
    bbox = wd.textbbox((0, 0), letter, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    wd.text((w - tw - 60 - bbox[0], h - th - 20 - bbox[1]), letter, font=font, fill=(255, 255, 255, 22))
    base = Image.alpha_composite(base, wm)

    # leve escurecimento na base para garantir contraste com texto sobreposto pela UI
    grad_dark = Image.new("L", (1, h), 0)
    for y in range(h):
        t = y / h
        grad_dark.putpixel((0, y), int(90 * (t ** 2)))
    grad_dark = grad_dark.resize((w, h))
    dark_layer = Image.new("RGBA", (w, h), (5, 8, 20, 0))
    dark_layer.putalpha(grad_dark)
    base = Image.alpha_composite(base, dark_layer)

    base = base.convert("RGB")
    base.save(os.path.join(OUT_BANNERS, f"{name}.jpg"), quality=87, optimize=True)


def make_icon(name, cfg):
    size = 256
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    grad = make_gradient(size, size, cfg["c1"], cfg["c2"], angle_deg=35).convert("RGBA")

    mask = Image.new("L", (size, size), 0)
    md = ImageDraw.Draw(mask)
    pad = 6
    md.ellipse([pad, pad, size - pad, size - pad], fill=255)

    img = Image.composite(grad, img, mask)

    motif_layer = draw_motif(ImageDraw.Draw(img), size, size, cfg["motif"], (255, 255, 255), alpha=34)
    motif_layer.putalpha(Image.composite(motif_layer.split()[3], Image.new("L", (size, size), 0), mask))
    img = Image.alpha_composite(img, motif_layer)

    # anel sutil
    ring = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.ellipse([pad, pad, size - pad, size - pad], outline=(255, 255, 255, 60), width=4)
    img = Image.alpha_composite(img, ring)

    # letra central
    letter_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ld = ImageDraw.Draw(letter_layer)
    font = find_font(108)
    letter = cfg["letter"]
    bbox = ld.textbbox((0, 0), letter, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    ld.text(((size - tw) / 2 - bbox[0], (size - th) / 2 - bbox[1]), letter, font=font, fill=(255, 255, 255, 235))
    img = Image.alpha_composite(img, letter_layer)

    img.save(os.path.join(OUT_ICONS, f"{name}-icon.png"))


for name, cfg in PROFILES.items():
    make_banner(name, cfg)
    make_icon(name, cfg)
    print(f"generated: {name}")

print("done.")
