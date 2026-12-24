#!/usr/bin/env python3
"""Dental Prestige V5 — programmatic premium asset set.
Layered teal/mint/gold scene illustrations rendered at 2x supersampling with
gradients, arches, clinic furniture silhouettes, per-service motifs, doctor
portrait panels, film grain and vignette. Output: WebP (+ OG JPG, favicons).
Run: python3 scripts/generate-assets.py
"""
import math, random, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
SS = 2  # supersample

TEAL_D = (4, 47, 44); TEAL = (6, 78, 74); TEAL_M = (13, 116, 109)
MINT = (168, 230, 207); MINT_L = (219, 246, 236); CREAM = (253, 250, 238)
GOLD = (245, 197, 24); GOLD_L = (255, 226, 122); GOLD_D = (201, 143, 0)
INK = (10, 42, 40); WHITE = (255, 255, 255)

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradient(w, h, top, bottom, diag=True):
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    t = (0.72 * y + 0.28 * x) if diag else np.repeat(y, w, axis=1)
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    for i in range(3):
        arr[:, :, i] = (top[i] + (bottom[i] - top[i]) * t).astype(np.uint8)
    return Image.fromarray(arr)

def grain_vignette(img, seed=7, grain=9, vig=0.32):
    rng = np.random.default_rng(seed)
    arr = np.asarray(img).astype(np.float32)
    h, w = arr.shape[:2]
    noise = rng.normal(0, grain, (h, w, 1))
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    arr = arr * (1 - vig * np.clip(d - 0.55, 0, 1)[:, :, None] ** 1.5) + noise
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

def canvas(w, h, top, bottom):
    return gradient(w * SS, h * SS, top, bottom)

def finish(img, path, w, h, quality=82, seed=7):
    img = img.resize((w, h), Image.LANCZOS)
    img = grain_vignette(img, seed=seed, grain=6.4)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if path.endswith('.jpg'):
        img.save(path, quality=quality, subsampling=1)
    elif path.endswith('.png'):
        img.save(path, optimize=True)
    else:
        img.save(path, quality=quality, method=6)
    print(f"{os.path.relpath(path)}  {os.path.getsize(path)//1024} KB")

def S(v): return int(round(v * SS))

def arch(d, cx, top, w, h, fill=None, outline=None, width=3):
    r = w / 2
    box = [S(cx - r), S(top), S(cx + r), S(top + w)]
    if fill: d.pieslice(box, 180, 360, fill=fill)
    if outline: d.arc(box, 180, 360, fill=outline, width=S(width))
    rect = [S(cx - r), S(top + r), S(cx + r), S(top + h)]
    if fill: d.rectangle(rect, fill=fill)
    if outline:
        d.line([rect[0], rect[1], rect[0], rect[3]], fill=outline, width=S(width))
        d.line([rect[2], rect[1], rect[2], rect[3]], fill=outline, width=S(width))

def tooth_pts(cx, cy, w, h):
    """Smooth molar outline via sampled bezier-ish control polygon."""
    pts = []
    # param outline: crown bumps + two roots
    shape = [(-0.42,-0.28),(-0.48,-0.05),(-0.44,0.18),(-0.36,0.42),(-0.28,0.50),
             (-0.20,0.30),(-0.10,0.22),(0.0,0.24),(0.10,0.22),(0.20,0.30),
             (0.28,0.50),(0.36,0.42),(0.44,0.18),(0.48,-0.05),(0.42,-0.28),
             (0.24,-0.42),(0.08,-0.34),(0.0,-0.36),(-0.08,-0.34),(-0.24,-0.42)]
    # Chaikin smoothing x3
    for _ in range(3):
        new = []
        for i in range(len(shape)):
            p, q = shape[i], shape[(i + 1) % len(shape)]
            new.append((p[0]*0.75+q[0]*0.25, p[1]*0.75+q[1]*0.25))
            new.append((p[0]*0.25+q[0]*0.75, p[1]*0.25+q[1]*0.75))
        shape = new
    return [(S(cx + x * w), S(cy + y * h)) for x, y in shape]

