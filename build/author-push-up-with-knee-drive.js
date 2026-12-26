// Push-up with Knee Drive: a
// standard push-up followed by a knee drive at the top: from the high plank, drive the right knee in under the chest,
// return the foot, then the left knee, and go into the next push-up. Hands and the standing foot stay planted. Same
// push-up as author-push-up.js (push family makePush, rep scheme); the driving leg's contact is released (weight 0) and its
// channels bring the knee in. Bilateral (both knees each loop).
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const H = require('./families/hips');
const { derive } = require('./families/b8-60');
const meta = derive('push-up', {
  id: 'push-up-with-knee-drive', name: 'Push-up with Knee Drive', url: '',
  aliases: ['Push-up to knee drive', 'Push-up with knee tuck', 'Push-up and mountain climber', 'Plank push-up knee-in'],
  bodyPart: 'Waist (abdominals) and chest', secondaryBodyParts: ['Chest', 'Triceps', 'Hip flexors', 'Front shoulders'],
  muscles: undefined,
  rx: { reps: '6-10 (each with a knee drive per side)', progression: 'Faster knee drives, then a pause with the knee in' },
  cues: [['setup', 'High plank, hands a little wider than the shoulders, body straight.'], ['lower', 'Lower the chest toward the floor, elbows about 45 degrees from the body.'], ['bottom', 'Chest just above the floor; body in one line.'], ['press', 'Press back up to straight arms.'], ['driveR', 'Drive the right knee in under the chest, then return the foot.'], ['driveL', 'Drive the left knee in, return it; hips stay level.']],
  mistakes: [['Hips piking up as the knee drives', 'Keep the hips level with the shoulders; brace.'], ['Hips sagging in the push-up', 'Squeeze the glutes and abs.'], ['Rushing the knee drive', 'Drive the knee in with control and place the foot back quietly.'], ['Shoulders drifting behind the hands', 'Keep the shoulders over the wrists during the drives.']],
}, (m) => {
  m.exercise.muscles = { target: ['pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'core'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'hip_flexors_r', 'hip_flexors_l', 'obliques_r', 'obliques_l'], stabilizer: ['serratus_r', 'serratus_l', 'quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'] };
  const P = [['setup', 'Plank', 0, 0.8], ['lower', 'Lower', 0.8, 2.6, 'inhale'], ['bottom', 'Bottom', 2.6, 2.9, 'hold'], ['press', 'Press', 2.9, 4.0, 'exhale'], ['driveR', 'Right knee in', 4.0, 5.2, 'exhale'], ['driveL', 'Left knee in', 5.2, 6.4, 'exhale']];
  const cueOf = (id) => m.exercise.cues.find((c) => c.phase === id).id;
  m.timeline.phases = P.map(([id, label, start, end, breath]) => ({ id, label, start, end, breath: breath || 'natural', cue: cueOf(id) }));
  m.timeline.duration = 6.4;
  const push = (lo, hi) => [[0, lo], [0.8, lo], [2.6, hi * 0.8], [2.9, hi * 0.85], [4.0, hi], [4.6, lo * 1.4], [5.2, lo], [5.8, lo * 1.4], [6.4, lo]];
  const drive = (lo, hi, side) => [[0, lo], [0.8, lo * 1.2], [2.9, lo * 1.4], [4.0, lo * 1.3], [4.6, side !== 'l' ? hi : lo * 1.6], [5.2, lo * 1.3], [5.8, side !== 'r' ? hi : lo * 1.6], [6.4, lo]];
  const A = {}; const r2 = (a) => a.map(([t, v]) => [t, +Math.min(1, v).toFixed(2)]);
  for (const s of ['r', 'l']) { A[`pec_${s}`] = push(0.15, 0.7); A[`triceps_${s}`] = push(0.15, 0.65); A[`ant_deltoid_${s}`] = push(0.12, 0.5); A[`serratus_${s}`] = push(0.15, 0.4); A[`quads_${s}`] = push(0.1, 0.25); A[`glute_max_${s}`] = push(0.1, 0.25); A[`obliques_${s}`] = drive(0.1, 0.45); A[`hip_flexors_${s}`] = drive(0.05, 0.6, s); }
  A.core = drive(0.2, 0.6);
  m.activation = Object.fromEntries(Object.entries(A).map(([k, v]) => [k, r2(v)]));
  const n = (t) => `${t} (clinical opinion).`;
  m.exercise.muscleNotes = { pec_r: 'Lowers and presses the body in the push-up (Cogley 2005).', pec_l: 'Lowers and presses the body in the push-up (Cogley 2005).', triceps_r: n('Straighten the elbows'), triceps_l: n('Straighten the elbows'), core: n('Holds the plank and stops the hips rotating while one foot is off the floor'), hip_flexors_r: n('Drive the knee in toward the chest'), hip_flexors_l: n('Drive the knee in toward the chest'), obliques_r: n('Resist rotation during the knee drive'), obliques_l: n('Resist rotation during the knee drive'), ant_deltoid_r: n('Help press up'), ant_deltoid_l: n('Help press up'), serratus_r: n('Hold the shoulder blades on the ribs'), serratus_l: n('Hold the shoulder blades on the ribs'), quads_r: n('Keep the knees straight in the plank'), quads_l: n('Keep the knees straight in the plank'), glute_max_r: n('Keep the hips in line'), glute_max_l: n('Keep the hips in line') };
  const k = m.exercise.kinematics; const lk = k.find((x) => x.measure.startsWith('Load')); if (lk) { lk.measure = 'Knee drive'; lk.norm = 'Knee comes in under the chest, hip flexed past 90 degrees, hips level (clinical opinion)'; lk.sources = []; }
  const tk = k.find((x) => x.measure === 'Tempo'); if (tk) tk.norm = 'About 2 s down, 1 s up, then about 1 s per knee drive (clinical opinion)';
});
if (!meta.exercise.sources.some((s) => /cogley/i.test(s.id))) for (const k of Object.keys(meta.exercise.muscleNotes)) meta.exercise.muscleNotes[k] = meta.exercise.muscleNotes[k].replace(' (Cogley 2005).', ' (clinical opinion).');
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const T = { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 4.0 };
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
// knee drive keys: released leg (weight 0), hip and knee flexed by channels; a slight hip pike (pelvis pitch) is not used
const HIPD = 80, KNEED = 125, PIKE = 8;
// hips rise a few cm while a knee drives (root solved so the planted foot and both hands keep their distances)
const W_T = L.fk(poses.top, F.contacts);
const lift = (p0, s, up) => { const o = s === 'r' ? 'l' : 'r', A = poses.top.ik[`leg_${o}`].target, Hd = poses.top.ik.arm_r.target;
  const dL = V.len(V.sub(W_T[`hip_${o}`].p, A)), dA = V.len(V.sub(W_T.shoulder_r.p, Hd)), y0 = W_T.pelvis.p[1];
  return L.solvePose(p0, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W[`hip_${o}`].p, A)) - dL) * 3, (V.len(V.sub(W.shoulder_r.p, Hd)) - dA) * 3, (W.pelvis.p[1] - (y0 + up)) * 1]], { iters: 300 }).pose; };
