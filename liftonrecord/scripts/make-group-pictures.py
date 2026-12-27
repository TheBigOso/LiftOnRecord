"""Draws the nine muscle group pictures (GYM-236) and the Select all one (GYM-396) as small SVG files in assets/groups/<group>.svg.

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
    # The Select all tile (GYM-396)
    'All': standing({'chest', 'shoulders', 'upperarms', 'forearms', 'core', 'hips', 'thighs', 'calves'}),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, parts in PICTURES.items():
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 100 168" width="100" height="168">'
               f'<!-- Lift On Record muscle group picture: {name} (GYM-236), drawn by scripts/make-group-pictures.py -->'
               + ''.join(parts) + '</svg>\n')
        with open(os.path.join(OUT, f'{name.lower()}.svg'), 'w') as f:
            f.write(svg)
    print(f'wrote {len(PICTURES)} pictures to assets/groups')


main()
