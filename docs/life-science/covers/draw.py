#!/usr/bin/env python3
"""Draws the 4 Life Science covers as SVG in the Chemistry Lab cover style (docs/experiments/covers):
cream dotted background, centred objects on a tray with a soft shadow, 3px ink outlines, white highlights,
mono labels. Colours are the light-theme token values from client/src/styles/tokens.css.
Usage: python3 docs/life-science/covers/draw.py"""
from pathlib import Path

INK, INK2 = '#1d1b18', '#34302b'
S = f'stroke="{INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'
GREEN3, GREEN2, GREEN = '#7fc278', '#b2d491', '#cfe3b2'
RUST, LAVA, GOLD, GLOW = '#d0683a', '#e2553a', '#d9a441', '#f2b53c'
BLUE, GLASS, LIQUID = '#d6e5f6', '#6f8fb3', '#a9c9e0'
SAND, AMBER, WOOD, RAISED, VIOLET = '#f6e6c9', '#fbe5bd', '#c99b6a', '#fbf7f1', '#e7ddf5'
RED_SOFT, RED_INK = '#f8d5cf', '#8f2a22'

HEAD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs>'
        '<pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.6" fill="#ddd3c5"/></pattern>'
        '{defs}</defs><rect width="1280" height="720" fill="#f7efe4"/><rect width="1280" height="720" fill="url(#dots)"/>\n')


def svg(body, defs=''):
    return HEAD.format(defs=defs) + body + '</svg>\n'


def tray(x1, x2, y=578):
    cx = (x1 + x2) / 2
    return (f'<ellipse cx="{cx}" cy="{y + 22}" rx="{(x2 - x1) / 2 + 40}" ry="34" fill="{INK}" fill-opacity="0.08"/>\n'
            f'<rect x="{x1}" y="{y}" width="{x2 - x1}" height="22" rx="11" fill="#e6ddd0" {S}/>\n')


def shine(d):
    return f'<path d="{d}" stroke="#ffffff" stroke-opacity="0.6" stroke-width="8" stroke-linecap="round" fill="none"/>'