def tooth(d, cx, cy, w, h, fill=WHITE, outline=GOLD, width=5, shine=True):
    pts = tooth_pts(cx, cy, w, h)
    if fill: d.polygon(pts, fill=fill)
    if outline: d.line(pts + [pts[0]], fill=outline, width=S(width), joint='curve')
    if shine:
        d.arc([S(cx-w*0.30), S(cy-h*0.34), S(cx+w*0.05), S(cy+h*0.02)], 190, 300,
              fill=(210, 240, 228), width=S(max(2, width-1)))

def sparkle(d, cx, cy, r, fill=GOLD_L):
    pts = []
    for i in range(8):
        ang = math.pi / 4 * i - math.pi / 2
        rad = r if i % 2 == 0 else r * 0.32
        pts.append((S(cx + rad * math.cos(ang)), S(cy + rad * math.sin(ang))))
    d.polygon(pts, fill=fill)

def dots(d, w, h, rng, n=90, col=(255,255,255), alpha_r=(1.5,4)):
    for _ in range(n):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        r = rng.uniform(*alpha_r)
        d.ellipse([S(x-r), S(y-r), S(x+r), S(y+r)], fill=col)

def plant(d, x, y, scale=1.0, col=TEAL_M):
    d.polygon([(S(x-26*scale), S(y)), (S(x+26*scale), S(y)),
               (S(x+18*scale), S(y+52*scale)), (S(x-18*scale), S(y+52*scale))], fill=GOLD_D)
    for ang, ln in [(-55,95),(-30,120),(-8,135),(15,120),(38,100),(60,80)]:
        a = math.radians(ang - 90)
        ex, ey = x + ln*scale*math.cos(a), y + ln*scale*math.sin(a)
        d.line([S(x), S(y), S(ex), S(ey)], fill=col, width=S(4))
        d.ellipse([S(ex-13*scale), S(ey-20*scale), S(ex+13*scale), S(ey+20*scale)], fill=lerp(col, MINT, 0.35))

def chair(d, cx, cy, scale=1.0):
    """Dental chair silhouette."""
    u = scale
    # base + column
    d.rounded_rectangle([S(cx-70*u), S(cy+120*u), S(cx+90*u), S(cy+142*u)], S(10*u), fill=TEAL_D)
    d.polygon([(S(cx-16*u), S(cy+122*u)), (S(cx+22*u), S(cy+122*u)),
               (S(cx+8*u), S(cy+40*u)), (S(cx-30*u), S(cy+40*u))], fill=TEAL)
    # seat
    d.rounded_rectangle([S(cx-120*u), S(cy+18*u), S(cx+130*u), S(cy+58*u)], S(18*u), fill=MINT)
    d.rounded_rectangle([S(cx-120*u), S(cy+18*u), S(cx+130*u), S(cy+40*u)], S(16*u), fill=MINT_L)
    # backrest reclined
    d.polygon([(S(cx-118*u), S(cy+34*u)), (S(cx-196*u), S(cy-96*u)),
               (S(cx-148*u), S(cy-122*u)), (S(cx-70*u), S(cy+6*u))], fill=MINT)
    d.polygon([(S(cx-196*u), S(cy-96*u)), (S(cx-232*u), S(cy-140*u)),
               (S(cx-196*u), S(cy-164*u)), (S(cx-148*u), S(cy-122*u))], fill=MINT_L)  # headrest
    # leg rest
    d.polygon([(S(cx+118*u), S(cy+30*u)), (S(cx+196*u), S(cy+74*u)),
               (S(cx+182*u), S(cy+104*u)), (S(cx+104*u), S(cy+58*u))], fill=MINT)
    # armrest
    d.rounded_rectangle([S(cx-60*u), S(cy-16*u), S(cx+80*u), S(cy+2*u)], S(9*u), fill=TEAL_M)

