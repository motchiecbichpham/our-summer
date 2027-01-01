"""One cover per exercise, keyed by slug: a picture of its task that never shows the answer. 1280x720, like the course
covers. Nothing is written to disk here: build_seed.py puts the covers in the database seed."""
from sprites import *  # noqa: F403

FLOOR = 578
NIGHT = '#34405e'


def ground(*items, x1=110, x2=1170, behind=''):
    """Sprites standing on the tray: (sprite, x, scale[, flip])."""
    return svg(behind + tray(x1, x2) + ''.join(at(i[1], FLOOR, i[0], i[2], *i[3:]) for i in items))


def panels(*items, size=250, fills=(BLUE, AMBER, '#dff0de', VIOLET)):
    """A row of picture cards: each inner drawing is clipped to its card, with the card's bottom at y = 0."""
    gap = 1180 / len(items)
    xs = [50 + gap * (k + .5) for k in range(len(items))]
    h = size * 1.25
    defs = f'<clipPath id="card"><rect x="{-size / 2}" y="{-h}" width="{size}" height="{h}" rx="24"/></clipPath>'
    return svg(tray(60, 1220) + ''.join(at(x, FLOOR, box(-size / 2, -h, size, h, fills[k % len(fills)], 24) + f'<g clip-path="url(#card)">{inner}</g>'
                                         + f'<rect x="{-size / 2}" y="{-h}" width="{size}" height="{h}" rx="24" fill="none" {S}/>')
                                        for k, (x, inner) in enumerate(zip(xs, items))), defs)


def hill(c, y=-90):
    return path(f'M-170 {y} Q-60 {y - 40} 20 {y} Q100 {y + 26} 170 {y - 14} V40 H-170 Z', c)


def soil(y):
    return f'<path d="M0 {y} Q320 {y - 24} 640 {y} T1280 {y} V720 H0 Z" fill="{SOIL}" {S}/><path d="M0 {y} Q320 {y - 24} 640 {y} T1280 {y} V{y + 26} Q960 {y + 50} 640 {y + 26} T0 {y + 26} Z" fill="{GREEN3}" {S}/>'


def meadow(y=520, c=GREEN2):
    return f'<path d="M0 {y} Q320 {y - 50} 660 {y} T1280 {y - 20} V720 H0 Z" fill="{c}" {S}/>'


def leaf_bed(colours, seed=7):
    spots = [(-96 + (k * 61 + seed * 13) % 200, -270 + (k * 47) % 290, (k * 67) % 360) for k in range(20)]
    return ''.join(leaf(x, y, 92, turn, colours[k % len(colours)]) for k, (x, y, turn) in enumerate(spots))


FLOWER_HEAD = ''.join(oval(62 * math.cos(a), 62 * math.sin(a), 38, 38, GLOW) for a in [k * math.pi / 4 for k in range(8)]) + oval(0, 0, 44, 44, GOLD)
TICK, CROSS = line('M-40 -110 L-10 -76 L46 -150', GREEN3, 18), line('M-38 -148 L38 -72 M38 -148 L-38 -72', LAVA, 18)
LOOSE_ARROWS = ''.join(at(x, 658, arrow(), .62, turn=t) for x, t in ((380, -14), (640, 10), (900, -8)))


def in_circle(x, y, inner, r=84):
    return at(x, y, oval(0, 0, r, r, RAISED) + inner)


def food_web():
    spots = {'grass': (200, 560), 'hopper': (200, 260), 'mouse': (640, 560), 'frog': (560, 180), 'snake': (1020, 500), 'hawk': (1020, 190)}
    tangle = line('M200 560 C420 300 300 700 640 560 C820 420 300 420 200 260 C260 60 420 300 560 180 C760 40 700 520 1020 500 C1240 420 860 330 1020 190 C820 60 900 420 640 560', INK, 11) \
        + line('M200 560 C420 300 300 700 640 560 C820 420 300 420 200 260 C260 60 420 300 560 180 C760 40 700 520 1020 500 C1240 420 860 330 1020 190 C820 60 900 420 640 560', RUST, 5)
    draw = {'grass': at(0, 50, grass(6, 90), .9), 'hopper': at(-6, 40, grasshopper(), .62), 'mouse': at(0, 32, mouse(), .7), 'frog': at(0, 40, frog(), .72),
            'snake': at(-4, 48, snake(), .58), 'hawk': at(0, 46, hawk(), .58)}
    return svg(tangle + ''.join(in_circle(*spots[k], draw[k], 94) for k in spots))


