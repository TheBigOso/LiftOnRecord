// Dumbbell Bear Crawl Push-up.
// Authored as the stationary push-up in the bear position (the crawl steps between reps are not animated: the loop stays
// in place). Hands grip two hex dumbbells resting on the floor under the shoulders (neutral grip, handles along the body,
// planted hold contacts), feet on the balls about hip width (planted), hips over the knees with the thighs about vertical
// and the knees hovering a few centimetres off the floor, back flat. The elbows bend and the shoulders and head lower
// forward between the dumbbells while the hips and knees stay where they are (the trunk tips about the hips), then press
// back up. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-bear-crawl-push-up', name: 'Dumbbell Bear Crawl Push-up', url: '',
  aliases: ['Bear position push-up on dumbbells', 'Dumbbell bear plank push-up', 'Bear hover push-up'],
  bodyPart: 'Chest (pectoralis major)', secondary: ['Shoulders (anterior deltoid)', 'Upper arms (triceps)', 'Core', 'Thighs (quadriceps, holding the hover)'], equipment: ['Dumbbell (two, hex)'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['pec*', 'ant_deltoid*', 'triceps*'], synergist: ['serratus*', 'upper_traps*'], stabilizer: ['core', 'obliques*', 'quads*', 'hip_flexors*', 'forearm_flexors*'] },
  notes: {
    'pec*': 'Presses the body back up from the dumbbells; push-ups activate the pectoralis strongly (Marcolin 2015).',
    'ant_deltoid*': 'Works more than in a flat push-up: with the hips high, more of the body weight sits over the shoulders (clinical opinion).',
    'triceps*': 'Straighten the elbows.', 'serratus*': 'Moves the shoulder blades around the ribs as the arms press.', 'upper_traps*': 'Help hold the shoulder blades in the head-down position.',
    core: 'Holds the back flat with the knees hovering.', 'obliques*': 'Stop the trunk twisting.', 'quads*': 'Hold the knees bent and just off the floor.',
    'hip_flexors*': 'Hold the hips flexed over the knees.', 'forearm_flexors*': 'Grip the handles.',
  },
  breathing: ['Breathe in as you lower, breathe out as you press.', 'About 1.8 s down, short pause, 1.2 s up'],
  rx: ['3', '6-12', '2-0.3-1 (down-pause-up, seconds)', '1-2 times a week', 'Add reps; add crawl steps between reps'],
  phases: [['setup', 'Bear hover on the dumbbells', 0, 0.8, 'natural', 0.4, 'Grip two hex dumbbells under the shoulders, feet on the balls hip width, hips over the knees, knees hovering just off the floor; back flat.'],
    ['lower', 'Lower between the dumbbells', 0.8, 2.6, 'inhale', 0.85, 'Breathe in and bend the elbows, lowering the head and shoulders forward between the dumbbells; knees stay hovering.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 1, 'Brief pause with the head between the hands, back flat.'],
    ['press', 'Press up', 2.9, 4.1, 'exhale', 0.95, 'Breathe out and press back up to straight arms.'],
    ['reset', 'Reset', 4.1, 5.0, 'natural', 0.4, 'Hold the bear hover and repeat (or crawl a step and repeat).']],
  mistakes: [['Knees touching the floor', 'Keep them hovering 2-5 cm; brace the trunk.'],
    ['Hips rising into a pike as you lower', 'Keep the hips over the knees; only the trunk tips forward.'],
    ['Dumbbells rolling', 'Use hex dumbbells; keep the handles along the body.']],
  kin: [['Bear position', 'Hips over the knees, thighs about vertical, knees just off the floor (clinical opinion)'],
    ['Push-up depth', 'Head and shoulders lower forward until the elbows are bent about 90 degrees (clinical opinion)'],
    ['Hand position', 'Hands under the shoulders on the dumbbell handles, neutral grip (clinical opinion)'],
    ['Tempo', 'Controlled, about 2 s down and 1 s up; lab studies of push-ups used 2-2.5 s per repetition (Marcolin 2015)', ['marcolin2015']]],
  sources: ['marcolin2015', 'kim2016'],
  safety: { cautions: ['Use hex dumbbells that cannot roll.', 'Wrist or shoulder pain: reduce the depth or do the push-up from the knees.'],
    modify: ['Knees down on the floor (quadruped push-up).'], regressions: ['Bear hover hold.', 'Push-up from the knees.'], progressions: ['Crawl two steps forward and back between reps.', 'Slower lowering (3 s).'] },
  camera: 'side', planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'],
});