def lamp(d, x, y, scale=1.0):
    u = scale
    d.line([S(x), S(y-190*u), S(x+70*u), S(y-120*u)], fill=GOLD, width=S(7*u))
    d.line([S(x+70*u), S(y-120*u), S(x+40*u), S(y-58*u)], fill=GOLD, width=S(7*u))
    d.ellipse([S(x-6*u), S(y-84*u), S(x+86*u), S(y-30*u)], fill=WHITE, outline=GOLD, width=S(5*u))
    d.ellipse([S(x+18*u), S(y-72*u), S(x+62*u), S(y-42*u)], fill=GOLD_L)
    for i, dx in enumerate([-30, 0, 30]):
        d.line([S(x+40*u+dx*u*0.4), S(y-24*u), S(x+40*u+dx*u), S(y+58*u)],
               fill=(255, 240, 170), width=S(3*u))

def rings(d, cx, cy, radii, col, width=2):
    for r in radii:
        d.ellipse([S(cx-r), S(cy-r), S(cx+r), S(cy+r)], outline=col, width=S(width))

# ---------------------------------------------------------------- hero
def hero():
    w, h = 2400, 1600
    img = canvas(w, h, (8, 92, 86), (3, 38, 36)); d = ImageDraw.Draw(img, 'RGBA')
    rng = random.Random(11)
    # wall arches
    for cx, aw, ah, col in [(420, 560, 1150, (10, 104, 97)), (1200, 760, 1300, (12, 122, 113)),
                             (1980, 560, 1150, (10, 104, 97))]:
        arch(d, cx, 180, aw, ah, fill=col + (255,))
        arch(d, cx, 180, aw, ah, outline=GOLD + (140,), width=3)
        arch(d, cx, 250, aw - 130, ah - 140, fill=(16, 138, 127, 255))
    # floor
    d.rectangle([0, S(1330), S(w), S(h)], fill=(4, 56, 52, 255))
    d.line([0, S(1330), S(w), S(1330)], fill=GOLD + (200,), width=S(4))
    for i in range(9):
        x = 160 + i * 260
        d.line([S(x), S(1336), S(x - 120), S(h)], fill=(14, 110, 102, 160), width=S(3))
    # big tooth in centre arch with halo
    rings(d, 1200, 640, [330, 400, 475], (245, 197, 24, 90), 3)
    glow = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([S(830), S(270), S(1570), S(1010)], fill=(255, 226, 122, 70))
    img.paste(Image.alpha_composite(img.convert('RGBA'), glow.filter(ImageFilter.GaussianBlur(S(60)))).convert('RGB'), (0, 0))
    d = ImageDraw.Draw(img, 'RGBA')
    tooth(d, 1200, 640, 560, 620, fill=(255, 255, 255, 255), outline=GOLD, width=7)
    sparkle(d, 1520, 330, 46); sparkle(d, 880, 420, 30); sparkle(d, 1460, 900, 26, MINT)
    # chair + lamp + plant
    chair(d, 620, 1080, 1.55); lamp(d, 700, 700, 1.35)
    plant(d, 1960, 1180, 1.7); plant(d, 330, 1210, 1.25, TEAL)
    # side cabinets / frames
    for x in (300, 1980):
        d.rounded_rectangle([S(x-130), S(520), S(x+130), S(820)], S(18), fill=(6, 70, 66, 255), outline=GOLD + (160,), width=S(3))
        tooth(d, x, 650, 150, 170, fill=None, outline=GOLD_L, width=5, shine=False)
    dots(d, w, h, rng, 140, (255, 240, 190), (1.5, 4.5))
    finish(img, f'{ROOT}/hero-clinic.webp', w, h, 83, seed=11)
    finish(img, f'{ROOT}/hero-clinic-1200.webp', 1200, 800, 81, seed=12)

