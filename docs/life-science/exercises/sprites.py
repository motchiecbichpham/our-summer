"""The animals, plants and things on the exercise covers, in the style of ../covers/draw.py (same outlines and colours).
Every sprite is drawn with its feet at y = 0 and its middle at x = 0, and returns SVG; `at` places it."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'covers'))
from draw import (AMBER, BLUE, GLASS, GLOW, GOLD, GREEN, GREEN2, GREEN3, INK, INK2, LAVA, LIQUID, RAISED, RED_SOFT, RUST,  # noqa: E402,F401
                  S, SAND, VIOLET, WOOD, butterfly as BUTTERFLY, caterpillar as CATERPILLAR, chrysalis as CHRYSALIS,
                  egg as EGG, eye, leaf, shine, svg, tray, tube)

SOIL, WHITE, PINK, GREY = '#7a5134', '#ffffff', '#f3b7b0', '#b9b2a8'


def at(x, y, inner, scale=1.0, flip=False, turn=0):
    rotate = f' rotate({turn})' if turn else ''
    return f'<g transform="translate({x} {y}){rotate} scale({-scale if flip else scale} {scale})">{inner}</g>\n'


def path(d, fill='none', extra=''):
    return f'<path d="{d}" fill="{fill}" {S} {extra}/>'


def oval(x, y, rx, ry, fill, outline=True):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" {S if outline else ""}/>'


def box(x, y, w, h, fill, r=8):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {S}/>'


def pupil(x, y, r=5):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>'


def line(d, colour=INK, w=5):
    return f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def text(x, y, value, size=60, fill=INK2):
    return (f'<text x="{x}" y="{y}" font-family="ui-monospace, Menlo, monospace" font-size="{size}" font-weight="700" '
            f'fill="{fill}" text-anchor="middle">{value}</text>')


# ---- Four-legged animals, seen from the side, facing right ----
def quad(c, ears, tail='', marks='', snout='', over='', legs=54, w=92, h=48, r=40, hoof=None):
    top = -legs - h
    hx, hy = w + 6, top - 34
    leg = ''.join(box(x, -legs - 20, 22, legs + 20, c, 7) + (box(x, -14, 22, 14, hoof, 4) if hoof else '')
                  for x in (-w + 12, -w + 44, w - 66, w - 34))
    neck = path(f'M{w - 46} {top - 6} L{hx - 24} {hy - 8} L{hx + 20} {hy + 26} L{w - 8} {top + 24} Z', c)
    return (tail + leg + neck + oval(0, top, w, h, c) + marks
            + f'<g transform="translate({hx} {hy})">{ears}{oval(0, 0, r, r * .88, c)}{snout}{pupil(8, -8)}{over}</g>')


def ear(x, y, turn, c, rx=10, ry=20):
    return f'<g transform="rotate({turn} {x} {y})">{oval(x, y, rx, ry, c)}</g>'


def snout(c, rx=22, ry=17, nose=INK):
    return oval(28, 12, rx, ry, c) + pupil(40, 6, 5 if nose == INK else 0) + path('M24 20 Q34 26 42 19')


def tail(d, c, w=9):
    return tube(d, c, w)


def cow():
    spots = oval(-34, -116, 26, 18, INK2, False) + oval(24, -84, 20, 13, INK2, False) + oval(-8, -74, 12, 8, INK2, False)
    horns = path('M-16 -30 Q-24 -52 -10 -58 Q-10 -44 -2 -34 Z M10 -34 Q14 -54 28 -54 Q22 -42 24 -28 Z', SAND)
    return quad(WHITE, horns + ear(-32, -16, -65, WHITE), tail('M-88 -116 Q-116 -90 -106 -46', WHITE, 7) + oval(-106, -40, 9, 14, INK2),
                spots + oval(34, -58, 18, 10, PINK), oval(24, 14, 26, 19, PINK) + pupil(18, 12, 3) + pupil(34, 12, 3), legs=58, w=96, h=52, hoof=INK2)


def dog(c=WOOD):
    return quad(c, '', tail('M-70 -86 Q-104 -100 -100 -134', c, 11), oval(-20, -92, 26, 15, RAISED, False), snout(RAISED),
                ear(-26, 2, 16, RUST, 13, 27) + line('M-12 34 Q4 44 20 38', LAVA, 8), legs=42, w=72, h=36, r=38)


def puppy():
    return at(0, 0, dog(AMBER), .72)


def zebra():
    bars = ''.join(line(f'M{x} {-136 + abs(x) * .18:.0f} Q{x + 9} -106 {x - 2} {-72 - abs(x) * .1:.0f}', INK2, 9) for x in range(-70, 71, 23))
    face = line('M-22 -26 Q-12 -12 -24 2 M-6 -32 Q2 -22 -4 -14', INK2, 7)
    mane = path('M-40 20 Q-58 -14 -30 -48 L-12 -36 Q-32 -10 -24 24 Z', INK2)
    socks = ''.join(line(f'M{x} -42 h18 M{x} -28 h18', INK2, 6) for x in (-76, -44, 28, 60))
    return quad(WHITE, mane + ear(-4, -42, -10, WHITE, 9, 19), tail('M-86 -106 Q-108 -84 -102 -54', WHITE, 7) + oval(-102, -48, 7, 13, INK2),
                bars + socks, oval(28, 12, 21, 16, GREY) + pupil(38, 8, 3), face, legs=62, w=90, h=42, r=37, hoof=INK2)


def cat(c=RUST):
    ears_ = path('M-32 -18 L-28 -54 L-6 -34 Z M8 -34 L28 -52 L32 -16 Z', c)
    whiskers = line('M24 10 L52 4 M24 16 L52 18', INK, 3)
    return quad(c, ears_, tail('M-64 -80 Q-112 -84 -98 -140 Q-90 -156 -78 -146', c, 12),
                line('M-30 -108 v20 M-8 -112 v22 M14 -110 v20', INK2, 6), oval(20, 12, 15, 11, RAISED) + pupil(24, 7, 4), whiskers, legs=36, w=66, h=34, r=37)


def lion():
    mane = ''.join(oval(50 * math.cos(a), 46 * math.sin(a), 20, 20, RUST) for a in [k * math.pi / 5 for k in range(10)])
    return quad(GLOW, mane, tail('M-76 -96 Q-116 -90 -110 -132', GLOW, 8) + oval(-110, -140, 12, 14, RUST), '', snout(RAISED, 20, 16), legs=48, w=82, h=40, r=38)


def pig():
    return quad(PINK, path('M-26 -24 L-34 -50 L-6 -38 Z', PINK) + path('M4 -38 L24 -50 L24 -22 Z', PINK), path('M-84 -84 q-20 -6 -16 -20 q10 -10 14 2 q-4 14 -22 8'), '',
                oval(30, 10, 17, 19, RED_SOFT) + pupil(26, 10, 3) + pupil(36, 10, 3), legs=32, w=84, h=50, r=40)


def bear():
    c = '#9a6b45'
    return quad(c, oval(-24, -32, 14, 14, c) + oval(18, -34, 14, 14, c), oval(-92, -104, 12, 11, c), '', snout(SAND, 23, 18), legs=42, w=92, h=56, r=45)


def rabbit():
    c = '#d8d0c4'
    return (oval(-58, -34, 18, 17, WHITE) + oval(0, -46, 62, 44, c) + oval(-28, -12, 34, 13, c) + oval(42, -9, 20, 10, c)
            + ear(38, -146, -12, c, 12, 40) + ear(64, -144, 10, c, 12, 40) + oval(52, -92, 34, 30, c) + pupil(62, -98) + pupil(84, -90, 5)
            + path('M74 -80 Q80 -74 86 -80'))


def mouse():
    c = '#c9c2b8'
    return (tail('M-48 -22 Q-90 -6 -100 -40', PINK, 6) + path('M-52 0 C-62 -52 -10 -76 30 -54 C60 -46 82 -26 86 -16 C76 0 40 0 -52 0 Z', c)
            + oval(16, -58, 20, 20, c) + oval(16, -58, 11, 11, PINK) + pupil(50, -32) + pupil(86, -17, 6) + line('M70 -14 L96 -2 M70 -18 L102 -22', INK, 3))


def monkey():
    c = '#9a6b45'
    return (tail('M-36 -40 Q-100 -30 -88 -96 Q-78 -124 -62 -104', c, 10) + box(-34, -36, 24, 36, c) + box(10, -36, 24, 36, c)
            + oval(0, -66, 42, 46, c) + oval(0, -60, 25, 30, SAND) + tail('M-36 -86 Q-66 -66 -50 -36', c, 13) + tail('M36 -86 Q74 -104 66 -146', c, 13)
            + oval(-46, -142, 15, 17, SAND) + oval(46, -142, 15, 17, SAND) + oval(0, -142, 46, 42, c) + oval(0, -130, 32, 26, SAND)
            + pupil(-14, -142) + pupil(14, -142) + path('M-12 -122 Q0 -112 12 -122'))


def frog():
    return (oval(-58, -14, 32, 14, GREEN3) + oval(58, -14, 32, 14, GREEN3) + path('M-62 -12 C-70 -92 70 -92 62 -12 C50 4 -50 4 -62 -12 Z', GREEN3)
            + oval(0, -22, 38, 20, GREEN, False) + oval(-32, -84, 24, 24, GREEN3) + oval(32, -84, 24, 24, GREEN3) + eye(-32, -86, 14) + eye(32, -86, 14)
            + path('M-30 -50 Q0 -32 30 -50') + line('M-34 0 v-16 M34 0 v-16', INK, 3))


def hop():
    return (tube('M-44 -34 Q-96 -10 -70 30', GREEN3, 16) + tube('M44 -34 Q96 -10 70 30', GREEN3, 16) + at(0, -10, frog(), .9))


# ---- Birds, sea and garden animals ----
def hen():
    return (line('M-12 0 v-26 M14 0 v-26 M-24 0 h22 M2 0 h22', GOLD, 7) + path('M-66 -96 C-70 -10 60 -6 62 -70 L62 -128 C50 -150 18 -146 16 -112 C-10 -80 -40 -84 -66 -96 Z', WHITE)
            + path('M-34 -66 Q-6 -34 22 -62 Q0 -72 -34 -66 Z', SAND) + path('M22 -142 q4 -22 16 -8 q6 -16 14 0 q12 -4 8 16 Z', LAVA)
            + path('M62 -124 L84 -114 L62 -106 Z', GLOW) + oval(60, -96, 7, 11, LAVA) + pupil(44, -122))


def pigeon():
    c = '#a9b3c2'
    return (line('M-6 0 v-24 M14 0 v-24 M-14 0 h18 M8 0 h18', LAVA, 6) + path('M-98 -62 L-50 -84 C-20 -110 20 -100 28 -130 C40 -158 76 -150 74 -122 C76 -50 30 -18 -8 -20 C-40 -22 -60 -44 -98 -62 Z', c)
            + path('M-70 -64 C-40 -92 10 -84 20 -56 C0 -36 -40 -40 -70 -64 Z', GLASS) + path('M74 -128 L94 -120 L73 -114 Z', GLOW) + path('M34 -116 Q52 -104 72 -106', 'none')
            + pupil(56, -130))


def hawk():
    return (path('M-22 -30 L-34 10 L0 -4 L34 10 L22 -30 Z', WOOD) + path('M-14 -76 C-60 -130 -110 -116 -128 -76 C-100 -84 -90 -60 -70 -58 C-56 -40 -30 -36 -14 -40 Z', WOOD)
            + path('M14 -76 C60 -130 110 -116 128 -76 C100 -84 90 -60 70 -58 C56 -40 30 -36 14 -40 Z', WOOD) + oval(0, -52, 24, 38, SAND) + oval(0, -100, 20, 20, RUST)
            + pupil(-7, -104, 4) + pupil(7, -104, 4) + path('M-6 -96 L6 -96 L0 -82 Z', GLOW))


def nightjar():
    c = '#a98a66'
    return (path('M-126 -20 L-40 -66 C0 -94 40 -92 64 -78 C92 -74 96 -40 70 -30 C40 -10 -40 -6 -126 -20 Z', c) + path('M-96 -24 C-50 -62 10 -60 30 -36 C0 -18 -50 -14 -96 -24 Z', SOIL)
            + ''.join(oval(x, y, 6, 3, SAND, False) for x, y in [(-60, -28), (-36, -38), (-12, -30), (6, -42), (-34, -24)]) + path('M88 -58 L104 -50 L86 -46 Z', INK2)
            + line('M58 -60 q10 7 20 0', INK, 4) + line('M40 -76 q10 -6 22 0 M48 -68 q6 -4 12 0', SAND, 4))


def fish(c=GLOW):
    return (path('M-54 -44 L-104 -82 L-96 -42 L-104 -6 Z', RUST) + path('M-20 -80 Q4 -112 36 -84 Z', RUST) + path('M-62 -44 C-30 -96 50 -96 80 -44 C50 4 -30 4 -62 -44 Z', c)
            + path('M36 -76 Q22 -44 36 -12') + eye(54, -54, 10) + path('M78 -40 Q66 -34 62 -38') + path('M-6 -40 Q-22 -26 -30 -34 Q-24 -50 -6 -40 Z', RUST))


def dolphin():
    c = '#8fb0cc'
    return (path('M-96 -30 L-136 -56 L-126 -20 L-140 12 Z', c) + path('M-14 -92 Q-16 -130 -44 -136 Q-46 -108 -50 -84 Z', c)
            + path('M-108 -24 C-70 -96 30 -110 78 -72 C90 -66 118 -62 126 -52 C118 -40 96 -42 84 -40 C40 0 -40 -2 -108 -24 Z', c)
            + path('M-60 -14 C-10 -24 50 -28 84 -40 C40 0 -20 -2 -60 -14 Z', WHITE) + path('M10 -28 Q0 6 -24 12 Q-20 -14 -12 -26 Z', c) + pupil(68, -62) + path('M118 -50 Q98 -46 86 -52'))


def crab():
    claw = path('M62 -56 Q92 -66 92 -92 C74 -100 72 -126 92 -136 C92 -122 100 -118 106 -114 C112 -120 118 -126 116 -138 C138 -124 132 -98 110 -90 Q112 -56 68 -40 Z', LAVA)
    legs = ''.join(line(f'M{x} -26 Q{x + 30} -22 {x + 34} 0', INK, 9) + line(f'M{x} -26 Q{x + 30} -22 {x + 34} 0', LAVA, 4) for x in (34, 50, 64))
    half = claw + legs
    return (half + f'<g transform="scale(-1 1)">{half}</g>' + line('M-20 -70 v-22 M20 -70 v-22', INK, 5) + oval(0, -46, 74, 36, LAVA) + eye(-20, -98, 11) + eye(20, -98, 11)
            + path('M-18 -42 Q0 -30 18 -42'))


def snail():
    return (path('M-90 0 C-70 -24 40 -14 52 -40 C56 -78 92 -76 90 -44 C90 -14 76 0 50 0 Z', SAND) + line('M66 -66 L60 -96 M80 -66 L90 -94', INK, 4) + pupil(60, -98) + pupil(91, -97)
            + oval(-14, -58, 52, 50, RUST) + path('M-14 -58 q12 -14 20 2 q2 22 -22 22 q-30 -4 -26 -34 q10 -30 42 -24 q28 12 24 42'))


def worm():
    return (tube('M-96 -14 Q-64 -70 -28 -26 T40 -28 Q62 -60 92 -38', PINK, 24) + line('M-30 -38 l8 16 M-18 -28 l-2 18', INK, 3) + pupil(90, -42, 4) + line('M-70 -52 l10 14 M14 -24 l10 14 M54 -58 l14 12', INK, 3))


def snake():
    return (tube('M-104 -12 Q-70 -60 -40 -20 T20 -20 Q46 -52 40 -84 Q36 -112 66 -112', GREEN2, 24) + line('M-76 -38 l12 10 M-34 -18 l4 -12 M4 -12 l8 12 M38 -48 l-14 -4', GREEN3, 6)
            + oval(72, -112, 30, 20, GREEN2) + pupil(80, -118) + line('M100 -108 h18 l8 -7 M118 -108 l8 7', LAVA, 4))


# ---- Insects and spiders, seen from above (centre at 0, 0) ----
def six_legs(colour=INK2, reach=92, w=8):
    half = ''.join(line(d, colour, w) for d in (f'M10 -14 L{reach * .6:.0f} -44 L{reach} -74', f'M12 0 L{reach * .72:.0f} 0 L{reach} 22', f'M10 14 L{reach * .55:.0f} 44 L{reach * .85:.0f} 88'))
    return half + f'<g transform="scale(-1 1)">{half}</g>'


def feelers(y=-60, c=INK):
    return line(f'M-8 {y} Q-16 {y - 30} -34 {y - 38} M8 {y} Q16 {y - 30} 34 {y - 38}', c, 5)


def ant():
    c = '#8a4a34'
    return six_legs(INK2, 120, 9) + feelers(-76) + oval(0, 72, 36, 50, c) + oval(0, 6, 22, 28, c) + oval(0, -50, 32, 32, c) + eye(-13, -58, 9) + eye(13, -58, 9) + shine('M-16 50 Q-20 66 -16 82')


def bee():
    wing = ear(-52, -8, -62, BLUE, 22, 46) + ear(52, -8, 62, BLUE, 22, 46)
    return (six_legs(INK2, 56, 5) + wing + feelers(-58) + path('M0 84 L-7 66 L7 66 Z', INK) + oval(0, 18, 36, 52, GLOW)
            + line('M-33 2 Q0 12 33 2 M-35 24 Q0 34 35 24 M-28 46 Q0 56 28 46', INK2, 11) + oval(0, -42, 26, 24, INK2) + eye(-10, -48, 7) + eye(10, -48, 7))


def firefly():
    return (six_legs(INK2, 60, 5) + feelers(-60) + oval(0, 50, 24, 32, AMBER) + path('M0 -22 C-44 -10 -44 44 -18 62 L0 48 Z', SOIL) + path('M0 -22 C44 -10 44 44 18 62 L0 48 Z', SOIL)
            + oval(0, -34, 28, 20, RUST) + oval(0, -54, 17, 13, INK2) + eye(-9, -58, 5) + eye(9, -58, 5))


def beetle():
    return (six_legs(INK2, 74, 7) + feelers(-58) + oval(0, -46, 24, 20, INK2) + oval(0, 14, 46, 56, GREEN3) + line('M0 -40 V68', INK, 4) + path('M-38 -18 Q0 -40 38 -18 Q0 -58 -38 -18 Z', '#4f8f4b')
            + eye(-9, -52, 6) + eye(9, -52, 6) + shine('M-28 0 Q-32 18 -26 36'))


def spider(c=AMBER):
    half = ''.join(line(d, INK2, 7) for d in ('M16 -14 L62 -64 L88 -42', 'M18 -4 L74 -22 L104 6', 'M18 6 L70 18 L92 56', 'M14 14 L48 46 L56 88'))
    return half + f'<g transform="scale(-1 1)">{half}</g>' + oval(0, 30, 42, 38, c) + oval(0, -14, 26, 22, c) + eye(-9, -20, 7) + eye(9, -20, 7) + line('M-14 24 v14 M14 24 v14', RUST, 6)


def grasshopper():
    return (line('M44 -30 L52 0 M14 -24 L16 0', INK2, 6) + path('M-88 -26 C-50 -62 30 -66 52 -52 C44 -20 -30 -14 -88 -26 Z', GREEN3) + path('M-80 -34 C-40 -66 10 -66 24 -52 C0 -32 -40 -28 -80 -34 Z', GREEN2)
            + tube('M-12 -30 L-54 -92 L-76 0', GREEN3, 9) + oval(62, -58, 22, 25, GREEN3) + eye(68, -66, 8) + line('M68 -82 Q84 -116 116 -112 M60 -82 Q66 -118 92 -128', INK, 4))


def moth(c=WHITE):
    wings = path('M0 -20 C-50 -60 -116 -58 -122 -38 C-112 -6 -80 30 -46 36 L0 20 Z', c) + path('M0 14 C-40 26 -66 46 -54 68 C-34 84 -8 64 0 40 Z', c) + oval(-74, -20, 13, 13, 'none') + line('M-106 -32 Q-88 12 -44 22', INK, 3)
    return wings + f'<g transform="scale(-1 1)">{wings}</g>' + oval(0, 12, 14, 42, c) + oval(0, -36, 14, 13, c) + line('M-6 -46 Q-16 -76 -38 -78 M6 -46 Q16 -76 38 -78', INK, 5) + pupil(-5, -38, 3) + pupil(5, -38, 3)


# ---- Plants ----
def sprout(h=90, c=GREEN3):
    return tube(f'M0 0 C6 {-h / 2} -6 {-h / 2} 0 {-h}', c, 8) + leaf(0, -h * .5, h * .5, -25) + leaf(0, -h * .6, h * .5, -155) + leaf(0, -h, h * .42, -40) + leaf(0, -h, h * .42, -140)


def flower(h=150, petals=GLOW, centre=RUST, r=26):
    head = ''.join(oval(r * 1.15 * math.cos(a), r * 1.15 * math.sin(a), r * .72, r * .72, petals) for a in [k * math.pi / 4 for k in range(8)]) + oval(0, 0, r * .8, r * .8, centre)
    return tube(f'M0 0 V{-h}', GREEN3, 8) + leaf(0, -h * .35, 60, -25) + leaf(0, -h * .48, 60, -155) + at(0, -h, head)


def pot(plant=''):
    return at(0, -126, plant) + path('M-62 -104 L-50 -12 Q-48 0 -34 0 L34 0 Q48 0 50 -12 L62 -104 Z', RUST) + box(-76, -132, 152, 30, '#e08a5e') + shine('M-44 -84 L-38 -22')


def tree(w=1.0):
    return at(0, 0, path('M-22 0 L-15 -120 L15 -120 L22 0 Z', WOOD) + oval(-50, -160, 52, 48, GREEN3) + oval(50, -160, 52, 48, GREEN3) + oval(0, -204, 66, 58, GREEN3) + oval(0, -150, 52, 34, GREEN3, False), w)


def cactus():
    return (path('M-22 0 V-146 Q-22 -172 0 -172 Q22 -172 22 -146 V0 Z', GREEN3) + path('M-22 -56 H-46 Q-64 -56 -64 -74 V-104 Q-64 -116 -54 -116 Q-44 -116 -44 -104 V-78 H-22 Z', GREEN3)
            + path('M22 -76 H44 Q60 -76 60 -92 V-122 Q60 -134 50 -134 Q40 -134 40 -122 V-96 H22 Z', GREEN3) + line('M-8 -140 v14 M8 -112 v14 M-8 -84 v14 M8 -52 v14 M-8 -28 v12', GREEN, 4) + oval(0, -176, 13, 10, LAVA))


def mushroom():
    return path('M-24 -74 C-20 -40 -32 -10 -28 0 H28 C32 -10 20 -40 24 -74 Z', RAISED) + path('M-84 -70 C-80 -152 80 -152 84 -70 Q0 -50 -84 -70 Z', LAVA) + oval(-36, -98, 13, 10, WHITE) + oval(14, -116, 15, 11, WHITE) + oval(50, -86, 9, 7, WHITE)


def grass(n=7, w=150):
    return ''.join(path(f'M{x - 8:.0f} 0 Q{x + lean * .3:.0f} {-h * .6:.0f} {x + lean} {-h} Q{x + 8 + lean * .2:.0f} {-h * .5:.0f} {x + 9:.0f} 0 Z', GREEN3 if k % 2 else GREEN2)
                   for k in range(n) for x, h, lean in [(-w / 2 + k * w / (n - 1), 74 + (k * 37) % 44, (-22, 8, 24)[k % 3])])


def bean(c=LAVA, s=1.0):
    return at(0, 0, path('M-30 -6 C-34 -38 20 -44 32 -18 C40 2 20 14 8 2 C0 -6 -6 14 -18 8 C-26 6 -30 2 -30 -6 Z', c) + shine('M-16 -18 Q-4 -28 8 -24'), s)


def dandelion():
    fluff = ''.join(line(f'M0 0 L{46 * math.cos(a):.0f} {46 * math.sin(a):.0f}', INK2, 2.5) + oval(round(50 * math.cos(a)), round(50 * math.sin(a)), 9, 9, WHITE) for a in [k * math.pi / 7 for k in range(14)])
    return tube('M0 0 Q8 -60 0 -130', GREEN3, 7) + leaf(0, -4, 56, -30) + leaf(0, -4, 56, -150) + at(0, -134, fluff + oval(0, 0, 11, 11, WOOD))


# ---- Things ----
def sun(r=46):
    rays = ''.join(line(f'M{(r + 16) * math.cos(a):.0f} {(r + 16) * math.sin(a):.0f} L{(r + 38) * math.cos(a):.0f} {(r + 38) * math.sin(a):.0f}', GOLD, 7) for a in [k * math.pi / 4 for k in range(8)])
    return rays + oval(0, 0, r, r, GLOW)


def question(size=110, fill=LAVA):
    return text(0, 0, '?', size, fill)


def bubble(w=130, h=84):
    return box(-w / 2, -h, w, h, WHITE, 28) + f'<path d="M-16 -2 L-26 28 L14 -2 Z" fill="{WHITE}"/>' + path('M-16 0 L-26 28 L14 0') + ''.join(pupil(x, -h / 2, 6) for x in (-26, 0, 26))


def card(w=200, h=220, fill=RAISED, inner=''):
    return box(-w / 2, -h, w, h, fill, 20) + inner


def child(arms='M-34 -128 Q-80 -160 -66 -214|M34 -128 Q80 -160 66 -214', shirt=GLASS, legs='M-16 -62 L-18 -6|M16 -62 L18 -6'):
    skin, hair = '#e9b98d', SOIL
    return (''.join(tube(d, INK2, 17) for d in legs.split('|')) + ''.join(tube(d, skin, 15) for d in arms.split('|')) + path('M-40 -56 L-34 -134 Q0 -148 34 -134 L40 -56 Z', shirt)
            + oval(0, -186, 48, 46, skin) + path('M-50 -186 C-54 -250 54 -250 50 -186 C36 -208 -10 -218 -50 -186 Z', hair) + pupil(-16, -180) + pupil(16, -180) + path('M-16 -162 Q0 -146 16 -162')
            + oval(-30, -166, 7, 5, PINK, False) + oval(30, -166, 7, 5, PINK, False))


def magnifier(r=90, inner=''):
    return tube(f'M{r * .72:.0f} {r * .72:.0f} L{r * 1.5:.0f} {r * 1.5:.0f}', WOOD, 22) + oval(0, 0, r, r, '#eef5fb') + inner + f'<circle cx="0" cy="0" r="{r}" fill="none" stroke="{INK}" stroke-width="16"/><circle cx="0" cy="0" r="{r}" fill="none" stroke="{GLASS}" stroke-width="9"/>' + shine(f'M{-r * .62:.0f} {-r * .2:.0f} Q{-r * .5:.0f} {-r * .56:.0f} {-r * .16:.0f} {-r * .64:.0f}')


def jar(w=150, h=190, inner='', lid=False):
    return (f'<rect x="{-w / 2}" y="{-h}" width="{w}" height="{h}" rx="20" fill="{BLUE}" fill-opacity="0.65" {S}/>' + inner + box(-w / 2 - 6, -h - 14, w + 12, 24, GLASS if not lid else LAVA, 8) + shine(f'M{-w / 2 + 18} {-h + 36} V-40'))


def cotton(w=130):
    return ''.join(oval(-w / 2 + 14 + k * (w - 28) / 4, -22 - (k % 2) * 8, 22, 20, WHITE) for k in range(5))


def cup(label='', damp=True):
    return path('M-58 -120 L-46 0 H46 L58 -120 Z', BLUE if damp else RAISED) + at(0, -96, cotton(112)) + at(-18, -122, bean(s=.7)) + at(18, -126, bean(s=.7)) + text(0, -24, label, 52)


def apple():
    return path('M0 -124 C-30 -148 -88 -136 -86 -70 C-84 -14 -36 10 0 -6 C36 10 84 -14 86 -70 C88 -136 30 -148 0 -124 Z', LAVA) + line('M0 -124 Q-2 -148 10 -164', SOIL, 9) + leaf(6, -146, 54, -18) + shine('M-62 -92 Q-60 -110 -44 -116')


def peanut():
    return path('M-32 -150 C-62 -150 -66 -104 -42 -84 C-76 -58 -68 0 -16 0 C36 0 46 -56 14 -82 C36 -106 10 -152 -32 -150 Z', WOOD) + line('M-36 -128 l10 10 M-16 -116 l10 10 M-44 -42 l12 12 M-16 -52 l12 12 M-14 -24 l10 10', SOIL, 4)


def pencil(c=GLOW):
    return box(-11, -150, 22, 122, c, 2) + path('M-11 -28 L11 -28 L0 0 Z', SAND) + path('M-4 -10 L4 -10 L0 0 Z', INK2) + box(-11, -166, 22, 18, PINK, 4)


def notebook():
    return box(-74, -180, 148, 180, RAISED, 10) + box(-74, -180, 26, 180, GLASS, 8) + line('M-32 -146 H56 M-32 -116 H56', '#c6bbac', 5)


def car():
    return (path('M-130 -34 C-136 -76 -104 -82 -78 -86 L-46 -132 Q-40 -140 -28 -140 H40 Q52 -140 60 -130 L90 -88 C124 -84 138 -72 134 -34 Z', LAVA) + path('M-56 -88 L-32 -122 H2 V-88 Z', BLUE) + path('M16 -88 V-122 H40 L64 -88 Z', BLUE)
            + oval(122, -66, 9, 12, GLOW) + ''.join(oval(x, -30, 30, 30, INK2) + oval(x, -30, 13, 13, GREY) for x in (-72, 76)))


def rock():
    return path('M-84 0 C-96 -44 -60 -84 -24 -88 C20 -104 78 -66 84 -28 Q88 -4 72 0 Z', GREY) + path('M-30 -60 L-6 -40 L-14 -16 M30 -64 L44 -42')


def bowl(fill, filling):
    return filling + path('M-90 -74 H90 C86 -20 50 0 0 0 C-50 0 -86 -20 -90 -74 Z', fill) + shine('M-68 -56 Q-60 -34 -44 -22')


def plate(c=GLASS, inner=''):
    return path('M-110 -26 H110 Q84 0 40 0 H-40 Q-84 0 -110 -26 Z', c) + oval(0, -28, 110, 18, RAISED) + inner


def heart():
    return path('M0 0 C-58 -42 -94 -76 -94 -114 C-94 -142 -72 -160 -46 -160 C-24 -160 -8 -148 0 -132 C8 -148 24 -160 46 -160 C72 -160 94 -142 94 -114 C94 -76 58 -42 0 0 Z', LAVA) + shine('M-72 -120 Q-70 -136 -54 -142')


def bone(length=150, c=RAISED):
    h = length / 2
    return f'<path d="M{-h} -9 C{-h - 24} -34 {-h - 40} -2 {-h - 20} 2 C{-h - 38} 14 {-h - 16} 34 {-h} 9 H{h} C{h + 16} 34 {h + 38} 14 {h + 20} 2 C{h + 40} -2 {h + 24} -34 {h} -9 Z" fill="{c}" {S}/>'


def lungs():
    half = path('M-12 -116 C-40 -150 -86 -90 -86 -30 C-86 4 -60 2 -36 -10 C-14 -20 -12 -30 -12 -50 Z', PINK) + line('M-10 -112 L-44 -70 M-32 -84 L-34 -46', RUST, 5)
    return half + f'<g transform="scale(-1 1)">{half}</g>' + tube('M0 -168 V-110', SAND, 14)


def stomach():
    return path('M-22 -164 L2 -168 C2 -130 20 -126 46 -124 C90 -118 84 -40 40 -14 C4 8 -40 0 -66 -18 L-56 -42 C-30 -30 -8 -36 -6 -62 C-4 -90 -22 -110 -22 -164 Z', '#e59a86') + shine('M56 -98 Q64 -76 54 -56')


def kidneys():
    one = path('M-20 -130 C-74 -140 -84 -30 -34 -22 C-6 -20 -4 -50 -20 -64 C-30 -76 -24 -90 -14 -98 C-4 -112 -8 -128 -20 -130 Z', '#b5564a') + line('M-16 -74 Q0 -66 -2 -4', GLOW, 7)
    return one + f'<g transform="scale(-1 1)">{one}</g>'


def brain():
    return (path('M0 -150 C-30 -176 -66 -160 -72 -136 C-108 -132 -114 -90 -96 -74 C-108 -40 -78 -14 -50 -20 C-34 2 -8 0 0 -14 C8 0 34 2 50 -20 C78 -14 108 -40 96 -74 C114 -90 108 -132 72 -136 C66 -160 30 -176 0 -150 Z', PINK)
            + line('M0 -148 V-112 M-66 -130 Q-44 -128 -44 -112 M66 -130 Q44 -128 44 -112 M-90 -78 Q-74 -88 -64 -78 M90 -78 Q74 -88 64 -78', RUST, 5) + eye(-24, -84, 12) + eye(24, -84, 12) + path('M-20 -52 Q0 -36 20 -52'))


def arrow(c=GLASS):
    return path('M-50 -12 H14 V-32 L54 0 L14 32 V12 H-50 Z', c)