def dot(x, y, r, fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {S}/>'


def leaf(x, y, length, angle, fill=GREEN3):
    """A leaf from (x, y), pointing at `angle` degrees (0 = right, -90 = up)."""
    h = length * 0.32
    return (f'<g transform="translate({x} {y}) rotate({angle})">'
            f'<path d="M0 0 C{length * .25} {-h} {length * .75} {-h} {length} 0 C{length * .75} {h} {length * .25} {h} 0 0 Z" fill="{fill}" {S}/>'
            f'<path d="M6 0 L{length - 10} 0" stroke="{INK}" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/></g>')


def labels(items, y=640):
    texts = ''.join(f'<text x="{x}" y="{y}">{t}</text>' for x, t in items)
    return f'<g font-family="ui-monospace, Menlo, monospace" font-size="26" font-weight="700" fill="{INK2}" text-anchor="middle">{texts}</g>\n'


def eye(x, y, r):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {S}/><circle cx="{x + r * .2}" cy="{y + r * .1}" r="{r * .45}" fill="{INK}"/>'


# 1. How a seed grows: four pots on a tray, from seed to young plant, and a watering can.
def pot(x, plant):
    return (f'<g transform="translate({x} 0)">'
            f'<path d="M-62 474 L-50 566 Q-48 578 -34 578 L34 578 Q48 578 50 566 L62 474 Z" fill="{RUST}" {S}/>'
            f'{shine("M-44 494 L-38 556")}'
            f'<rect x="-76" y="446" width="152" height="30" rx="8" fill="#e08a5e" {S}/>'
            f'<ellipse cx="0" cy="448" rx="62" ry="7" fill="#7a5134"/>'
            f'{plant}</g>\n')


def stem(top, curve=0):
    return f'<path d="M0 446 C{curve} {(446 + top) / 2} {-curve} {(446 + top) / 2} 0 {top}" fill="none" stroke="{GREEN3}" stroke-width="10" stroke-linecap="round"/>'


seed_plants = [
    f'<ellipse cx="0" cy="438" rx="20" ry="13" fill="{WOOD}" {S}/><path d="M-8 434 Q0 430 8 434" stroke="{INK}" stroke-opacity="0.4" stroke-width="3" fill="none"/>',
    f'<ellipse cx="-14" cy="440" rx="16" ry="10" fill="{WOOD}" {S}/>'
    f'<path d="M0 446 C0 420 2 404 -8 392" fill="none" stroke="{GREEN3}" stroke-width="9" stroke-linecap="round"/>'
    + leaf(-8, 392, 30, -150) + leaf(-8, 392, 30, -30),
    stem(330, 8) + leaf(0, 336, 62, -160) + leaf(0, 336, 62, -20),
    stem(214, 14) + leaf(0, 400, 70, -165) + leaf(0, 400, 70, -15) + leaf(0, 330, 64, -160)
    + leaf(0, 330, 64, -20) + leaf(0, 262, 54, -150) + leaf(0, 262, 54, -30)
    + f'<circle cx="0" cy="210" r="14" fill="{GREEN2}" {S}/>',
]
can = (f'<g transform="translate(190 0)">'
       f'<path d="M-54 500 C-54 440 46 440 46 500" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
       f'<path d="M-54 500 C-54 440 46 440 46 500" fill="none" stroke="{GLASS}" stroke-width="11" stroke-linecap="round"/>'
       f'<path d="M50 520 L130 440" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
       f'<path d="M50 520 L130 440" fill="none" stroke="{BLUE}" stroke-width="15" stroke-linecap="round"/>'
       f'<rect x="118" y="410" width="30" height="44" rx="8" fill="{GLASS}" {S} transform="rotate(45 133 432)"/>'
       f'<rect x="-70" y="484" width="140" height="94" rx="18" fill="{BLUE}" {S}/>'
       f'<rect x="-70" y="516" width="140" height="22" fill="{GLASS}" {S}/>'
       f'{shine("M-52 498 L-52 560")}</g>\n')
drops = ''.join(f'<path d="M{x} {y - 12} Q{x + 9} {y} {x} {y + 6} Q{x - 9} {y} {x} {y - 12} Z" fill="{LIQUID}" {S}/>' for x, y in [(348, 450), (334, 486), (360, 500)])
sun = ''.join(f'<path d="M{1110 + 62 * c} {130 + 62 * s} L{1110 + 84 * c} {130 + 84 * s}" stroke="{GOLD}" stroke-width="7" stroke-linecap="round"/>'
              for c, s in [(1, 0), (.707, .707), (0, 1), (-.707, .707), (-1, 0), (-.707, -.707), (0, -1), (.707, -.707)])
sun += f'<circle cx="1110" cy="130" r="46" fill="{GLOW}" {S}/>\n'
COVER_SEED = svg(tray(300, 1140) + can + drops + ''.join(pot(x, p) for x, p in zip([420, 620, 820, 1020], seed_plants))
                 + labels([(420, '1'), (620, '2'), (820, '3'), (1020, '4')]) + sun
                 + dot(700, 300, 6, GREEN2) + dot(735, 262, 4, GREEN2) + dot(1080, 300, 7, GREEN2))


# 2. Where animals live: three framed habitats standing on a tray.
FRAME_W, FRAME_H, FRAME_Y = 280, 330, 240
FRAMES = [(250, 'forest'), (640, 'pond'), (1030, 'desert')]
clips = ''.join(f'<clipPath id="clip-{n}"><rect x="{x - FRAME_W / 2}" y="{FRAME_Y}" width="{FRAME_W}" height="{FRAME_H}" rx="26"/></clipPath>' for x, n in FRAMES)


def frame(x, name, sky, inner):
    return (f'<rect x="{x - FRAME_W / 2}" y="{FRAME_Y}" width="{FRAME_W}" height="{FRAME_H}" rx="26" fill="{sky}"/>'
            f'<g clip-path="url(#clip-{name})"><g transform="translate({x} {FRAME_Y})">{inner}</g></g>'
            f'<rect x="{x - FRAME_W / 2}" y="{FRAME_Y}" width="{FRAME_W}" height="{FRAME_H}" rx="26" fill="none" {S}/>\n'
            f'<path d="M{x - 30} {FRAME_Y + FRAME_H} L{x - 40} 578 M{x + 30} {FRAME_Y + FRAME_H} L{x + 40} 578" stroke="{INK}" stroke-width="3"/>\n')


forest = (f'<path d="M-160 270 Q-60 240 0 256 Q80 236 160 262 L160 340 L-160 340 Z" fill="{GREEN2}" {S}/>'
          f'<rect x="58" y="120" width="26" height="150" rx="6" fill="{WOOD}" {S}/>'
          f'<circle cx="71" cy="96" r="62" fill="{GREEN3}" {S}/><circle cx="30" cy="130" r="38" fill="{GREEN3}" {S}/>'
          # fox, sitting, facing left
          f'<path d="M30 250 C90 250 110 200 80 176 C70 168 58 176 66 188 C80 206 60 228 30 232 Z" fill="{RUST}" {S}/>'
          f'<path d="M66 188 C60 178 70 168 80 176" fill="{RAISED}" {S}/>'
          f'<path d="M-40 256 C-50 210 -36 176 -8 170 C24 166 40 200 36 256 Z" fill="{RUST}" {S}/>'
          f'<path d="M-22 256 C-26 226 -18 206 -4 204 C10 206 14 230 12 256 Z" fill="{RAISED}" {S}/>'
          f'<path d="M-46 140 L-40 108 L-24 130 Z M-6 128 L4 98 L14 126 Z" fill="{RUST}" {S}/>'
          f'<path d="M-50 142 C-50 120 -10 110 10 130 C20 142 10 160 -10 164 L-60 170 C-74 170 -76 158 -64 154 Z" fill="{RUST}" {S}/>'
          f'<path d="M-60 170 C-74 170 -76 158 -64 154 L-40 160 Z" fill="{RAISED}" {S}/>'
          f'<circle cx="-72" cy="161" r="5" fill="{INK}"/><circle cx="-24" cy="140" r="5" fill="{INK}"/>')
pond = (f'<path d="M-160 210 Q0 190 160 210 L160 340 L-160 340 Z" fill="{GREEN2}" {S}/>'
        f'<ellipse cx="0" cy="262" rx="130" ry="44" fill="{LIQUID}" {S}/>'
        f'{shine("M-90 252 L-50 248")}'
        + ''.join(f'<path d="M{x} 222 L{x} {130 - k * 18}" stroke="{GREEN3}" stroke-width="6" stroke-linecap="round"/>'
                  f'<rect x="{x - 8}" y="{120 - k * 18}" width="16" height="40" rx="8" fill="{WOOD}" {S}/>' for k, x in enumerate([-112, -90, 116]))
        + f'<ellipse cx="6" cy="262" rx="70" ry="22" fill="{GREEN3}" {S}/>'
        f'<path d="M-46 250 C-50 200 60 200 56 250 C50 262 -40 262 -46 250 Z" fill="{GREEN3}" {S}/>'
        f'<path d="M-24 250 C-24 230 34 230 34 250 Z" fill="{GREEN}"/>'
        f'<path d="M-54 256 Q-60 270 -40 268 M66 256 Q72 270 52 268" fill="none" {S}/>'
        f'<circle cx="-18" cy="200" r="20" fill="{GREEN3}" {S}/><circle cx="30" cy="200" r="20" fill="{GREEN3}" {S}/>'
        + eye(-18, 198, 11) + eye(30, 198, 11)
        + f'<path d="M-12 234 Q6 246 24 234" fill="none" {S}/>'
        f'<circle cx="104" cy="84" r="7" fill="{INK2}"/><ellipse cx="96" cy="74" rx="10" ry="6" fill="#ffffff" {S}/>')
desert = (f'<circle cx="80" cy="70" r="34" fill="{GLOW}" {S}/>'
          f'<path d="M-160 250 Q-60 214 40 240 Q110 222 160 236 L160 340 L-160 340 Z" fill="{SAND}" {S}/>'
          f'<path d="M98 250 L98 160 Q98 146 112 146 Q126 146 126 160 L126 250 Z M98 206 L82 206 Q74 206 74 196 L74 176 Q74 168 82 168 Q90 168 90 176 L90 192 L98 192 Z" fill="{GREEN3}" {S}/>'
          # camel, facing left
          + ''.join(f'<path d="M{x} 200 L{x} 268" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M{x} 200 L{x} 268" stroke="{WOOD}" stroke-width="10" stroke-linecap="round"/>' for x in [-50, -22, 24, 50])
          + f'<path d="M-70 206 C-80 170 -50 156 -36 160 C-30 120 20 112 30 150 C50 150 70 170 64 206 Z" fill="{WOOD}" {S}/>'
          f'<path d="M-62 180 C-80 160 -90 130 -96 104 L-74 98 C-70 122 -60 146 -44 166" fill="{WOOD}" {S}/>'
          f'<path d="M-100 104 C-110 86 -100 76 -82 78 L-62 84 C-56 90 -60 102 -70 104 Z" fill="{WOOD}" {S}/>'
          f'<circle cx="-80" cy="88" r="4" fill="{INK}"/>'
          f'<path d="M64 180 Q76 196 70 214" fill="none" {S}/>')
COVER_ANIMALS = svg(tray(80, 1200) + frame(250, 'forest', '#dff0de', forest) + frame(640, 'pond', BLUE, pond)
                    + frame(1030, 'desert', AMBER, desert), defs=clips)


# 3. How your heart pumps: a smiling heart, red blood leaving at the top, blue blood coming back, flow arrows round it.
HEART = ('M640 560 C520 476 444 404 444 322 C444 262 492 222 548 222 C592 222 624 246 640 280 '
         'C656 246 688 222 732 222 C788 222 836 262 836 322 C836 404 760 476 640 560 Z')


def tube(d, colour, w=20):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-linecap="round"/>')


def arrow_head(x, y, angle, colour):
    return f'<path transform="translate({x} {y}) rotate({angle})" d="M20 0 L-12 -18 L-12 18 Z" fill="{colour}" {S}/>'


def chevron(x, y, angle):
    return (f'<path transform="translate({x} {y}) rotate({angle})" d="M-10 -16 L10 0 L-10 16" fill="none" '
            f'stroke="{INK2}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')


heart = (f'<ellipse cx="640" cy="600" rx="230" ry="30" fill="{INK}" fill-opacity="0.08"/>'
         + tube('M684 250 C684 170 730 150 800 158', LAVA, 26) + tube('M598 250 C598 176 556 150 486 160', GLASS, 26)
         + f'<path d="{HEART}" fill="{LAVA}" {S}/>'
         + shine('M480 300 C480 276 496 258 518 254')
         + eye(596, 360, 18) + eye(684, 360, 18)
         + f'<circle cx="566" cy="408" r="16" fill="{RED_SOFT}"/><circle cx="714" cy="408" r="16" fill="{RED_SOFT}"/>'
         f'<path d="M610 410 Q640 436 670 410" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>\n'
         # flow round the heart: red out on the right, blue back on the left
         + tube('M880 200 C960 280 960 420 880 500', LAVA, 14) + arrow_head(880, 500, 135, LAVA)
         + tube('M400 500 C320 420 320 280 400 200', GLASS, 14) + arrow_head(400, 200, -45, GLASS)
         + ''.join(dot(x, y, r, RED_SOFT) for x, y, r in [(1030, 250, 9), (1070, 300, 6), (1012, 330, 5)])
         + f'<path d="M110 150 L190 150 L214 104 L244 206 L272 128 L290 150 L380 150" fill="none" stroke="{RED_INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>\n')
COVER_HEART = svg(heart)


# 4. From caterpillar to butterfly: four stages round a loop of arrows, clockwise from the top.
CX, CY, RX, RY = 640, 350, 330, 220
loop = (f'<ellipse cx="{CX}" cy="{CY}" rx="{RX}" ry="{RY}" fill="none" stroke="#c6bbac" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/>'
        + ''.join(chevron(x, y, a) for x, y, a in [(888, 205, 37), (888, 495, 143), (392, 495, 217), (392, 205, 323)]))


def stage(x, y, inner, n):
    return (f'<ellipse cx="{x}" cy="{y + 78}" rx="100" ry="14" fill="{INK}" fill-opacity="0.08"/>'
            f'<g transform="translate({x} {y})">{inner}</g>'
            f'<g font-family="ui-monospace, Menlo, monospace" font-size="22" font-weight="700" fill="{INK2}" text-anchor="middle">'
            f'<circle cx="{x - 104}" cy="{y - 58}" r="20" fill="{RAISED}" {S}/><text x="{x - 104}" y="{y - 50}">{n}</text></g>\n')


egg = leaf(-90, 40, 180, 0) + f'<ellipse cx="0" cy="14" rx="20" ry="27" fill="{AMBER}" {S}/>' + shine('M-8 4 L-8 16')
caterpillar = (leaf(-110, 52, 220, 0)
               + ''.join(f'<circle cx="{x}" cy="{18 - (k % 2) * 8}" r="24" fill="{GREEN3 if k % 2 == 0 else GLOW}" {S}/>'
                         + f'<path d="M{x - 8} {-2 - (k % 2) * 8} L{x - 8} {38 - (k % 2) * 8}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>' for k, x in enumerate([-72, -40, -8, 24]))
               + f'<circle cx="60" cy="6" r="28" fill="{GREEN3}" {S}/>' + eye(70, 0, 8)
               + f'<path d="M50 -20 Q44 -44 34 -50 M68 -20 Q76 -44 88 -50" fill="none" {S}/>')
chrysalis = (f'<path d="M-90 -60 L90 -60" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M-90 -60 L90 -60" stroke="{WOOD}" stroke-width="13" stroke-linecap="round"/>'
             + leaf(60, -60, 60, -40)
             + f'<path d="M0 -50 L0 -34" {S}/>'
             f'<path d="M0 -34 C34 -30 40 20 22 52 Q0 82 -22 52 C-40 20 -34 -30 0 -34 Z" fill="{GREEN2}" {S}/>'
             + ''.join(f'<circle cx="{x}" cy="-6" r="5" fill="{GOLD}"/>' for x in [-16, 0, 16])
             + shine('M-14 10 L-12 36'))
WING_UP = 'M0 -10 C-30 -70 -110 -80 -112 -30 C-114 10 -60 20 0 6 Z'
WING_LOW = 'M0 6 C-50 14 -90 40 -76 70 C-62 96 -20 70 0 24 Z'
butterfly = (''.join(f'<g transform="scale({s} 1)"><path d="{WING_UP}" fill="{RUST}" {S}/><path d="{WING_LOW}" fill="{GLOW}" {S}/>'
                     f'<circle cx="-70" cy="-34" r="11" fill="{RAISED}" {S}/><circle cx="-48" cy="50" r="8" fill="{RAISED}" {S}/></g>' for s in (1, -1))
             + f'<rect x="-9" y="-30" width="18" height="96" rx="9" fill="{INK2}" {S}/><circle cx="0" cy="-38" r="12" fill="{INK2}" {S}/>'
             f'<path d="M-4 -48 Q-14 -76 -30 -82 M4 -48 Q14 -76 30 -82" fill="none" {S}/>')
COVER_CYCLE = svg(loop + stage(CX, CY - RY, egg, 1) + stage(CX + RX, CY, caterpillar, 2)
                  + stage(CX, CY + RY - 20, chrysalis, 3) + stage(CX - RX, CY, butterfly, 4)
                  + dot(640, 340, 7, GREEN2) + dot(668, 312, 4, GREEN2))

if __name__ == '__main__':
    here = Path(__file__).parent
    for slug, content in [('how-a-seed-grows', COVER_SEED), ('where-animals-live', COVER_ANIMALS),
                          ('how-your-heart-pumps', COVER_HEART), ('caterpillar-to-butterfly', COVER_CYCLE)]:
        (here / f'{slug}.svg').write_text(content)
        print(slug, len(content))