def smile():
    w, h = 2000, 1400
    img = canvas(w, h, (219, 246, 236), (150, 220, 196)); d = ImageDraw.Draw(img, 'RGBA')
    rng = random.Random(21)
    arch(d, 1000, 130, 1150, 1150, fill=(255, 255, 255, 120))
    arch(d, 1000, 130, 1150, 1150, outline=GOLD + (180,), width=4)
    # smile arc of teeth
    for i in range(9):
        t = i / 8; ang = math.radians(205 - t * 130)
        cx = 1000 + 560 * math.cos(ang); cy = 560 - 430 * math.sin(ang) + 260
        sz = 120 + 90 * math.sin(math.pi * t)
        tooth(d, cx, cy, sz, sz * 1.12, fill=WHITE, outline=(13, 116, 109), width=4)
    d.arc([S(360), S(300), S(1640), S(1250)], 25, 155, fill=GOLD, width=S(10))
    sparkle(d, 420, 300, 40, GOLD); sparkle(d, 1600, 280, 48, GOLD); sparkle(d, 1000, 210, 34, TEAL_M)
    dots(d, w, h, rng, 80, (13, 116, 109), (1.5, 4))
    finish(img, f'{ROOT}/smile.webp', w, h, 83, seed=21)
    finish(img, f'{ROOT}/smile-1000.webp', 1000, 700, 81, seed=22)

# ---------------------------------------------------------------- services
def motif(d, kind, cx, cy, u=1.0):
    if kind == 'sparkle':
        tooth(d, cx, cy, 340*u, 380*u); sparkle(d, cx+230*u, cy-200*u, 52*u); sparkle(d, cx-240*u, cy-120*u, 36*u, MINT)
    elif kind == 'sun':
        for i in range(12):
            a = math.radians(i * 30)
            d.line([S(cx+250*u*math.cos(a)), S(cy+250*u*math.sin(a)),
                    S(cx+320*u*math.cos(a)), S(cy+320*u*math.sin(a))], fill=GOLD, width=S(9*u))
        tooth(d, cx, cy, 340*u, 380*u)
    elif kind == 'implant':
        tooth(d, cx, cy-150*u, 330*u, 300*u)
        for i in range(5):
            y = cy + 40*u + i * 52*u; half = (95 - i * 13) * u
            d.line([S(cx-half), S(y), S(cx+half), S(y+26*u)], fill=GOLD, width=S(13*u))
        d.polygon([(S(cx-46*u), S(cy+300*u)), (S(cx+46*u), S(cy+300*u)), (S(cx), S(cy+380*u))], fill=GOLD_D)
    elif kind == 'aligner':
        for k, off in enumerate([-90, 0, 90]):
            d.arc([S(cx-300*u), S(cy-190*u+off*u), S(cx+300*u), S(cy+300*u+off*u)], 15, 165,
                  fill=[MINT, WHITE, GOLD_L][k], width=S(26*u))
        for i in range(7):
            t = i / 6; ang = math.radians(160 - t * 140)
            tooth(d, cx + 285*u*math.cos(ang), cy + 55*u - 235*u*math.sin(ang), 74*u, 84*u,
                  fill=WHITE, outline=TEAL_M, width=3, shine=False)
    elif kind == 'plus':
        tooth(d, cx, cy, 350*u, 390*u)
        d.rounded_rectangle([S(cx-26*u), S(cy-110*u), S(cx+26*u), S(cy+110*u)], S(20*u), fill=TEAL_M)
        d.rounded_rectangle([S(cx-110*u), S(cy-26*u), S(cx+110*u), S(cy+26*u)], S(20*u), fill=TEAL_M)
    elif kind == 'shield':
        pts = [(cx, cy-300*u), (cx+240*u, cy-210*u), (cx+240*u, cy+40*u), (cx, cy+320*u),
               (cx-240*u, cy+40*u), (cx-240*u, cy-210*u)]
        d.polygon([(S(x), S(y)) for x, y in pts], fill=(255,255,255,40), outline=GOLD, width=S(8*u))
        tooth(d, cx, cy-10*u, 260*u, 290*u)
    elif kind == 'extract':
        tooth(d, cx, cy+40*u, 320*u, 360*u)
        d.line([S(cx), S(cy-330*u), S(cx), S(cy-190*u)], fill=GOLD, width=S(14*u))
        d.polygon([(S(cx-52*u), S(cy-300*u)), (S(cx+52*u), S(cy-300*u)), (S(cx), S(cy-380*u))], fill=GOLD)
        d.arc([S(cx-260*u), S(cy+180*u), S(cx+260*u), S(cy+380*u)], 20, 160, fill=MINT, width=S(8*u))
    elif kind == 'root':
        tooth(d, cx, cy-60*u, 350*u, 400*u, fill=(255,255,255,235))
        for dx in (-80, 0, 80):
            d.line([S(cx+dx*u*0.4), S(cy-190*u), S(cx+dx*u), S(cy+190*u)], fill=(220, 90, 80), width=S(10*u))
            d.ellipse([S(cx+dx*u-16*u), S(cy+180*u), S(cx+dx*u+16*u), S(cy+212*u)], fill=GOLD)
    elif kind == 'crown':
        tooth(d, cx, cy+70*u, 340*u, 360*u)
        pts = [(cx-230*u, cy-120*u), (cx-190*u, cy-300*u), (cx-70*u, cy-180*u), (cx, cy-330*u),
               (cx+70*u, cy-180*u), (cx+190*u, cy-300*u), (cx+230*u, cy-120*u)]
        d.polygon([(S(x), S(y)) for x, y in pts], fill=GOLD, outline=GOLD_D, width=S(5*u))
        d.rounded_rectangle([S(cx-230*u), S(cy-130*u), S(cx+230*u), S(cy-84*u)], S(14*u), fill=GOLD_D)
    elif kind == 'denture':
        d.arc([S(cx-330*u), S(cy-260*u), S(cx+330*u), S(cy+300*u)], 10, 170, fill=(240, 150, 160), width=S(44*u))
        for i in range(9):
            t = i / 8; ang = math.radians(168 - t * 156)
            tooth(d, cx + 318*u*math.cos(ang), cy + 20*u - 268*u*math.sin(ang), 82*u, 96*u,
                  fill=WHITE, outline=TEAL_M, width=3, shine=False)
    elif kind == 'veneer':
        for k, off in enumerate([70, 35, 0]):
            tooth(d, cx+off*u, cy-off*u*0.6, 330*u, 370*u,
                  fill=[(168,230,207), (219,246,236), WHITE][k],
                  outline=[TEAL_M, GOLD, GOLD_D][k], width=5)
        sparkle(d, cx+250*u, cy-230*u, 44*u)
    elif kind == 'braces':
        for i in range(7):
            x = cx + (i - 3) * 118 * u
            tooth(d, x, cy, 104*u, 150*u, fill=WHITE, outline=TEAL_M, width=3, shine=False)
            d.rounded_rectangle([S(x-26*u), S(cy-26*u), S(x+26*u), S(cy+26*u)], S(8*u),
                                fill=(200, 215, 220), outline=TEAL_D, width=S(3*u))
        d.line([S(cx-420*u), S(cy), S(cx+420*u), S(cy)], fill=GOLD_D, width=S(7*u))
    else:
        tooth(d, cx, cy, 340*u, 380*u)

