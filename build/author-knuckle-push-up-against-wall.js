// Knuckle Push-up against Wall:
// the wall push-up on the fists. Stand facing a wall, feet hip width and well back, fists on the
// wall at about shoulder height and shoulder width (knuckles flat on the wall, thumbs up, wrists straight), arms straight,
// body leaning in one line. Lean in as one piece, elbows about 30-45 degrees from the body, until the face is close to the
// wall; pause; press back to straight arms. Built from author-push-up-wall.js (b8-24 wallKit with fist contacts: the
// wrist sits one fist length from the wall; a helper prop closes the hands).
const K = require('./families/b8-24');
const { L, V, both } = K;
const ID = 'knuckle-push-up-against-wall';
const meta = K.meta({
  id: ID, name: 'Knuckle Push-up against Wall', url: '',
  aliases: ['Knuckle wall push-up', 'Fist wall push-up', 'Wall push-up on the fists'], bodyPart: 'Chest (pectorals)', secondary: ['Upper arms (triceps)', 'Shoulders (front delts)', 'Forearms (wrist stabilizers)'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (horizontal push, incline)', side: 'bilateral', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: -40, pitch: 12, label: '3/4' } },
  muscles: { target: both('pec'), synergist: both('triceps', 'ant_deltoid'), stabilizer: ['core', ...both('serratus', 'forearm_flexors', 'forearm_extensors')] },
  act: { pec: [0.08, 0.4], triceps: [0.08, 0.35], ant_deltoid: [0.06, 0.3], core: [0.08, 0.2], serratus: [0.08, 0.25], forearm_flexors: [0.15, 0.25], forearm_extensors: [0.1, 0.2] },
  notes: { pec: 'Lowers and pushes the body back from the wall (Calatayud 2015 for push-ups).', triceps: 'Straightens the elbows.', ant_deltoid: 'Helps flex the shoulders as you press.', core: 'Holds the body in one line.', serratus: 'Pushes the shoulder blades forward at the top (Ludewig 2004).', forearm_flexors: 'Keep the fists clenched.', forearm_extensors: 'Keep the wrists straight behind the knuckles.' },
  breathing: { pattern: 'Breathe in as you lean in, out as you press away.', cadence: 'About 1.6 s in, 1.1 s out' },
  rx: { reps: '10-20', tempo: '2-0-1-1', progression: 'Feet farther from the wall, then knuckle push-ups on a bench, then on the floor' },
  phases: [
    { id: 'setup', label: 'Fists on the wall', end: 0.8, cue: 'Face the wall, feet back, fists on the wall at shoulder height and width, knuckles flat, wrists straight, arms straight.', w: 0.15 },
    { id: 'down', label: 'Lean in', end: 2.4, breath: 'inhale', cue: 'Lean in as one piece, elbows about 30-45 degrees from the body, until the face is close to the wall.', w: 0.9 },
    { id: 'pause', label: 'Pause', end: 2.7, breath: 'hold', cue: 'Brief pause; body straight, wrists straight.', w: 0.95 },
    { id: 'up', label: 'Press away', end: 3.8, breath: 'exhale', cue: 'Press the wall away to straight arms.', w: 0.4 },
    { id: 'top', label: 'Top', end: 4.6, cue: 'Hold the line; repeat.', w: 0.15 },
  ],
  mistakes: [['Wrists bending', 'Keep the knuckles, wrist and forearm in one line.'], ['Hips sagging or piking', 'Brace the body as one piece.'], ['Elbows flaring straight out', 'Keep them about 30-45 degrees from the body.'], ['Fists slipping', 'Use a non-slip surface or a towel.']],
  kin: [['Elbow flexion', 'About 90 degrees or a little less at the bottom (clinical opinion)'], ['Body lean', 'Body in one line leaning toward the wall (clinical opinion)'], ['Fists', 'At shoulder height and width, knuckles flat, wrists straight (clinical opinion)', ['kim2016']], ['Tempo', 'Slower in, brisk out (clinical opinion)']],
  sources: ['calatayud2015', 'ludewig2004', 'kim2016'],
  safety: { cautions: ['Wrist or knuckle pain: use a folded towel under the fists, or go back to open palms.', 'Shoulder pain: shorten the range.'], modify: ['Feet closer to the wall.', 'Open palms.'], regressions: ['Wall push-up (palms).'], progressions: ['Feet farther back.', 'Knuckle push-up on a bench.', 'Knuckle push-up on the floor.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const NOSE_GAP = +(process.env.NG || 14), TILT = +(process.env.TILT || 25);
const W8 = K.wallKit({ lean: 15, footZ: 10, topElbow: 12, handDrop: 5, handOut: 1, fist: true, fistTilt: TILT });
const poses = { top: W8.top };
const nTop = W8.noseX(L.fk(W8.top, W8.contacts)), nBot = W8.WALL_X - NOSE_GAP;
const key = (u) => W8.withArms(W8.body(u, (W) => [(W8.noseX(W) - (nTop + (nBot - nTop) * u)) * 2]));
poses.bottom = key(1);
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }];
const ND = 5, NU = 4;
for (let i = 1; i < ND; i++) { const u = K.ease(i / ND), n = `down${i}`; poses[n] = key(u); keyframes.push({ t: +(0.8 + 1.6 * i / ND).toFixed(3), pose: n }); }
keyframes.push({ t: 2.4, pose: 'bottom' }, { t: 2.7, pose: 'bottom' });
for (let i = 1; i < NU; i++) { const u = 1 - K.ease(i / NU), n = `up${i}`; poses[n] = key(u); keyframes.push({ t: +(2.7 + 1.1 * i / NU).toFixed(3), pose: n }); }
keyframes.push({ t: 3.8, pose: 'top' }, { t: 4.6, pose: 'top' });
for (const p of Object.values(poses)) p.ik = W8.ikAll();
const ex = K.H.module_(meta, W8.contacts, poses, keyframes);
ex.props = [W8.wallProp(), K.FIST_GRIP];
const Wt = L.fk(poses.top, W8.contacts), Wb = L.fk(poses.bottom, W8.contacts);
// wrist straight: forearm direction vs the fist's metacarpal direction (into the wall)
const wristBend = (W, s) => V.angle(V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p), K.Q.rot(W[`wrist_${s}`].q, [0, -1, 0]));
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(K.elbowOf(Wt))} (arms straight, not locked)`, `${K.deg(K.elbowOf(Wb))} with the nose ${NOSE_GAP} cm from the wall`);
set('Body lean', `${K.deg(W8.leanOf(Wt))} from vertical (ankles to C7)`, `${K.deg(W8.leanOf(Wb))} at the bottom`);
set('Fists', `Wrists ${Math.round(W8.HAND.r[1])} cm up, ${Math.round(2 * W8.HAND.r[2])} cm apart; forearm-to-fist bend ${K.deg(wristBend(Wt, 'r'))}`, `Forearm-to-fist bend ${K.deg(wristBend(Wb, 'r'))} at the bottom`);
set('Tempo', 'Top 0.8 s', '1.6 s in, 0.3 s pause, 1.1 s out');
let gap = { d: 1e9 };
K.done(ex, ID, { measure: 'trunkFlexion', fns: { wall: (W) => { const g = W8.wallGap(W); if (g.d < gap.d) gap = g; return g.d; }, dorsi: (W) => K.H.dorsiOf(W, 'r') }, bad: (rep) => [gap.d < 0 && `body into the wall ${JSON.stringify(gap)}`, rep.dorsi[1] > 35 && 'ankle past 35'] });
console.log('  wrist bend top/bottom', wristBend(Wt, 'r').toFixed(1), wristBend(Wb, 'r').toFixed(1), 'wall', W8.WALL_X, 'hand', JSON.stringify(W8.HAND.r));
