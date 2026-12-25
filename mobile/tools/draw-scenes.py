#!/usr/bin/env python3
# Draws the scene and tile SVGs (assets/art/scene-*.svg, tile-*.svg): python3 tools/draw-scenes.py, then sh tools/render-art.sh.
import math, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else __import__("os").path.join(__import__("os").path.dirname(__file__), "..", "assets", "art")
C = dict(sky='#a9c9e0', sky2='#d6e5f6', white='#fbf7f1', foam='#f7f3ea', g0='#cfe3b2', g1='#b2d491', g2='#a9d37f', g3='#5fae6a',
         wood='#c99b6a', sand='#f6e6c9', ink='#1d1b18', glow='#f2b53c', rust='#d0683a', glass='#6f8fb3', acid='#e77fa6',
         red='#ebbcb3', amber='#fbe5bd', check='#a6d38b', line='#c6bbac')
HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">\n  <!-- {note} Tokens from client/src/styles/tokens.css; rendered by tools/render-art.sh. -->\n'

def sky(w, h, horizon):
    return (f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{C["sky"]}"/>'
            f'<stop offset="{horizon:.2f}" stop-color="{C["sky2"]}"/></linearGradient></defs>\n'
            f'<rect width="{w}" height="{h}" fill="url(#sky)"/>\n')

def rays(cx, cy, n=12, r=1200):
    out = []
    for i in range(n):
        a0 = math.pi * (0.05 + i / n * 0.9 * 1.0) ; a1 = a0 + math.pi / n * 0.45
        if i % 2: continue
        p = lambda a: (cx + r * math.cos(a), cy + r * math.sin(a))
        x0, y0 = p(a0); x1, y1 = p(a1)
        out.append(f'<path d="M{cx} {cy} L{x0:.0f} {y0:.0f} L{x1:.0f} {y1:.0f} Z" fill="{C["white"]}" opacity="0.22"/>')
    return '\n'.join(out) + '\n'

def cloud(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="{C["white"]}"><ellipse cx="0" cy="0" rx="34" ry="14"/>'
            f'<circle cx="-12" cy="-10" r="14"/><circle cx="8" cy="-16" r="18"/><circle cx="26" cy="-6" r="11"/></g>\n')

def sparkle(x, y, s=6):
    return f'<path d="M{x} {y-s} Q{x} {y} {x+s} {y} Q{x} {y} {x} {y+s} Q{x} {y} {x-s} {y} Q{x} {y} {x} {y-s} Z" fill="{C["white"]}"/>\n'

def windmill(x, y, s=1.0):
    blades = ''.join(f'<path d="M0 0 L-4 -46 Q0 -54 4 -46 Z" fill="{C["white"]}" transform="rotate({a})"/>' for a in (15, 135, 255))
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-3 0 L-6 120 H6 L3 0 Z" fill="{C["white"]}"/>'
            f'{blades}<circle r="5" fill="{C["glow"]}"/></g>\n')

def tree(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><rect x="-4" y="0" width="8" height="26" rx="3" fill="{C["wood"]}"/>'
            f'<circle cx="0" cy="-14" r="24" fill="{C["g3"]}"/><circle cx="-8" cy="-22" r="9" fill="{C["g2"]}" opacity="0.8"/></g>\n')

def hills(w, top, h):
    t = top
    return (f'<path d="M0 {t+40} C{w*0.25} {t-10} {w*0.55} {t+30} {w} {t} V{h} H0 Z" fill="{C["g1"]}"/>\n'
            f'<path d="M0 {t+70} C{w*0.3} {t+30} {w*0.7} {t+90} {w} {t+50} V{h} H0 Z" fill="{C["g2"]}"/>\n')

def rainbow(cx, cy, r):
    bands = [C['red'], C['amber'], C['check'], C['sky']]
    return ''.join(f'<path d="M{cx-r+i*16} {cy} A{r-i*16} {r-i*16} 0 0 1 {cx+r-i*16} {cy}" fill="none" stroke="{b}" stroke-width="16"/>\n'
                   for i, b in enumerate(bands))

def write(name, w, h, note, body):
    open(f'{OUT}/{name}.svg', 'w').write(HEAD.format(w=w, h=h, note=note) + body + '</svg>\n')