SERVICES = [
 ('scaling-polishing','sparkle'), ('teeth-whitening','sun'), ('implants','implant'),
 ('clear-aligners','aligner'), ('fillings','plus'), ('pit-fissure-sealants','shield'),
 ('simple-extractions','extract'), ('surgical-extractions','shield'),
 ('root-canal-treatments','root'), ('crowns-and-bridge','crown'), ('dentures','denture'),
 ('veneers','veneer'), ('metal-braces','braces'),
]
PALETTES = [((8,92,86),(3,38,36)), ((13,116,109),(6,70,66)), ((6,78,74),(10,42,40)),
            ((16,138,127),(4,56,52)), ((10,104,97),(5,60,64))]

def service_art(idx, sid, kind):
    w, h = 1400, 1050
    top, bot = PALETTES[idx % len(PALETTES)]
    img = canvas(w, h, top, bot); d = ImageDraw.Draw(img, 'RGBA')
    rng = random.Random(100 + idx)
    arch(d, 700, 90, 820, 900, fill=(255, 255, 255, 26))
    arch(d, 700, 90, 820, 900, outline=GOLD + (150,), width=3)
    rings(d, 700, 520, [360, 430], (255, 255, 255, 60), 2)
    motif(d, kind, 700, 520, 0.92)
    plant(d, 150, 850, 0.85); plant(d, 1250, 860, 0.75, TEAL)
    dots(d, w, h, rng, 70, (255, 240, 190), (1.5, 4))
    finish(img, f'{ROOT}/services/{sid}.webp', w, h, 82, seed=100 + idx)
    finish(img, f'{ROOT}/services/{sid}-700.webp', 700, 525, 80, seed=200 + idx)

