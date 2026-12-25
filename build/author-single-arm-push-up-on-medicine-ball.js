// Single Arm Push-Up on Medicine Ball:
// a push-up with the right hand on top of a medicine ball and the left
// hand flat on the floor (both planted, a little wider than the shoulders), on the balls of the feet with the body in one
// line. Lower the chest toward the floor (the floor-side elbow bends deeper; the body tilts a little toward it), then
// press back up. Authored with the right hand on the ball; the player mirrors.
// Gear: a 24 cm medicine ball resting on the floor under the right hand (static ball prop, src/gear/attach.js, with the
// medicine ball colour). Push-up legs and body line from build/families/push.js via build/families/b7-16.js pushAny.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, R, r1, clone } = L;
const PS = require('./families/push');
const GA = require('./families/gear-attach');
const ID = 'single-arm-push-up-on-medicine-ball';
const meta = G.meta({
  id: ID, name: 'Single Arm Push-Up on Medicine Ball', url: '', refTitle: 'Single Arm Push-Up on Medicine Ball',
  aliases: ['One hand on medicine ball push-up', 'Offset medicine ball push-up', 'Staggered med ball push-up'], bodyPart: 'Chest', secondary: ['Upper arms', 'Shoulders', 'Waist'], equipment: ['Medicine ball'],
  mechanics: 'Compound (push)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: [...G.both('pecs')], synergist: [...G.both('triceps'), ...G.both('ant_deltoid')], stabilizer: ['core', ...G.both('obliques'), ...G.both('serratus'), ...G.both('rotator_cuff')], lengthened: [] },
  notes: { pecs_r: 'Presses from the raised, unstable hand (clinical opinion).', pecs_l: 'The floor-side chest works through the larger range (clinical opinion).', triceps_r: 'Extend the elbow (clinical opinion).', triceps_l: 'Extend the elbow through the deeper range (clinical opinion).', ant_deltoid_r: 'Assists the press (clinical opinion).', ant_deltoid_l: 'Assists the press (clinical opinion).', core: 'Holds the plank line; push-up variations load the trunk (Freeman 2006).', obliques_r: 'Resist the twist of the offset hands (Freeman 2006).', obliques_l: 'Resist the twist of the offset hands (Freeman 2006).', serratus_r: 'Steady the shoulder blade on the ball (clinical opinion).', serratus_l: 'Steady the shoulder blade (clinical opinion).', rotator_cuff_r: 'Stabilise the shoulder on the rolling ball (clinical opinion).', rotator_cuff_l: 'Stabilise the shoulder (clinical opinion).' },
  breathing: { pattern: 'Inhale as you lower, exhale as you press up.', cadence: 'About 1.8 s down, 1.1 s up' },
  rx: { sets: '3', reps: '6-10 each side', tempo: '2-0-1-1', rest: '60-90 s', progression: 'Roll the ball across between reps, or both hands on balls' },
  phases: [
    { id: 'setup', label: 'Plank, one hand on the ball', end: 0.8, cue: 'Right hand on the ball, left hand on the floor, body in one line.', w: 0.35 },
    { id: 'down', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Breathe in and lower the chest toward the floor, elbows about 45 degrees from the body.', w: 0.85 },
    { id: 'bottom', label: 'Bottom', end: 2.9, cue: 'Chest just above the floor; keep the hips in line.', w: 1 },
    { id: 'up', label: 'Press', end: 4.0, breath: 'exhale', cue: 'Breathe out and press back up, both hands pushing.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Arms long; repeat, then switch the ball to the other hand.', w: 0.35 },
  ],
  mistakes: [['Hips sagging or twisting', 'Brace the abs and glutes; keep the hips level.'], ['Ball hand drifting', 'Press straight down into the ball.'], ['Elbows flared wide', 'Keep the elbows about 45 degrees from the body.'], ['Short range on the floor side', 'Lower until the chest is close to the floor.']],
  kin: [['Elbows', 'Floor-side elbow bends deeper than the ball-side elbow (standard coaching)', []], ['Depth', 'Chest close to the floor at the bottom (standard technique)', []], ['Body line', 'Shoulders, hips and ankles in one line (standard technique)', []], ['Trunk', 'Push-up variations raise trunk muscle demand (Freeman 2006)', ['freeman2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a solid medicine ball that does not squash or slide.', 'Wrist or shoulder pain: regress to a standard push-up.'], modify: ['Knees down.'], regressions: ['Push-up on the knees with one hand on the ball.', 'Standard push-up.'], progressions: ['Roll the ball across between reps.', 'Both hands on medicine balls.'] },
  act: { pecs_r: [0.3, 0.75], pecs_l: [0.3, 0.85], triceps_r: [0.25, 0.65], triceps_l: [0.25, 0.75], ant_deltoid_r: [0.2, 0.55], ant_deltoid_l: [0.2, 0.6], core: [0.3, 0.45], obliques_r: [0.2, 0.4], obliques_l: [0.2, 0.4], serratus_r: [0.25, 0.45], serratus_l: [0.25, 0.4], rotator_cuff_r: [0.2, 0.45], rotator_cuff_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [200, 0.6, 90] }],
  guides: [{ id: 'chestPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.6, label: 'Lower' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const BALL = 24, HX = 46, HZ = 25, PALM = 2.6;
const F = B7.pushAny({ handY: 0, handZ: HZ, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const BALLC = [HX, BALL / 2, HZ];
const WR = [HX, r1(BALL + PALM + 0.9), HZ], WL = [HX, PALM, -HZ];
const dist = (a, b) => V.len(V.sub(a, b));
const shDiff = (W) => W.shoulder_r.p[1] - W.shoulder_l.p[1];
const top = F.key(WR, WL, [(W) => [(shDiff(W) - 14) * 3, (dist(W.shoulder_l.p, WL) - L.reach(6)) * 4]], { sc: { protract: 8, elevate: 0 }, neck: 3 });
const D0 = shDiff(L.fk(top, F.contacts));
const BOT = 15;
const keyAt = (u) => {
  if (u === 0) return top;
  const W0 = L.fk(top, F.contacts), c0 = PS.chestMinY(W0), cy = c0 + (BOT - c0) * u;
  return F.key(WR, WL, [(W) => [(PS.chestMinY(W) - cy) * 4, (shDiff(W) - D0) * 2]], { sc: { protract: r1(8 - 7 * u), elevate: 0 }, neck: r1(3 - 7 * u), seed: top });
};
const ease = G.ease, poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }];
const ND = 6, NU = 4;
for (let i = 1; i < ND; i++) { const n = `down${i}`; poses[n] = keyAt(ease(i / ND)); keyframes.push({ t: +(0.8 + 1.8 * i / ND).toFixed(3), pose: n }); }
poses.bottom = keyAt(1); keyframes.push({ t: 2.6, pose: 'bottom' }, { t: 2.9, pose: 'bottom' });
for (let i = 1; i < NU; i++) { const n = `up${i}`; poses[n] = keyAt(1 - ease(i / NU)); keyframes.push({ t: +(2.9 + 1.1 * i / NU).toFixed(3), pose: n }); }
keyframes.push({ t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' });
for (const p of Object.values(poses)) delete p.__cost;
B7.wrapAll(poses);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const ball = GA.stabilityBall({ x: BALLC[0], z: BALLC[2], d: BALL, squash: 0, id: 'medball', color: '#2a2d33' }).prop;
ex.props = ex.props.concat([ball]);
const ballS = { c: BALLC, r: BALL / 2, rx: BALL / 2, ry: BALL / 2 };
let handGap = [1e9, -1e9], bodyBall = 1e9, chest = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W) => { const g = GA.shapeBallGap(W, ballS, 'hand_r'); handGap = [Math.min(handGap[0], g), Math.max(handGap[1], g)]; bodyBall = Math.min(bodyBall, GA.ballClear(W, ballS, { skip: /^(hand|thumb|forearm)_r$/ }).d); chest = Math.min(chest, PS.chestMinY(W)); } });
const Wt = L.fk(poses.top, F.contacts), Wb = L.fk(poses.bottom, F.contacts), set = H.setKin(ex);
const m = (W) => L.R.measures(W);
set('Elbows', 'setup', `≈${Math.round(m(Wt).elbowR)}° (ball) / ${Math.round(m(Wt).elbowL)}° (floor)`); set('Elbows', 'peak', `≈${Math.round(m(Wb).elbowR)}° (ball) / ${Math.round(m(Wb).elbowL)}° (floor) at the bottom`);
set('Depth', 'setup', `Chest ${Math.round(PS.chestMinY(Wt))} cm off the floor`); set('Depth', 'peak', `${chest.toFixed(0)} cm`);
set('Body line', 'setup', 'Straight, on the balls of the feet'); set('Body line', 'peak', `Shoulders tilt ${Math.round(Math.asin(Math.max(-1, Math.min(1, shDiff(Wb) / dist(Wb.shoulder_r.p, Wb.shoulder_l.p)))) / R.DEG)}° toward the floor hand`);
set('Trunk', 'setup', `Ball ${BALL} cm under the right hand`); set('Trunk', 'peak', 'Anti-rotation brace throughout');
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up');
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, F.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} handGap ${handGap.map((v) => v.toFixed(2))} bodyBall ${bodyBall.toFixed(1)} chest ${chest.toFixed(1)} elbows ${Math.round(m(Wb).elbowR)}/${Math.round(m(Wb).elbowL)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL: slide or floor'); process.exitCode = 1; }
if (handGap[0] < -2 || handGap[1] > 1.5 || bodyBall < -0.5) { console.error('FAIL: hand off the ball or body through it'); process.exitCode = 1; }