def cell(plant):
    parts = (at(-60, -150, oval(0, 0, 44, 42, VIOLET) + oval(4, 2, 15, 15, '#9a82c4'))
             + ''.join(at(x, y, oval(0, 0, 30, 15, RUST) + line('M-18 0 l8 -7 l8 14 l8 -14 l8 7', SAND, 3), turn=t) for x, y, t in ((66, -72, 20), (-74, -56, -24))))
    if not plant:
        return path('M-150 -130 C-160 -250 -40 -270 40 -256 C150 -250 172 -150 150 -90 C130 0 -20 10 -90 -12 C-140 -30 -150 -80 -150 -130 Z', RED_SOFT) + parts
    return (box(-160, -270, 320, 270, GREEN3, 18) + box(-144, -254, 288, 238, GREEN, 12) + oval(56, -176, 62, 48, LIQUID)
            + ''.join(at(x, y, oval(0, 0, 25, 14, '#4f8f4b') + line('M-10 -5 v10 M0 -7 v14 M10 -5 v10', GREEN2, 3), turn=t) for x, y, t in ((-106, -222, 10), (0, -40, -8), (118, -106, 70), (-10, -232, 0))) + parts)


def pile(n, length, width, scale_y):
    """`n` bones in a heap, widest at the bottom."""
    out, left, rows = '', n, 1
    while rows * (rows + 1) / 2 < n:
        rows += 1
    for r in range(rows):
        count = min(left, rows - r)
        out += ''.join(at((k - (count - 1) / 2) * width, -14 - r * scale_y, bone(length), turn=(k * 37 + r * 53) % 50 - 25) for k in range(count))
        left -= count
    return out


def word_list(hidden=False):
    words = ''.join(line(f'M-64 {-220 + k * 38} H{(50, 22, 62, 36, 54)[k]}', INK2, 8) for k in range(5))
    return box(-90, -260, 180, 260, RAISED, 12) + words + (at(18, -8, box(-90, -150, 180, 150, GLASS, 12), turn=-5) if hidden else '')


def celery(h=250):
    return path(f'M-20 0 C-16 {-h * .5} -22 {-h * .7} -12 {-h} H12 C22 {-h * .7} 16 {-h * .5} 20 0 Z', GREEN2) + line(f'M-7 -12 V{-h + 20} M7 -12 V{-h + 20}', GREEN3, 4) + ''.join(leaf(0, -h + 6, 66, a) for a in (-150, -115, -65, -30))


def plant_whole():
    roots = ''.join(tube(d, SAND, 7) for d in ('M0 0 Q-10 60 4 130', 'M0 10 Q-50 40 -70 100', 'M0 10 Q50 40 76 96', 'M-2 50 Q-30 70 -34 124', 'M2 50 Q34 74 36 126'))
    return roots + tube('M0 10 V-250', GREEN3, 13) + leaf(0, -60, 130, -24) + leaf(0, -90, 130, -156) + leaf(0, -160, 104, -28) + leaf(0, -180, 104, -152) + at(0, -270, FLOWER_HEAD, .78)


