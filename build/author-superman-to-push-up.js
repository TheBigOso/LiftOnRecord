// Superman to Push-up: prone on a
// mat, arms straight overhead. Superman: lift the arms, chest and legs, hold, lower. Then sweep the arms out and down so the
// palms land beside the lower chest and tuck the toes, push up from the mat to a straight-arm plank, lower the chest back
// to the mat, and sweep the arms back overhead (feet untuck) for the next superman. Bilateral.
// Prone and superman poses copied from author-superman.js (prone family); the push-up from the mat is the b4-floorpush
// solver as in author-lay-down-push-up.js (palms and balls of the feet planted, contacts at weight 1). At the hand-over keys
// on the mat the arm and leg channels are fitted to the planted IK, so the contacts switch on and off without a jump.
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const F = require('./families/b7-29');
const BF = require('./families/b4-floorpush');
const H = F.H, r1 = F.r1;
const meta = F.meta({
  id: 'superman-to-push-up', name: 'Superman to Push-up', url: '',
  aliases: ['Superman push-up combo', 'Prone superman into push-up', 'Back extension to push-up'],
  bodyPart: 'Hips (glutes)', secondary: ['Lower back (erector spinae)', 'Chest', 'Upper arms (triceps)', 'Shoulders', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (back extension plus push-up)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['spinal_extensors*', 'glute_max*', 'pec*', 'triceps*'], synergist: ['hamstrings*', 'ant_deltoid*', 'rhomboids_midtrap*', 'serratus*'], stabilizer: ['core', 'quads*', 'upper_traps*'] },
  notes: { 'spinal_extensors*': 'Lift the chest in the superman (Kim 2014) and hold the body straight in the push-up.', 'glute_max*': 'Lift the straight legs in the superman and keep the hips in line in the plank.', 'pec*': 'Press the body up from the mat (Marcolin 2015 on push-up muscle activity).', 'triceps*': 'Straighten the elbows in the press.', 'hamstrings*': 'Assist the leg lift.', 'ant_deltoid*': 'Press with the chest.', 'rhomboids_midtrap*': 'Hold the shoulder blades back with the arms overhead.', 'serratus*': 'Spread the shoulder blades at the top of the push-up.', core: 'Holds the plank line from heels to head.', 'quads*': 'Keep the knees straight.', 'upper_traps*': 'Lift the arms overhead.' },
  breathing: ['Breathe out on the superman lift and on the press; breathe in as you lower each time.', 'About 1 s up and down for the superman, 1.5 s up and down for the push-up'],
  rx: ['2-3', '6-10 combos', '1-1-1 superman, 1.5-0.4-1.4 push-up', '2-3 times a week', 'Longer superman holds, then hands-release push-ups between'],
  phases: [['setup', 'Lie prone', 0, 0.6, 'natural', 0.15, 'Lie face down, arms straight overhead, legs long, forehead toward the mat.'],
    ['superman', 'Superman', 0.6, 2.4, 'exhale', 0.85, 'Lift the arms, chest and legs a few centimetres off the mat; hold briefly.'],
    ['hands', 'Hands under', 2.4, 4.1, 'inhale', 0.5, 'Still lifted, sweep the arms out to the sides and down, palms landing beside the lower chest as the chest lowers; tuck the toes.'],
    ['press', 'Push up', 4.1, 5.6, 'exhale', 1, 'Press the whole body up to straight arms, heels to head in one line.'],
    ['down', 'Lower', 5.6, 7.4, 'inhale', 0.6, 'Lower as one piece until the chest rests on the mat.'],
    ['reset', 'Arms overhead', 7.4, 9.8, 'natural', 0.4, 'Lift the chest, sweep the arms back out and overhead and point the toes; lower and repeat.']],
  mistakes: [['Cranking the neck in the superman', 'Eyes on the mat, neck long.'], ['Hips sagging or piking in the push-up', 'Brace and move as one piece.'], ['Flaring the elbows wide', 'Keep them about 30-45 degrees from the body.']],
  kin: [['Spine extension', 'Small superman lift, chest a few cm off the mat (clinical opinion; prone extension, Kim 2014)', ['kim2014']], ['Elbow flexion', 'Push-up from the chest on the mat to straight arms (clinical opinion; Marcolin 2015)', ['marcolin2015']], ['Body line', 'Heels to head in one line in the plank (clinical opinion)'], ['Tempo', 'Controlled; about 1 s per superman move and 1.5 s per push-up move (clinical opinion)']],
  sources: ['kim2014', 'marcolin2015'],
  safety: { cautions: ['Low back pain: keep the superman lift small.', 'Wrist discomfort: push-up handles or fists.'], modify: ['Push up from the knees.'], regressions: ['Superman and knee push-up separately.'], progressions: ['Hand-release push-up.', 'Longer superman hold.'] },
  camera: 'side', props: [F.MAT(10, 210, 80)],
});
const r3 = (v) => Math.round(v * 1000) / 1000;
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const sym = (p, j, v) => { p.ch[`${j}_r`] = clone(v); p.ch[`${j}_l`] = clone(v); };
const lowest = (W, ids) => Math.min(...ids.map((id) => P.bottomOf(W, id)));
let ANKLE = -62;
const ARM = ['upperarm_r', 'forearm_r', 'hand_r', 'thumb_r'], LEG = ['foot_r', 'shank_r', 'calf_r'], CHEST = ['chest', 'pecs_r', 'ribcage'];

