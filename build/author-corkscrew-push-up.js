// Corkscrew Push up: a push-up,
// then at the top the right knee drives under the body and across toward the left elbow while the hips and trunk twist
// (corkscrew), and returns; next rep the left knee goes across. High plank on the balls of the feet, hands a little wider
// than the shoulders. Push-up keys from push.js makePush (palms and the support foot planted); the knee drive solves the
// hip channels for a knee point under the chest toward the opposite elbow (as author-spider-crawl-push-up.js), with
// thoracic rotation; the left rep is the exact mirror of the right.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b7-25');
const X = require('./families/b6-14');
const F = require('./families/b7-22');
const { makePush } = require('./families/push');

const ID = 'corkscrew-push-up';
const meta = F.meta({
  id: ID, name: 'Corkscrew Push up', url: '',
  aliases: ['Corkscrew push-up', 'Push-up with cross-body knee drive', 'Twisting knee push-up'], bodyPart: 'Waist (obliques, abdominals) and chest', secondary: ['Chest', 'Triceps', 'Hip flexors'],
  equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (push-up with a rotational knee drive)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: [...F.both('obliques', 'pec', 'triceps'), 'core'], synergist: F.both('hip_flexors', 'ant_deltoid', 'serratus'), stabilizer: F.both('glute_med', 'glute_max', 'quads'), lengthened: [] },
  notes: Object.assign({ core: 'Curls the pelvis under as the knee drives across (clinical opinion).' }, F.notes2({ obliques: 'Twist the hips and trunk as the knee crosses (clinical opinion).', pec: 'Lowers and presses the body (Kim 2016).', triceps: 'Straighten the elbows.', hip_flexors: 'Drive the knee under the body (clinical opinion).', ant_deltoid: 'Helps press.', serratus: 'Keeps the shoulder blades on the ribs.', glute_med: 'Steadies the pelvis on the support leg (clinical opinion).', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the support leg straight.' })),
  breathing: { pattern: 'Breathe in as you lower, out as you press and drive the knee across.', cadence: 'About 1.2 s down, 0.9 s up, 1.2 s knee drive' },
  rx: { sets: '3', reps: '6-10 each side', tempo: '1.2-0-1-knee', rest: '60-90 s', load: 'Bodyweight', progression: 'Slower knee drive with a pause' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.4, cue: 'High plank, hands a little wider than the shoulders, body in one line.', w: 0.4 },
    { id: 'pushR', label: 'Push-up', end: 2.5, breath: 'inhale', cue: 'Lower the chest close to the floor and press up.', w: 0.9 },
    { id: 'kneeR', label: 'Right knee across', end: 3.8, breath: 'exhale', cue: 'Drive the right knee under the body toward the left elbow, twisting the hips; return.', w: 1 },
    { id: 'pushL', label: 'Push-up', end: 5.9, breath: 'inhale', cue: 'Push-up again.', w: 0.9 },
    { id: 'kneeL', label: 'Left knee across', end: 7.2, breath: 'exhale', cue: 'Left knee toward the right elbow; return.', w: 1 },
    { id: 'reset', label: 'Top', end: 7.6, cue: 'Plank; go again.', w: 0.4 },
  ],
  mistakes: [['Hips piking high', 'Keep the hips low; twist, do not pike.'], ['Dragging the foot', 'Lift the foot clear as the knee drives.'], ['Half-depth push-up', 'Lower until the chest is close to the floor.'], ['Shoulders drifting past the hands', 'Keep the shoulders over the hands as the hips turn.']],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight at the top, about 90 degrees or more at the bottom (clinical opinion)', []], ['Knee drive', 'Knee under the body toward the opposite elbow, hips twisting (from the exercise name)', []], ['Body line', 'Head, trunk and support leg in one line in the push-up (clinical opinion)', []], ['Tempo', 'About 2 s per push-up, 1.3 s per knee drive (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Wrist pain: use push-up handles or fists.', 'Low-back pain with the twist: smaller knee drive (clinical opinion).'] }, { modify: ['Knee drive straight forward (mountain climber).'], regressions: ['Push-up plus cross-body mountain climbers.'], progressions: ['Knee drive at the bottom of the push-up.'] }),
  act: F.act2({ obliques: [0.15, 0.6], pec: [0.15, 0.75], triceps: [0.15, 0.7], core: [0.3, 0.6], hip_flexors: [0.1, 0.5], ant_deltoid: [0.15, 0.55], serratus: [0.15, 0.4], glute_med: [0.15, 0.35], glute_max: [0.15, 0.3], quads: [0.15, 0.25] }),
  cite: ['kim2016'],
  guides: [],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const HAND_X = 46, BOT = +(process.env.BOT || 13);
const P = makePush({ handY: 0, handZ: 25, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const top = P.key(HAND_X, { armD: L.reach(8), u: 0 }).pose, bot = P.key(HAND_X, { chestY: BOT, u: 1 }).pose;
const cTop = P.chestMinY(L.fk(top, P.contacts));
const h0 = top.ch.hip_r, k0 = top.ch.knee_r.flex, a0 = top.ch.ankle_r.dorsi;
const TOP = { flex: +(process.env.KF || 112), abd: +(process.env.KA || 40), rot: +(process.env.KR || 18), knee: 128, dorsi: -25 };
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// depth u (0 top, 1 bottom) with the right leg drawn by f (0 planted, 1 knee beside the elbow): the knee target moves
// from its plank spot toward a point just behind and outside the right elbow, at least hip height minus KDROP; the hip
// channels are solved (inside the rig limits) for it, the knee folds and the foot points back
const KDROP = +(process.env.KDROP || 12), KBACK = +(process.env.KBACK || 30), KOUT = +(process.env.KOUT || 12);
const lim = (q) => { const l = L.rig.byId.hip_r.limits; return ['flex', 'abd', 'rot'].map((c) => (Math.max(0, l[c][0] + 1 - q.ch.hip_r[c]) + Math.max(0, q.ch.hip_r[c] - l[c][1] + 1)) * 8); };
function key(u, f) {
  const q = u <= 0 ? clone(top) : u >= 1 ? clone(bot) : P.key(HAND_X, { chestY: cTop + (BOT - cTop) * u, u }).pose;
  if (f > 0) {
    const fk1 = sm(f / 0.5), W = L.fk(q, P.contacts), K0 = W.knee_r.p;
    const E = W.elbow_l.p, T = [E[0] - KBACK, Math.max(+(process.env.KMINY || 18), W.hip_r.p[1] - KDROP), E[2] + KOUT];
    const tgt = V.add(V.add(K0, V.scale(V.sub(T, K0), sm(f))), [0, 6 * Math.sin(Math.PI * Math.min(1, f)), 0]);
    q.ch.knee_r = { flex: r1(q.ch.knee_r.flex + (TOP.knee - q.ch.knee_r.flex) * fk1) }; q.ch.ankle_r = { dorsi: r1(q.ch.ankle_r.dorsi + (TOP.dorsi - q.ch.ankle_r.dorsi) * fk1) };
    q.ik.leg_r.weight = 0;
    const LB = +(process.env.LB || 16) * sm(f);
    for (const [j, w] of [['spine_l5', 0.2], ['spine_t12', 0.45], ['spine_t6', 0.35]]) q.ch[j] = Object.assign({ latFlex: 0 }, q.ch[j], { rot: r1(Math.max(-24, Math.min(24, LB * w * (j === 'spine_l5' ? 0.25 : 1)))), flex: r1((q.ch[j].flex || 0) + 6 * sm(f)) });
    q.ch.hip_r = { flex: r1(q.ch.hip_r.flex + 70 * sm(f)), abd: r1(q.ch.hip_r.abd + 40 * sm(f)), rot: r1(q.ch.hip_r.rot + (TOP.rot - q.ch.hip_r.rot) * sm(f)) };
    const so = L.solvePose(q, ['ch.hip_r.flex', 'ch.hip_r.abd'], [(Wq) => V.sub(Wq.knee_r.p, tgt).map((v) => v * 2), (Wq, qq) => lim(qq), (Wq) => [Math.min(0, H.bottomOf(Wq, 'foot_r') - 3) * 3, Math.min(0, H.bottomOf(Wq, 'thigh_r') - 1.5) * 30, Math.min(0, H.bottomOf(Wq, 'shank_r') - 1.5) * 30]], { iters: 300 });
    for (const c of ['flex', 'abd', 'rot']) q.ch.hip_r[c] = r1(so.pose.ch.hip_r[c]);
    if (process.env.DBG) console.log('key', u.toFixed(2), f.toFixed(2), so.cost.toFixed(2), JSON.stringify(q.ch.hip_r), tgt.map(r1), K0.map(r1));
  }
  return q;
}
const ease = (x) => x * x * (3 - 2 * x);
const poses = { top };
const N = 4, seqR = [];
for (let i = 1; i < N; i++) { const n = `d${i}`; poses[n] = key(ease(i / N), 0); }
poses.bot = key(1, 0); poses.botH = P.key(HAND_X, { chestY: BOT + 0.4, u: 1 }).pose;
// push-up 0.4..2.5, knee drive 2.5..3.8
const push = (t0) => [['top', t0], ['d1', t0 + 0.3], ['d2', t0 + 0.6], ['d3', t0 + 0.9], ['bot', t0 + 1.15], ['botH', t0 + 1.25], ['bot', t0 + 1.35], ['d3', t0 + 1.55], ['d2', t0 + 1.75], ['d1', t0 + 1.95], ['top', t0 + 2.1]];
const dr = [[0.06, 'k0'], [0.25, 'k1'], [0.42, 'k2'], [0.6, 'k3'], [0.72, 'k3H'], [0.82, 'k2'], [0.93, 'k1'], [0.98, 'k0']];
poses.k0 = key(0, 0.05); poses.k1 = key(0, 0.35); poses.k2 = key(0, 0.7); poses.k3 = key(0, 1); poses.k3H = key(0, 1.02);
for (const n of ['k0', 'k1', 'k2', 'k3', 'k3H']) poses[`${n}L`] = S.mirrorPose(poses[n]);
const kfl = [['top', 0], ...push(0.4), ...dr.map(([f, n]) => [n, 2.5 + 1.3 * f]), ...push(3.8).slice(1), ...dr.map(([f, n]) => [`${n}L`, 5.9 + 1.3 * f]), ['top', 7.2], ['top', 7.6]];
const ex = H.module_(meta, P.contacts, poses, F.kf(kfl));
let legMin = 1e9, legBody = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz) => {
  for (const s of ['r', 'l']) { if (pz.ik[`leg_${s}`].weight > 0.999 || pz.ch[`knee_${s}`].flex < k0 + 10) continue; legMin = Math.min(legMin, ...[`foot_${s}`, `shank_${s}`, `calf_${s}`].filter((id) => L.rig.shapes.some((x) => x.id === id)).map((id) => H.bottomOf(W, id)));
    for (const a of [`knee_${s}`, `ankle_${s}`]) for (const b of [`elbow_${s === 'r' ? 'l' : 'r'}`, `wrist_${s === 'r' ? 'l' : 'r'}`, `wrist_${s}`]) legBody = Math.min(legBody, V.len(V.sub(W[a].p, W[b].p))); } } });
const sw = P.sweep(ex);
const st = P.stats(top), sb = P.stats(bot), Wb = L.fk(poses.botH, P.contacts);
const set = H.setKin(ex);
set('Hand width', 'setup', `Wrists ${2 * P.handZ} cm apart (shoulder joints ${Math.round(st.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `${F.deg(st.elbow)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${F.deg(sb.elbow)} at the bottom (chest ${BOT} cm above the floor)`);
set('Knee drive', 'setup', `Hip ${F.deg(h0.flex)} (plank)`); set('Knee drive', 'peak', `Hip ${F.deg(poses.k3H.ch.hip_r.flex)}, adduction ${F.deg(-poses.k3H.ch.hip_r.abd)}; knee ${r1(V.len(V.sub(Wb.knee_r.p, Wb.elbow_l.p)))} cm from the opposite elbow, thoracic twist ${r1(poses.k3H.ch.spine_t12.rot + poses.k3H.ch.spine_t6.rot)}°`);
set('Body line', 'setup', `Trunk ${F.deg(st.bodyAng)} above horizontal`); set('Body line', 'peak', `Trunk ${F.deg(sb.bodyAng)} at the bottom`);
set('Tempo', 'setup', 'Plank 0.4 s'); set('Tempo', 'peak', 'About 2.1 s per push-up, 1.3 s per knee drive');
const pk = X.fitMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} sweep ${JSON.stringify(sw)} legMin ${r1(legMin)} legBody ${r1(legBody)} peak ${r1(pk)}`);
F.gate(ID, [rep.slide > 0.05 && 'hands slide', sw.floor < -0.5 && `below the floor ${JSON.stringify(sw.floorAt)}`, legMin < 0 && `moving leg through the floor ${r1(legMin)}`, legBody < 5 && `leg into the arm ${r1(legBody)}`, F.limits(ex.poses).length && `limits ${F.limits(ex.poses).slice(0, 4)}`]);
