"""Draws the pictures of Sauna, Steam Room, Hot Tub and Cold Plunge (GYM-472), which have no 3D model, as SVG files in
assets/recovery/<id>.svg. Original flat drawings in the colors of the 3D pictures: a light clay figure and gray gear on dark gray.

Run from liftonrecord/:  python3 scripts/make-recovery-pictures.py
"""
import os

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'recovery')
WALL, FLOOR, SEAM = '#343840', '#2B2E35', '#434851'
CLAY, SHADE, SHORTS = '#DAD6CC', '#B9B4A9', '#26282D'
GEAR, GEAR_DARK, GEAR_LIGHT = '#848A95', '#5D636D', '#A7ADB8'
WATER, WATER_LIGHT, STEAM = '#566B7D', '#7E97AB', '#C9CED6'


def line(x1, y1, x2, y2, w, color, more=''):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}" stroke-linecap="round"{more}/>'


def rect(x, y, w, h, color, r=0, more=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{color}"{more}/>'


def path(d, color, w, more=''):
    return f'<path d="{d}" stroke="{color}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"{more}/>'


def head(x, y):
    return [rect(x - 8, y + 10, 16, 20, SHADE, 6), f'<ellipse cx="{x}" cy="{y}" rx="15" ry="18.5" fill="{CLAY}"/>']


def torso(x, y, h):
    """Shoulders at y, as wide as the figure; the arms and the head are drawn apart."""
    return f'<path d="M{x - 30} {y + 8} Q{x - 28} {y - 2} {x - 10} {y - 4} L{x + 10} {y - 4} Q{x + 28} {y - 2} {x + 30} {y + 8} L{x + 21} {y + h} L{x - 21} {y + h} Z" fill="{CLAY}"/>'


def chest(x, y):
    return [path(f'M{x - 18} {y + 23} Q{x - 9} {y + 30} {x} {y + 24} Q{x + 9} {y + 30} {x + 18} {y + 23}', SHADE, 2.4), line(x, y + 34, x, y + 52, 2, SHADE)]


def seated(x, seat):
    """Sitting and facing us, the hands on the knees. `seat` is the height of the top of the bench."""
    top, knee, foot = seat - 72, seat + 10, seat + 62
    parts = [torso(x, top, 66), f'<path d="M{x - 22} {seat - 16} L{x + 22} {seat - 16} L{x + 27} {seat + 6} L{x - 27} {seat + 6} Z" fill="{SHORTS}"/>', *head(x, top - 30), *chest(x, top)]
    for s in (-1, 1):
        parts += [line(x + s * 22, knee + 2, x + s * 20, foot - 6, 15, SHADE), f'<ellipse cx="{x + s * 22}" cy="{foot}" rx="12" ry="6" fill="{CLAY}"/>']
        parts += [rect(x + s * 17 - 12, seat - 8, 24, 20, SHORTS, 7), f'<ellipse cx="{x + s * 20}" cy="{knee + 2}" rx="12" ry="10" fill="{CLAY}"/>']
        parts += [line(x + s * 30, top + 10, x + s * 39, top + 40, 13, CLAY), line(x + s * 39, top + 40, x + s * 26, seat + 2, 11, CLAY), f'<circle cx="{x + s * 25}" cy="{seat + 5}" r="7.5" fill="{CLAY}"/>']
    return parts


def wave(x, y, w=5, more=' opacity="0.75"'):
    return path(f'M{x} {y} q-9 -10 0 -20 q9 -10 0 -20', STEAM, w, more)


def puff(x, y, size, opacity):
    c = lambda dx, dy, r: f'<circle cx="{x + dx * size}" cy="{y + dy * size}" r="{r * size}"/>'
    return f'<g fill="{STEAM}" opacity="{opacity}">{c(-16, 2, 12)}{c(0, -5, 16)}{c(17, 1, 13)}{rect(x - 27 * size, y, 56 * size, 14 * size, STEAM, 7 * size)}</g>'


def room():
    return [rect(0, 0, 256, 256, WALL), rect(0, 212, 256, 44, FLOOR)]


def sauna():
    """A bench of slats in a room of boards, and the stove with its stones."""
    parts = room() + [line(0, y, 256, y, 2, SEAM) for y in range(26, 200, 26)]
    parts += [rect(14, 96, 152, 9, GEAR_DARK, 3), rect(14, 112, 152, 9, GEAR_DARK, 3)]
    parts += [rect(24, 158, 10, 60, GEAR_DARK), rect(146, 158, 10, 60, GEAR_DARK), rect(10, 148, 160, 8, GEAR_LIGHT, 3), rect(10, 158, 160, 9, GEAR, 3)]
    parts += seated(90, 150)
    parts += [rect(190, 160, 52, 54, GEAR_DARK, 5), rect(196, 214, 7, 8, GEAR_DARK), rect(229, 214, 7, 8, GEAR_DARK)]
    parts += [line(200, y, 232, y, 3.5, GEAR) for y in (178, 189, 200)]
    parts += [f'<ellipse cx="{x}" cy="{y}" rx="9.5" ry="7.5" fill="{c}"/>' for x, y, c in ((199, 157, GEAR), (216, 158, GEAR_LIGHT), (233, 157, GEAR), (207, 147, GEAR_LIGHT), (225, 147, GEAR))]
    return parts + [wave(200, 130), wave(216, 120), wave(232, 130)]


def steam_room():
    """A tiled room with a tiled bench, full of steam."""
    parts = room() + [line(0, y, 256, y, 2, SEAM) for y in range(20, 212, 32)]
    parts += [line(x, 0, x, 212, 2, SEAM) for x in range(16, 256, 32)]
    parts += [rect(0, 150, 256, 66, GEAR_DARK), rect(0, 144, 256, 12, GEAR, 2)] + [line(x, 160, x, 214, 2, '#4C515A') for x in range(16, 256, 32)]
    parts += [puff(52, 92, 1.3, 0.28), puff(212, 70, 1.4, 0.28)] + seated(128, 146)
    return parts + [puff(40, 190, 1.35, 0.5), puff(214, 168, 1.5, 0.5), puff(196, 32, 1, 0.35), puff(64, 38, 1.1, 0.35), puff(128, 226, 1.5, 0.42)]


def hot_tub():
    """Sitting in a round tub with the arms on the rim, bubbles and a little steam."""
    parts = room() + [f'<ellipse cx="128" cy="140" rx="112" ry="34" fill="{GEAR_LIGHT}"/>', f'<ellipse cx="128" cy="141" rx="100" ry="27" fill="{WATER}"/>']
    parts += [torso(128, 90, 62), *head(128, 60), *chest(128, 90)]
    for s in (-1, 1):
        parts += [line(128 + s * 30, 101, 128 + s * 62, 113, 13, CLAY), line(128 + s * 62, 113, 128 + s * 92, 121, 11, CLAY), f'<circle cx="{128 + s * 97}" cy="122" r="7" fill="{CLAY}"/>']
    parts += [f'<path d="M28 141 A100 27 0 0 0 228 141 Q178 133 128 138 Q78 133 28 141 Z" fill="{WATER}"/>']
    parts += [f'<circle cx="{x}" cy="{y}" r="{r}" fill="{WATER_LIGHT}"/>' for x, y, r in ((62, 147, 5), (76, 153, 3.5), (92, 148, 4.5), (108, 156, 5), (126, 150, 3.5), (143, 157, 5), (160, 149, 4.5), (177, 154, 3.5), (194, 147, 5), (118, 146, 2.5), (150, 147, 2.5))]
    parts += [f'<path d="M16 140 A112 34 0 0 0 240 140 L232 206 A104 32 0 0 1 24 206 Z M28 141 A100 27 0 0 0 228 141 L234 141 A106 31 0 0 1 22 141 Z" fill="{GEAR}"/>',
              path('M16 140 A112 34 0 0 0 240 140', GEAR_LIGHT, 9)]
    parts += [path(f'M{x} {y} L{x + d} {y + 58}', GEAR_DARK, 3) for x, y, d in ((52, 168, 4), (89, 178, 2), (128, 181, 0), (167, 178, -2), (204, 168, -4))]
    return parts + [wave(40, 98), wave(216, 98), wave(74, 76), wave(182, 76)]


def cold_plunge():
    """In a deep tub up to the chest, with ice on the water."""
    parts = room() + [rect(46, 122, 164, 18, GEAR_LIGHT, 8), rect(56, 126, 144, 14, WATER, 4)]
    parts += [torso(128, 92, 50), *head(128, 62), chest(128, 92)[0]]
    for s in (-1, 1):
        parts += [line(128 + s * 30, 103, 128 + s * 36, 130, 13, CLAY)]
    parts += [rect(56, 128, 144, 12, WATER), path('M60 130 q9 -5 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0', WATER_LIGHT, 3)]
    ice = lambda x, y, turn, size=17: f'<g transform="rotate({turn} {x} {y})">{rect(x - size / 2, y - size / 2, size, size, "#C6D8E6", 3)}{rect(x - size / 2 + 3, y - size / 2 + 3, size / 2.4, size / 2.4, "#EAF3F9", 2)}</g>'
    parts += [ice(72, 126, 14), ice(92, 131, -20, 13), ice(184, 125, -12), ice(165, 131, 24, 13), ice(128, 131, 8, 12)]
    parts += [rect(42, 138, 172, 88, GEAR, 12), rect(42, 138, 172, 10, GEAR_LIGHT, 5), rect(54, 226, 16, 8, GEAR_DARK), rect(186, 226, 16, 8, GEAR_DARK)]
    flake = ''.join(f'<g transform="rotate({a} 128 187)">{line(128, 187, 128, 165, 4, "#DCE8F1")}{path("M122 169 L128 175 L134 169", "#DCE8F1", 3.5)}</g>' for a in range(0, 360, 60))
    return parts + [flake]


os.makedirs(OUT, exist_ok=True)
for name, parts in {'sauna': sauna(), 'steam-room': steam_room(), 'hot-tub': hot_tub(), 'cold-plunge': cold_plunge()}.items():
    with open(os.path.join(OUT, f'{name}.svg'), 'w') as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><!-- {name} (GYM-472), drawn by scripts/make-recovery-pictures.py -->{"".join(parts)}</svg>\n')
print('wrote 4 pictures to assets/recovery')