// dumbbells and grip as the deep push-up on dumbbells (hex, 20 cm plates, handle 10 cm up)
const DIAM = 20, SIZE = [30, DIAM, DIAM], DSZ = { length: SIZE[0], diameter: SIZE[1] }, HANDLE_Y = DIAM / 2;
const ROLL = Number(process.env.ROLL ?? -16) * L.R.DEG, palm = [0, Math.sin(ROLL), -Math.cos(ROLL)], thumb = [1, 0, 0];
const HZ = 21, KNEE_Y = Number(process.env.KY ?? 9.5), KF = Number(process.env.KF ?? 102);
const qR = HG.handQ(palm, thumb);
const holds = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { id: `hold_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand on its dumbbell`, pole: [-0.3, 0.2, s === 'r' ? 1 : -1], handRot: HG.qArr(s === 'r' ? qR : HG.mirrorQ(qR)) }));
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
// body for a trunk angle a (degrees above horizontal): thighs vertical, knees 90, root height so the knees hover
function bodyAt(a) {
  const p = { root: { pos: [0, 50, 0], rot: { pitch: r1(a - 90) } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 6 },
    sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 8, elevate: 0 }, hip_r: { flex: r1(90 - a), abd: 3, rot: 0 }, hip_l: { flex: r1(90 - a), abd: 3, rot: 0 }, knee_r: { flex: KF }, knee_l: { flex: KF },
    ankle_r: { dorsi: 10 }, ankle_l: { dorsi: 10 }, shoulder_r: { plane: 90, elev: 70, axial: 0 }, shoulder_l: { plane: 90, elev: 70, axial: 0 }, elbow_r: { flex: 8 }, elbow_l: { flex: 8 },
    wrist_r: { pron: 90, flex: 0, dev: 0 }, wrist_l: { pron: 90, flex: 0, dev: 0 } } };
  const W = L.fk(p); p.root.pos[1] = r1(p.root.pos[1] - (W.knee_r.p[1] - KNEE_Y));
  return p;
}
// top: trunk angle so the shoulders sit a straight arm above the handles (wrist target under the shoulder)
const WOFF = B.wristFromHandle([0, HANDLE_Y, 0], palm, thumb);
let lo = 0, hi = 45;
for (let i = 0; i < 40; i++) { const a = (lo + hi) / 2, W = L.fk(bodyAt(a)); if (W.shoulder_r.p[1] - WOFF[1] > L.reach(7)) hi = a; else lo = a; }
const A_TOP = r1((lo + hi) / 2), top0 = bodyAt(A_TOP), Wt0 = L.fk(top0);
// feet: ankle dorsi so the balls of the feet touch the floor; contacts take that world foot orientation
let dlo = -30, dhi = 35;
for (let i = 0; i < 40; i++) { const d = (dlo + dhi) / 2, q = clone(top0); q.ch.ankle_r.dorsi = d; q.ch.ankle_l.dorsi = d; if (L.shapeMinY(L.fk(q)).y > 0.05) dlo = d; else dhi = d; }
for (const s of ['r', 'l']) top0.ch[`ankle_${s}`].dorsi = r1((dlo + dhi) / 2);
const Wf = L.fk(top0);
const legs = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { pole: [0.3, -1, s === 'r' ? 0.08 : -0.08], handRot: HG.qArr(Wf[`ankle_${s}`].q) }));
const contacts = legs.concat(holds);
const HIP = Wf.hip_r.p.slice();
const handle = (s) => [r1(Wt0.shoulder_r.p[0] + 2), 0, s === 'r' ? HZ : -HZ]; // WOFF already holds the handle height
const ik = { leg_r: { target: Wf.ankle_r.p.map(r1), weight: 1 }, leg_l: { target: Wf.ankle_l.p.map(r1), weight: 1 },
  hold_r: { target: V.add(handle('r'), WOFF).map(r1), weight: 1 }, hold_l: { target: V.add(handle('l'), [WOFF[0], WOFF[1], -WOFF[2]]).map(r1), weight: 1 } };
