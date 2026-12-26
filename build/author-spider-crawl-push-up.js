// Spider Crawl Push-up:
// high plank on the balls of the feet, hands a little wider than the shoulders. As the
// chest lowers, the right foot lifts and the right knee is drawn forward and out toward the right elbow (the crawling
// spider leg); press up as the leg returns to the plank; repeat with the left knee. Push-up keys from push.js makePush
// (palms and the support foot planted); the knee drive is the spider-plank leg path of b7-27 spiderPlank, scaled with the
// depth; the left rep is the exact mirror of the right.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b7-25');
const X = require('./families/b6-14');
const F = require('./families/b7-22');
const { makePush } = require('./families/push');

const ID = 'spider-crawl-push-up';
const meta = F.meta({
  id: ID, name: 'Spider Crawl Push-up', url: '',
  aliases: ['Spiderman push-up', 'Spider-man push-up', 'Knee-to-elbow push-up'], bodyPart: 'Hips (hip flexors, obliques) and chest', secondary: ['Chest', 'Triceps', 'Core (obliques)'],
  equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (push-up with hip flexion and abduction)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: [...F.both('pec', 'triceps', 'hip_flexors', 'obliques')], synergist: [...F.both('ant_deltoid', 'serratus'), 'core'], stabilizer: F.both('glute_med', 'glute_max', 'quads'), lengthened: [] },
  notes: Object.assign({ core: 'Holds the body in one line on three points (clinical opinion).' }, F.notes2({ pec: 'Lowers and presses the body (Kim 2016).', triceps: 'Straighten the elbows.', hip_flexors: 'Draw the knee forward toward the elbow (clinical opinion).', obliques: 'Side-bend the trunk toward the knee and resist rotation (clinical opinion).', ant_deltoid: 'Helps press.', serratus: 'Keeps the shoulder blades on the ribs.', glute_med: 'Steadies the pelvis on the support leg (clinical opinion).', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the support leg straight.' })),
  breathing: { pattern: 'Breathe in as you lower and draw the knee in, breathe out as you press up.', cadence: 'About 1.5 s down, 1.1 s up' },
  rx: { sets: '3', reps: '6-10 each side', tempo: '1.5-0-1-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Pause at the bottom with the knee at the elbow' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.5, cue: 'High plank, hands a little wider than the shoulders, body in one line.', w: 0.4 },
    { id: 'lowerR', label: 'Lower, right knee in', end: 2.0, breath: 'inhale', cue: 'Lower the chest and draw the right knee forward toward the right elbow.', w: 0.9 },
    { id: 'pressR', label: 'Press up', end: 3.2, breath: 'exhale', cue: 'Press up and return the foot to the plank.', w: 0.9 },
    { id: 'lowerL', label: 'Lower, left knee in', end: 4.7, breath: 'inhale', cue: 'Lower again with the left knee to the left elbow.', w: 0.9 },
    { id: 'pressL', label: 'Press up', end: 5.9, breath: 'exhale', cue: 'Press up, foot back.', w: 0.9 },
    { id: 'reset', label: 'Top', end: 6.3, cue: 'Plank; go again.', w: 0.4 },
  ],
  mistakes: [['Hips piking or twisting as the knee comes in', 'Keep the hips low and square; the knee moves under control.'], ['Dragging the foot', 'Lift the foot clear of the floor.'], ['Half-depth push-up', 'Lower until the chest is close to the floor.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight at the top, about 90 degrees or more at the bottom (clinical opinion)', []], ['Knee drive', 'Knee drawn forward and out toward the elbow at the bottom (from the exercise name)', []], ['Body line', 'Head, trunk and support leg in one line (clinical opinion)', []], ['Tempo', 'About 1.5 s down, 1.1 s up (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Wrist pain: use push-up handles or fists.', 'Groin or hip pain: smaller knee drive (clinical opinion).'] }, { modify: ['Push-up with the knee drive at the top only (spider plank).'], regressions: ['Push-up.', 'Spider plank.'], progressions: ['Spider crawl (travelling forward).'] }),
  act: F.act2({ pec: [0.15, 0.75], triceps: [0.15, 0.7], hip_flexors: [0.1, 0.5], obliques: [0.15, 0.45], ant_deltoid: [0.15, 0.55], serratus: [0.15, 0.4], core: [0.3, 0.5], glute_med: [0.15, 0.35], glute_max: [0.15, 0.3], quads: [0.15, 0.25] }),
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
const KDROP = +(process.env.KDROP || 4), KBACK = +(process.env.KBACK || 26), KOUT = +(process.env.KOUT || 14);
const lim = (q) => { const l = L.rig.byId.hip_r.limits; return ['flex', 'abd', 'rot'].map((c) => (Math.max(0, l[c][0] + 1 - q.ch.hip_r[c]) + Math.max(0, q.ch.hip_r[c] - l[c][1] + 1)) * 8); };
function key(u, f) {
  const q = u <= 0 ? clone(top) : u >= 1 ? clone(bot) : P.key(HAND_X, { chestY: cTop + (BOT - cTop) * u, u }).pose;
  if (f > 0) {
    const fk1 = sm(f / 0.5), W = L.fk(q, P.contacts), K0 = W.knee_r.p;
    const E = W.elbow_r.p, T = [E[0] - KBACK, Math.max(E[1], W.hip_r.p[1] - KDROP), E[2] + KOUT];
    const tgt = V.add(V.add(K0, V.scale(V.sub(T, K0), sm(f))), [0, 6 * Math.sin(Math.PI * Math.min(1, f)), 0]);
    q.ch.knee_r = { flex: r1(q.ch.knee_r.flex + (TOP.knee - q.ch.knee_r.flex) * fk1) }; q.ch.ankle_r = { dorsi: r1(q.ch.ankle_r.dorsi + (TOP.dorsi - q.ch.ankle_r.dorsi) * fk1) };
    q.ik.leg_r.weight = 0;
    const LB = +(process.env.LB || 24) * sm(f);
    for (const [j, w] of [['spine_l5', 0.4], ['spine_t12', 0.35], ['spine_t6', 0.25]]) q.ch[j] = Object.assign({ rot: 0, flex: 0 }, q.ch[j], { latFlex: r1(LB * w) });
    q.ch.hip_r = { flex: r1(q.ch.hip_r.flex + 70 * sm(f)), abd: r1(q.ch.hip_r.abd + 40 * sm(f)), rot: r1(q.ch.hip_r.rot + (TOP.rot - q.ch.hip_r.rot) * sm(f)) };
    const so = L.solvePose(q, ['ch.hip_r.flex', 'ch.hip_r.abd'], [(Wq) => V.sub(Wq.knee_r.p, tgt).map((v) => v * 2), (Wq, qq) => lim(qq), (Wq) => [Math.min(0, H.bottomOf(Wq, 'foot_r') - 3) * 3, Math.min(0, H.bottomOf(Wq, 'thigh_r') - 1.5) * 30, Math.min(0, H.bottomOf(Wq, 'shank_r') - 1.5) * 30]], { iters: 300 });
    for (const c of ['flex', 'abd', 'rot']) q.ch.hip_r[c] = r1(so.pose.ch.hip_r[c]);
    if (process.env.DBG) console.log('key', u.toFixed(2), f.toFixed(2), so.cost.toFixed(2), JSON.stringify(q.ch.hip_r), tgt.map(r1), K0.map(r1));
  }
  return q;
}
const ease = (x) => x * x * (3 - 2 * x);
const poses = { top };
const seqR = [];
const N = 5;
for (let i = 1; i <= N; i++) { const u = ease(i / N), n = `dR${i}`; poses[n] = key(u, Math.min(1, (i / N) * 1.1)); seqR.push([n, 0.5 + 1.5 * i / N]); }
poses.botH = key(1, 1.02); seqR.push(['botH', 2.2]);
for (let i = N - 1; i >= 1; i--) { const u = ease(i / N), n = `uR${i}`; poses[n] = key(u, i / N * 0.95); seqR.push([n, 2.2 + 1.0 * (N - i) / N]); }
poses.near = key(0, 0.04); seqR.push(['near', 3.12]);
for (const n of Object.keys(poses)) if (n !== 'top') poses[`${n}L`] = S.mirrorPose(poses[n]);
X.wrapPoses ? X.wrapPoses(poses) : null;
const kfl = [['top', 0], ['top', 0.5], ...seqR, ['top', 3.2], ...seqR.map(([n, t]) => [`${n}L`, t + 2.7]), ['top', 5.9], ['top', 6.3]];
const ex = H.module_(meta, P.contacts, poses, F.kf(kfl));
let legMin = 1e9, legBody = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz) => {
  for (const s of ['r', 'l']) { if (pz.ik[`leg_${s}`].weight > 0.999 || pz.ch[`knee_${s}`].flex < k0 + 10) continue; legMin = Math.min(legMin, ...[`foot_${s}`, `shank_${s}`, `calf_${s}`].filter((id) => L.rig.shapes.some((x) => x.id === id)).map((id) => H.bottomOf(W, id)));
    for (const a of [`knee_${s}`, `ankle_${s}`]) for (const b of [`elbow_${s}`, `wrist_${s}`, `shoulder_${s}`]) legBody = Math.min(legBody, V.len(V.sub(W[a].p, W[b].p))); } } });
