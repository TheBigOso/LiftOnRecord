// Wall Push-up to Back Clap:
// a plyometric wall push-up. Stand facing a wall leaning in about 20 degrees, hands on the wall at
// shoulder height, arms straight. Lean in to a wall push-up, then press away explosively so the hands leave the wall and
// the body tips back toward upright on the planted feet; clap the hands behind the lower back, bring them forward and catch
// the wall with soft elbows. Feet planted flat throughout (pivot at the ankles). Built from author-push-up-wall.js
// (b8-24 wallKit); the hands are released (contact weight 0, channels fitted) for the flight and the clap.
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const ID = 'wall-push-up-to-back-clap';
const meta = K.meta({
  id: ID, name: 'Wall Push-up to Back Clap', url: '',
  aliases: ['Plyometric wall push-up with back clap', 'Explosive wall push-up, clap behind the back', 'Wall clap push-up (behind the back)'], bodyPart: 'Chest (pectorals)', secondary: ['Upper arms (triceps)', 'Shoulders (front and rear delts)'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (explosive horizontal push, incline)', side: 'bilateral', difficulty: 'Intermediate', cam: 'side',
  muscles: { target: both('pec', 'triceps'), synergist: both('ant_deltoid', 'post_deltoid'), stabilizer: ['core', ...both('serratus', 'calves')] },
  act: { pec: [0.08, 0.55], triceps: [0.08, 0.5], ant_deltoid: [0.06, 0.4], post_deltoid: [0.05, 0.35], core: [0.1, 0.3], serratus: [0.08, 0.3], calves: [0.08, 0.2] },
  notes: { pec: 'Lowers the body and drives the explosive press off the wall (Calatayud 2015 for push-ups).', triceps: 'Snap the elbows straight for the push-off.', ant_deltoid: 'Helps the press.', post_deltoid: 'Swings the arms back for the clap behind the back.', core: 'Keeps the body one piece as it tips back and falls in again.', serratus: 'Drives the shoulder blades forward at the push-off (Ludewig 2004).', calves: 'Hold the ankles as the body pivots on the feet.' },
  breathing: { pattern: 'Breathe in as you lean in, breathe out sharply on the push-off.', cadence: 'About 1 s in, fast push, clap, soft catch' },
  rx: { reps: '6-10', tempo: 'Controlled lowering, explosive press', rest: '60-90 s', progression: 'Feet farther from the wall, then a front clap on a bench, then plyometric floor push-ups' },
  phases: [
    { id: 'setup', label: 'Lean on the wall', end: 0.6, cue: 'Face the wall, feet back, hands on the wall at shoulder height, arms straight, body in one line.', w: 0.15 },
    { id: 'down', label: 'Lean in', end: 1.6, breath: 'inhale', cue: 'Lean in as one piece until the face is close to the wall.', w: 0.7 },
    { id: 'load', label: 'Load', end: 1.75, breath: 'hold', cue: 'Brief stop at the bottom.', w: 0.8 },
    { id: 'push', label: 'Explode', end: 2.1, breath: 'exhale', cue: 'Press away hard so the hands leave the wall.', w: 1 },
    { id: 'clap', label: 'Clap behind', end: 2.55, cue: 'Swing the arms back and clap the hands behind the waist; body stays straight.', w: 0.5 },
    { id: 'catch', label: 'Catch', end: 2.95, cue: 'Bring the hands forward and catch the wall with soft elbows.', w: 0.6 },
    { id: 'reset', label: 'Reset', end: 3.6, cue: 'Settle into the lean; repeat.', w: 0.15 },
  ],
  mistakes: [['Hips sagging at the push-off', 'Brace; the body tips back as one piece.'], ['Pushing so hard you fall back', 'Feet only an arm and a half from the wall; push just enough for the clap.'], ['Catching with locked elbows', 'Land with soft elbows and lean in.'], ['Heels lifting', 'Keep the feet planted; the body pivots at the ankles.']],
  kin: [['Elbow flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Body lean', 'Leans in about 20 degrees, tips back toward upright in the flight (clinical opinion)'], ['Clap', 'Hands meet behind the waist while the body is off the wall (from the exercise name)'], ['Tempo', 'Controlled in, explosive out (clinical opinion)']],
  sources: ['calatayud2015', 'ludewig2004'],
  safety: { cautions: ['Use a solid wall, a non-slip floor and shoes that grip.', 'Shoulder pain behind the back: clap behind the hips without reaching far back.', 'Wrist pain on the catch: soften the elbows more.'], modify: ['Smaller push and a quick touch behind the back instead of a clap.'], regressions: ['Explosive wall push-up without the clap.'], progressions: ['Feet farther back.', 'Two claps.', 'Plyometric push-up on a bench.'] },
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const LEAN = 18, NOSE_GAP = 8;
const W8 = K.wallKit({ lean: LEAN, footZ: 10, topElbow: 12, handDrop: 4, handOut: 5 });
const { contacts, HAND } = W8;
const nTop = W8.noseX(L.fk(W8.top, contacts)), nBot = W8.WALL_X - NOSE_GAP;
const atNose = (u) => W8.withArms(W8.body(u, (W) => [(W8.noseX(W) - (nTop + (nBot - nTop) * u)) * 2]));
const lean = (a) => W8.body(0, (W) => [(W8.leanOf(W) - a) * 0.5]);
// arms off the wall: channels fitted to the IK solution on an offset target, then the contact released (target kept)
function armsOff(q, off, guess) {
  let p = clone(q); const T = { r: V.add(HAND.r, off), l: V.add(HAND.l, [off[0], off[1], -off[2]]) };
  for (const s of ['r', 'l']) { p = K.H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), T[s], guess ? guess(s) : W8.GUESS(s)); delete p.__cost; }
  p.ik = W8.ikAll(); p.ik.arm_r.weight = 0; p.ik.arm_l.weight = 0;
  return p;
}
// clap: wrists behind the lower back, palms facing each other
function clap(q, gap, back = 12) {
  let p = clone(q); const W = L.fk(p, contacts), P = W.pelvis.p;
  for (const s of ['r', 'l']) {
    const sg = s === 'r' ? 1 : -1;
    p = K.F38.armTo(p, s, [P[0] - back, P[1] + 20, sg * gap], { elbow: 90, elbowW: 0.01, guess: [{ plane: -60, elev: 10, axial: -180, elbow: 90 }, { plane: -40, elev: 10, axial: 160, elbow: 90 }, { plane: -10, elev: 0, axial: 140, elbow: 90 }] });
    delete p.__cost;
  }
  p.ik = W8.ikAll(); p.ik.arm_r.weight = 0; p.ik.arm_l.weight = 0;
  return p;
}
const poses = { top: W8.top, bottom: atNose(1), d1: atNose(K.ease(1 / 3)), d2: atNose(K.ease(2 / 3)), p1: atNose(0.55), p2: atNose(0.15) };
poses.rel = armsOff(lean(14), [-8, 1, 0]);
poses.fly = clap(lean(9), 9, 14);
poses.clap = clap(lean(8), +(process.env.GAP || 3.8));
poses.fwd = armsOff(lean(13), [-12, -2, 0]);
poses.near = armsOff(lean(16), [-5, 0, 0]);
poses.fwd2 = armsOff(lean(14.5), [-9, -1, 0]);
poses.catch = atNose(0.22);
for (const n of ['top', 'bottom', 'd1', 'd2', 'p1', 'p2', 'catch']) poses[n].ik = W8.ikAll();
const keyframes = [['top', 0], ['top', 0.6], ['d1', 0.95], ['d2', 1.3], ['bottom', 1.6], ['bottom', 1.75], ['p1', 1.92], ['p2', 2.03], ['top', 2.1], ['rel', 2.2], ['fly', 2.37], ['clap', 2.5], ['fwd', 2.7], ['fwd2', 2.78], ['near', 2.86], ['catch', 2.98], ['top', 3.3], ['top', 3.6]].map(([pose, t]) => ({ t, pose }));
const ex = K.H.module_(meta, contacts, poses, keyframes);
ex.props = [W8.wallProp()];
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), Wc = L.fk(poses.clap, contacts);
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(K.elbowOf(Wt))} (arms straight)`, `${K.deg(K.elbowOf(Wb))} with the nose ${NOSE_GAP} cm from the wall`);
set('Body lean', `${K.deg(W8.leanOf(Wt))} from vertical (ankles to C7)`, `${K.deg(W8.leanOf(Wc))} at the clap, ${K.deg(W8.leanOf(Wb))} at the bottom`);
set('Clap', 'Hands on the wall', `Wrists ${r1(V.len(V.sub(Wc.wrist_r.p, Wc.wrist_l.p)))} cm apart, ${Math.round(Wc.pelvis.p[0] - Wc.wrist_r.p[0])} cm behind the pelvis`);
set('Tempo', 'Lean 0.6 s', '1 s in, 0.15 s stop, 0.35 s push, 0.45 s flight and clap, 0.4 s catch');
let gap = { d: 1e9 }, handMin = 1e9;
K.done(ex, ID, { measure: 'trunkFlexion', fns: { wall: (W) => { const g = W8.wallGap(W); if (g.d < gap.d) gap = g; return g.d; }, handWall: (W) => W8.WALL_X - Math.max(K.H.frontOf(W, 'hand_r'), K.H.frontOf(W, 'hand_l')), clap: (W) => V.len(V.sub(W.wrist_r.p, W.wrist_l.p)), dorsi: (W) => K.H.dorsiOf(W, 'r') }, bad: (rep) => [gap.d < 0 && `body into the wall ${JSON.stringify(gap)}`, rep.handWall[0] < -0.6 && 'hand through the wall', rep.dorsi[1] > 35 && 'ankle past 35'] });
console.log('  clap pose', JSON.stringify(poses.clap.ch.shoulder_r), 'elbow', poses.clap.ch.elbow_r.flex);
