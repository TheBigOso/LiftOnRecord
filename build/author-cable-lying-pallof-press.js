// Cable Lying Pallof Press: lying on the back on a
// mat, knees bent and feet flat (planted leg contacts), side-on to a cable tower on the athlete's right with the pulley
// set a little above the floor (level with the hands at arm's length). Both hands hold one D-handle against the lower
// breastbone, elbows bent. The arms press the handle straight up over the chest until the elbows are nearly straight,
// hold while the trunk resists the cable's sideways pull (anti-rotation), then the handle returns to the chest under
// control. Authored with the pulley on the right (the player mirrors it). Family build/families/b8-31.js (both arms on
// one handle with b5-bandcore armSide, as author-cable-half-kneeling-pallof-press.js) on the hips.js lieBase.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B5 = require('./families/b5-bandcore');
const B = require('./families/b5-cablepull');
const X6 = require('./families/b7-06');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-lying-pallof-press';
const meta = M.meta({
  id: ID, name: 'Cable Lying Pallof Press', aliases: ['Supine cable Pallof press', 'Lying anti-rotation press', 'Floor Pallof press'],
  ref: ['', '', 'Cable Lying Pallof Press', false],
  bodyPart: 'Waist (obliques, deep abdominals)', secondary: ['Shoulders (front deltoid)', 'Chest'], difficulty: 'Beginner',
  mechanics: 'Isometric core (anti-rotation) with a press', plane: 'Transverse', laterality: 'Unilateral load', side: 'right',
  equipment: ['Cable machine (low pulley)', 'D-handle', 'Mat'],
  muscles: { target: ['obliques*', 'core'], synergist: ['ant_deltoid*', 'pec*', 'triceps*'], stabilizer: ['serratus*', 'glute_max*', 'forearm_flexors*'] },
  notes: { obliques: 'Resist the cable rotating the trunk and pelvis toward the pulley, hardest with the arms long.', core: 'The deep abdominals brace the trunk against rotation (anti-rotation work, Oliva-Lozano 2020 review).', ant_deltoid: 'Press the handle up.', pec: 'Help press the handle up.', triceps: 'Straighten the elbows.', serratus: 'Holds the shoulder blades on the rib cage at arm\'s length.', glute_max: 'Keep the pelvis level on the mat.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you press, keep breathing shallowly through the hold, breathe in as the handle returns.', 'About 1 s up, 2 s hold, 1.5 s down'],
  rx: ['2-3', '8-10 per side', '1-2-1.5-0.5 (press-hold-return-pause, seconds)', '2-3 times a week', 'Longer holds, then a heavier stack'],
  sources: ['oliva2020', 'mcgill2010core'],
  phases: [
    ['setup', 'Handle at the chest', 0, 0.6, 'natural', 0.35, 'Lie on your back side-on to the pulley (on your right), knees bent, feet flat; hold the handle with both hands against the lower breastbone.'],
    ['press', 'Press up', 0.6, 1.6, 'exhale', 0.8, 'Breathe out and press the handle straight up over your chest; do not let it drift toward the pulley.'],
    ['hold', 'Hold', 1.6, 3.6, 'hold', 1, 'Hold with the arms long, ribs down and hips level; breathe shallowly.'],
    ['return', 'Return', 3.6, 5.1, 'inhale', 0.6, 'Breathe in and bring the handle back to the chest under control.'],
    ['reset', 'Reset', 5.1, 5.6, 'natural', 0.35, 'Re-brace, then press again.'],
  ],
  mistakes: [['Letting the hands drift toward the pulley', 'Press straight up over the chest and hold the line.'], ['Rolling the pelvis or knees toward the cable', 'Keep both feet planted and the knees still.'], ['Arching the low back off the mat', 'Ribs down; keep the back flat on the mat.'], ['Holding the breath through the whole set', 'Brace and breathe shallowly in the hold.']],
  kin: [['Arm press', 'From the hands at the chest to the arms nearly straight over the chest (clinical opinion)'], ['Trunk rotation', 'None: the trunk and pelvis stay square to the floor (anti-rotation, McGill 2010)', ['mcgill2010core']], ['Knees and feet', 'Knees bent about 90 degrees, feet planted (clinical opinion)'], ['Cable', 'From the side, at about the height of the hands at arm\'s length (clinical opinion)'], ['Tempo', 'About 1 s up, a 2 s hold, 1.5 s down (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Lower the handle to the chest before setting the stack down.'], modify: ['Shorter holds, lighter stack.'], regressions: ['Band lying Pallof press.', 'Dead bug.'], progressions: ['Longer holds.', 'Half-kneeling or standing Pallof press.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 60, pitch: 30, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Press straight up' }],
});
// supine on the floor, knees bent, feet flat (author-barbell-lying-biceps-curl.js base)
let base = H.lieBase();
base.ch.sc_r = { protract: 0, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const contacts = [H.legC('r', { pole: [1, 0.3, 0.15] }), H.legC('l', { pole: [1, 0.3, -0.15] })];
const STANCE = 12;
const FX = (() => { const Wb0 = L.fk(base); let a = Wb0.hip_r.p[0] + 20, b = Wb0.hip_r.p[0] + 70, x = 0; for (let i = 0; i < 40; i++) { x = (a + b) / 2; const p = clone(base); p.ik = { leg_r: { target: [x, L.ANKLE_H, STANCE], weight: 1 } }; if (H.kneeOf(L.fk(p, contacts), 'r') > 90) a = x; else b = x; } return r1(x); })();
const FOOT = { r: [FX, L.ANKLE_H, STANCE], l: [FX, L.ANKLE_H, -STANCE] };
const refit = (p) => { let q = H.fitLeg(p, 'r', contacts[0], FOOT.r); q = H.fitLeg(q, 'l', contacts[1], FOOT.l); delete q.__cost; for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c])); return q; };
base.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
base = refit(base);
{ const lift = -L.shapeMinY(L.fk(base, contacts)).y; if (lift > 0) { base.root.pos[1] = r1(base.root.pos[1] + lift + 0.05); base = refit(base); } }
const W0 = L.fk(base, contacts), S0 = W0.shoulder_r.p, P0 = W0.pelvis.p;
const GZ = 2.6, XC = r1(S0[0] + 0.22 * (P0[0] - S0[0])), chestTop = B.extreme(W0, 'chest', [0, 1, 0])[1];
const CHEST = [XC, r1(chestTop + 8)], OUT = [XC, r1(S0[1] + L.reach(12) + 2)];
const tow = Math.sign(P0[0] - S0[0]); // +1: the feet are toward +x
const spec = (f) => () => ({ grip: [CHEST[0], CHEST[1] + (OUT[1] - CHEST[1]) * f, GZ], palm: V.norm(V.lerp([0.45 * tow, 0, -0.9], [0, 0, -1], f)), wPalm: 2, guess: { plane: 60 + 28 * f, elev: 35 + 53 * f, axial: 0, pron: 80, flex: 110 - 100 * f } });
const FR = [0, 0.2, 0.4, 0.6, 0.8, 1], keys = [], errs = [];
let gPrev = null;
for (const f of FR) {
  const sp = (W) => { const o = spec(f)(W); if (gPrev) o.guess = { ...o.guess, axial: gPrev.axial, pron: gPrev.pron }; return o; };
  let p = B5.armSide(clone(base), contacts, 'r', sp); errs.push(+p.__err.grip.toFixed(2));
  p = B5.armSide(p, contacts, 'l', sp); delete p.__err;
  gPrev = C.guessOf(p); keys.push(p);
}
const Wt = L.fk(keys[keys.length - 1], contacts), gTop = EQ.gripPoint(Wt, 'r').p;
const ANCHOR = [XC, r1(gTop[1] - 6), 110];
const props = [{ id: 'mat', kind: 'mat', center: [r1((S0[0] + FX) / 2), 0, 0], size: [180, 0.6, 66] }, EQ.cableTower(ANCHOR, { offset: [0, 12] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const ex = X6.assemble(meta, contacts, keys, props);
let ln = { d: 1e9 };
const { rep, fail } = M.check(ID, ex, { lines: [], measure: 'hipFlexion', probe: (W, pz, t) => {
  const g = EQ.attachPoint(W, { two: true, anchor: ANCHOR }), c = EQ.lineClear(W, ANCHOR, g, 0.5, { skip: /^(hand|thumb|forearm)_/ }); if (c.d < ln.d) ln = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
} });
if (ln.d < 1) fail(`cable into the body ${JSON.stringify(ln)}`);
const Ws = L.fk(keys[0], contacts), set = H.setKin(ex), d = K.d;
set('Arm press', 'setup', `Handle ${Math.round(EQ.gripPoint(Ws, 'r').p[1] - chestTop)} cm above the chest, elbows ${d(C.elbowAng(Ws))}`); set('Arm press', 'peak', `Arms over the chest, elbows ${d(C.elbowAng(Wt))}`);
set('Trunk rotation', 'setup', '0° (square to the floor)'); set('Trunk rotation', 'peak', 'Unchanged (held against the cable)');
set('Knees and feet', 'setup', `Knees ${d(H.kneeOf(Ws, 'r'))}, feet ${2 * STANCE} cm apart, planted`); set('Knees and feet', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${ANCHOR[2]} cm to the right, ${ANCHOR[1]} cm high`); set('Cable', 'peak', `Clear of the body by at least ${ln.d} cm`);
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1 s up, 2 s hold, 1.5 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  errs ${errs} anchor ${ANCHOR} chest ${CHEST} out ${OUT}\n  ${JSON.stringify(rep)}\n  line ${JSON.stringify(ln)}`);
