// Resistance Band Standing Straight Arms Pulldown: standing
// facing a pull-up bar, feet about hip width (planted leg contacts), knees soft and the hips back so the trunk leans about
// 25 degrees forward with a flat back. A band is looped over the bar and held in both hands (two-hand band with one
// anchor: a strand to each hand), overhand, about 40 cm between the hands. With the elbows fixed at a soft 12 degrees, the
// arms sweep from about head height down in an arc to the front of the thighs and back, the shoulder blades setting down
// as the hands come down; the trunk stays still. Arm path as author-cable-straight-arm-pulldown.js. Bilateral (right arm
// solved, left mirrored). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const B5 = require('./families/b5-bandpush');
const M = require('./families/b7-04');

const ID = 'resistance-band-standing-straight-arms-pulldown';
const meta = M.meta({
  id: ID, name: 'Resistance Band Standing Straight Arms Pulldown', aliases: ['Band straight-arm pulldown', 'Band lat pushdown', 'Standing band pullover'],
  ref: M.gv(23805, 'resistance-band-standing-straight-arms-pulldown-male', 'Resistance Band Standing Straight Arms Pulldown'),
  bodyPart: 'Back (lats)', secondary: ['Upper arms (triceps long head)', 'Chest (lower pectoral)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder extension with straight arms, scapular depression)', plane: 'Sagittal', laterality: 'Bilateral',
  equipment: ['Resistance band', 'Pull-up bar or high anchor'],
  muscles: { target: ['lats*'], synergist: ['triceps*', 'post_deltoid*', 'pec*', 'rhomboids_midtrap*'], stabilizer: ['core', 'forearm_flexors*', 'spinal_extensors*', 'glute_max*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: sweeps the straight arms down and back (shoulder extension).', triceps: 'The long head helps extend the shoulder and keeps the elbows straight.', post_deltoid: 'Helps extend the shoulders.', pec: 'The lower chest helps early in the sweep.', rhomboids_midtrap: 'Set the shoulder blades down.', core: 'Holds the trunk still.', forearm_flexors: 'Grip the band.', spinal_extensors: 'Hold the flat back in the lean.', glute_max: 'Hold the hips back.' },
  breathing: ['Breathe out as the arms sweep down, breathe in as they rise.', 'About 1.2 s down, short pause, about 2 s up'],
  rx: ['2-4', '12-20', '1.2-0.4-2-0.5 (down-pause-up-pause, seconds)', '1-3 times a week', 'Heavier band, then a pause at the thighs'],
  sources: ['lehman2004', 'andersen2010'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Check the band for nicks and loop it securely over the bar; a snapping band can hit the face.'], modify: ['Shoulder discomfort at the top: start the sweep lower.'], regressions: ['Lighter band.'], progressions: ['Heavier band.', 'Cable straight-arm pulldown.'] },
  phases: M.PULL([
    'Stand facing the bar the band is looped over, feet hip width, hips back so the trunk leans forward with a flat back; hold the band overhand, arms straight at about head height.',
    'Breathe out; set the shoulder blades down and sweep the straight arms down to the front of the thighs.',
    'Hands at the thighs, lats squeezed, trunk still.',
    'Breathe in and let the arms rise to head height under control.',
    'Short pause at the top, then sweep down again.',
  ], { t: [0.5, 1.2, 0.4, 2.0, 0.5], labels: ['Arms at head height', 'Sweep down', 'Hands at the thighs', 'Rise under control', 'Pause'] }),
  mistakes: [['Bending the elbows into a pushdown', 'Keep the elbows soft and fixed.'], ['Rocking the trunk', 'Hold the lean; only the arms move.'], ['Shrugging as the arms rise', 'Keep the shoulders down.'], ['Rounding the back', 'Hinge from the hips with a flat back.']],
  kin: [['Shoulder flexion', 'From about head height to the hands at the thighs (clinical opinion)'], ['Elbow flexion', 'Soft and fixed (clinical opinion)'], ['Trunk lean', 'About 20-30 degrees forward, still (clinical opinion)'], ['Band', 'Elastic resistance rises as the band stretches (Andersen 2010)', ['andersen2010']]],
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Straight arms sweep down' }],
});

const FLEX = 12, HALF = 20, TH0 = 112, BAR_H = 215;
const st = F.hinge({ trunk: 65, knee: 15, stance: 12 });
const trunkAt = (f, k) => {
  const p = clone(st.pose);
  p.ch.sc_r = { protract: r1(6 - 10 * k), elevate: r1(10 - 15 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -10 }; p.ch.head_c1 = { rot: 0, flex: -8 };
  return p;
};
const R0 = L.reach(FLEX) + 7.2;
const gripOn = (S, th) => { const h = Math.sqrt(R0 * R0 - (HALF - S[2]) ** 2), a = th * Math.PI / 180; return [S[0] + h * Math.sin(a), S[1] - h * Math.cos(a), HALF]; };
// bottom: the hands 4 cm in front of the thighs
const Wb0 = L.fk(trunkAt(1, 1), st.contacts), Sb = Wb0.shoulder_r.p;
const TH1 = r1(B.bis(-20, 60, (th) => { const g = gripOn(Sb, th); return EQ.pointShape(Wb0, g, 'quad_r') < 7 || EQ.pointShape(Wb0, g, 'thigh_r') < 7; }));
const { poses, err, names } = B.pullKeys({
  contacts: st.contacts, trunkAt, guess: { plane: 85, elev: 110, axial: -40, pron: 170, flex: FLEX }, flexAt: () => FLEX,
  gripAt: (f, k, W) => gripOn(W.shoulder_r.p, TH0 + (TH1 - TH0) * k),
  elbowAt: (f, k, W) => { const S = W.shoulder_r.p, g = gripOn(S, TH0 + (TH1 - TH0) * k); return V.add(V.add(S, V.scale(V.norm(V.sub(g, S)), L.UA)), [0, 0, 2]); }, wElbowAt: () => 0.4,
  palmAt: (f, k) => { const a = (TH0 + (TH1 - TH0) * k) * Math.PI / 180; return [-Math.cos(a), -Math.sin(a), 0]; }, axis: [0, 0, 1],
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, st.contacts, poses, keyframes);
const Ws = L.fk(poses.start, st.contacts), We = L.fk(poses.end, st.contacts);
const BAR_X = r1(EQ.gripPoint(Ws, 'r').p[0] + 40), ANCHOR = [BAR_X, BAR_H - 1.6, 0];
ex.props = [EQ.pullupBar({ x: BAR_X, height: BAR_H }).prop, B5.bandTwoHand({ anchor: ANCHOR, color: B5.COLOR.medium })];
let hb = { d: 1e9 }, elb = [1e9, -1e9];
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'trunkFlexion', probe: (W) => {
  for (const s of ['r', 'l']) { const c = M.gripClear(W, s, ['quad_r', 'quad_l', 'thigh_r', 'thigh_l', 'head', 'pelvis']); if (c.d < hb.d) hb = c; }
  const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)];
} });
if (hb.d < 0) fail(`hands into the body ${JSON.stringify(hb)}`);
if (elb[1] - elb[0] > 3) fail(`elbow angle changes ${elb.map(r1)}`);

const set = H.setKin(ex), d = M.d;
const fl = (W) => B.armTrunk(W);
set('Shoulder flexion', 'setup', `Upper arm ${d(fl(Ws))} from the trunk line (about head height)`); set('Shoulder flexion', 'peak', `${d(fl(We))} (hands at the thighs)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))}`);
set('Trunk lean', 'setup', `${d(B.trunkDeg(Ws))} forward, flat back`); set('Trunk lean', 'peak', 'Unchanged');
set('Band', 'setup', `Overhand, ${Math.round(2 * HALF)} cm between the hands; band over a bar ${BAR_H} cm high`); set('Band', 'peak', 'Stretched longest at the thighs');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)} theta ${TH0}-${TH1}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)} elbow ${elb.map(r1)}`);
