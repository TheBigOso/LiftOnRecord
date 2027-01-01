"""Draws the nine muscle group pictures (GYM-236) and the extra category pictures (GYM-418, GYM-472) as small SVG files in assets/groups/<group>.svg.

Original drawings made for this app: a plain, rounded body outline (front or back view, whichever shows the group)
in grey, with the group's area in the app's orange (#FF7A1A). Cardio is a running figure with a heart, Stretching a
figure reaching overhead with the stretched side marked. Nothing is traced or copied from other artwork.

Run from liftonrecord/:  python3 scripts/make-group-pictures.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'groups')
BODY = '#4A4A4A'
LINE = '#2E2E2E'
HI = '#FF7A1A'


def limb(x1, y1, x2, y2, w, color=BODY):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>'


def standing(hi, back=False):
    """A standing body, arms a little away from the sides. hi is the set of areas drawn in orange."""
    c = lambda area: HI if area in hi else BODY
    parts = []
    # legs first, so the hips and torso sit on top of them
    for s in (-1, 1):
        parts.append(limb(50 + s * 7, 92, 50 + s * 9, 124, 12, c('thighs')))
        parts.append(limb(50 + s * 9, 127, 50 + s * 9, 150, 9, c('calves')))
        parts.append(f'<ellipse cx="{50 + s * 10}" cy="154" rx="5" ry="2.6" fill="{BODY}"/>')
    # arms
    for s in (-1, 1):
        parts.append(limb(50 + s * 21, 40, 50 + s * 24, 63, 8, c('upperarms')))
        parts.append(limb(50 + s * 24, 66, 50 + s * 26, 87, 6.5, c('forearms')))
        parts.append(f'<circle cx="{50 + s * 26.5}" cy="92" r="3.6" fill="{BODY}"/>')
    # hips, then torso, neck, head
    parts.append(f'<path d="M37 78 L63 78 L66 94 Q50 99 34 94 Z" fill="{c("hips")}"/>')
    parts.append(f'<path d="M33 30 Q50 25 67 30 L69 36 Q66 58 62 81 L38 81 Q34 58 31 36 Z" fill="{BODY}"/>')
    parts.append(f'<rect x="45.5" y="20" width="9" height="9" rx="3" fill="{BODY}"/>')
    parts.append(f'<circle cx="50" cy="13" r="9" fill="{BODY}"/>')
    # shoulder caps
    for s in (-1, 1):
        parts.append(f'<ellipse cx="{50 + s * 20}" cy="35" rx="7" ry="7.5" fill="{c("shoulders")}"/>')
    if not back:
        if 'chest' in hi:
            parts.append(f'<path d="M36 35 Q43 32 49 34.5 L49 47 Q42 50 35.5 45 Z" fill="{HI}"/>')
            parts.append(f'<path d="M64 35 Q57 32 51 34.5 L51 47 Q58 50 64.5 45 Z" fill="{HI}"/>')
        else:
            parts.append(f'<path d="M37 46 Q43 49.5 49 47" stroke="{LINE}" stroke-width="1.4" fill="none"/>')
            parts.append(f'<path d="M63 46 Q57 49.5 51 47" stroke="{LINE}" stroke-width="1.4" fill="none"/>')
        if 'core' in hi:
            parts.append(f'<rect x="42" y="51" width="16" height="27" rx="4.5" fill="{HI}"/>')
            for y in (58, 65, 72):
                parts.append(f'<line x1="43.5" y1="{y}" x2="56.5" y2="{y}" stroke="#B4500A" stroke-width="1.2"/>')
            parts.append(f'<line x1="50" y1="52.5" x2="50" y2="76.5" stroke="#B4500A" stroke-width="1.2"/>')
    else:
        parts.append(f'<line x1="50" y1="31" x2="50" y2="78" stroke="{LINE}" stroke-width="1.4"/>')
        if 'back' in hi:
            parts.append(f'<path d="M37 31 Q50 28 63 31 L65.5 40 Q62 59 54 69 L46 69 Q38 59 34.5 40 Z" fill="{HI}"/>')
            parts.append(f'<line x1="50" y1="31" x2="50" y2="68" stroke="#B4500A" stroke-width="1.4"/>')
        if 'glutes' in hi:
            for s in (-1, 1):
                parts.append(f'<ellipse cx="{50 + s * 6.8}" cy="88" rx="7.2" ry="7.6" fill="{HI}"/>')
    return parts


def running():
    """A runner in mid stride with a heart on the chest."""
    p = []
    p.append(limb(48, 92, 38, 116, 11))           # back thigh
    p.append(limb(38, 118, 26, 134, 8.5))         # back calf
    p.append(limb(53, 92, 64, 113, 11, HI))      # front thigh
    p.append(limb(65, 116, 62, 145, 8.5, HI))    # front calf
    p.append(f'<ellipse cx="66" cy="149" rx="6" ry="2.6" fill="{BODY}"/>')
    p.append(f'<ellipse cx="23" cy="137" rx="5" ry="2.6" fill="{BODY}" transform="rotate(-30 23 137)"/>')
    p.append(limb(42, 40, 30, 58, 7.5))           # back upper arm
    p.append(limb(30, 60, 36, 74, 6))
    p.append(f'<path d="M40 30 Q53 25 64 31 L64 38 Q61 60 57 82 L41 82 Q38 60 38 38 Z" fill="{BODY}" transform="rotate(8 52 56)"/>')
    p.append(f'<path d="M41 78 L61 78 L62 94 Q50 98 39 94 Z" fill="{BODY}"/>')
    p.append(limb(62, 40, 72, 56, 7.5))           # front upper arm
    p.append(limb(72, 58, 64, 70, 6))
    p.append(f'<rect x="51" y="19" width="9" height="9" rx="3" fill="{BODY}" transform="rotate(10 55 24)"/>')
    p.append(f'<circle cx="57" cy="13" r="9" fill="{BODY}"/>')
    p.append(f'<path d="M53 45 C53 41 47.5 40.5 47.5 45 C47.5 48 53 51.5 53 53 C53 51.5 58.5 48 58.5 45 C58.5 40.5 53 41 53 45 Z" fill="{HI}"/>')
    return p


def stretching():
    """A standing side stretch: one hand on the hip, the other arm arched over the head, the stretched side in orange."""
    p = []
    for s in (-1, 1):
        p.append(limb(50 + s * 7, 92, 50 + s * 11, 124, 12))
        p.append(limb(50 + s * 11, 127, 50 + s * 12, 150, 9))
        p.append(f'<ellipse cx="{50 + s * 13}" cy="154" rx="5" ry="2.6" fill="{BODY}"/>')
    p.append(f'<path d="M37 78 L63 78 L66 94 Q50 99 34 94 Z" fill="{BODY}"/>')
    p.append('<g transform="rotate(-10 50 82)">')
    p.append(limb(30, 37, 24, 58, 7.5))      # arm down to the hip
    p.append(limb(24, 60, 35, 74, 6.5))
    p.append(f'<path d="M33 30 Q50 25 67 30 L69 36 Q66 58 62 81 L38 81 Q34 58 31 36 Z" fill="{BODY}"/>')
    p.append(f'<ellipse cx="30" cy="35" rx="7" ry="7.5" fill="{BODY}"/>')
    p.append(f'<rect x="45.5" y="20" width="9" height="9" rx="3" fill="{BODY}"/>')
    p.append(f'<circle cx="49" cy="13" r="8.5" fill="{BODY}"/>')
    p.append(f'<path d="M69 34 Q66 58 62 80" stroke="{HI}" stroke-width="4.5" stroke-linecap="round" fill="none"/>')
    p.append(f'<path d="M70 35 Q74 12 66 -2" stroke="{HI}" stroke-width="7.5" stroke-linecap="round" fill="none"/>')
    p.append(limb(66, -2, 50, -5, 6.5))       # forearm over the head
    p.append(f'<circle cx="46" cy="-5" r="3.6" fill="{BODY}"/>')
    p.append(f'<ellipse cx="70" cy="35" rx="7" ry="7.5" fill="{HI}"/>')
    p.append('</g>')
    return p


def head(x, y): return f'<circle cx="{x}" cy="{y}" r="9" fill="{BODY}"/>'
def ball(x, y, r): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{HI}"/>'
def path(d, w, color=HI): return f'<path d="{d}" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'


def strongman():
    """Holding a big round stone against the chest."""
    return [limb(42, 96, 37, 124, 13), limb(37, 126, 38, 150, 9.5), limb(58, 96, 63, 124, 13), limb(63, 126, 62, 150, 9.5),
            f'<path d="M32 32 Q50 24 68 32 L64 90 Q50 98 36 90 Z" fill="{BODY}"/>', head(50, 13), ball(50, 58, 20),
            limb(30, 38, 24, 60, 9), limb(24, 60, 42, 73, 7.5), limb(70, 38, 76, 60, 9), limb(76, 60, 58, 73, 7.5)]


def calisthenics():
    """A pull-up on a bar."""
    return [path('M8 4 L92 4', 5), limb(36, 42, 24, 24, 8), limb(24, 24, 28, 6, 7), limb(64, 42, 76, 24, 8), limb(76, 24, 72, 6, 7), head(50, 20),
            f'<path d="M34 38 Q50 32 66 38 L61 86 L39 86 Z" fill="{BODY}"/>', limb(44, 92, 43, 118, 11.5), limb(43, 120, 47, 144, 8.5), limb(56, 92, 57, 118, 11.5), limb(57, 120, 53, 144, 8.5)]


def jump_rope():
    """In the air inside the turning rope."""
    return [path('M25 74 C-14 10 20 -5 50 -5 C80 -5 114 10 75 74', 3), limb(45, 88, 43, 112, 11), limb(43, 114, 46, 134, 8), limb(55, 88, 57, 112, 11), limb(57, 114, 54, 134, 8),
            f'<path d="M35 34 Q50 29 65 34 L61 84 L39 84 Z" fill="{BODY}"/>', head(50, 18), limb(34, 40, 29, 58, 7.5), limb(29, 58, 25, 72, 6), limb(66, 40, 71, 58, 7.5), limb(71, 58, 75, 72, 6),
            path('M34 152 L66 152', 3, LINE)]


def olympic_lifts():
    """A barbell held overhead in a split."""
    plate = lambda x: f'<rect x="{x}" y="-7" width="8" height="28" rx="3" fill="{HI}"/>'
    return [path('M4 7 L96 7', 3.5), plate(7), plate(85), limb(36, 46, 27, 28, 8), limb(27, 28, 26, 10, 6.5), limb(64, 46, 73, 28, 8), limb(73, 28, 74, 10, 6.5), head(50, 28),
            f'<path d="M34 43 Q50 38 66 43 L61 90 L39 90 Z" fill="{BODY}"/>', limb(44, 95, 28, 116, 11.5), limb(28, 118, 28, 146, 8.5), limb(56, 95, 72, 122, 11.5), limb(72, 124, 84, 146, 8.5)]


def plyometrics():
    """A tuck jump over a box."""
    return [f'<rect x="24" y="126" width="52" height="28" rx="4" fill="{HI}"/>', limb(48, 78, 70, 70, 12), limb(70, 72, 64, 96, 8.5), limb(44, 80, 62, 84, 12), limb(62, 86, 54, 106, 8.5),
            f'<path d="M34 34 Q46 28 58 34 L56 80 L38 82 Z" fill="{BODY}"/>', head(50, 17), limb(38, 40, 24, 28, 7.5), limb(24, 28, 20, 10, 6), limb(56, 40, 72, 34, 7.5), limb(72, 34, 82, 18, 6)]


def yoga():
    """The tree pose."""
    return [limb(48, 92, 48, 122, 12), limb(48, 124, 48, 150, 9), f'<ellipse cx="50" cy="154" rx="6" ry="2.6" fill="{BODY}"/>', limb(56, 92, 78, 106, 11, HI), limb(78, 106, 55, 116, 8, HI),
            f'<path d="M34 36 Q50 31 66 36 L62 90 L38 90 Z" fill="{BODY}"/>', head(50, 20), limb(35, 40, 28, 18, 7.5), limb(28, 18, 47, -3, 6), limb(65, 40, 72, 18, 7.5), limb(72, 18, 53, -3, 6)]


def agility():
    """A runner between cones."""
    cone = lambda x: f'<path d="M{x} 128 L{x + 9} 154 L{x - 9} 154 Z" fill="{HI}"/>'
    return [f'<g transform="translate(4 -8) scale(0.92)">{"".join(running()).replace(HI, BODY)}</g>', cone(14), cone(86), cone(50)]


def recovery():
    """Sitting in a tub with the water in orange and steam above."""
    steam = lambda x, y: f'<path d="M{x} {y} q-7 -8 0 -16 q7 -8 0 -16" stroke="{HI}" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
    return [steam(18, 62), steam(82, 62), f'<path d="M30 66 Q50 59 70 66 L68 110 L32 110 Z" fill="{BODY}"/>', head(50, 46), limb(32, 70, 14, 92, 7.5), limb(68, 70, 86, 92, 7.5),
            f'<rect x="8" y="98" width="84" height="16" fill="{HI}"/>', f'<path d="M4 108 L96 108 L88 152 Q50 160 12 152 Z" fill="{BODY}"/>']


PICTURES = {
    'Chest': standing({'chest'}),
    'Back': standing({'back'}, back=True),
    'Shoulders': standing({'shoulders'}),
    'Arms': standing({'upperarms', 'forearms'}),
    'Legs': standing({'thighs', 'calves'}),
    'Glutes': standing({'glutes'}, back=True),
    'Core': standing({'core'}),
    'Cardio': running(),
    'Stretching': stretching(),
    # The All tile (GYM-396)
    'All': standing({'chest', 'shoulders', 'upperarms', 'forearms', 'core', 'hips', 'thighs', 'calves'}),
    'Strongman': strongman(),
    'Calisthenics': calisthenics(),
    'Jump rope': jump_rope(),
    'Olympic lifts': olympic_lifts(),
    'Plyometrics': plyometrics(),
    'Yoga': yoga(),
    'Agility and speed': agility(),
    'Recovery': recovery(),
}

EXTRA = {'Strongman', 'Calisthenics', 'Jump rope', 'Olympic lifts', 'Plyometrics', 'Yoga', 'Agility and speed'}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, parts in PICTURES.items():
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 100 168" width="100" height="168">'
               f'<!-- Lift On Record muscle group picture: {name} ({"GYM-472" if name == "Recovery" else "GYM-418" if name in EXTRA else "GYM-236"}), drawn by scripts/make-group-pictures.py -->'
               + ''.join(parts) + '</svg>\n')
        with open(os.path.join(OUT, f'{name.lower().replace(" ", "-")}.svg'), 'w') as f:
            f.write(svg)
    print(f'wrote {len(PICTURES)} pictures to assets/groups')


main()
