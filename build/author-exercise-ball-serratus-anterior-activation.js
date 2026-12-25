// Exercise Ball Serratus Anterior Activation:
// an incline plank with both hands on top of a 55 cm exercise ball
// (planted, a little narrower than the shoulders), arms straight, on the balls of the feet with the body in one line.
// Keeping the elbows straight, let the chest sink between the shoulder blades (retraction), then push the ball away and
// spread the shoulder blades around the ribs (protraction, a push-up plus); hold briefly. Bilateral.
// Gear: stability ball as a static prop (src/gear/attach.js). Plank legs and body line from build/families/push.js via
// build/families/b7-16.js pushAny.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, R, r1, clone } = L;
const PS = require('./families/push');
const GA = require('./families/gear-attach');
const ID = 'exercise-ball-serratus-anterior-activation';
const meta = G.meta({
  id: ID, name: 'Exercise Ball Serratus Anterior Activation', url: '', refTitle: 'Exercise Ball Serratus Anterior Activation',
  aliases: ['Stability ball push-up plus', 'Swiss ball scapular push-up', 'Ball plank protraction'], bodyPart: 'Chest', secondary: ['Shoulders', 'Waist'], equipment: ['Stability ball'],
  mechanics: 'Isolation (scapular protraction)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: G.both('serratus'), synergist: [...G.both('pecs'), ...G.both('ant_deltoid')], stabilizer: ['core', ...G.both('triceps'), ...G.both('glute_max'), ...G.both('rotator_cuff')], lengthened: G.both('rhomboids_midtrap') },
  notes: { serratus_r: 'Protracts the shoulder blade with the arms straight; the push-up plus is a classic serratus anterior exercise (Ludewig 2004; Ekstrom 2003).', serratus_l: 'Protracts the shoulder blade; push-up plus (Ludewig 2004; Ekstrom 2003).', pecs_r: 'Pectoralis minor and major assist protraction (clinical opinion).', pecs_l: 'Pectoralis minor and major assist protraction (clinical opinion).', ant_deltoid_r: 'Holds the arm position (clinical opinion).', ant_deltoid_l: 'Holds the arm position (clinical opinion).', core: 'Holds the plank line on the unstable ball (Escamilla 2016).', triceps_r: 'Keep the elbows straight (clinical opinion).', triceps_l: 'Keep the elbows straight (clinical opinion).', glute_max_r: 'Keeps the hips in line (clinical opinion).', glute_max_l: 'Keeps the hips in line (clinical opinion).', rotator_cuff_r: 'Steadies the shoulder on the ball (clinical opinion).', rotator_cuff_l: 'Steadies the shoulder on the ball (clinical opinion).', rhomboids_midtrap_r: 'Lengthen as the shoulder blades spread (clinical opinion).', rhomboids_midtrap_l: 'Lengthen as the shoulder blades spread (clinical opinion).' },
  breathing: { pattern: 'Exhale as you push the ball away, inhale as the chest sinks.', cadence: 'About 1 s each way, 1 s hold' },
  rx: { reps: '10-15', tempo: '1-1-1-0', progression: 'Feet closer together, or hands on a smaller ball' },
  phases: [
    { id: 'setup', label: 'Hands on the ball', end: 0.8, cue: 'Hands on top of the ball, arms straight, body in one line.', w: 0.3 },
    { id: 'sink', label: 'Shoulder blades together', end: 1.8, breath: 'inhale', cue: 'Keep the arms straight and let the chest sink between the shoulder blades.', w: 0.25 },
    { id: 'push', label: 'Push away', end: 2.9, breath: 'exhale', cue: 'Push the ball away and spread the shoulder blades around the ribs.', w: 1 },
    { id: 'hold', label: 'Hold', end: 3.6, cue: 'Hold the plus; no shrug.', w: 1 },
    { id: 'reset', label: 'Reset', end: 4.4, cue: 'Back to neutral; repeat.', w: 0.3 },
  ],
  mistakes: [['Bending the elbows', 'Arms stay straight; only the shoulder blades move.'], ['Hips sagging', 'Brace and squeeze the glutes.'], ['Shrugging', 'Push forward, not up toward the ears.'], ['Head dropping', 'Keep the neck long in line with the body.']],
  kin: [['Scapular protraction', 'Shoulder blades glide from retracted to protracted with straight arms (Ludewig 2004)', ['ludewig2004']], ['Elbows', 'Straight throughout (standard technique)', []], ['Body line', 'Shoulders, hips and ankles in one line (standard technique)', []], ['Ball', 'Unstable support raises trunk demand (Escamilla 2016)', ['escamilla2016']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip floor.', 'Shoulder pain: stop.'], modify: ['Knees down.'], regressions: ['Wall push-up plus.', 'Kneeling scapular push-up.'], progressions: ['Feet closer together.', 'Push-up plus on the floor.'] },
  act: { serratus_r: [0.2, 0.75], serratus_l: [0.2, 0.75], pecs_r: [0.15, 0.4], pecs_l: [0.15, 0.4], ant_deltoid_r: [0.2, 0.35], ant_deltoid_l: [0.2, 0.35], core: [0.3, 0.45], triceps_r: [0.2, 0.3], triceps_l: [0.2, 0.3], glute_max_r: [0.15, 0.25], glute_max_l: [0.15, 0.25], rotator_cuff_r: [0.15, 0.3], rotator_cuff_l: [0.15, 0.3] },
  props: [],
  guides: [{ id: 'chestPath', kind: 'path', joint: 'neck_c7', from: 1.8, to: 2.9, label: 'Push the ball away' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const BALL_D = 55, RB = BALL_D / 2, HZ = 10, PALM = 2.6, BX = 56;
const F = B7.pushAny({ handY: 0, handZ: HZ, ankleZ: 10, footTilt: -14, flarePole: [-1, 0.4, 0.45] });
const HY = r1(RB + Math.sqrt(RB * RB - HZ * HZ) + PALM + 0.6);
const WR = [BX, HY, HZ], WL = [BX, HY, -HZ];
const dist = (a, b) => V.len(V.sub(a, b));
const seed = clone(F.base); seed.root.pos[1] += 30; seed.root.rot.pitch += 25;
const keyAt = (pr) => F.key(WR, WL, [(W) => [(dist(W.shoulder_r.p, WR) - L.reach(7)) * 4, (dist(W.shoulder_l.p, WL) - L.reach(7)) * 4]], { sc: { protract: pr, elevate: 2 }, neck: -2, seed });
const N = 6, PR0 = -8, PR1 = 20, PN = 4;
const poses = { neutral: keyAt(PN), back: keyAt(PR0), plus: keyAt(PR1) };
const keyframes = [{ t: 0, pose: 'neutral' }, { t: 0.8, pose: 'neutral' }];
const ease = G.ease;
for (let i = 1; i < 3; i++) { const n = `s${i}`; poses[n] = keyAt(PN + (PR0 - PN) * ease(i / 3)); keyframes.push({ t: +(0.8 + i / 3).toFixed(3), pose: n }); }
keyframes.push({ t: 1.8, pose: 'back' });
for (let i = 1; i < N; i++) { const n = `p${i}`; poses[n] = keyAt(PR0 + (PR1 - PR0) * ease(i / N)); keyframes.push({ t: +(1.8 + 1.1 * i / N).toFixed(3), pose: n }); }
keyframes.push({ t: 2.9, pose: 'plus' }, { t: 3.6, pose: 'plus' });
for (let i = 1; i < 3; i++) { const n = `r${i}`; poses[n] = keyAt(PR1 + (PN - PR1) * ease(i / 3)); keyframes.push({ t: +(3.6 + 0.8 * i / 3).toFixed(3), pose: n }); }
keyframes.push({ t: 4.4, pose: 'neutral' });
for (const p of Object.values(poses)) delete p.__cost;
B7.wrapAll(poses);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const ball = GA.stabilityBall({ x: BX, z: 0, d: BALL_D, squash: 0, id: 'ball' }).prop;
ex.props = ex.props.concat([ball]);
const ballS = { c: [BX, RB, 0], r: RB, rx: RB, ry: RB };
let handGap = [1e9, -1e9], other = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W) => { const g = Math.min(GA.shapeBallGap(W, ballS, 'hand_r'), GA.shapeBallGap(W, ballS, 'hand_l')); handGap = [Math.min(handGap[0], g), Math.max(handGap[1], g)]; other = Math.min(other, GA.ballClear(W, ballS, { skip: /^(hand|thumb)_/ }).d); } });
const Wb = L.fk(poses.back, F.contacts), Wp = L.fk(poses.plus, F.contacts), set = H.setKin(ex);
const line = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.ankle_r.p, W.hip_r.p));
set('Scapular protraction', 'setup', `${PR0}° (retracted)`); set('Scapular protraction', 'peak', `+${PR1}°, chest ${(Wp.neck_c7.p[1] - Wb.neck_c7.p[1]).toFixed(1)} cm higher`);
set('Elbows', 'setup', `≈${Math.round(poses.back.ch.elbow_r.flex)}° flexion`); set('Elbows', 'peak', `≈${Math.round(poses.plus.ch.elbow_r.flex)}°`);
set('Body line', 'setup', `${Math.round(line(Wb))}° off straight`); set('Body line', 'peak', `${Math.round(line(Wp))}° off straight`);
set('Ball', 'setup', `${BALL_D} cm ball, hands ${2 * HZ} cm apart on top`); set('Ball', 'peak', `Hand gap ${handGap[0].toFixed(1)} to ${handGap[1].toFixed(1)} cm`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1 s back, 1.1 s push, 0.7 s hold');
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, F.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)} HY ${HY}\n  ${JSON.stringify(rep)} handGap ${handGap.map((v) => v.toFixed(2))} other ${other.toFixed(1)} rise ${(Wp.neck_c7.p[1] - Wb.neck_c7.p[1]).toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL: slide or floor'); process.exitCode = 1; }
if (handGap[0] < -2 || handGap[1] > 2 || other < -0.5) { console.error('FAIL: hands off the ball or body through it'); process.exitCode = 1; }