CAR_GAS = ''.join(at(x, y, oval(0, 0, r, r * .8, '#e6ddd0')) for x, y, r in ((400, 520, 28), (340, 490, 36), (262, 450, 46)))
FOIL = path('M-46 -40 L40 -46 L52 36 L-40 44 Z', '#d5dade') + line('M-26 -28 L-10 6 L-28 28 M14 -32 L4 0 L26 24', GREY, 4)
DOLPHIN = at(770, 470, dolphin(), 1.1)
MIGRATION = f'<path d="M90 470 C300 180 460 480 660 270 S1020 90 1200 190" fill="none" stroke="{INK2}" stroke-width="6" stroke-dasharray="2 20" stroke-linecap="round"/>'
CHEF = path('M-52 0 V-34 C-94 -40 -84 -96 -44 -88 C-34 -122 34 -122 44 -88 C84 -96 94 -40 52 -34 V0 Z', WHITE) + line('M-50 -14 H50', GREY, 4)
RECIPE = box(-130, -320, 260, 320, RAISED, 16) + line('M-60 -280 H60', INK2, 10) + ''.join(line(f'M-96 {y} H-20', '#c6bbac', 8) + box(0, y - 22, 96, 36, AMBER, 6) for y in (-222, -164, -106, -48))

COVERS = {
    'who-says-moo': ground((cow(), 250, 1.15), (dog(), 660, 1.15), (frog(), 1030, 1.15), behind=at(440, 262, bubble()) + at(806, 300, bubble()) + at(1100, 390, bubble())),
    'who-has-stripes': ground((frog(), 220, 1.1), (zebra(), 620, 1.35), (dog(), 1020, 1.1)),
    'move-like-an-animal': svg(meadow(560) + at(420, 530, child(legs='M-16 -62 Q-50 -50 -44 -14|M16 -62 Q50 -50 44 -14', shirt=GLOW), 1.35) + at(860, 470, hop(), 1.25)
                               + line('M390 590 h60 M350 612 h140 M820 570 h80 M780 594 h160', INK, 5)),
    'small-bigger-biggest': ground((cow(), 380, 1.25), (frog(), 730, .8), (dog(), 1000, .95), behind=box(90, 130, 60, 448, AMBER, 6) + ''.join(line(f'M90 {y} h{34 if k % 2 else 22}', INK, 4) for k, y in enumerate(range(170, 570, 40)))),
    'where-can-plants-grow': panels(path('M-150 0 L-40 -230 L10 -140 L50 -200 L160 0 Z', GREY) + path('M-40 -230 L-66 -176 L-44 -190 L-26 -168 L-12 -180 Z', WHITE),
                                    at(70, -240, sun(24)) + hill(SAND) + at(-30, -50, rock(), .6), hill(GREEN2, -150) + oval(0, -60, 100, 40, LIQUID) + shine('M-60 -70 h40'),
                                    f'<rect x="-130" y="-320" width="260" height="330" fill="{LIQUID}"/>' + hill(SAND, -50) + at(-10, -130, fish(), .8) + ''.join(oval(x, y, 7, 7, WHITE) for x, y in ((80, -220), (92, -250), (74, -280)))),
    'grow-like-a-plant': svg(at(1050, 140, sun(52)) + meadow(560) + at(460, 590, child('M-34 -128 Q-76 -180 -60 -262|M34 -128 Q76 -180 60 -262', GREEN3), 1.45) + at(800, 580, sprout(230), 1.1)),
    'what-does-a-plant-need': svg(tray(440, 840) + at(640, FLOOR, pot(sprout(140)), 1.1) + at(230, 190, sun(54))
                                  + at(1040, 190, path('M-40 -70 H20 V20 Q20 36 40 44 L70 60 Q90 74 74 92 Q66 100 40 96 L-20 78 Q-40 70 -40 44 Z', LAVA) + box(-46, -84, 72, 26, RAISED))
                                  + at(230, 510, path('M0 -84 C40 -30 52 0 52 20 A52 52 0 0 1 -52 20 C-52 0 -40 -30 0 -84 Z', LIQUID) + shine('M-28 16 Q-26 36 -12 46'))
                                  + at(1050, 480, tube('M0 0 L50 110', GREY, 12) + oval(-14, -34, 32, 46, GREY) + shine('M-28 -46 Q-28 -60 -16 -66'), turn=12)),
    'plant-hunt': svg(meadow(540) + at(240, 580, flower(200, LAVA, GLOW)) + at(470, 590, grass(7, 170), 1.3) + at(1080, 580, sprout(190), 1.3)
                      + at(740, 320, magnifier(150, ''.join(leaf(0, 70, 130, a, c) for a, c in ((-150, GREEN2), (-90, GREEN3), (-30, GREEN2)))))),
    'count-the-legs': svg(f'<ellipse cx="640" cy="400" rx="360" ry="230" fill="{GREEN}" {S}/>' + at(640, 360, ant(), 1.9)),
    'who-can-glow': svg(f'<rect width="1280" height="720" fill="{NIGHT}"/>' + at(1120, 120, path('M10 -60 A60 60 0 1 0 50 40 A50 50 0 0 1 10 -60 Z', AMBER))
                        + ''.join(oval(x, y, 4, 4, AMBER, False) for x, y in ((120, 100), (330, 70), (560, 130), (820, 80), (960, 180), (80, 330), (1210, 330), (480, 620), (850, 640)))
                        + ''.join(at(x, 380, oval(0, 0, 160, 160, '#56658a') + inner) for x, inner in ((240, at(0, 0, bee(), 1.35)), (640, at(0, 6, firefly(), 1.4)), (1040, at(0, 0, BUTTERFLY, 1.15))))),
    'who-am-i': svg(tube('M640 440 V720', GREEN3, 20) + leaf(640, 620, 220, -24) + leaf(640, 640, 220, -156) + at(640, 360, FLOWER_HEAD, 1.9)
                    + eye(614, 352, 15) + eye(668, 352, 15) + at(960, 260, question(210))),
    'match-the-hiding-place': panels(at(0, -160, FLOWER_HEAD, 1.15), leaf_bed((GREEN3, GREEN2)), leaf_bed((RUST, WOOD, GOLD), 3),
                                     f'<rect x="-70" y="-330" width="140" height="340" fill="{WOOD}" {S}/>' + line('M-36 -300 Q-46 -200 -34 -120 M4 -310 Q16 -210 0 -60 M40 -280 Q30 -170 44 -30', SOIL, 7) + oval(8, -170, 18, 28, SOIL)),
    'hide-your-moth': svg(at(560, 360, box(-330, -230, 660, 470, RAISED, 14), turn=-3) + at(550, 360, moth(), 2.1) + ''.join(at(x, 600, pencil(c), 1.5, turn=t) for x, c, t in ((1000, LAVA, 18), (1070, GREEN3, 6), (1140, GLASS, -8)))),
    'true-or-false': svg(tube('M60 560 Q640 510 1220 560', WOOD, 30) + leaf(1120, 546, 90, -40) + at(640, 530, nightjar(), 2.3)
                         + at(230, 440, card(190, 220, WHITE, TICK)) + at(1070, 440, card(190, 220, WHITE, CROSS))),
    'insect-or-not': svg(tray(160, 1120) + ''.join(at(x, FLOOR, path('M-170 -130 H170 L150 0 H-150 Z', WOOD) + box(-182, -152, 364, 30, SAND, 6)) for x in (400, 880))
                         + at(250, 230, bee(), 1.25) + at(640, 210, spider(), 1.3) + at(1030, 230, BUTTERFLY, 1.15)),
    'seed-detective': svg(tray(260, 900) + at(540, FLOOR, apple(), 2.1) + f'<path d="M320 430 H760" stroke="{INK}" stroke-width="7" stroke-dasharray="18 14" stroke-linecap="round"/>'
                          + at(900, 260, magnifier(105)) + at(170, 560, question(150))),
    'from-seed-to-food': ground((jar(160, 190, box(-72, -140, 144, 134, WOOD, 14) + box(-50, -110, 100, 60, RAISED, 8) + at(6, -62, peanut(), .24), True), 290, 1.25),
                                (''.join(box(-90 + c * 60, -230 + r * 56, 60, 56, SOIL, 8) for r in range(3) for c in range(3)) + path('M-98 -66 H98 V0 H-98 Z', LAVA), 650, 1.15),
                                (tube('M78 -96 Q130 -96 120 -56 Q112 -28 66 -32', RAISED, 13) + path('M-88 -124 H88 C88 -40 56 0 0 0 C-56 0 -88 -40 -88 -124 Z', RAISED) + oval(0, -124, 88, 16, SOIL) + line('M-26 -160 q-14 -20 0 -40 t0 -40 M26 -160 q-14 -20 0 -40 t0 -40', GREY, 6), 1000, 1.15),
                                behind=''.join(at(x, 660, oval(0, 0, 28, 20, c) + line('M-18 0 Q0 9 18 0', INK, 3)) for x, c in ((470, SOIL), (640, WOOD), (810, '#9a5a3c')))),
    'where-do-peanuts-grow': svg(meadow(470) + f'<path d="M420 470 Q640 440 870 480 V720 H420 Z" fill="{SOIL}" {S}/><path d="M870 480 Q1080 440 1280 470 V720 H870 Z" fill="{LIQUID}" {S}/>'
                                 + at(200, 560, tree(1.45)) + shine('M980 560 h90 M1120 620 h70') + at(640, 400, oval(0, -70, 130, 130, RAISED) + at(16, 10, peanut(), 1.05)) + at(880, 260, question(170))),
    'how-do-seeds-travel': ground((''.join(line(f'M0 -80 L{96 * math.cos(a):.0f} {-80 + 96 * math.sin(a):.0f}', INK2, 6) for a in [k * math.pi / 9 for k in range(18)]) + oval(0, -80, 62, 62, GREEN3), 210, 1),
                                  (dandelion(), 500, 1.5), (oval(0, -90, 96, 90, SOIL) + line('M-50 -130 q20 -20 40 -18 M-60 -80 q30 -20 60 -6 M10 -50 q26 -14 50 -4', WOOD, 6) + ''.join(pupil(x, y, 10) for x, y in ((30, -140), (56, -124), (34, -114))), 800, 1),
                                  (leaf(0, -130, 70, -30) + leaf(0, -130, 70, -150) + ''.join(oval(x, y, 30, 30, LAVA) + shine(f'M{x - 12} {y - 6} q2 -8 10 -10') for x, y in ((-34, -96), (34, -96), (0, -38), (-58, -40), (58, -40))), 1070, 1.1)),
    'watch-a-bean-wake-up': ground((jar(210, 270, cotton(190) + at(0, -62, bean(s=1.5))), 420, 1.4), (notebook(), 800, 1.5), (pencil(), 1000, 1.6)),
    'recycled-garden': ground((path('M-60 0 V-140 Q-60 -170 -34 -180 H34 Q60 -170 60 -140 V0 Z', BLUE) + path('M-60 0 V-90 H60 V0 Z', SOIL) + at(0, -90, sprout(190)), 260, 1.25),
                              (at(0, -150, flower(120)) + box(-66, -150, 132, 150, GREY, 8) + line('M-66 -110 H66 M-66 -76 H66 M-66 -42 H66', INK, 4), 620, 1.25),
                              (at(-60, -130, sprout(130)) + path('M-120 0 V-120 Q-120 -140 -100 -138 H-10 Q0 -92 60 -76 Q134 -62 134 -18 V0 Z', LAVA) + box(-126, -18, 266, 24, RAISED, 8) + line('M-4 -100 l26 -16 M18 -82 l24 -18 M42 -72 l20 -18', RAISED, 7), 1000, 1.2)),
    'butterfly-life-cycle': svg(''.join(at(x, y, box(-125, -140, 250, 280, WHITE, 20) + inner, turn=t) for x, y, t, inner in (
        (190, 330, -7, at(0, 0, BUTTERFLY)), (490, 390, 5, at(0, 0, CATERPILLAR, .95)), (790, 330, -4, at(0, 0, EGG)), (1090, 390, 7, at(0, 0, CHRYSALIS))))),
    'butterfly-rest-stop': svg(meadow(430) + at(200, 500, flower(170, LAVA, GLOW), 1.1) + at(1100, 490, flower(200, VIOLET, GLOW), 1.1)
                               + at(640, 600, path('M-290 -70 Q-250 30 -120 30 H120 Q250 30 290 -70 Z', GLASS) + oval(0, -72, 290, 66, GLOW) + oval(0, -66, 220, 42, RUST)
                                    + at(-110, -60, path('M-70 -20 Q0 50 70 -20 Q0 6 -70 -20 Z', GLOW)) + at(10, -56, oval(0, -28, 48, 44, '#f0904a') + ''.join(line(f'M0 -28 L{38 * math.cos(a):.0f} {-28 + 34 * math.sin(a):.0f}', AMBER, 4) for a in [k * math.pi / 4 for k in range(8)]))
                                    + at(120, -46, path('M-66 -10 A66 66 0 0 1 66 -10 Z', LAVA) + line('M-66 -8 H66', GREEN3, 12) + ''.join(pupil(x, -34, 4) for x in (-28, 0, 28)))) + at(900, 190, BUTTERFLY, .8, turn=-20)),
    'tasty-feet': svg(tube('M0 690 Q200 640 300 560', GREEN3, 22) + at(250, 570, leaf(0, 0, 820, -8), 1) + at(660, 300, BUTTERFLY, 2.1) + line('M640 436 l-26 52 M660 440 v54 M680 436 l26 52', INK2, 7)),
    'a-long-journey': svg(meadow(560, GREEN3) + meadow(630, GREEN2) + at(140, 130, sun(44)) + MIGRATION + ''.join(at(x, y, BUTTERFLY, s, turn=t) for x, y, s, t in ((300, 330, .75, 24), (620, 300, .95, 30), (960, 170, .75, 40), (840, 400, .55, 30)))),
    'living-or-non-living': ground((cat(), 200, 1.05), (mushroom(), 455, 1), (car(), 720, 1), (rock(), 965, .95), (bean(s=1.5), 1115, 1)),
    'seven-signs-of-life': ground((puppy(), 180, 1.15), (hen() + ''.join(oval(x, -18, 15, 19, SAND) for x in (-100, -72)), 490, 1.1),
                                  (box(40, -330, 130, 190, BLUE, 6) + line('M105 -330 v190 M40 -235 h130', INK, 5) + pot(tube('M0 0 C0 -50 10 -80 44 -104', GREEN3, 9) + leaf(44, -104, 54, -20) + leaf(44, -104, 54, -80) + leaf(8, -54, 48, -150)), 745, 1), (cow(), 1040, .95)),
    'is-a-car-alive': svg(tray(380, 1060) + CAR_GAS + at(720, FLOOR, car(), 2) + at(720, 240, question(170))),
    'plant-parts-at-work': svg(soil(450) + at(1090, 130, sun(46)) + at(640, 450, plant_whole(), 1.12)),
    'what-does-a-seed-need': svg(f'<rect x="820" y="180" width="340" height="398" rx="10" fill="{INK2}" {S}/>' + path('M1160 180 L1230 150 V610 L1160 578 Z', WOOD) + tray(110, 1170)
                                 + ''.join(at(x, FLOOR, cup(n, d), 1.45) for x, n, d in ((270, 'A', True), (590, 'B', False), (990, 'C', True)))),
    'home-sweet-habitat': ground((cactus(), 200, 1.35), (frog(), 470, 1.1), (crab(), 770, 1.05), (monkey(), 1080, 1.3)),
    'build-an-animal-shelter': svg(tray(260, 1020) + at(640, FLOOR, ''.join(oval(x, -176, 62, 62, c) + shine(f'M{x - 34} -192 q4 -18 20 -24') for x, c in ((-110, LAVA), (110, GLASS), (0, GLOW))) + path('M-290 -170 Q0 -110 290 -170 C280 -40 180 0 0 0 C-180 0 -280 -40 -290 -170 Z', WOOD)
                                   + ''.join(line(f'M{-260 + k * 44} {-146 + (k % 3) * 20} L{-170 + k * 40} {-50 + (k % 2) * 22}', (SOIL, GREEN3, GOLD)[k % 3], 8) for k in range(10)) + ''.join(line(f'M{-210 + k * 60} {-36 - (k % 2) * 20} L{-130 + k * 56} {-112 - (k % 3) * 8}', (GOLD, SOIL)[k % 2], 7) for k in range(7)))),
    'backbone-or-no-backbone': svg(tray(110, 1170, 320) + tray(110, 1170) + at(250, 320, frog(), 1.1) + at(640, 320, snail(), 1.25) + at(1010, 320, pigeon(), 1.15)
                                   + at(250, 510, beetle(), .9) + at(640, FLOOR - 14, fish(), 1.1) + at(1010, FLOOR, worm(), 1.15)),
    'three-kinds-of-skeleton': ground((dog(), 250, 1.35), (crab(), 650, 1.3), (worm(), 1030, 1.35)),
    'make-a-food-chain': svg(''.join(at(x, 540, box(-125, -320, 250, 320, WHITE, 20) + inner, turn=t) for x, t, inner in (
        (190, -3, at(0, -60, snake(), 1)), (490, 3, at(0, -60, grass(7, 150), 1.4)), (790, -2, at(0, -80, frog(), 1.05)), (1090, 3, at(-8, -80, grasshopper(), 1)))) + LOOSE_ARROWS),
    'the-frogs-are-gone': ground((grass(8, 170), 190, 1.5), (grasshopper(), 480, 1.1), (snake(), 1080, 1.25),
                                 behind=f'<circle cx="780" cy="460" r="108" fill="{RAISED}" stroke="{INK}" stroke-width="5" stroke-dasharray="16 16"/>' + ''.join(at(x, 250, arrow(), .7) for x in (335, 635, 925))),
    'who-eats-what': svg(meadow(430) + at(200, 520, lion(), 1.25) + at(520, 520, rabbit(), 1.35) + at(800, 520, pig(), 1.2) + at(1070, 520, bear(), 1.15) + ''.join(at(x, 660, plate()) for x in (290, 640, 990))),
    'two-life-cycles': ground((frog(), 250, 1.5), (dog(), 1040, 1.4, True), behind=at(640, 360, ''.join(f'<g transform="rotate({a})">{tube("M-110 -20 A112 112 0 0 1 70 -88", GREEN3 if a else GLASS, 16)}' + at(84, -76, path('M20 0 L-16 -26 L-16 26 Z', GREEN3 if a else GLASS), turn=42) + '</g>' for a in (0, 180)))),
    'the-plants-recipe': ground((pot(tube('M0 0 V-190', GREEN3, 12) + leaf(0, -50, 110, -20) + leaf(0, -70, 110, -160) + oval(0, -200, 58, 54, GREEN3) + eye(-20, -206, 12) + eye(20, -206, 12) + path('M-18 -178 Q0 -164 18 -178') + at(0, -242, CHEF)), 400, 1.05), (RECIPE, 860, 1.25)),
    'inside-the-leaf-factory': svg(at(90, 480, leaf(0, 0, 900, -12)) + line('M330 430 L440 300 M470 400 L590 270 M420 410 L520 500 M610 370 L720 450', '#4f8f4b', 7)
                                   + at(890, 290, magnifier(185, ''.join(box(x, y, 84, 66, GREEN2, 16) + ''.join(oval(x + dx, y + dy, 10, 7, '#4f8f4b') for dx, dy in ((24, 22), (54, 24), (40, 46))) for x, y in ((-130, -96), (-40, -126), (50, -96), (-140, 30), (-42, 66), (52, 34)))
                                                                       + oval(0, -4, 66, 36, GREEN3) + oval(0, -4, 34, 13, INK2)))),
    'the-water-skeleton': ground((at(0, -14, celery(280)) + f'<path d="M-80 -200 L-66 0 H66 L80 -200 Z" fill="{BLUE}" fill-opacity="0.55" {S}/><path d="M-76 -140 L-66 -4 H66 L76 -140 Z" fill="{LIQUID}" fill-opacity="0.6"/>' + shine('M-56 -170 L-48 -40'), 390, 1.35),
                                 (plate(GLASS), 870, 1.7)).replace('</svg>', at(1040, 520, at(0, 0, celery(280), 1.1, turn=-90)) + '</svg>'),
    'a-leaf-in-the-dark': svg(at(1080, 140, sun(48)) + tray(360, 920) + at(640, FLOOR, pot(tube('M0 0 V-250', GREEN3, 12) + leaf(0, -40, 150, -160) + leaf(0, -150, 140, -150) + leaf(0, -240, 110, -60) + leaf(0, -240, 110, -120) + leaf(0, -90, 230, -14) + at(140, -124, FOIL, 1.15, turn=-14)), 1.12)),
    'food-group-sort': ground((bowl(GLASS, path('M-84 -70 Q-70 -130 0 -136 Q70 -130 84 -70 Z', WHITE) + line('M-40 -100 l10 4 M-10 -116 l10 2 M24 -104 l10 -4 M50 -90 l8 4 M-60 -84 l8 2', GREY, 5)), 200, 1.1),
                              (bowl(RUST, ''.join(at(x, y, bean(SOIL, .8)) for x, y in ((-50, -74), (0, -78), (48, -74), (-26, -98), (24, -100)))), 490, 1.1),
                              (box(-20, -250, 40, 70, GLASS, 6) + path('M-50 0 Q-58 0 -58 -12 V-140 Q-56 -168 -22 -190 H22 Q56 -168 58 -140 V-12 Q58 0 50 0 Z', '#c8cf6a') + box(-44, -116, 88, 70, RAISED, 6) + leaf(-28, -80, 54, 0) + shine('M-40 -130 V-30'), 780, 1.25),
                              (oval(0, -76, 78, 76, '#f0904a') + leaf(0, -148, 60, -20) + shine('M-50 -92 Q-46 -116 -24 -124') + ''.join(pupil(x, y, 3) for x, y in ((20, -60), (36, -84), (8, -36), (-16, -50), (40, -44))), 1060, 1.2)),
    'untangle-the-food-web': food_web(),
    'plant-cell-or-animal-cell': svg(tray(120, 1160) + at(370, FLOOR - 14, cell(True), 1.35) + at(910, FLOOR - 14, cell(False), 1.3)),
    'match-the-body-system': ground((heart(), 190, 1.05), (lungs(), 420, 1.15), (stomach(), 650, 1.15), (kidneys(), 870, 1.15), (at(0, -96, bone(140), turn=-62), 1080, 1.2)),
    'pulse-check': svg(line('M0 400 H150 L190 320 L240 500 L290 360 L320 400 H560 L600 300 L650 510 L700 350 L730 400 H960 L1000 320 L1050 500 L1100 360 L1130 400 H1280', '#8f2a22', 8)
                       + at(390, 400, box(-24, -214, 48, 50, GREY, 8) + oval(0, 0, 164, 164, GLASS) + oval(0, 0, 132, 132, WHITE) + ''.join(line(f'M{112 * math.cos(a):.0f} {112 * math.sin(a):.0f} L{(92 if k % 3 == 0 else 102) * math.cos(a):.0f} {(92 if k % 3 == 0 else 102) * math.sin(a):.0f}', INK, 6) for k, a in enumerate([k * math.pi / 6 for k in range(12)])) + line('M0 0 L54 -56', LAVA, 9) + pupil(0, 0, 11))
                       + at(860, 560, heart(), 1.9)),
    'the-missing-bones': svg(tray(70, 1210) + at(330, FLOOR - 6, pile(21, 62, 84, 44)) + at(690, 400, line('M-44 0 H44', INK2, 20)) + at(970, FLOOR - 10, pile(6, 130, 156, 66))),
    'name-the-kingdom': ground((tree(1.35), 210, 1), (mushroom(), 490, 1.2), (jar(150, 150, '') + box(-70, -116, 140, 110, WHITE, 14), 1030, 1.1),
                               behind=DOLPHIN + at(1110, 230, magnifier(105, ''.join(at(x, y, box(-28, -11, 56, 22, GREEN3, 11), turn=t) for x, y, t in ((-34, -34, 20), (36, -20, -40), (-20, 30, -14), (44, 40, 30)))), .95)),
    'train-your-brain': ground((word_list(), 240, 1.25), (brain(), 640, 1.75), (word_list(True), 1040, 1.25)),
}
