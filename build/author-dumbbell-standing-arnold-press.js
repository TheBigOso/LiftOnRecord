// Dumbbell Standing Arnold Press.
// Standing tall, feet about hip width (planted leg contacts), knees soft, ribs down. Start with the dumbbells in front of
// the shoulders at chin height, palms facing you, elbows in front and close together. Press up while the elbows open out
// to the sides and the palms turn through facing each other to facing forward (about 1.8 s), finish with nearly straight
// arms, then reverse it on the way down (about 2.5 s). Same arm path as the seated Arnold press (author-dumbbell-arnold-
// press.js) on the standing base. Bilateral, a dumbbell in each hand (handle grip). Also exports the arm keys for the
// alternating version.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const D2R = Math.PI / 180, ss = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const base = F.standing({ stance: 12, knee: 6 });
base.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
// f: 0 = start (palms toward the face, chin height) -> 1 = top (palms forward, arms nearly straight overhead)
function targets(f, Sh) {
  const plane = (85 - 55 * ss(f / 0.8)) * D2R, elev = (55 + (158 - 55) * f) * D2R;
  const dir = [Math.sin(elev) * Math.sin(plane), -Math.cos(elev), Math.sin(elev) * Math.cos(plane)];
  const e = V.add(Sh, V.scale(dir, L.UA)), wLow = V.add(e, [0, L.FA, 0]);
  const reach = L.reach(12), wTop = V.add(Sh, [3, Math.sqrt(reach * reach - 9 - 4), 2]);
  const k = ss((f - 0.45) / 0.55), wrist = V.add(V.scale(wLow, 1 - k), V.scale(wTop, k));
  const th = Math.PI * ss(f / 0.8);
  return { wrist, hint: dir, palm: [-Math.cos(th), 0, -Math.sin(th)] };
}
function poseAt(f, guess) {
  const p = clone(base.pose);
  p.ch.sc_r = { protract: r1(6 - 3 * f), elevate: r1(12 * f * f) };
  const Sh = L.fk(p).shoulder_r.p, tg = targets(f, Sh), elbow = F.elbowFor(Sh, tg.wrist, tg.hint);
  return F.solveArm(p, { wrist: tg.wrist, elbow, palm: tg.palm, wPalm: 4, wristFlex: -5, guess });
}
const keysF = { start: 0, a20: 0.2, a40: 0.4, a60: 0.6, a80: 0.8, top: 1 };
const P = {}, err = {};
let g = { plane: 85, elev: 55, axial: 0, flex: 125, pron: 5 };
for (const [name, f] of Object.entries(keysF)) { const q = poseAt(f, g); err[name] = q.__err; g = F.armGuess(q); P[name] = F.mirrorArm(q); }
P.topHold = clone(P.top); P.topHold.ch.elbow_r.flex = P.topHold.ch.elbow_l.flex = r1(P.top.ch.elbow_r.flex + 2);
module.exports = { base, P, err };
if (require.main !== module) return;

