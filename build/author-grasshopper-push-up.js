// Grasshopper Push up (GymVisual #1967; page not readable here, movement from the name and standard coaching): push-up
// from a high plank (hands a little wider than the shoulders, on the balls of the feet). After each push-up, at the top
// one knee is drawn forward under the body and across toward the opposite elbow (hip flexion with adduction, the hips
// piking up a little), then returned; the next push-up is followed by the other knee. Both sides in one loop. Palms
// planted (arm contacts); feet planted (leg contacts); the driving leg is released (weight 0) and moved by channels
// (push-up keys from push.js makePush as author-push-up.js; leg drive as b7-27 spiderPlank, crossed under the body).
const L = require('./lib');
const { r1, clone, V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b8-62');
const { X, PUSH } = C;
const { makePush } = require('./families/push');

const ID = 'grasshopper-push-up';
const meta = F.meta({
  id: ID, name: 'Grasshopper Push up', url: 'https://gymvisual.com/animated-gifs/1967-grasshopper-push-up.html',
  aliases: ['Grasshopper push-up', 'Cross-body knee push-up', 'Push-up with knee to opposite elbow'], bodyPart: 'Waist (obliques, abs) and chest', secondary: ['Chest', 'Arms (triceps)', 'Hip flexors', 'Shoulders'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate', mechanics: 'Compound (push-up plus hip flexion and trunk rotation)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter', props: [C.MAT],
  muscles: { target: ['core', ...F.both('obliques', 'pec')], synergist: F.both('triceps', 'ant_deltoid', 'hip_flexors'), stabilizer: F.both('serratus', 'glute_max', 'quads', 'adductors'), lengthened: [] },
  notes: F.notes2({ core: 'Holds the plank and curls the pelvis as the knee comes in (Escamilla 2006).', obliques: 'Turn the pelvis to bring the knee across (Escamilla 2006).', pec: 'Prime mover of the push-up (Kim 2016).', triceps: 'Straighten the elbows (Marcolin 2015).', ant_deltoid: 'Helps press the body up (clinical opinion).', hip_flexors: 'Draw the knee forward (clinical opinion).', serratus: 'Holds the shoulder blades against the ribs (Ludewig 2004).', glute_max: 'Keeps the hips in line in the push-up (clinical opinion).', quads: 'Keep the support knee straight (clinical opinion).', adductors: 'Pull the knee across the body (clinical opinion).' }),
  breathing: { pattern: 'Breathe in on the way down, out as you press; breathe out again as the knee comes across.', cadence: 'About 2 s per push-up, 2 s per knee drive' },
  rx: { sets: '3', reps: '6-10 per side', tempo: 'Controlled', rest: '60-90 s', load: 'Bodyweight', progression: 'More reps, then drive the knee at the bottom of the push-up' },
  phases: [
    { id: 'top', label: 'Plank', end: 0.5, cue: 'High plank, body in one line.', w: 0.3 },
    { id: 'down1', label: 'Lower', end: 1.9, breath: 'inhale', cue: 'Lower as one piece, chest just above the floor.', w: 0.8 },
    { id: 'up1', label: 'Press', end: 2.9, breath: 'exhale', cue: 'Press back to straight arms.', w: 0.8 },
    { id: 'rIn', label: 'Right knee across', end: 3.9, breath: 'exhale', cue: 'Draw the right knee under the body toward the left elbow.', w: 1 },
    { id: 'rOut', label: 'Return', end: 4.8, breath: 'inhale', cue: 'Return the foot to the floor behind you.', w: 0.4 },
    { id: 'down2', label: 'Lower', end: 6.2, breath: 'inhale', cue: 'Next push-up.', w: 0.8 },
    { id: 'up2', label: 'Press', end: 7.2, breath: 'exhale', cue: 'Press back up.', w: 0.8 },
    { id: 'lIn', label: 'Left knee across', end: 8.2, breath: 'exhale', cue: 'Draw the left knee toward the right elbow.', w: 1 },
    { id: 'lOut', label: 'Return', end: 9.1, breath: 'inhale', cue: 'Return and keep alternating.', w: 0.4 },
  ],
  mistakes: [['Hips sagging in the push-up', 'Brace: one straight line.'], ['Knee dragging on the floor', 'Lift the knee up under the body as it comes across.'], ['Shoulders drifting behind the hands', 'Keep the shoulders over the hands as the knee drives.'], ['Rushing', 'Finish each push-up before the knee drive.']],
  kin: [['Elbow flexion', 'Straight to about 90 degrees or more in each push-up (clinical opinion)', []], ['Hip flexion', 'About 90-110 degrees as the knee comes across (clinical opinion)', []], ['Knee path', 'Knee crosses the midline toward the opposite elbow (clinical opinion)', []], ['Body line', 'Straight in the push-up (clinical opinion)', []], ['Tempo', 'About 2 s per push-up, 2 s per knee drive (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: use fists or push-up handles (clinical opinion).', 'Low-back pain: make the knee drive smaller.'], modify: ['Knee drive only, without the push-up.'], regressions: ['Push-up and cross-body mountain climber done separately.', 'Hands on a bench.'], progressions: ['Drive the knee at the bottom of the push-up.'] },
  act: F.act2({ core: [0.3, 0.7], obliques: [0.2, 0.75], pec: [0.25, 0.8], triceps: [0.2, 0.6], ant_deltoid: [0.2, 0.55], hip_flexors: [0.1, 0.6], serratus: [0.2, 0.4], glute_max: [0.1, 0.25], quads: [0.1, 0.25], adductors: [0.05, 0.35] }),
  cite: ['escamilla2006', 'kim2016', 'marcolin2015', 'ludewig2004'],
  guides: [{ id: 'knee', kind: 'path', joint: 'knee_r', from: 2.9, to: 3.9, label: 'Knee across to the opposite elbow' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
});
const P = makePush({ handY: 0, handZ: 25, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const R1 = P.rep(46, { topElbow: 8, botChest: 11, T: { hold: 0.5, down: 1.4, pause: 0, up: 1.0, D: 2.9 } });
const top = R1.poses.top;
// knee drive: right leg released; hip flexion with adduction and internal rotation, knee folded so the foot clears the mat
const LIFT = 12;
const TOP = { flex: 108, abd: -22, rot: -18, knee: 128, dorsi: -25 };
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function drive(s, f) {
  const q = clone(top), h0 = top.ch[`hip_${s}`], k0 = top.ch[`knee_${s}`].flex, a0 = top.ch[`ankle_${s}`].dorsi, fk1 = sm(f / 0.45), fa = sm((f - 0.15) / 0.85), ff = sm(f / 0.75);
  q.ch[`hip_${s}`] = { flex: r1(h0.flex + (TOP.flex - h0.flex) * ff), abd: r1(h0.abd + (TOP.abd - h0.abd) * fa), rot: r1(h0.rot + (TOP.rot - h0.rot) * fa) };
  q.ch[`knee_${s}`] = { flex: r1(k0 + (TOP.knee - k0) * fk1) }; q.ch[`ankle_${s}`] = { dorsi: r1(a0 + (TOP.dorsi - a0) * fk1) };
  // low back rounds a little as the knee comes in
  const sg = s === 'r' ? 1 : -1;
  q.ch.spine_l5 = { rot: 0, flex: r1(6 * ff), latFlex: 0 }; void sg; q.ch.spine_t12 = { rot: 0, flex: r1(4 * ff), latFlex: 0 };
  q.ik[`leg_${s}`] = Object.assign({}, q.ik[`leg_${s}`], { weight: f > 0 ? 0 : 1 });
  // hips pike up (LIFT cm at the full drive) so the folded knee clears the mat: root solved so both shoulders keep their
  // reach to the planted wrists and the support hip keeps its reach to the planted ankle
  const o = s === 'r' ? 'l' : 'r', lift = LIFT * ff;
  if (lift > 0.01) {
    const W0 = L.fk(top), dR = V.len(V.sub(W0.shoulder_r.p, top.ik.arm_r.target)), dL = V.len(V.sub(W0.shoulder_l.p, top.ik.arm_l.target)), dH = V.len(V.sub(W0[`hip_${o}`].p, top.ik[`leg_${o}`].target));
    const sol = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, top.ik.arm_r.target)) - dR) * 3, (V.len(V.sub(W.shoulder_l.p, top.ik.arm_l.target)) - dL) * 3, Math.max(0, V.len(V.sub(W[`hip_${o}`].p, top.ik[`leg_${o}`].target)) - dH) * 3, (W.pelvis.p[1] - (W0.pelvis.p[1] + lift)) * 2], (W, qx) => [(qx.root.pos[0] - top.root.pos[0]) * 0.1]], { iters: 400 });
    let qq = sol.pose; delete qq.__cost;
    for (const sd of ['r', 'l']) { qq = H.fitArm(qq, sd, P.contacts.find((c) => c.id === `arm_${sd}`), qq.ik[`arm_${sd}`].target, [{ [`shoulder_${sd}`]: clone(qq.ch[`shoulder_${sd}`]), [`elbow_${sd}`]: clone(qq.ch[`elbow_${sd}`]) }]); delete qq.__cost; }
    qq = H.fitLeg(qq, o, P.contacts.find((c) => c.id === `leg_${o}`), qq.ik[`leg_${o}`].target, { handRot: P.footQ[o] }); delete qq.__cost;
    qq.root.pos = qq.root.pos.map(r1); qq.root.rot.pitch = r1(qq.root.rot.pitch);
    for (const j of Object.keys(qq.ch)) for (const c in qq.ch[j]) qq.ch[j][c] = r1(qq.ch[j][c]);
    return qq;
  }
  return q;
}
const poses = Object.assign({}, R1.poses);
for (const s of ['r', 'l']) { poses[`${s}Peel`] = drive(s, 0.05); poses[`${s}D0`] = drive(s, 0.18); poses[`${s}D1`] = drive(s, 0.35); poses[`${s}D15`] = drive(s, 0.52); poses[`${s}D2`] = drive(s, 0.7); poses[`${s}D3`] = drive(s, 0.85); poses[`${s}Top`] = drive(s, 1); poses[`${s}Near`] = drive(s, 0.03); }
const keyframes = [];
// the second rep starts straight away (no hold at the top), so its keys follow the phases above
const addRep = (t0) => { const hold = t0 > 0 ? 0.5 : 0; for (const k of R1.keyframes) if (!(t0 > 0 && k.t <= hold)) keyframes.push({ t: +(t0 + k.t - hold).toFixed(3), pose: k.pose }); };
const addDrive = (s, t0) => { [[`${s}Peel`, 0.1], [`${s}D0`, 0.25], [`${s}D1`, 0.4], [`${s}D15`, 0.55], [`${s}D2`, 0.7], [`${s}D3`, 0.85], [`${s}Top`, 1.0], [`${s}Top`, 1.2], [`${s}D3`, 1.32], [`${s}D2`, 1.43], [`${s}D15`, 1.53], [`${s}D1`, 1.63], [`${s}D0`, 1.74], [`${s}Near`, 1.85], ['top', 1.9]].forEach(([p, dt]) => keyframes.push({ t: +(t0 + dt).toFixed(3), pose: p })); };
addRep(0); addDrive('r', 2.9); addRep(4.8); addDrive('l', 7.2);
keyframes.push({ t: 9.1, pose: 'top' });
// dedupe equal times (keep the last)
const kfs = []; for (const k of keyframes) { if (kfs.length && Math.abs(kfs[kfs.length - 1].t - k.t) < 1e-6) kfs[kfs.length - 1] = k; else kfs.push(k); }
X.wrapPoses(poses);
const ex = H.module_(meta, P.contacts, poses, kfs);
let legMin = 1e9, legBody = 1e9, legLeg = 1e9;
const HB = require('./families/b6-16');
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz) => {
  for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999 && pz.ch[`knee_${s}`].flex > 30) legMin = Math.min(legMin, ...[`foot_${s}`, `shank_${s}`, `calf_${s}`, `thigh_${s}`].map((sh) => H.bottomOf(W, sh)));
  legLeg = Math.min(legLeg, HB.legGap(W));
  for (const a of ['knee_r', 'ankle_r', 'knee_l', 'ankle_l']) for (const b of ['elbow_r', 'wrist_r', 'elbow_l', 'wrist_l']) legBody = Math.min(legBody, V.len(V.sub(W[a].p, W[b].p)));
} });
const Wt = L.fk(poses.rTop, P.contacts), st = P.stats(R1.poses.top), sb = P.stats(R1.poses.bottom);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(st.elbow)} at the top`); set('Elbow flexion', 'peak', `${d(sb.elbow)} at the bottom (chest 11 cm above the floor)`);
set('Hip flexion', 'setup', `${d(top.ch.hip_r.flex)} (plank)`); set('Hip flexion', 'peak', `${d(TOP.flex)} with ${Math.abs(TOP.abd)}° of adduction`);
set('Knee path', 'setup', 'Foot planted behind'); set('Knee path', 'peak', `Knee ${Math.abs(Wt.knee_r.p[2]).toFixed(0)} cm ${Wt.knee_r.p[2] < 0 ? 'past' : 'short of'} the midline, ${V.len(V.sub(Wt.knee_r.p, Wt.elbow_l.p)).toFixed(0)} cm from the opposite elbow`);
set('Body line', 'setup', `Bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', `Bend ${sb.bend.toFixed(1)}° at the bottom`);
set('Tempo', 'setup', 'Top 0.5 s'); set('Tempo', 'peak', '1.4 s down, 1 s up, 1 s knee in, 0.9 s back; then the other side');
const m = X.fitMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} legMin ${r1(legMin)} legBody ${r1(legBody)} legLeg ${r1(legLeg)} knee z ${Wt.knee_r.p[2].toFixed(1)} m ${r1(m)}`);
X.finishChecks(ex, ID, rep);
F.gate(ID, [legMin < 0.5 && `moving leg near the floor ${r1(legMin)}`, legBody < 7 && `leg into the arm ${r1(legBody)}`, legLeg < -1 && `legs cross through ${r1(legLeg)}`]);