function key(f) {
  const k = f * f * (3 - 2 * f), a = A_TOP - Number(process.env.TIP ?? 24) * k;
  let q = bodyAt(a);
  q = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('hip_r', HIP, 3)]).pose;
  q.ch.sc_r = { protract: r1(8 - 10 * k), elevate: r1(2 * k) }; q.ch.sc_l = clone(q.ch.sc_r);
  q.ch.neck_c7 = { rot: 0, flex: r1(6 - 4 * k) }; q.ch.head_c1 = { rot: 0, flex: r1(6 - 4 * k) };
  q.ik = clone(ik);
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, legs.find((c) => c.id === `leg_${s}`), ik[`leg_${s}`].target, { abd: 3 });
  q = HG.fitArm(q, 'r', contacts, 'hold_r'); q = HG.fitArm(q, 'l', contacts, 'hold_l'); delete q.__fit;
  return B.wrapPose(q);
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`d${i}`] = key(f); });
poses.dHold = key(0.98);
const T = M.phaseT(meta), D = meta.timeline.duration;
const keyframes = M.upDown(FS.map((_, i) => `d${i}`), { u0: T.lower.start, u1: T.lower.end, d0: T.press.start, d1: T.press.end, D });
keyframes.splice(keyframes.findIndex((k) => k.t === T.press.start), 0, { t: +((T.bottom.start + T.bottom.end) / 2).toFixed(3), pose: 'dHold' });
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = HG.makeEx(meta, { poses, keyframes, props, contacts });
const rep = B.sweep(ex, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ })), fixed: ['ankle_r', 'ankle_l'] });
let kneeLow = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose(D * i / 200), contacts); kneeLow = Math.min(kneeLow, H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'shank_l')); } }
M.setMeasure(ex, 'trunkFlexion', 3);
const Wt = L.fk(poses.d0, contacts), Wb = L.fk(poses[`d${FS.length - 1}`], contacts);
HG.setKin(ex, 'Bear position', 'setup', `trunk ${A_TOP}° above horizontal, knees hovering (lowest shin point ${r1(kneeLow)} cm up)`); HG.setKin(ex, 'Bear position', 'peak', 'hips and knees unchanged');
HG.setKin(ex, 'Push-up depth', 'setup', `elbows ≈${Math.round(B.elbowOf(Wt, 'r'))}°`); HG.setKin(ex, 'Push-up depth', 'peak', `elbows ≈${Math.round(B.elbowOf(Wb, 'r'))}°, head ${r1(Wb.head_c1.p[1])} cm up`);
HG.setKin(ex, 'Hand position', 'setup', `handles ${2 * HZ} cm apart, neutral grip`); HG.setKin(ex, 'Hand position', 'peak', 'unchanged (planted)');
HG.setKin(ex, 'Tempo', 'setup', `Hold ${T.setup.end} s`); HG.setKin(ex, 'Tempo', 'peak', `${r1(T.lower.end - T.lower.start)} s down, ${r1(T.bottom.end - T.bottom.start)} s pause, ${r1(T.press.end - T.press.start)} s up`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  aTop ${A_TOP} kneeLow ${r1(kneeLow)} elbows ${Math.round(B.elbowOf(Wt, 'r'))}->${Math.round(B.elbowOf(Wb, 'r'))}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted contacts slide'); process.exitCode = 1; }
if (rep.dbFloor < -0.5 || rep.dbBody < -0.5 || kneeLow < 0.5 || rep.floor < -0.5) { console.error('FAIL: floor / dumbbell / knees'); process.exitCode = 1; }
