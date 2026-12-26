// Barbell Incline Triceps Extension Skull Crusher:
// lying back on an adjustable bench with the back pad at 30 degrees (buttocks in the seat-pad crease,
// upper back and head on the pad, feet planted; b3-chest.js benchBase). Overhand grip a little inside shoulder width (34 cm
// between the handle centres). The upper arms are held still, tilted about 8 degrees back toward the head from
// perpendicular to the trunk, and only the elbows bend: the bar arcs down until it is about 3 cm above the forehead (the
// bottom elbow bend is solved by bisection on the bar's clearance from the head shapes), pauses, and the elbows straighten
// again. The skull crusher of author-barbell-lying-triceps-extension-skull-crusher.js on the incline, built with
// b8-14.js extPress (trunk-frame extension keys, constant grip width). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-incline-triceps-extension-skull-crusher.json');
const ANGLE = +(process.env.ANGLE ?? 30), TILT = -8;
const L0 = C.benchBase(ANGLE);
let uaDev = 0;
Z.extPress(meta, { name: 'Barbell Incline Triceps Extension Skull Crusher', L0, GW: 34, tiltTop: TILT, tiltBot: TILT, flexTop: 5, headClear: 3,
  rows: (set, r) => {
    const uaT = V.norm(V.sub(r.Wt.elbow_r.p, r.Wt.shoulder_r.p));
    for (const q of Object.values(r.poses)) uaDev = Math.max(uaDev, V.angle(V.sub(L.fk(q, L0.contacts).elbow_r.p, L.fk(q, L0.contacts).shoulder_r.p), uaT));
    set('Upper arm angle', 'peak', `Held: at most ${r1(uaDev)}° of drift over the keys (bench back pad ${ANGLE}°)`);
    set('Bar clearance', 'setup', `Bar over the shoulders, ${r1(r.bt.c[1] - r.S[1])} cm above the shoulder joints`); set('Bar clearance', 'peak', `${r.head2.d} cm above the ${/brow/.test(r.head2.id) ? 'brow' : r.head2.id} at the closest (rig shapes)`);
    set('Knee flexion', 'setup', `${r.d(H.kneeOf(r.W0, 'r'))}, feet planted`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  },
  checks: () => [[uaDev < 4, 'upper arms swing']] });