const meta = M.meta({
  id: 'dumbbell-standing-arnold-press', name: 'Dumbbell Standing Arnold Press', url: '',
  aliases: ['Standing Arnold press', 'Standing rotational dumbbell press'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)', 'Core'], equipment: ['Dumbbell'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow, with forearm rotation)', plane: 'Multiplanar', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'pec*', 'upper_traps*', 'serratus*'], stabilizer: ['infraspinatus*', 'post_deltoid*', 'obliques*', 'core'] },
  notes: {
    'ant_deltoid*': 'Works through the whole rep and most at the start, with the elbows in front. Pressing gave the highest anterior deltoid activity of the exercises tested (Campos 2020); no EMG study of the Arnold press itself was found.',
    'lat_deltoid*': 'Takes over as the elbows open out to the sides during the turn and press (clinical opinion; medial deltoid is high in pressing, Campos 2020).',
    'triceps*': 'Straightens the elbow from the deeply bent start to the top.',
    'pec*': 'The clavicular head helps at the start, with the elbows together in front of the chest.',
    'upper_traps*': 'Upward rotation and elevation of the shoulder blade overhead.', 'serratus*': 'Upward rotation of the shoulder blade so the arms can finish overhead.',
    'infraspinatus*': 'Rotator cuff: controls the turn of the upper arm as the elbows open.', 'post_deltoid*': 'Steadies the shoulder as the arms rotate out.',
    'obliques*': 'Keep the ribs down so the low back does not arch.', core: 'Holds the trunk upright; trunk muscle activity is higher standing than seated (Saeterbakken 2012).',
  },
  breathing: ['Breathe in at the start and brace, breathe out as you turn and press; breathe in on the way down.', 'About 1.8 s up with the turn, short pause, about 2.5 s down'],
  rx: ['3', '8-12', 'Controlled, about 2 s up and 2-3 s down', '1-2 times a week', 'Add reps, then weight; alternating Arnold press'],
  phases: [['setup', 'Palms toward you, chin height', 0, 0.8, 'inhale', 0.25, 'Stand tall, feet hip width, knees soft, ribs down. Dumbbells in front of the shoulders at chin height, palms facing you, elbows in front and close together.'],
    ['press', 'Open, turn and press', 0.8, 2.6, 'exhale', 1, 'Breathe out, open the elbows out to the sides and turn the palms forward as you press up.'],
    ['top', 'Palms forward overhead', 2.6, 3.0, 'hold', 0.8, 'Finish with the arms nearly straight overhead, palms forward, biceps by the ears.'],
    ['lower', 'Lower and turn back', 3.0, 5.5, 'inhale', 0.7, 'Reverse it: lower and bring the elbows back in front, turning the palms toward you.'],
    ['reset', 'Pause at the chin', 5.5, 6.5, 'hold', 0.25, 'Pause at chin height, palms facing you, and repeat.']],
  mistakes: [['Rotating first, then pressing (two separate moves)', 'Blend the turn and the press into one smooth arc.'],
    ['Leaning back and arching the low back to finish', 'Squeeze the glutes, keep the ribs down; lighten the load.'],
    ['Using the legs to drive the dumbbells up', 'Keep the knees soft but still; this is a strict press.']],
  kin: [['Forearm rotation', 'Palms toward the face at the start, palms forward at the top: about a quarter turn of the hands (clinical opinion)'],
    ['Shoulder elevation', 'Upper arm in front at about chest height to about 160-170 degrees overhead (clinical opinion)'],
    ['Plane of elevation', 'Elbows travel from in front out toward the scapular plane as they rise (clinical opinion)'],
    ['Elbow flexion', 'Deeply bent at the start to nearly straight at the top (clinical opinion)'],
    ['Trunk', 'Upright, no lean back; standing presses demand more trunk muscle activity than seated ones', ['saeterbakken2012', 'saeterbakken2013']],
    ['Tempo', 'Slow and continuous (clinical opinion)']],
  sources: ['campos2020', 'saeterbakken2013', 'saeterbakken2012'],
  safety: { cautions: ['A pinching feeling in the front or top of the shoulder during the turn is a reason to stop.', 'No study measured the Arnold press directly; the muscle roles are inferred from shoulder press EMG and anatomy.'],
    modify: ['Shoulder pain in the opening turn: press with the palms facing each other.', 'Low back strain: do it seated with back support.'],
    regressions: ['Seated Arnold press.', 'Standing dumbbell overhead press.'], progressions: ['Alternating standing Arnold press.', 'Slower lowering (3-4 s).'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.6, label: 'Open, turn and press' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [5, 20], label: 'Nearly straight at the top' }],
});
const keyframes = [{ t: 0, pose: 'start' }, { t: 0.8, pose: 'start' }, { t: 1.15, pose: 'a20' }, { t: 1.5, pose: 'a40' }, { t: 1.85, pose: 'a60' }, { t: 2.2, pose: 'a80' }, { t: 2.6, pose: 'top' },
  { t: 3.0, pose: 'topHold' }, { t: 3.5, pose: 'a80' }, { t: 4.0, pose: 'a60' }, { t: 4.5, pose: 'a40' }, { t: 5.0, pose: 'a20' }, { t: 5.5, pose: 'start' }, { t: 6.5, pose: 'start' }];
const ex = H.module_(meta, base.contacts, P, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = S.scan(ex);
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'kneeFlexion', 3);

const Ws = L.fk(P.start, base.contacts), Wt = L.fk(P.top, base.contacts), set = H.setKin(ex);
set('Forearm rotation', 'setup', `palms toward the face (wrist pron ${P.start.ch.wrist_r.pron}°)`); set('Forearm rotation', 'peak', `palms forward (pron ${P.top.ch.wrist_r.pron}°)`);
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Ws))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Plane of elevation', 'setup', `elbows ≈${Math.round(S.planeDeg(Ws))}° in front of the frontal plane`); set('Plane of elevation', 'peak', `≈${Math.round(S.planeDeg(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Ws))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Trunk', 'setup', `upright, knees ≈${Math.round(H.kneeOf(Ws, 'r'))}°`); set('Trunk', 'peak', 'unchanged (no lean back, no leg drive)');
set('Tempo', 'setup', 'Pause 0.8 s at the chin, 1.0 s at the bottom of each rep'); set('Tempo', 'peak', '1.8 s up with the turn, 0.4 s at the top, 2.5 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })}`);
