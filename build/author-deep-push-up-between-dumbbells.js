// Deep Push-up between Dumbbells.
// High plank with each hand gripping a hex dumbbell that rests on the floor under the shoulder (neutral grip, handles along
// the body), feet a little wider than the hips on the balls of the feet, body in one line. The raised handles let the chest
// sink below the level of the hands, between the dumbbells, for a longer stretch than a floor push-up; press back up. Feet
// planted; each hand planted on its dumbbell (hold contact: constant target and grip orientation). Plank and push-up keys
// as the push-up part of author-dumbbell-deep-push-up-and-renegade-row.js (push.js makePush). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const B = require('./families/b3-back');
const H = require('./families/b4-hinges');
const DBH = require('./families/dumbbell');
const SPEC = {
  id: 'deep-push-up-between-dumbbells', name: 'Deep Push-up between Dumbbells', url: '',
  aliases: ['Dumbbell deficit push-up', 'Push-up on dumbbells', 'Deep dumbbell push-up'],
  bodyPart: 'Chest (pectoralis major)', secondary: ['Shoulders (anterior deltoid)', 'Upper arms (triceps)', 'Core'], equipment: ['Dumbbell (two, hex)'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['pec*', 'ant_deltoid*', 'triceps*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*', 'glute_max*', 'quads*', 'spinal_extensors*'], lengthened: ['pec*', 'ant_deltoid*'] },
  notes: {
    'pec*': 'Main mover; the deficit lets the chest pass below the hands, stretching the pectoralis further than a floor push-up (clinical opinion). Push-ups activate the pectoralis strongly (Marcolin 2015).',
    'ant_deltoid*': 'Helps press the body up.', 'triceps*': 'Straighten the elbows.', 'serratus*': 'Pushes the shoulder blades forward at the top.',
    core: 'Keeps the body in one line.', 'obliques*': 'Stop the hips sagging or twisting.', 'forearm_flexors*': 'Grip the handles; a neutral grip keeps the wrists straight.',
    'glute_max*': 'Keep the hips in line.', 'quads*': 'Keep the knees straight.', 'spinal_extensors*': 'Hold the back flat.',
  },
  breathing: ['Breathe in as you lower, breathe out as you press.', 'About 2 s down, short pause, 1.2 s up'],
  rx: ['3', '6-15', '2-0.4-1.2 (down-pause-up, seconds)', '1-3 times a week', 'Add reps, then a weight vest or slower lowering'],
  phases: [['setup', 'High plank on the dumbbells', 0, 0.8, 'natural', 0.35, 'Grip two hex dumbbells under the shoulders, handles along the body; body in one line from head to heels.'],
    ['lower', 'Sink between the dumbbells', 0.8, 2.8, 'inhale', 0.85, 'Breathe in and lower the chest between the dumbbells, elbows about 30-45 degrees from the body.'],
    ['bottom', 'Chest below the hands', 2.8, 3.2, 'hold', 1, 'Brief pause with the chest below the handles, body straight.'],
    ['press', 'Press up', 3.2, 4.4, 'exhale', 0.95, 'Breathe out and press back up to straight arms.'],
    ['reset', 'Reset at the top', 4.4, 5.4, 'natural', 0.35, 'Hold the plank briefly and repeat.']],
  mistakes: [['Hips sagging at the bottom', 'Squeeze the glutes and brace; shorten the range until the line holds.'],
    ['Elbows flared out wide', 'Keep them about 30-45 degrees from the body.'],
    ['Dumbbells rolling', 'Use hex dumbbells and keep the handles along the body.']],
  kin: [['Body line', 'Head, trunk, hips and ankles in one straight line throughout (clinical opinion)'],
    ['Push-up depth', 'Chest a few centimetres below the handles at the bottom; more range than a floor push-up (clinical opinion)'],
    ['Hand position', 'Hands under the shoulders on the handles, neutral grip (clinical opinion)'],
    ['Foot width', 'Feet about hip width or a little wider (clinical opinion)'],
    ['Tempo', 'Controlled, about 2 s down and 1 s up; lab studies used 2-2.5 s per repetition (Marcolin 2015)', ['marcolin2015']]],
  sources: ['marcolin2015', 'kim2016'],
  safety: { cautions: ['Use hex dumbbells that cannot roll, and check they sit flat before loading them.', 'Shoulder discomfort at the deep bottom: reduce the depth.'],
    modify: ['Knees on the floor.'], regressions: ['Push-up on the floor.', 'Incline push-up.'], progressions: ['Slower lowering (3 s) with a 2 s pause.', 'Weight vest.'] },
  camera: 'side', planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'],
};
const M = require('./families/b7-13');
const meta = M.meta(SPEC);