# ---------------------------------------------------------------- doctors
DOCTORS = ['minam-qureshi','zeeshan-tahir','hamza-shahid','anns-aftab',
           'isham-jawaid','abdullah-wasti','zunera-wajid','shanza-toor']
SKIN = [(238,195,160),(226,178,140),(245,205,175),(232,186,148),
        (240,200,168),(228,180,142),(248,212,185),(250,216,190)]
HAIR = [(38,30,28),(24,22,24),(52,38,30),(30,26,26),(44,34,28),(26,24,26),(70,48,36),(96,64,44)]
COAT = [(255,255,255),(240,250,246),(255,255,255),(236,248,242),
        (255,255,255),(242,250,246),(255,255,255),(255,252,244)]

def doctor_art(idx, did):
    w, h = 1000, 1250
    top, bot = PALETTES[(idx + 1) % len(PALETTES)]
    img = canvas(w, h, top, bot); d = ImageDraw.Draw(img, 'RGBA')
    rng = random.Random(300 + idx)
    arch(d, 500, 110, 700, 1040, fill=(255, 255, 255, 30))
    arch(d, 500, 110, 700, 1040, outline=GOLD + (170,), width=3)
    rings(d, 500, 470, [300, 365], (245, 197, 24, 90), 3)
    skin, hair, coat = SKIN[idx], HAIR[idx], COAT[idx]
    female = idx >= 6
    # shoulders / coat
    d.pieslice([S(140), S(760), S(860), S(1420)], 180, 360, fill=coat + (255,))
    d.polygon([(S(410), S(820)), (S(590), S(820)), (S(500), S(1080))], fill=TEAL_M + (255,))  # scrubs V
    d.line([S(410), S(820), S(500), S(1080)], fill=GOLD, width=S(6))
    d.line([S(590), S(820), S(500), S(1080)], fill=GOLD, width=S(6))
    # neck + head
    d.rounded_rectangle([S(455), S(640), S(545), S(850)], S(30), fill=lerp(skin, (0,0,0), 0.08) + (255,))
    if female:  # hair behind shoulders
        d.rounded_rectangle([S(300), S(300), S(700), S(900)], S(190), fill=hair + (255,))
    d.ellipse([S(345), S(300), S(655), S(690)], fill=skin + (255,))
    # hair cap
    d.pieslice([S(335), S(270), S(665), S(560)], 180, 360, fill=hair + (255,))
    if female:
        d.pieslice([S(330), S(260), S(670), S(600)], 180, 360, fill=hair + (255,))
        d.ellipse([S(360), S(330), S(640), S(660)], fill=skin + (255,))
    # calm facial features (minimal, dignified)
    for ex in (445, 555):
        d.ellipse([S(ex-13), S(468), S(ex+13), S(500)], fill=INK)
        d.ellipse([S(ex-4), S(472), S(ex+6), S(484)], fill=WHITE)
        d.arc([S(ex-30), S(428), S(ex+30), S(458)], 195, 345, fill=hair, width=S(7))
    d.arc([S(488), S(500), S(518), S(560)], 300, 80, fill=lerp(skin, (0,0,0), 0.25), width=S(5))
    d.arc([S(450), S(545), S(550), S(625)], 20, 160, fill=(190, 110, 100), width=S(8))  # smile
    for bx in (400, 600):
        d.ellipse([S(bx-34), S(525), S(bx+34), S(565)], fill=(245, 170, 150, 90))
    # stethoscope-ish gold curve + tooth badge
    d.arc([S(360), S(800), S(640), S(1120)], 20, 160, fill=TEAL_D, width=S(10))
    d.ellipse([S(600), S(1010), S(672), S(1082)], fill=GOLD, outline=GOLD_D, width=S(5))
    tooth(d, 250, 1050, 90, 100, fill=None, outline=GOLD_L, width=4, shine=False)
    sparkle(d, 780, 300, 34); sparkle(d, 210, 420, 24, MINT)
    dots(d, w, h, rng, 60, (255, 240, 190), (1.5, 4))
    finish(img, f'{ROOT}/doctors/{did}.webp', w, h, 82, seed=300 + idx)
    finish(img, f'{ROOT}/doctors/{did}-500.webp', 500, 625, 80, seed=400 + idx)

