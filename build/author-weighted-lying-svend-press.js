// Weighted Lying Svend Press: lying on
// the back on the floor, knees bent and feet flat (planted leg contacts), one dumbbell held horizontally across the body and
// squeezed between the flat palms over the lower chest (two-hand item: attach.with, as author-dumbbell-svend-press.js;
// fingers up, elbows out). Squeezing hard, the dumbbell presses straight up until the arms are almost straight over the
// shoulders, pauses, and lowers back to just above the chest. The load is not named in the title; a dumbbell squeezed
// between the palms is used (the gear-pack plate is held only by its rim). Bilateral and symmetric: the right arm is solved
// for the dumbbell grip point (palm centre), palm and finger direction, and copied to the left (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const B4 = require('./families/b4-floorpush');
const H = require('./families/hips');
const S = require('./families/b7-25');

const ID = 'weighted-lying-svend-press';
const DB = require('./families/dumbbell');
const M = require('./families/b5-misc');
const meta = S.spec({
  id: ID, name: 'Weighted Lying Svend Press', url: '', camera: 'side', difficulty: 'Beginner',
  aliases: ['Lying dumbbell squeeze press', 'Supine Svend press with dumbbell', 'Floor dumbbell squeeze press'], secondary: ['Shoulders', 'Upper Arms'], equipment: ['Dumbbell', 'Mat'],
  mechanics: 'Compound (isometric squeeze of the load between the palms with a vertical press)', planted: ['leg_r', 'leg_l'],
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: the palm squeeze is horizontal adduction held isometrically while the arms press up.', ant_deltoid: 'Raises the arms toward the ceiling.', triceps: 'Straightens the elbows.', serratus: 'Lets the shoulder blades reach at the top.', core: 'Keeps the back still on the floor.', forearm_flexors: 'Keep the palms firm against each other.' },
  breathing: ['Breathe out as you press up, breathe in as the hands come back down.', 'About 1.5 s up, 1 s squeeze, 1.5 s down'],
  rx: ['3', '10-15', '1.5-1-1.5-0', '2-3 times a week', 'Heavier dumbbell, longer squeeze at the top'],
  phases: [
    ['setup', 'Palms together over the chest', 0, 0.8, 'natural', 0.35, 'Lie on your back, knees bent, feet flat; squeeze a dumbbell between flat palms over the lower chest, fingers up, elbows out.'],
    ['press', 'Press up', 0.8, 2.3, 'exhale', 0.8, 'Squeeze the dumbbell hard and press it straight up.'],
    ['squeeze', 'Squeeze at the top', 2.3, 3.2, 'exhale', 0.9, 'Arms almost straight over the shoulders; keep squeezing.'],
    ['lower', 'Lower', 3.2, 4.7, 'inhale', 0.5, 'Lower the dumbbell back to just above the chest, still squeezing.'],
    ['reset', 'Reset', 4.7, 5.2, 'natural', 0.35, 'Reset and go again.'],
  ],
  mistakes: [['Letting the squeeze go soft', 'Squeeze the dumbbell for the whole rep so it cannot slip.'], ['Arching the low back', 'Keep the back flat on the floor.'], ['Shrugging toward the ears', 'Keep the shoulders down.'], ['Bouncing the elbows on the floor', 'Stop the hands just above the chest.']],
  kin: [['Grip', 'Dumbbell squeezed between flat palms throughout (clinical opinion)'], ['Elbow flexion', 'Well bent at the chest, almost straight at the top (clinical opinion)'], ['Hand path', 'Straight up over the lower chest and shoulders (clinical opinion)']],
  safety: { cautions: ['Use a light dumbbell you can squeeze securely; it is held over the face and chest.'], modify: ['Wrist discomfort: point the fingers toward the head.'], regressions: ['Lying floor Svend press without a load.'], progressions: ['Heavier dumbbell.', 'Longer squeeze holds.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.3, label: 'Dumbbell presses straight up' }],
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }, { id: 'db', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }],
});
const { base, contacts } = B4.lieFloor({});
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p;
const chestTop = (() => { const g = L.R.shapeWorld(W0, L.rig.shapes.find((s) => s.id === 'chest')); return g.c[1] + Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); })();
const GZ = 15, REACH = L.reach(12) + 6;   // grip points (palm centres) 30 cm apart on the dumbbell ends; grip point about 6 cm past the wrist
const BOT = [Sh[0] + 9, chestTop + 11, GZ], TOP = [Sh[0] + 4, Sh[1] + Math.sqrt(REACH ** 2 - (Sh[2] - GZ) ** 2 - 25), GZ];
const key = (u) => ({ sc: { protract: r1(-2 + 10 * u), elevate: 0 }, r: { at: BOT.map((v, i) => v + (TOP[i] - v) * u), wAt: 2, fing: V.norm([0.25 - 0.45 * u, 0.6 + 0.4 * (1 - u) * 0, -0.02].map((v, i) => (i === 1 ? 1 - 0.3 * u : v))), palm: [0, 0, -1], pt: (W) => DB.dumbbellAt(W, 'r').c, axial: 0 }, l: 'mirror' });
const keys = { bot: key(0), u1: key(0.25), u2: key(0.5), u3: key(0.75), top: key(1), topHold: key(0.985) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'bot'], [P[0], 'bot'], [at(P[0], P[1], 0.28), 'u1'], [at(P[0], P[1], 0.52), 'u2'], [at(P[0], P[1], 0.76), 'u3'], [P[1], 'top'], [(P[1] + P[2]) / 2, 'topHold'], [P[2], 'top'],
  [at(P[2], P[3], 0.24), 'u3'], [at(P[2], P[3], 0.48), 'u2'], [at(P[2], P[3], 0.72), 'u1'], [P[3], 'bot'], [D, 'bot']];
let gap = [99, -99], dbc = { d: 1e9 };
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W, pz, t) => { const g = M.twoHandDb(W).gripGap; gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; const c = M.twoHandDbClear(W); if (c.d < dbc.d) dbc = { ...c, t: +t.toFixed(2) }; } });
const Wb = L.fk(poses.bot, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
set('Grip', 'setup', `Dumbbell between flat palms, grip points ${gap[0].toFixed(1)}-${gap[1].toFixed(1)} cm apart through the loop`); set('Grip', 'peak', `Unchanged; dumbbell at least ${r1(dbc.d)} cm off the body`);
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wb).elbowR)}° at the bottom`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wt).elbowR)}° at the top`);
set('Hand path', 'setup', `Wrists ${r1(Wb.wrist_r.p[1] - chestTop)} cm above the chest`); set('Hand path', 'peak', `Up ${r1(Wt.wrist_r.p[1] - Wb.wrist_r.p[1])} cm`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gripGap ${gap.map((v) => v.toFixed(2))} dbClear ${JSON.stringify(dbc)}`);
if (gap[1] - gap[0] > 1.5) { console.error('FAIL: grip width changes'); process.exitCode = 1; }
if (dbc.d < -0.3) { console.error('FAIL: dumbbell passes into the body'); process.exitCode = 1; }