const DIAM = 20, SIZE = [30, DIAM, DIAM], DSZ = { length: SIZE[0], diameter: SIZE[1] }, HANDLE_Y = DIAM / 2;
const ROLL = -25 * L.R.DEG;
const palm = [0, Math.sin(ROLL), -Math.cos(ROLL)], thumb = [1, 0, 0];
const WOFF = B.wristFromHandle([0, HANDLE_Y, 0], palm, thumb);
const HZ = +(process.env.HZ ?? 22), CHEST = +(process.env.CHEST ?? 18); // handle centre out from the midline; chest height at the bottom (cm)
const P = makePush({ handY: r1(WOFF[1] - 2.6), handZ: r1(HZ + WOFF[2]), ankleZ: 19, flarePole: [-1, 0.2, 0.5] });
let handX = r1(L.fk(P.base).wrist_r.p[0]), plank;
for (let i = 0; i < 6; i++) { plank = P.key(handX, { armD: L.reach(6), u: 0 }).pose; const e = L.fk(plank, P.contacts).shoulder_r.p[0] - handX - 2; if (Math.abs(e) < 0.2) break; handX = r1(handX + e); }
const legs = P.contacts.filter((c) => c.id.startsWith('leg_'));
const qR = H.handQ(palm, thumb);
const PL = JSON.parse(process.env.POLE || '[-0.3, 0.2, 1]'), POLE = (s) => [PL[0], PL[1], s === 'r' ? PL[2] : -PL[2]]; // elbows out to the side in the push-up: the forearm then tilts about the handle (wrist flexion) rather than across it (deviation)
const holds = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { id: `hold_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand on its dumbbell`, pole: POLE(s), handRot: H.qArr(s === 'r' ? qR : H.mirrorQ(qR)) }));
const contacts = legs.concat(holds);
const toHolds = (q0) => { let q = clone(q0); q.ik = { leg_r: q0.ik.leg_r, leg_l: q0.ik.leg_l, hold_r: { target: q0.ik.arm_r.target, weight: 1 }, hold_l: { target: q0.ik.arm_l.target, weight: 1 } }; q = H.fitArm(q, 'r', contacts, 'hold_r'); q = H.fitArm(q, 'l', contacts, 'hold_l'); delete q.__fit; return q; };
const base = toHolds(plank);
// push-up keys: chest height eased from the plank to CHEST cm above the floor
const cTop = P.chestMinY(L.fk(plank, P.contacts)), ease = (f) => f * f * (3 - 2 * f), NP = 5, push = {};
for (let i = 1; i <= NP; i++) push[`d${i}`] = toHolds(P.key(handX, { chestY: cTop + (CHEST - cTop) * ease(i / NP), u: ease(i / NP) }).pose);
push.dHold = toHolds(P.key(handX, { chestY: CHEST + 0.4, u: 1 }).pose);
const poses = Object.assign({ top: base }, push);
const T = M.phaseT(meta), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'top' }, { t: T.lower.start, pose: 'top' }];
for (let i = 1; i <= NP; i++) keyframes.push({ t: T.lower.start + ((T.lower.end - T.lower.start) * i) / NP, pose: `d${i}` });
keyframes.push({ t: (T.bottom.start + T.bottom.end) / 2, pose: 'dHold' }, { t: T.bottom.end, pose: `d${NP}` });
for (let i = NP - 1; i >= 1; i--) keyframes.push({ t: T.press.start + ((T.press.end - T.press.start) * (NP - i)) / NP, pose: `d${i}` });
keyframes.push({ t: T.press.end, pose: 'top' }, { t: D, pose: 'top' });
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = H.makeEx(meta, { poses, keyframes: keyframes.map((k) => ({ t: +k.t.toFixed(3), pose: k.pose })), props, contacts });
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const rep = B.sweep(ex, { held, fixed: ['ankle_r', 'ankle_l'] });
const Wb = L.fk(poses[`d${NP}`], contacts), W0 = L.fk(poses.top, contacts), st = P.stats(plank);
const bodyDb = Math.min(B.dbBody(Wb, 'r', 'handle', DSZ, []).d, B.dbBody(Wb, 'l', 'handle', DSZ, []).d);
const line = r1(180 - V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), V.sub(W0.ankle_l.p, W0.pelvis.p)));
H.setKin(ex, 'Body line', 'setup', `Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`); H.setKin(ex, 'Body line', 'peak', 'Held straight through the rep');
H.setKin(ex, 'Push-up depth', 'setup', `Chest ${r1(cTop)} cm above the floor, arms straight`); H.setKin(ex, 'Push-up depth', 'peak', `Chest ${CHEST} cm above the floor, ${r1(Wb.wrist_r.p[1] - CHEST)} cm below the wrists, between the dumbbells; elbows ≈${Math.round(B.elbowOf(Wb, 'r'))}°`);
H.setKin(ex, 'Hand position', 'setup', `Handle centres ${2 * HZ} cm apart, neutral grip`); H.setKin(ex, 'Hand position', 'peak', 'Unchanged (hands planted)');
H.setKin(ex, 'Foot width', 'setup', `Ankles ${2 * P.AR[2]} cm apart`); H.setKin(ex, 'Foot width', 'peak', 'Unchanged');
H.setKin(ex, 'Tempo', 'setup', `Plank ${T.setup.end} s`); H.setKin(ex, 'Tempo', 'peak', `${r1(T.lower.end - T.lower.start)} s down, ${r1(T.bottom.end - T.bottom.start)} s pause, ${r1(T.press.end - T.press.start)} s up`);
M.setMeasure(ex, 'trunkFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  trunk ${r1(st.bodyAng)} line ${line} chest ${r1(cTop)}->${CHEST} bottom elbow ${Math.round(B.elbowOf(Wb, 'r'))} body-db ${r1(bodyDb)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted contacts slide'); process.exitCode = 1; }
if (rep.dbFloor < -0.5 || rep.dbBody < -0.5 || bodyDb < -0.5) { console.error('FAIL: dumbbell through the floor or the body'); process.exitCode = 1; }