# ---------------------------------------------------------------- gallery / misc
def gallery():
    scenes = ['reception', 'treatment', 'consult', 'sterile', 'waiting', 'smile-studio']
    for idx, name in enumerate(scenes):
        w, h = 1600, 1200
        top, bot = PALETTES[idx % len(PALETTES)] if idx % 2 == 0 else ((219,246,236),(150,220,196))
        img = canvas(w, h, top, bot); d = ImageDraw.Draw(img, 'RGBA')
        rng = random.Random(500 + idx); dark = idx % 2 == 0
        for cx in (350, 800, 1250):
            arch(d, cx, 140, 380, 820, fill=(255,255,255,28) if dark else (13,116,109,36))
            arch(d, cx, 140, 380, 820, outline=GOLD + (150,), width=3)
        d.rectangle([0, S(990), S(w), S(h)], fill=(4,56,52,255) if dark else (13,116,109,255))
        d.line([0, S(990), S(w), S(990)], fill=GOLD, width=S(4))
        if name == 'reception':
            d.rounded_rectangle([S(430), S(760), S(1170), S(990)], S(20), fill=CREAM + (255,))
            d.rounded_rectangle([S(430), S(760), S(1170), S(830)], S(20), fill=GOLD + (255,))
            tooth(d, 800, 470, 300, 340, fill=WHITE if dark else WHITE, outline=GOLD, width=6)
            plant(d, 260, 880, 1.1); plant(d, 1340, 880, 1.1)
        elif name == 'treatment':
            chair(d, 760, 760, 1.5); lamp(d, 1080, 520, 1.4); plant(d, 250, 880, 1.0)
        elif name == 'consult':
            tooth(d, 800, 520, 380, 430); rings(d, 800, 520, [330, 400], GOLD + (110,), 3)
            sparkle(d, 1150, 300, 40); sparkle(d, 450, 340, 30, MINT if dark else TEAL_M)
        elif name == 'sterile':
            for i, x in enumerate((480, 800, 1120)):
                d.rounded_rectangle([S(x-120), S(420), S(x+120), S(900)], S(18),
                                    fill=(255,255,255,235), outline=TEAL_M, width=S(4))
                motif(d, ['shield','sparkle','plus'][i], x, 640, 0.42)
        elif name == 'waiting':
            for x in (480, 800, 1120):
                d.rounded_rectangle([S(x-150), S(700), S(x+150), S(900)], S(36), fill=MINT + (255,))
                d.rounded_rectangle([S(x-150), S(560), S(x+150), S(740)], S(36), fill=MINT_L + (255,))
            plant(d, 200, 860, 1.0); plant(d, 1400, 860, 1.0)
        else:
            for i in range(7):
                t = i / 6; ang = math.radians(200 - t * 140)
                tooth(d, 800 + 430*math.cos(ang), 480 - 330*math.sin(ang) + 200,
                      130 + 60*math.sin(math.pi*t), 150 + 70*math.sin(math.pi*t),
                      fill=WHITE, outline=TEAL_M, width=4)
            d.arc([S(330), S(260), S(1270), S(1020)], 25, 155, fill=GOLD, width=S(9))
        dots(d, w, h, rng, 80, (255,240,190) if dark else (13,116,109), (1.5, 4))
        finish(img, f'{ROOT}/gallery/{name}.webp', w, h, 82, seed=500 + idx)
        finish(img, f'{ROOT}/gallery/{name}-800.webp', 800, 600, 80, seed=600 + idx)

