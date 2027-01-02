"""The covers of the 30 experiments, in the style of docs/life-science/covers/draw.py: cream dotted background, ink outlines,
objects on a tray. Every sprite stands with its feet at y = 0 and its middle at x = 0; `at` places it."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'life-science' / 'exercises'))
from sprites import (AMBER, BLUE, GLASS, GLOW, GOLD, GREEN, GREEN2, GREEN3, GREY, INK, INK2, LAVA, LIQUID, PINK, RAISED,  # noqa: E402
                     RED_SOFT, RUST, S, SAND, VIOLET, WHITE, WOOD, at, box, line, oval, path, shine, svg, text, tray)

CABBAGE, ACID, BASE, IODINE, STEEL, COPPER = '#7b4f9e', '#e77fa6', '#5fae6a', '#2c2f5e', '#8d9096', '#c8743c'
CUP_H = 218


def half(h):
    """Half the inside width of the cup at height h."""
    return 55 + 12 * h / CUP_H


def cup(colour=LIQUID, h=140, inside='', over='', frost=False):
    """A clear cup filled to height h. `inside` is drawn in the liquid, `over` in front of the glass."""
    liquid = ''
    if h:
        w = half(h)
        liquid = (f'<path d="M{-w} {-h} L-56 -18 Q-54 -3 -38 -3 L38 -3 Q54 -3 56 -18 L{w} {-h} Z" fill="{colour}"/>'
                  + f'<ellipse cx="0" cy="{-h}" rx="{w}" ry="11" fill="{colour}" {S}/><ellipse cx="0" cy="{-h}" rx="{w - 3}" ry="8" fill="#ffffff" fill-opacity="0.3"/>')
    glass = BLUE if frost else RAISED
    return (f'<path d="M-70 -218 L-58 -18 Q-56 0 -38 0 L38 0 Q56 0 58 -18 L70 -218 Z" fill="{glass}" fill-opacity="0.7"/>' + liquid + inside
            + f'<path d="M-70 -218 L-58 -18 Q-56 0 -38 0 L38 0 Q56 0 58 -18 L70 -218" fill="none" {S}/>'
            + f'<ellipse cx="0" cy="-218" rx="70" ry="13" fill="none" {S}/>' + shine('M-46 -120 L-42 -40') + over)


def bubbles(points, fill=WHITE):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {S}/>' for x, y, r in points)


RISING = [(-26, -34, 7), (14, -52, 9), (-8, -82, 6), (30, -96, 7), (-34, -104, 8), (4, -122, 6)]
TOP = [(-44, -146, 12), (-20, -152, 16), (8, -148, 13), (32, -152, 15), (50, -144, 9)]
FOAM = [(-52, -214, 20), (-28, -232, 26), (4, -240, 30), (36, -230, 25), (56, -212, 18), (-14, -262, 20), (18, -268, 18)]


def egg(fill='#f1d9b8', w=42, h=56):
    """An egg standing with its bottom at 0."""
    return path(f'M0 {-2 * h} C{w * .8} {-2 * h} {w} {-h * .9} {w} {-h * .7} C{w} {-h * .2} {w * .6} 0 0 0 C{-w * .6} 0 {-w} {-h * .2} {-w} {-h * .7} C{-w} {-h * .9} {-w * .8} {-2 * h} 0 {-2 * h} Z', fill)


def jar(label, fill, cap=RUST, w=110, h=150):
    return (box(-w / 2, -h, w, h, fill, 16) + box(-w / 2 + 12, -h - 26, w - 24, 30, cap, 6) + box(-w / 2, -h * .72, w, 46, RAISED, 4)
            + text(0, -h * .72 + 31, label, 22))


def bottle(label, fill, cap=LAVA):
    return (path('M-44 0 Q-54 0 -54 -12 L-54 -130 Q-54 -160 -22 -176 L-22 -206 L22 -206 L22 -176 Q54 -160 54 -130 L54 -12 Q54 0 44 0 Z', fill)
            + box(-26, -232, 52, 28, cap, 6) + box(-54, -116, 108, 50, RAISED, 4) + text(0, -83, label, 21) + shine('M-38 -50 L-38 -20'))


def dropper(drop=LIQUID):
    """Pointing down, with its tip at (0, 0) and a drop below."""
    return (path('M-4 0 L-9 -40 L-9 -120 L9 -120 L9 -40 L4 0 Z', RAISED) + path('M-3 -4 L-7 -40 L-7 -80 L7 -80 L7 -40 L3 -4 Z', drop)
            + path('M-15 -120 L15 -120 L15 -136 L13 -136 C24 -176 12 -192 0 -192 C-12 -192 -24 -176 -13 -136 L-15 -136 Z', LAVA)
            + path('M0 12 Q11 30 0 36 Q-11 30 0 12 Z', drop))


def thermometer(level, label):
    """Standing in a cup: bulb at the bottom. level from 0 to 1."""
    return (box(-12, -250, 24, 240, WHITE, 12) + f'<rect x="-4" y="{-30 - 190 * level}" width="8" height="{30 + 190 * level}" fill="{LAVA}"/>'
            + oval(0, -10, 17, 17, LAVA) + line(' '.join(f'M4 {-60 - 30 * i} L11 {-60 - 30 * i}' for i in range(6)), INK, 2.5)
            + box(34, -262, 128, 50, RAISED, 12) + text(98, -227, label, 28))


def crystals(points):
    """Long needles: (x, y, length, angle)."""
    return ''.join(f'<g transform="translate({x} {y}) rotate({a})">' + path(f'M-6 0 L-6 {-n + 12} L0 {-n} L6 {-n + 12} L6 0 Z', WHITE)
                   + line(f'M0 -2 L0 {-n + 10}', LIQUID, 2.5) + '</g>' for x, y, n, a in points)


def chalk(fill=WHITE, h=100):
    return path(f'M-15 0 L-13 {-h} L13 {-h} L15 0 Z', fill) + oval(0, -h, 13, 5, WHITE)


def heap(fill, w=46, h=26):
    return path(f'M{-w} -4 Q{-w * .5} {-h} 0 {-h} Q{w * .5} {-h} {w} -4 Z', fill)


def arrow(d, head):
    """A dashed movement arrow and its head, in muted ink."""
    return f'<path d="{d}" fill="none" stroke="{INK2}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>' + line(head, INK2, 5)


def raisin(x, y, turn=0):
    return at(x, y, path('M-15 0 Q-14 -11 0 -10 Q16 -11 15 1 Q12 12 -2 10 Q-15 11 -15 0 Z', '#5a3a4e') + line('M-7 -3 Q0 1 7 -3 M-5 4 Q1 7 6 4', INK, 2), turn=turn)


def wool(fill, rust=''):
    loops = ''.join(f'<ellipse cx="{14 * math.cos(i * 1.7):.0f}" cy="{-34 + 9 * math.sin(i * 2.3):.0f}" rx="{20 + i % 3 * 5}" ry="{12 + i % 4 * 3}" '
                    f'fill="none" stroke="{INK}" stroke-opacity="0.55" stroke-width="2.5" transform="rotate({i * 37} 0 -34)"/>' for i in range(7))
    return path('M-46 -14 Q-54 -50 -22 -62 Q10 -76 38 -56 Q56 -34 44 -12 Q20 2 -20 -2 Q-40 -2 -46 -14 Z', fill) + loops + rust


def paper(inner, w=380, h=250, fill=WHITE):
    return box(-w / 2, -h, w, h, fill, 6) + inner


def scene(x1, x2, *items, labels=()):
    return svg(tray(x1, x2) + ''.join(items) + ''.join(text(x, 648, t, 28) for x, t in labels))


Y = 578  # the top of the tray
BIG = 1.55

iron = (path('M-120 0 L120 0 Q96 -76 10 -84 L-100 -84 Q-120 -60 -120 0 Z', LAVA) + box(-124, -14, 248, 16, GREY, 6)
        + path('M-84 -84 Q-90 -142 -40 -142 L40 -142 Q66 -140 54 -112 L34 -112 Q36 -120 24 -120 L-44 -120 Q-62 -120 -58 -84 Z', INK2))
lemon = (path('M-96 -62 Q-112 -66 -108 -50 Q-60 0 0 0 Q66 0 100 -50 Q112 -62 98 -74 Q60 -124 0 -124 Q-62 -124 -96 -62 Z', GLOW) + shine('M-60 -84 Q-30 -104 4 -104'))
meter = (box(-80, -230, 160, 230, GLOW, 20) + box(-62, -212, 124, 66, GREEN, 8) + text(0, -164, '0.90 V', 30) + oval(0, -88, 36, 36, INK2)
         + line('M0 -88 L18 -108', WHITE, 6) + oval(-34, -24, 8, 8, INK) + oval(34, -24, 8, 8, LAVA))
battery = (box(-58, -140, 116, 140, INK2, 10) + box(-58, -140, 116, 46, GLOW, 10) + text(0, -50, '9 V', 36, WHITE) + box(-38, -158, 26, 20, GREY, 4) + box(12, -160, 28, 22, GREY, 8))
scale_body = lambda label: (path('M-90 0 L-76 -56 L76 -56 L90 0 Z', RAISED) + box(-100, -72, 200, 18, GREY, 8) + box(-44, -42, 88, 30, GREEN, 6) + text(0, -18, label, 24))  # noqa: E731


def rings(r, colours):
    """A flat paper filter seen from above, with rings of colour around a dark dot."""
    teeth = ''.join(f'<path d="M{r * .84 * math.cos(a):.0f} {r * .84 * math.sin(a):.0f} L{r * math.cos(a):.0f} {r * math.sin(a):.0f}" stroke="{INK}" stroke-opacity="0.25" stroke-width="3"/>'
                    for a in [i * math.pi / 20 for i in range(40)])
    petals = ''
    for k, c in enumerate(colours):
        n = r * (.8 - .17 * k)
        petals += '<path d="' + ' '.join(('M' if i == 0 else 'L') + f'{n * (1 + .09 * math.cos(6 * t)) * math.cos(t):.0f} {n * (1 + .09 * math.cos(6 * t)) * math.sin(t):.0f}'
                                          for i, t in enumerate([j * math.pi / 45 for j in range(90)])) + f' Z" fill="{c}"/>'
    return f'<circle r="{r}" fill="{WHITE}" {S}/>' + teeth + petals + f'<circle r="{r * .13}" fill="{INK}"/>'


def marker(fill):
    return box(-16, -150, 32, 150, fill, 8) + box(-16, -40, 32, 40, INK2, 8) + path('M-9 -150 L-6 -172 L6 -172 L9 -150 Z', INK2)


def balloon(r, fill=LAVA):
    return (path(f'M-14 0 Q-8 -20 -{r * .5} {-r * .7} C{-r * 1.3} {-r * 1.5} {-r} {-r * 2.6} 0 {-r * 2.6} C{r} {-r * 2.6} {r * 1.3} {-r * 1.5} {r * .5} {-r * .7} Q8 -20 14 0 Z', fill)
            + shine(f'M{-r * .55} {-r * 1.5} Q{-r * .6} {-r * 2.1} {-r * .2} {-r * 2.3}'))


FLASK = (path('M-20 -206 L-20 -176 Q-54 -160 -54 -130 L-54 -12 Q-54 0 -44 0 L44 0 Q54 0 54 -12 L54 -130 Q54 -160 20 -176 L20 -206 Z', RAISED, 'fill-opacity="0.8"')
         + f'<path d="M-54 -66 L-54 -12 Q-54 0 -44 0 L44 0 Q54 0 54 -12 L54 -66 Z" fill="{SAND}" {S}/>' + bubbles([(-28, -28, 7), (4, -40, 9), (30, -24, 6), (-14, -74, 10), (14, -76, 12), (36, -72, 8), (-38, -72, 8)]))

layer_cup = ''.join(f'<path d="M{-half(t)} {-t} L{-half(b)} {-b} L{half(b)} {-b} L{half(t)} {-t} Z" fill="{c}"/><path d="M{-half(t)} {-t} L{half(t)} {-t}" stroke="{INK}" stroke-width="2.5"/>'
                    for b, t, c in [(4, 48, GOLD), (48, 92, GREEN3), (92, 136, '#7fb4e6'), (136, 180, AMBER)])
sand_timer = (oval(0, -70, 66, 66, RAISED) + oval(0, -70, 52, 52, WHITE) + box(-10, -156, 20, 20, LAVA, 4) + line('M0 -70 L0 -108 M0 -70 L26 -56', INK, 6) + oval(0, -70, 5, 5, INK))
button = lambda x, y, c: at(x, y, oval(0, 0, 36, 32, c) + ''.join(f'<circle cx="{a}" cy="{b}" r="5" fill="{INK}"/>' for a, b in [(-9, -8), (9, -8), (-9, 8), (9, 8)]))  # noqa: E731
pepper_specks = lambda pts: ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{4 + i % 3}" fill="{INK2}"/>' for i, (x, y) in enumerate(pts))  # noqa: E731
ring_specks = [((236 + (i * 37) % 34) * math.cos(i * .37), (88 + (i * 23) % 16) * math.sin(i * .37)) for i in range(68)]
lava_cup = (f'<path d="M{-half(70)} -70 L-56 -18 Q-54 -3 -38 -3 L38 -3 Q54 -3 56 -18 L{half(70)} -70 Z" fill="{RED_SOFT}"/>'
            + bubbles([(-24, -60, 13), (18, -88, 16), (-14, -118, 12), (28, -140, 10), (-32, -158, 11), (4, -174, 9)], LAVA))
ice = lambda x, y, t: at(x, y, box(-22, -22, 44, 44, BLUE, 7) + shine('M-10 -10 L-10 6'), turn=t)  # noqa: E731
frost = ''.join(line(f'M{x - 7} {y} L{x + 7} {y} M{x} {y - 7} L{x} {y + 7} M{x - 5} {y - 5} L{x + 5} {y + 5} M{x - 5} {y + 5} L{x + 5} {y - 5}', WHITE, 2.5)
                for x, y in [(-46, -30), (-20, -60), (30, -36), (48, -80), (-52, -100), (6, -96), (-28, -140), (40, -130)])
curds = ''.join(oval(x, y, rx, ry, WHITE) for x, y, rx, ry in [(-28, -22, 22, 15), (14, -20, 25, 15), (38, -40, 16, 12), (-8, -46, 24, 16), (-36, -58, 15, 12), (22, -70, 20, 13), (-14, -86, 17, 11)])
rock = ''.join(f'<rect x="{x - s / 2}" y="{y - s / 2}" width="{s}" height="{s}" rx="3" fill="{f}" {S} transform="rotate({t} {x} {y})"/>'
               for x, y, s, t, f in [(-16, -150, 22, 20, WHITE), (14, -144, 24, 50, BLUE), (-14, -122, 26, 65, BLUE), (16, -116, 24, 12, WHITE), (-18, -92, 24, 30, WHITE), (14, -86, 28, 70, BLUE), (-10, -62, 24, 10, BLUE), (14, -56, 22, 40, WHITE), (0, -36, 20, 45, WHITE)])
message = lambda c: text(0, -108, 'HELLO!', 74, c)  # noqa: E731
wire = lambda c, n=150: f'<path d="M0 0 L0 {-n}" stroke="{INK}" stroke-width="18" stroke-linecap="round"/><path d="M0 0 L0 {-n}" stroke="{c}" stroke-width="12" stroke-linecap="round"/>'  # noqa: E731
pencil = (box(-10, -190, 20, 150, GLOW, 2) + path('M-10 -40 L0 -6 L10 -40 Z', SAND) + path('M-4 -20 L0 -4 L4 -20 Z', INK) + path('M-10 -190 L0 -222 L10 -190 Z', SAND) + path('M-4 -208 L0 -222 L4 -208 Z', INK))
bolt = path('M10 -60 L-22 -6 L-2 -6 L-12 44 L24 -18 L4 -18 Z', GLOW)

COVERS = {
    # Primary
    'floating-egg': scene(290, 990, at(450, Y, cup(LIQUID, 160, at(0, -4, egg())), BIG), at(830, Y, cup('#dfe9ee', 160, at(0, -72, egg())), BIG),
                          at(640, Y, jar('SALT', WHITE, GLASS, 96, 120)), labels=[(450, 'WATER'), (830, 'SALT WATER')]),
    'pepper-runaway': svg(f'<ellipse cx="640" cy="470" rx="380" ry="170" fill="{INK}" fill-opacity="0.08"/>' + oval(640, 440, 360, 160, WHITE) + oval(640, 436, 300, 124, LIQUID)
                          + at(640, 436, pepper_specks(ring_specks)) + oval(640, 436, 62, 25, '#dcecf6', False)
                          + at(640, 430, line('M0 0 L150 -250', INK, 17) + line('M0 0 L150 -250', WHITE, 11) + at(4, -8, oval(0, 0, 16, 28, GREEN2), turn=31))
                          + ''.join(arrow(d, h) for d, h in [('M560 436 L460 436', 'M474 424 L458 436 L474 448'), ('M720 450 L810 462', 'M796 448 L812 462 L794 472')])),
    'oobleck': scene(300, 980, at(470, Y, path('M-150 -110 Q-140 0 -60 0 L60 0 Q140 0 150 -110 Z', BLUE) + oval(0, -110, 150, 26, WHITE) + oval(0, -108, 134, 19, SAND)),
                     at(470, 466, path('M-40 0 Q-46 -50 -20 -120 L20 -120 Q46 -50 40 0 Q0 18 -40 0 Z', SAND)),
                     at(470, 340, path('M-64 10 Q-76 -40 -40 -54 L44 -54 Q72 -44 62 8 Q40 26 0 24 Q-44 26 -64 10 Z', '#e9b892') + line('M-30 20 L-30 -14 M0 24 L0 -14 M30 20 L30 -14', INK, 3) + path('M-40 -54 L-34 -150 L38 -150 L44 -54 Z', RUST)),
                     at(800, Y, jar('CORN', GLOW, LAVA, 150, 200))),
    'dancing-raisins': scene(330, 950, at(520, Y, cup('#e6f0f5', 176, bubbles(RISING + [(-20, -150, 6), (22, -146, 7)]) + raisin(-22, -18) + raisin(20, -22, 20) + raisin(6, -84, -15) + raisin(-26, -126, 30) + raisin(28, -164)), 1.75),
                             at(810, Y, bottle('SODA', BLUE, GREEN3), 1.3), arrow('M664 500 L664 300', 'M650 318 L664 298 L678 318')),
    'balloon-blow-up': scene(330, 950, at(540, Y, FLASK, 1.35), at(540, 306, balloon(88)), at(770, Y, jar('SODA', AMBER, RUST, 110, 130)), at(890, Y, bottle('VINEGAR', SAND), .95)),
    'lava-lamp': scene(330, 950, at(540, Y, cup(AMBER, 186, lava_cup), 1.85), at(790, Y, bottle('OIL', GLOW, GREEN3), 1.2), at(900, Y, bottle('RED', LAVA, INK2), .55)),
    'liquid-tower': scene(330, 950, at(540, Y, cup(LIQUID, 0, layer_cup), 1.85), *(box(716, Y - 1.85 * y - 22, 180, 44, RAISED, 10) + text(806, Y - 1.85 * y + 9, t, 24) for y, t in [(26, 'HONEY'), (70, 'SOAP'), (114, 'WATER'), (158, 'OIL')])),
    'fizzing-chalk': scene(330, 950, at(520, Y, cup(SAND, 140, at(0, -6, chalk(WHITE, 110), turn=12) + bubbles(RISING + TOP)), 1.7), at(820, Y, bottle('VINEGAR', SAND), 1.25), at(690, Y, chalk(PINK, 120), turn=0), at(724, Y, chalk(LIQUID, 90))),
    'rubber-egg': scene(290, 990, at(440, Y, cup(SAND, 160, at(0, -4, egg()) + bubbles([(-40, -70, 6), (40, -60, 7), (-34, -110, 6), (36, -104, 5), (0, -128, 7), (-46, -34, 5)])), BIG),
                         at(800, 470, egg('#f5d9a0', 62, 62), 1.1) + at(800, 440, oval(0, 0, 32, 28, GLOW, False)), arrow('M720 556 Q800 590 880 556', 'M868 548 L882 554 L876 570') + line('M700 430 Q684 400 700 370 M900 430 Q916 400 900 370', INK2, 5)),
    'sleepy-powders': scene(290, 990, at(440, Y, cup(WHITE, 0, heap(SAND, 52, 34) + heap(WHITE, 30, 22)), BIG), at(840, Y, cup(LIQUID, 130, bubbles(RISING + TOP)), BIG), at(640, 420, path('M0 -50 Q34 6 0 26 Q-34 6 0 -50 Z', LIQUID), 1.2),
                            arrow('M560 500 L716 500', 'M700 486 L718 500 L700 514'), text(470, 205, 'z z z', 44), labels=[(440, 'DRY'), (840, 'WET')]),
    # Secondary
    'milk-plastic': scene(290, 990, at(450, Y, cup('#f3efe2', 150, curds), BIG), at(650, Y, bottle('VINEGAR', SAND), .95), button(780, 540, PINK), button(860, 544, WHITE), button(820, 478, GREEN2), button(900, 484, GLOW)),
    'epsom-crystals': scene(330, 950, at(540, Y, cup(LIQUID, 170, crystals([(-36, -6, 120, -14), (-18, -6, 150, 4), (0, -6, 110, -6), (18, -6, 155, 8), (36, -6, 124, 16), (-46, -40, 80, 38), (46, -44, 76, -36), (8, -6, 88, 28)])), 1.8),
                            at(810, Y, jar('EPSOM', BLUE, GLASS, 140, 180))),
    'rock-candy': scene(330, 950, at(540, Y, cup(AMBER, 176, '', ''), 1.75), at(540, Y, box(-5, -290, 10, 262, WOOD, 4) + rock, 1.55), at(820, Y, jar('SUGAR', WHITE, LAVA, 140, 170))),
    'hungry-yeast': scene(290, 990, at(440, Y, cup('#dcbf94', 190, '', bubbles(FOAM, SAND)), BIG), at(840, Y, cup('#e2cba6', 90), BIG), at(640, Y, jar('YEAST', RUST, INK2, 110, 130)), labels=[(440, '+ SUGAR'), (840, 'NO SUGAR')]),
    'turmeric-message': scene(290, 990, at(560, 540, paper(f'<path d="M-188 -248 L188 -248 L188 -60 Q120 -30 60 -66 Q-20 -104 -90 -50 Q-140 -16 -188 -40 Z" fill="{GLOW}"/>' + message('#8f2a22'), 420, 260, SAND), 1.0), at(880, Y, jar('TURMERIC', GOLD, RUST, 130, 150)),
                             at(700, 510, line('M0 0 L110 -130', INK, 15) + line('M0 0 L110 -130', WHITE, 9) + at(2, -4, oval(0, 0, 13, 23, GOLD), turn=40))),
    'lemon-ink': scene(250, 1030, at(470, 560, paper(message('#9a6a3c'), 420, 260, SAND)), at(770, 572, iron, .95), at(945, Y, lemon, .7)),
    'marker-colours': svg(f'<ellipse cx="560" cy="580" rx="250" ry="30" fill="{INK}" fill-opacity="0.08"/>' + at(560, 370, rings(240, ['#a9cdea', '#f6d76a', '#ef9fb6', '#8f79c4']))
                          + at(900, 560, marker(INK2), 1.5) + at(980, 560, marker(GREEN3), 1.5) + at(1060, 560, marker(LAVA), 1.5)),
    'shiny-copper': scene(330, 950, at(540, Y, cup(SAND, 130, at(0, -14, wire('#f0a266', 122), 1)), 1.75), at(540, 360, wire('#7a4a2c', 190)), at(760, Y, jar('SALT', WHITE, GLASS, 96, 120)), at(880, Y, bottle('VINEGAR', SAND), 1),
                          line('M420 430 L398 418 M424 470 L398 474 M660 430 L682 418 M656 470 L682 474', GOLD, 7)),
    'cold-reaction': scene(330, 950, at(520, Y, cup(LIQUID, 130, bubbles(RISING) + at(18, -12, thermometer(.18, '8 °C')), bubbles(TOP)), 1.6), at(880, Y, jar('CITRIC', GLOW, GREEN3, 110, 130)), arrow('M880 170 L880 330', 'M866 314 L880 334 L894 314')),
    'salt-and-ice': scene(330, 950, at(520, Y, cup(BLUE, 90, ice(-26, -28, 8) + ice(24, -30, -12) + ice(-4, -76, 20) + ice(36, -84, 5) + ice(-38, -84, -15) + ice(0, -126, 4) + at(10, -30, thermometer(.06, '−12 °C')), frost, True), 1.6), at(880, Y, jar('SALT', WHITE, GLASS, 110, 140))),
    # High school
    'vitamin-c-titration': scene(290, 990, at(430, Y, cup('#f6ecb4', 130), BIG), at(850, Y, cup(IODINE, 130), BIG), at(850, 320, dropper('#9a5a2c'), 1.2), at(640, Y, lemon, .8), arrow('M570 400 L710 400', 'M694 386 L712 400 L694 414')),
    'vinegar-titration': scene(290, 990, *(at(x, Y, cup(c, 120), 1.25) for x, c in [(400, ACID), (600, '#b467a2'), (800, CABBAGE)]), at(600, 262, dropper(LIQUID), 1.05), labels=[(400, '0'), (600, '5'), (800, '10')]),
    'catalyst-race': scene(290, 990, at(440, Y, cup(LIQUID, 190, bubbles(RISING + [(-30, -150, 8), (20, -160, 9)]), bubbles(FOAM)), BIG), at(840, Y, cup('#dfeaf2', 190, bubbles([(-14, -60, 6), (20, -110, 6)]), bubbles([(-30, -196, 9), (0, -200, 11), (26, -196, 8)])), BIG), at(640, Y, sand_timer), labels=[(440, '3 %'), (840, '1.5 %')]),
    'surface-area': scene(290, 990, at(440, Y, cup(LIQUID, 140, at(0, -6, chalk(WHITE, 104)) + bubbles([(-28, -60, 6), (26, -84, 6), (-22, -110, 5)])), BIG), at(840, Y, cup(LIQUID, 140, heap(WHITE, 50, 34) + bubbles(RISING), bubbles([(x, y - 2, r) for x, y, r in TOP] + [(-30, -170, 12), (4, -174, 14), (34, -170, 11)])), BIG), at(640, Y, sand_timer)),
    'lemon-battery': scene(250, 1030, f'<path d="M520 400 C540 250 760 240 858 552" fill="none" stroke="{INK}" stroke-width="10"/><path d="M520 400 C540 250 760 240 858 552" fill="none" stroke="{LAVA}" stroke-width="5"/>'
                           f'<path d="M410 400 C410 180 820 160 806 552" fill="none" stroke="{INK}" stroke-width="8"/>', at(410, 490, box(-7, -96, 14, 100, GREY, 2) + box(-17, -106, 34, 12, GREY, 4)), at(520, 490, wire(COPPER, 90)), at(460, Y, lemon, 1.4), at(840, Y, meter, 1.15)),
    'when-iron-rusts': scene(250, 1030, at(400, Y, cup(LIQUID, 100, at(0, -2, wool('#a9835f'))), 1.3), at(640, Y, cup('#e6b48a', 100, at(0, -2, wool(RUST))), 1.3), at(880, Y, cup(AMBER, 120, at(0, -2, wool(STEEL))), 1.3), labels=[(400, 'WATER'), (640, '+ SALT'), (880, 'OIL')]),
    'splitting-water': scene(290, 990, f'<path d="M490 244 C490 130 800 130 826 330" fill="none" stroke="{INK}" stroke-width="7"/><path d="M590 244 C600 180 760 190 774 330" fill="none" stroke="{LAVA}" stroke-width="7"/>',
                             at(540, Y, cup(LIQUID, 150, at(-29, -26, pencil, .85) + at(29, -26, pencil, .85) + bubbles([(-44, -44, 6), (-14, -58, 7), (-46, -84, 7), (-12, -98, 6), (-44, -120, 6), (-14, -130, 5), (44, -60, 6), (14, -96, 5)])), 1.75), at(800, Y, battery, 1.55),
                             at(960, 300, bolt, 1.2), labels=[(489, 'H₂'), (591, 'O₂')]),
    'egg-osmosis': scene(290, 990, at(430, Y, cup(LIQUID, 176, at(0, -6, egg('#f8e3b4', 52, 70) + oval(0, -50, 24, 22, GLOW, False))), BIG), at(850, Y, cup(GOLD, 150, at(0, -6, path('M0 -78 Q26 -74 30 -50 Q24 -40 32 -26 Q24 0 0 0 Q-26 0 -31 -24 Q-22 -38 -30 -52 Q-24 -76 0 -78 Z', '#eecb8c') + line('M-12 -56 Q-4 -44 -12 -30 M10 -60 Q4 -42 14 -26', INK, 2.5))), BIG),
                         at(640, Y, scale_body('85 g')), labels=[(430, 'WATER'), (850, 'HONEY')]),
    'buffer-challenge': scene(290, 990, at(440, Y, cup(CABBAGE, 140), BIG), at(840, Y, cup(ACID, 140), BIG), at(440, 196, dropper(SAND), .85), at(840, 196, dropper(SAND), .85), labels=[(440, 'BUFFER'), (840, 'WATER')]),
    'iodine-clock': scene(290, 990, at(430, Y, cup('#edf3f5', 140), BIG), at(850, Y, cup(IODINE, 140), BIG), at(640, Y, sand_timer, 1.3), labels=[(430, '0:00'), (850, '0:45')]),
}
