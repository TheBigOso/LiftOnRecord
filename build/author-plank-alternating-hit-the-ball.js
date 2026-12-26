// Plank Alternating Hit the Ball:
// a high plank on the hands (a little wider than the shoulders) and the balls of
// the feet, body in one line, a medicine ball on the floor in front of the hands, centred. Without letting the hips
// twist or sag, lift the right hand, tap the top of the ball and put the hand back down; the next rep uses the left hand.
// The left hand and both feet stay planted; the right hand is planted except during the tap. Authored with the right hand
// (the player mirrors for the alternate side).
// Gear: a 24 cm medicine ball resting on the floor (static ball prop, src/gear/attach.js, with the medicine ball colour).
// Plank from build/families/push.js via build/families/b7-16.js pushAny.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, r1, clone } = L;
const GA = require('./families/gear-attach');
const ID = 'plank-alternating-hit-the-ball';
const meta = G.meta({
  id: ID, name: 'Plank Alternating Hit the Ball', url: '', refTitle: 'Plank Alternating Hit the Ball',
  aliases: ['High plank ball tap', 'Plank medicine ball touch', 'Plank alternating ball tap'], bodyPart: 'Waist', secondary: ['Shoulders', 'Chest'], equipment: ['Medicine ball'],
  mechanics: 'Compound (anti-rotation core)', plane: 'Transverse', side: 'right', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['core', ...G.both('obliques')], synergist: [...G.both('serratus'), ...G.both('ant_deltoid'), ...G.both('pecs')], stabilizer: [...G.both('glute_max'), ...G.both('glute_med'), ...G.both('quads'), ...G.both('triceps')], lengthened: [] },
  notes: { core: 'Holds the plank line on three points of support (Freeman 2006).', obliques_r: 'Resist the hips twisting when one hand lifts (anti-rotation; Freeman 2006).', obliques_l: 'Resist the hips twisting when one hand lifts (anti-rotation; Freeman 2006).', serratus_r: 'Reach to the ball (clinical opinion).', serratus_l: 'Holds the support shoulder blade on the ribs (clinical opinion).', ant_deltoid_r: 'Lift the arm to the ball (clinical opinion).', ant_deltoid_l: 'Support the body on one arm (clinical opinion).', pecs_r: 'Support (clinical opinion).', pecs_l: 'Support (clinical opinion).', glute_max_r: 'Keeps the hips in line (clinical opinion).', glute_max_l: 'Keeps the hips in line (clinical opinion).', glute_med_r: 'Keeps the pelvis level (clinical opinion).', glute_med_l: 'Keeps the pelvis level (clinical opinion).', quads_r: 'Keep the knees straight (clinical opinion).', quads_l: 'Keep the knees straight (clinical opinion).', triceps_r: 'Straight support arm (clinical opinion).', triceps_l: 'Straight support arm (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily; exhale on each tap.', cadence: 'About 0.6 s to the ball, 0.6 s back' },
  rx: { sets: '3', reps: '10-16 taps (alternating)', tempo: 'Controlled', rest: '45-60 s', progression: 'Ball further away, or feet closer together' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.8, cue: 'Hands under the shoulders, body in one line, ball in front of the hands.', w: 0.35 },
    { id: 'reach', label: 'Tap the ball', end: 1.6, breath: 'exhale', cue: 'Shift a little onto the left hand, lift the right hand and tap the top of the ball.', w: 1 },
    { id: 'tap', label: 'Touch', end: 1.9, cue: 'Hips stay level; no twist.', w: 1 },
    { id: 'back', label: 'Hand back', end: 2.7, cue: 'Put the right hand back under the shoulder.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 3.4, cue: 'Steady plank; next rep with the other hand.', w: 0.35 },
  ],
  mistakes: [['Hips swaying or twisting', 'Feet a little wider, brace and squeeze the glutes.'], ['Hips piking up', 'Keep shoulders, hips and ankles in one line.'], ['Slapping the ball fast', 'Controlled reach and touch.'], ['Sinking into the support shoulder', 'Push the floor away.']],
  kin: [['Body line', 'Shoulders, hips and ankles in one line (standard technique)', []], ['Reach', 'Hand to the top of the ball in front of the hands (standard coaching)', []], ['Support', 'Three-point support during the tap raises trunk demand (Freeman 2006)', ['freeman2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: plank on the fists or on the forearms.', 'Keep the ball from rolling away (use a dead ball).'], modify: ['Knees down.'], regressions: ['Kneeling plank ball tap.', 'Plank hold.'], progressions: ['Ball further away.', 'Feet together.'] },
  act: { core: [0.35, 0.65], obliques_r: [0.25, 0.6], obliques_l: [0.25, 0.6], serratus_r: [0.25, 0.4], serratus_l: [0.25, 0.5], ant_deltoid_r: [0.2, 0.4], ant_deltoid_l: [0.25, 0.5], pecs_r: [0.2, 0.25], pecs_l: [0.2, 0.4], glute_max_r: [0.15, 0.3], glute_max_l: [0.15, 0.3], glute_med_r: [0.15, 0.3], glute_med_l: [0.15, 0.3], quads_r: [0.15, 0.2], quads_l: [0.15, 0.2], triceps_r: [0.2, 0.2], triceps_l: [0.2, 0.4] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [210, 0.6, 90] }],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.6, label: 'Tap' }],
  checks: { plantedContacts: ['arm_l', 'leg_r', 'leg_l', 'arm_r'] },
});
const BALL = 24, HX = 46, HZ = 22, PALM = 2.6, BX = HX + 30;
const F = B7.pushAny({ handY: 0, handZ: HZ, ankleZ: 12, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const WR = [HX, PALM, HZ], WL = [HX, PALM, -HZ];
const dist = (a, b) => V.len(V.sub(a, b));
const plank = F.key(WR, WL, [(W) => [(dist(W.shoulder_r.p, WR) - L.reach(6)) * 4, (dist(W.shoulder_l.p, WL) - L.reach(6)) * 4]], { sc: { protract: 8, elevate: 0 }, neck: 0 });
delete plank.__cost;
const armC = F.contacts.find((c) => c.id === 'arm_r');
// lifted right hand: wrist up off the floor, forward to just above the ball, then straight down onto its top, palm down
const TOP = [BX, r1(BALL + PALM + 0.3), 0];
let prevArm = null;
function liftAt(f) {
  const p = clone(plank); p.ch.sc_r = { protract: r1(8 + 6 * f), elevate: r1(2 * f) };
  const ABOVE = V.add(TOP, [0, 11, 0]), UP = V.add(WR, [6, 22, -4]), t = f <= 0.3 ? V.lerp(WR, UP, f / 0.3) : f <= 0.75 ? V.lerp(UP, ABOVE, (f - 0.3) / 0.45) : V.lerp(ABOVE, TOP, (f - 0.75) / 0.25);
  const G2 = [{ shoulder_r: { plane: 90, elev: 80, axial: 0 }, elbow_r: { flex: 10 }, wrist_r: { pron: 90, flex: -80, dev: 0 } }, { shoulder_r: { plane: 70, elev: 100, axial: 0 }, elbow_r: { flex: 20 }, wrist_r: { pron: 90, flex: -60, dev: 0 } }];
  let q = prevArm ? B7.fitArmFrom(p, 'r', armC, t, prevArm) : H.fitArm(p, 'r', armC, t, G2); delete q.__cost; prevArm = q;
  q.ik = Object.assign({}, q.ik, { arm_r: { target: WR.slice(), weight: 0 } });
  return q;
}
const poses = { plank, l1: liftAt(0), l2: liftAt(0.25), l3: liftAt(0.5), l4: liftAt(0.72), l5: liftAt(0.9), tap: liftAt(1) };
const keyframes = [{ t: 0, pose: 'plank' }, { t: 0.8, pose: 'plank' }, { t: 0.95, pose: 'l1' }, { t: 1.15, pose: 'l2' }, { t: 1.3, pose: 'l3' }, { t: 1.42, pose: 'l4' }, { t: 1.52, pose: 'l5' }, { t: 1.6, pose: 'tap' }, { t: 1.9, pose: 'tap' },
  { t: 1.98, pose: 'l5' }, { t: 2.08, pose: 'l4' }, { t: 2.25, pose: 'l3' }, { t: 2.45, pose: 'l2' }, { t: 2.6, pose: 'l1' }, { t: 2.7, pose: 'plank' }, { t: 3.4, pose: 'plank' }];
B7.wrapAll(poses);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const ball = GA.stabilityBall({ x: BX, z: 0, d: BALL, squash: 0, id: 'medball', color: '#2a2d33' }).prop;
ex.props = ex.props.concat([ball]);
const ballS = { c: [BX, BALL / 2, 0], r: BALL / 2, rx: BALL / 2, ry: BALL / 2 };
let tapGap = 1e9, other = 1e9, handFloor = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'leg_r', 'leg_l', 'arm_r'], probe: (W, pz, t) => { const g = GA.shapeBallGap(W, ballS, 'hand_r'); tapGap = Math.min(tapGap, g); other = Math.min(other, GA.ballClear(W, ballS, { skip: /^(hand|thumb)_r$/ }).d); } });
const Wp = L.fk(plank, F.contacts), Wt = L.fk(poses.tap, F.contacts), set = H.setKin(ex);
const line = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.ankle_r.p, W.hip_r.p));
set('Body line', 'setup', `${Math.round(line(Wp))}° off straight`); set('Body line', 'peak', `${Math.round(line(Wt))}° off straight during the tap`);
set('Reach', 'setup', 'Right hand under the shoulder'); set('Reach', 'peak', `Hand on the ball top ${BX - HX} cm ahead of the hands (gap ${tapGap.toFixed(1)} cm)`);
set('Support', 'setup', 'Four points'); set('Support', 'peak', 'Left hand and both feet');
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '0.8 s reach, 0.3 s touch, 0.8 s back');
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, F.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} tapGap ${tapGap.toFixed(2)} other ${other.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL: slide or floor'); process.exitCode = 1; }
if (tapGap < -1.5 || tapGap > 1.5 || other < -0.5) { console.error('FAIL: tap misses the ball or body through it'); process.exitCode = 1; }