const sw = P.sweep(ex);
const st = P.stats(top), sb = P.stats(bot), Wb = L.fk(poses.botH, P.contacts);
const set = H.setKin(ex);
set('Hand width', 'setup', `Wrists ${2 * P.handZ} cm apart (shoulder joints ${Math.round(st.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `${F.deg(st.elbow)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${F.deg(sb.elbow)} at the bottom (chest ${BOT} cm above the floor)`);
set('Knee drive', 'setup', `Hip ${F.deg(h0.flex)} (plank)`); set('Knee drive', 'peak', `Hip ${F.deg(poses.botH.ch.hip_r.flex)}, abduction ${F.deg(poses.botH.ch.hip_r.abd)}; knee ${r1(V.len(V.sub(Wb.knee_r.p, Wb.elbow_r.p)))} cm from the elbow`);
set('Body line', 'setup', `Trunk ${F.deg(st.bodyAng)} above horizontal`); set('Body line', 'peak', `Trunk ${F.deg(sb.bodyAng)} at the bottom`);
set('Tempo', 'setup', 'Plank 0.5 s'); set('Tempo', 'peak', '1.5 s down with the knee drive, 0.2 s pause, 1 s up; then the other side');
const pk = X.fitMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} sweep ${JSON.stringify(sw)} legMin ${r1(legMin)} legBody ${r1(legBody)} peak ${r1(pk)}`);
F.gate(ID, [rep.slide > 0.05 && 'hands slide', sw.floor < -0.5 && `below the floor ${JSON.stringify(sw.floorAt)}`, legMin < 0.5 && `moving leg near the floor ${r1(legMin)}`, legBody < 7 && `leg into the arm ${r1(legBody)}`, F.limits(ex.poses).length && `limits ${F.limits(ex.poses).slice(0, 4)}`]);