const drive = (s, f) => { const p = lift(clone(poses.top), s, PIKE * f); p.ik[`leg_${s}`] = Object.assign({}, p.ik[`leg_${s}`], { weight: 0 });
  p.ch[`hip_${s}`] = { flex: r1(p.ch[`hip_${s}`].flex + (HIPD - p.ch[`hip_${s}`].flex) * f), abd: p.ch[`hip_${s}`].abd, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(p.ch[`knee_${s}`].flex + (KNEED - p.ch[`knee_${s}`].flex) * f) }; p.ch[`ankle_${s}`] = { dorsi: r1(p.ch[`ankle_${s}`].dorsi * (1 - f) + 10 * f) }; return p; };
// the released foot leaves and lands at its planted spot: FK-fit the channels of the 'off' key to the planted target first
const fk0 = (s) => { const p = clone(poses.top); p.ik[`leg_${s}`] = Object.assign({}, p.ik[`leg_${s}`], { weight: 0 }); return p; };
for (const s of ['r', 'l']) { poses[`${s}0`] = fk0(s); poses[`${s}1`] = drive(s, 0.12); poses[`${s}2`] = drive(s, 0.55); poses[`${s}3`] = drive(s, 1); poses[`${s}4`] = drive(s, 1.03); }
// the planted top pose's leg channels as fitted by IK: copy them into the released keys so the hand-off is seamless
{ const W = L.fk(poses.top, F.contacts); for (const s of ['r', 'l']) { const q = H.fitLeg(clone(poses.top), s, F.contacts.find((c) => c.id === `leg_${s}`), poses.top.ik[`leg_${s}`].target, { handRot: F.contacts.find((c) => c.id === `leg_${s}`).handRot }); for (const k of [`${s}0`]) { poses[k].ch[`hip_${s}`] = clone(q.ch[`hip_${s}`]); poses[k].ch[`knee_${s}`] = clone(q.ch[`knee_${s}`]); poses[k].ch[`ankle_${s}`] = clone(q.ch[`ankle_${s}`]); } } }
const kfx = keyframes.filter((k) => k.t < 4.0 - 1e-6);
kfx.push({ t: 4.0, pose: 'top' }, { t: 4.08, pose: 'r0' }, { t: 4.3, pose: 'r1' }, { t: 4.5, pose: 'r2' }, { t: 4.7, pose: 'r3' }, { t: 4.82, pose: 'r4' }, { t: 4.95, pose: 'r2' }, { t: 5.1, pose: 'r1' }, { t: 5.15, pose: 'r0' }, { t: 5.2, pose: 'top' },
  { t: 5.28, pose: 'l0' }, { t: 5.5, pose: 'l1' }, { t: 5.7, pose: 'l2' }, { t: 5.9, pose: 'l3' }, { t: 6.02, pose: 'l4' }, { t: 6.15, pose: 'l2' }, { t: 6.3, pose: 'l1' }, { t: 6.35, pose: 'l0' }, { t: 6.4, pose: 'top' });