# Meadow: welcome and create-account hero. Pin stands on the near hill, centre bottom.
W, H = 390, 460
body = sky(W, H, 0.75) + rays(195, -60) + cloud(70, 120, 1.1) + cloud(300, 80, 0.9) + cloud(330, 210, 0.7)
body += sparkle(150, 60) + sparkle(250, 150, 5) + sparkle(40, 200, 4) + sparkle(360, 140, 5)
body += windmill(50, 250, 0.9) + hills(W, 300, H) + tree(30, 360, 1.1) + tree(360, 340) + tree(335, 372, 0.8)
write('scene-meadow', W, H, 'The meadow behind Pin on welcome and create account.', body)

# Rainbow: sign-in hero.
body = sky(W, H, 0.75) + cloud(70, 110, 1.0) + cloud(320, 90, 0.9) + rainbow(195, 330, 170)
body += sparkle(120, 70) + sparkle(270, 60, 5) + sparkle(360, 190, 5)
body += hills(W, 300, H) + tree(28, 350, 1.1) + tree(362, 345, 1.1)
write('scene-rainbow', W, H, 'The rainbow behind Pin on sign-in.', body)

# Splash: the whole screen, with a path winding up to where Pin stands (Pin's feet at about y 550).
W, H = 390, 844
body = sky(W, H, 0.5) + rays(195, -80, 14) + cloud(80, 160, 1.2) + cloud(300, 120, 1.0) + cloud(250, 330, 0.6)
body += sparkle(150, 90) + sparkle(240, 200, 5) + sparkle(50, 300, 4) + sparkle(370, 260, 5)
body += windmill(70, 420, 1.0)
body += (f'<path d="M0 470 C100 420 260 450 390 400 V844 H0 Z" fill="{C["g1"]}"/>\n'
         f'<path d="M0 520 C120 480 280 520 390 470 V844 H0 Z" fill="{C["g2"]}"/>\n')
body += (f'<path d="M210 548 C330 600 320 650 220 690 C100 740 120 800 250 844" fill="none" stroke="{C["wood"]}" stroke-width="64" stroke-linecap="round"/>\n'
         f'<path d="M210 548 C330 600 320 650 220 690 C100 740 120 800 250 844" fill="none" stroke="{C["sand"]}" stroke-width="54" stroke-linecap="round"/>\n'
         f'<path d="M210 548 C330 600 320 650 220 690 C100 740 120 800 250 844" fill="none" stroke="{C["white"]}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>\n')
body += tree(40, 600, 1.3) + tree(355, 560, 1.1) + tree(370, 760, 1.3) + tree(30, 790, 1.2) + tree(330, 470, 0.8)
write('scene-splash', W, H, 'The splash: the meadow with a path up to Pin.', body)

# Icon tiles that float around Pin: a tile with an ink edge and an ink shadow, like the buttons.
def tile(name, fill, glyph, note):
    body = (f'<rect x="4" y="9" width="56" height="52" rx="14" fill="{C["ink"]}"/>\n'
            f'<rect x="4" y="4" width="56" height="52" rx="14" fill="{fill}" stroke="{C["ink"]}" stroke-width="3"/>\n'
            f'<g fill="none" stroke="{C["white"]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">{glyph}</g>\n')
    write(name, 64, 64, note, body)

tile('tile-flask', C['glow'], '<path d="M26 16 H38 M28 16 V28 L19 44 Q17 48 22 48 H42 Q47 48 45 44 L36 28 V16"/><path d="M23 40 H41"/>', 'Floating tile: a flask.')
tile('tile-bolt', C['glass'], f'<path d="M35 13 L22 33 H32 L28 48 L42 27 H32 Z" fill="{C["white"]}"/>', 'Floating tile: a bolt.')
tile('tile-atom', C['g3'], '<ellipse cx="32" cy="30" rx="16" ry="7"/><ellipse cx="32" cy="30" rx="16" ry="7" transform="rotate(60 32 30)"/><ellipse cx="32" cy="30" rx="16" ry="7" transform="rotate(-60 32 30)"/><circle cx="32" cy="30" r="2" fill="#fbf7f1"/>', 'Floating tile: an atom.')
tile('tile-magnet', C['acid'], '<path d="M20 16 V30 A12 12 0 0 0 44 30 V16"/><path d="M15 16 H25 M39 16 H49"/>', 'Floating tile: a magnet.')