def misc():
    # about / login tall scene
    w, h = 1600, 2000
    img = canvas(w, h, (8, 92, 86), (3, 38, 36)); d = ImageDraw.Draw(img, 'RGBA')
    rng = random.Random(71)
    arch(d, 800, 150, 1050, 1650, fill=(255,255,255,26))
    arch(d, 800, 150, 1050, 1650, outline=GOLD + (160,), width=3)
    rings(d, 800, 720, [400, 480], (245,197,24,90), 3)
    tooth(d, 800, 720, 520, 580, fill=WHITE, outline=GOLD, width=7)
    sparkle(d, 1180, 420, 46); sparkle(d, 430, 560, 32, MINT)
    chair(d, 800, 1500, 1.35); lamp(d, 1150, 1180, 1.25); plant(d, 280, 1620, 1.3)
    dots(d, w, h, rng, 110, (255,240,190), (1.5, 4.5))
    finish(img, f'{ROOT}/login-clinic.webp', w, h, 83, seed=71)
    finish(img, f'{ROOT}/about-clinic.webp', 1600, 1200, 83, seed=72) if False else None
    # about wide = crop of hero-style
    img2 = canvas(2000, 1500, (13,116,109), (4,56,52)); d2 = ImageDraw.Draw(img2, 'RGBA')
    for cx in (450, 1000, 1550):
        arch(d2, cx, 160, 460, 1050, fill=(255,255,255,28)); arch(d2, cx, 160, 460, 1050, outline=GOLD+(150,), width=3)
    tooth(d2, 1000, 640, 420, 470, fill=WHITE, outline=GOLD, width=6)
    chair(d2, 520, 1120, 1.15); plant(d2, 1560, 1150, 1.3); lamp(d2, 1330, 820, 1.1)
    dots(d2, 2000, 1500, rng, 100, (255,240,190), (1.5, 4))
    finish(img2, f'{ROOT}/about-clinic.webp', 2000, 1500, 83, seed=72)
    finish(img2, f'{ROOT}/about-clinic-1000.webp', 1000, 750, 81, seed=73)
    # OG image with text
    og = canvas(1200, 630, (8,92,86), (3,38,36)); od = ImageDraw.Draw(og, 'RGBA')
    arch(od, 950, 60, 420, 560, fill=(255,255,255,26)); arch(od, 950, 60, 420, 560, outline=GOLD+(170,), width=3)
    tooth(od, 950, 320, 260, 290, fill=WHITE, outline=GOLD, width=6)
    try:
        serif = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', S(74))
        sans = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', S(30))
        sansb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', S(30))
    except Exception:
        serif = sans = sansb = ImageFont.load_default()
    od.text((S(80), S(150)), 'Dental Prestige', font=serif, fill=WHITE)
    od.text((S(82), S(255)), 'Your Calm Dental Home · Lahore', font=sans, fill=MINT_L)
    od.text((S(82), S(330)), 'Mon–Sat 2:00 PM – 9:00 PM', font=sansb, fill=GOLD_L)
    od.text((S(82), S(385)), 'Call 0335 1021026', font=sans, fill=WHITE)
    finish(og, f'{ROOT}/og.jpg', 1200, 630, 84, seed=74)
    # favicons
    for size, name in [(512,'icon-512.png'), (192,'icon-192.png'), (180,'apple-touch-icon.png'), (32,'favicon-32.png')]:
        ic = gradient(size*SS, size*SS, TEAL, TEAL_D); idr = ImageDraw.Draw(ic, 'RGBA')
        tooth(idr, size/2, size/2, size*0.62, size*0.70, fill=None, outline=GOLD, width=max(2, size//28), shine=False)
        finish(ic, f'{ROOT}/{name}', size, size, 90, seed=75)

if __name__ == '__main__':
    hero(); smile()
    for i, (sid, kind) in enumerate(SERVICES): service_art(i, sid, kind)
    for i, did in enumerate(DOCTORS): doctor_art(i, did)
    gallery(); misc()
    total = 0
    for base, _, files in os.walk(ROOT):
        for f in files: total += os.path.getsize(os.path.join(base, f))
    print(f'TOTAL assets: {total/1024/1024:.2f} MB')