const ex = H.module_(meta, F.contacts, poses, kfx);
ex.checks.plantedContacts = ['arm_r', 'arm_l'];
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
let footSlide = 0, kneeLow = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 640; i++) { const t = (i / 640) * 6.4, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, ex.contacts);
  for (const s of ['r', 'l']) { const k = pz.ik[`leg_${s}`]; if ((k.weight ?? 1) >= 0.999) footSlide = Math.max(footSlide, V.len(V.sub(W[`ankle_${s}`].p, k.target))); else kneeLow = Math.min(kneeLow, H.bottomOf(W, `shank_${s}`), H.bottomOf(W, `foot_${s}`)); } } }
const d = (v) => `≈${Math.round(v)}°`, set = H.setKin(ex);
set('Elbow flexion', 'setup', `${d(top.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Elbow tuck', 'setup', `${d(top.flare)} (arms near vertical)`); set('Elbow tuck', 'peak', d(bot.flare));
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(top.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; trunk-to-leg bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)} above horizontal; bend ${bot.bend.toFixed(1)}°`);
set('Wrist extension', 'setup', d(top.wristExt)); set('Wrist extension', 'peak', `${d(bot.wristExt)} at the bottom`);
set('Knee drive', 'setup', 'Both feet planted in the plank'); set('Knee drive', 'peak', `Hip ${d(poses.r3.ch.hip_r.flex)}, knee ${d(poses.r3.ch.knee_r.flex)}; hips rise ${PIKE} cm; the driving foot clears the floor`);
set('Tempo', 'setup', 'Top 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, then 1.2 s per knee drive');

const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) };
console.log(`Push-up with Knee Drive: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} footSlide ${r1(footSlide)} kneeLow ${r1(kneeLow)}`);
if (sw.arm > 0.05 || footSlide > 0.05) { console.error('FAIL push-up-with-knee-drive: planted contact slides'); process.exitCode = 1; }
if (kneeLow < -0.5) { console.error('FAIL push-up-with-knee-drive: floor'); process.exitCode = 1; }