/* ---------- Lying prone: head toward +X, face down, arms overhead, tops of the feet on the mat ---------- */
function prone({ spine = [0, 0, 0], hipExt = 0, neck = -12, armUp = 0, sc = [0, 6] } = {}) {
  const p = { root: { pos: [0, 12, 0], rot: { pitch: -90 } }, ch: {
    spine_l5: { ...z0(), flex: spine[0] }, spine_t12: { ...z0(), flex: spine[1] }, spine_t6: { ...z0(), flex: spine[2] },
    neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 } } };
  sym(p, 'hip', { flex: -hipExt, abd: 3, rot: 0 }); sym(p, 'knee', { flex: 2 }); sym(p, 'ankle', { dorsi: ANKLE });
  sym(p, 'sc', { protract: sc[0], elevate: sc[1] }); sym(p, 'elbow', { flex: 6 });
  P.head(p, neck);
  return p;
}
// Shoulder elevation (arms overhead in the flexion plane, slightly wide) so the hands hang `armUp` cm above the mat;
// palms face down. The root is set first so the pelvis / lower abdomen touch the mat.
// Rest: root height and pitch plus hip angle so the chest, the front of the thighs and the tops of the feet all rest on
// the mat (nothing below it).
const BODY = ['chest', 'pecs_r', 'ribcage', 'abdomen', 'pelvis'], THIGH = ['thigh_r', 'quad_r', 'shank_r'];
// The arms are placed afterwards (finishPose), so they do not hold the body off the mat here.
const NOT_ARMS = L.rig.shapes.map((x) => x.id).filter((id) => !/^(deltoid|upperarm|biceps|forearm|hand|thumb)_/.test(id));
function lie(p) {
  // the knees may soften a little so the plantarflexed feet (ankle range ends at -75) let the chest and pelvis reach the mat
  const s = L.solvePose(p, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.ankle_r.dorsi', 'ch.knee_r.flex'], [
    (W) => [lowest(W, BODY) * 3, lowest(W, THIGH) * 2, lowest(W, ['foot_r']) * 1, Math.min(0, lowest(W, ['foot_r']) + 0.1) * 8, Math.min(0, lowest(W, NOT_ARMS)) * 6],
    (W, q) => [Math.min(0, q.ch.ankle_r.dorsi + 73) * 5, (q.ch.knee_r.flex - 2) * 0.05, Math.min(0, q.ch.knee_r.flex) * 5, Math.max(0, q.ch.hip_r.flex - 3) * 5],
  ]);
  sym(s.pose, 'hip', s.pose.ch.hip_r); sym(s.pose, 'ankle', s.pose.ch.ankle_r); sym(s.pose, 'knee', s.pose.ch.knee_r);
  return s.pose;
}
function finishPose(p, { handsY = 0, ground = true }) {
  if (ground) { const W = L.fk(p); p.root.pos[1] = r3(p.root.pos[1] - Math.min(lowest(W, BODY), lowest(W, THIGH))); }
  const s = L.solvePose(p, ['ch.shoulder_r.elev', 'ch.wrist_r.pron'], [
    (W) => [(P.bottomOf(W, 'hand_r') - handsY) * 3],
    // palm faces the floor: hand-local +X (palm side) points down
    (W) => [(Q.rot(W.wrist_r.q, [1, 0, 0])[1] + 1) * 6],
  ]);
  const q = s.pose; q.ch.shoulder_r = { plane: 80, elev: q.ch.shoulder_r.elev, axial: 0 }; q.ch.wrist_r = { pron: q.ch.wrist_r.pron, flex: 0, dev: 0 };
  sym(q, 'shoulder', q.ch.shoulder_r); sym(q, 'wrist', q.ch.wrist_r);
  return q;
}
const seed = (p) => { p.ch.shoulder_r = { plane: 80, elev: 165, axial: 0 }; p.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; return p; };
const lying = lie(seed(prone({ neck: -10 })));
const PITCH = lying.root.rot.pitch, HIP0 = -lying.ch.hip_r.flex; ANKLE = lying.ch.ankle_r.dorsi;
const rest = finishPose(lying, { handsY: 0, ground: false });
// Lift: thoracic and lumbar extension raise the chest, hip extension raises the straight legs, the arms lift with the
// chest plus a little more shoulder elevation; the neck stays long (eyes on the mat).
function lifted(f, extra = 0) {
  const p = seed(prone({ spine: [-8 * f - extra, -7 * f - extra, -5 * f], hipExt: HIP0 + 15 * f + extra, neck: -10 + 4 * f, sc: [-4 * f, 6] }));
  p.root = clone(rest.root);   // the pelvis is the pivot: it stays exactly where it rests on the mat
  return finishPose(p, { handsY: 13 * f + extra, ground: false });
}
const sRest = rest, sUp = lifted(0.5), sPeak = lifted(1), sHold = lifted(1, 0.6);
// push-up from the mat (as author-lay-down-push-up.js)
const HAND_X = 42, HAND_Z = 29, REST_CHEST = 0.4, NECK_DOWN = -30;
const PF = BF.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.6] });
const contacts = PF.contacts;
const top = PF.topKey(HAND_X, { topElbow: 8 }).pose, cTop = PF.chestMinY(L.fk(top, contacts));
const at = (u, neckU = u) => PF.key(HAND_X, { chestY: cTop + (REST_CHEST - cTop) * u, u: Math.min(1, u), neck: NECK_DOWN * neckU }).pose;
// hand-over: channels fitted to the planted IK on the mat
const mat0 = at(1, 1);
let fit = clone(mat0);
const AG = (s) => [{ [`shoulder_${s}`]: { plane: 40, elev: 40, axial: 0 }, [`elbow_${s}`]: { flex: 120 }, [`wrist_${s}`]: { pron: 0, flex: -70, dev: 0 } }, { [`shoulder_${s}`]: { plane: 20, elev: 60, axial: 40 }, [`elbow_${s}`]: { flex: 130 }, [`wrist_${s}`]: { pron: 60, flex: -70, dev: 0 } }];
for (const s of ['r', 'l']) { const c = contacts.find((x) => x.id === `arm_${s}`); fit = H.fitArm(fit, s, c, V.add(mat0.ik[`arm_${s}`].target, [0, 0.7, 0]), AG(s)); delete fit.__cost; }
for (const s of ['r', 'l']) { const c = contacts.find((x) => x.id === `leg_${s}`); fit = H.fitLeg(fit, s, c, mat0.ik[`leg_${s}`].target, { handRot: c.handRot }); }
const matIK = clone(fit), matFK = clone(fit); for (const k in matFK.ik) matFK.ik[k].weight = 0;
// hands hovering just above their spots, about to land (arms only; body already on the mat)
let hover = clone(matFK);
for (const s of ['r', 'l']) { const c = contacts.find((x) => x.id === `arm_${s}`), t = V.add(mat0.ik[`arm_${s}`].target, [2, 10, s === 'r' ? 5 : -5]); hover = H.fitArm(hover, s, c, t, AG(s)); delete hover.__cost; }
hover.ik = clone(matFK.ik);
// superman poses carry the contacts at weight 0 (same targets) so every key has the same IK set
const withIK = (p) => { const q = clone(p); q.ik = {}; for (const k in matIK.ik) q.ik[k] = { target: matIK.ik[k].target.slice(), weight: 0 }; return q; };
// arm sweep with the chest still lifted (hands stay off the mat): overhead -> forward-out -> out to the sides (T)
const sweep = (plane, elev, flex, ank = 0) => { const q = lifted(1); for (const sd of ['r', 'l']) { q.ch[`shoulder_${sd}`] = { plane, elev, axial: 0 }; q.ch[`elbow_${sd}`] = { flex }; q.ch[`wrist_${sd}`] = { pron: 90, flex: 0, dev: 0 }; q.ch[`ankle_${sd}`] = { dorsi: r1(sPeak.ch[`ankle_${sd}`].dorsi + (fit.ch[`ankle_${sd}`].dorsi - sPeak.ch[`ankle_${sd}`].dorsi) * ank) }; } return q; };
const s1 = sweep(55, 158, 8, 0.2), s2 = sweep(15, 135, 10, 0.5), mid = sweep(-14, 100, 15, 0.9);
const poses = { sRest: withIK(sRest), sUp: withIK(sUp), sPeak: withIK(sPeak), sHold: withIK(sHold), s1: withIK(s1), s2: withIK(s2), mid: withIK(mid), hover, matFK, matIK, top };
const NU = 5;
for (let i = 1; i < NU; i++) { const u = 1 - F.X.ease(i / NU); poses[`up${i}`] = at(u, Math.pow(u, 0.7)); }
const ND = 6;
for (let i = 1; i < ND; i++) { const u = F.X.ease(i / ND); poses[`dn${i}`] = at(u, Math.pow(i / ND, 1.5)); }
const kf = [['sRest', 0], ['sRest', 0.6], ['sUp', 1.1], ['sPeak', 1.6], ['sHold', 2.3], ['s1', 2.65], ['s2', 2.95], ['mid', 3.3], ['hover', 3.75], ['matFK', 4.0], ['matIK', 4.1]];
for (let i = 1; i < NU; i++) kf.push([`up${i}`, 4.1 + (1.5 * i) / NU]);
kf.push(['top', 5.6], ['top', 6.0]);
for (let i = 1; i < ND; i++) kf.push([`dn${i}`, 6.0 + (1.4 * i) / ND]);
kf.push(['matIK', 7.4], ['matFK', 7.5], ['hover', 7.75], ['mid', 8.1], ['s2', 8.45], ['s1', 8.75], ['sPeak', 9.0], ['sUp', 9.25], ['sRest', 9.5], ['sRest', 9.8]);
const ex = F.H.module_(meta, contacts, poses, F.keys(kf));
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
const rep = F.CA.scan(ex);
const W1 = L.fk(sPeak), st = PF.stats(top), sb = PF.stats(matIK);
const set = F.H.setKin(ex), cm = (v) => `${Math.round(v)} cm`;
set('Spine extension', 'setup', 'On the mat, arms overhead'); set('Spine extension', 'peak', `Chest ${cm(lowest(W1, CHEST))}, hands ${cm(lowest(W1, ['hand_r']))}, feet ${cm(lowest(W1, LEG))} off the mat`);
set('Elbow flexion', 'setup', `≈${Math.round(sb.elbow)}° with the chest on the mat`); set('Elbow flexion', 'peak', `≈${Math.round(st.elbow)}° (straight arms at the top)`);
set('Body line', 'setup', 'Lying'); set('Body line', 'peak', `Trunk ${Math.round(st.bodyAng)}° above level, trunk-to-leg bend ${st.bend.toFixed(1)}°`);
set('Tempo', 'setup', 'Lie 0.6 s'); set('Tempo', 'peak', '1 s up, 0.7 s hold, 1.8 s sweep the arms under; 1.5 s press, 0.4 s top, 1.4 s down; 2.4 s arms back overhead and lower');
F.finish(ex, rep, { measure: 'trunkFlexion' });
console.log('  slide arms/legs by verify-style scan', JSON.stringify(PF.sweep(ex)));
