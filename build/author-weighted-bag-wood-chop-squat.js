// Weighted Bag Wood Chop Squat:
// a sandbag held by its two carry handles. Squat down (knees about 90 degrees) turning the trunk to the left so the bag
// comes down outside the left knee, then drive up out of the squat while turning to the right and lifting the bag on a
// diagonal up and across until it is above the right shoulder with the arms long; chop it back down to the left knee.
// After the set on one side the pattern reverses: this loop shows one rep each way (low left to high right, then low right
// to high left). Bilateral. Legs: lunge family squat keys (root yaw for the hip turn, both feet planted); trunk turn: spine
// rotation; hands on the bag handles (b8-55 bagArms; b7-32 sandbag prop fixed in the right wrist frame).
const F = require('./families/b7-29');
const { L, V, Q, r1, clone, H } = F;
const { makeFamily } = require('./families/lunge');
const F32 = require('./families/b7-32');
const S = require('./families/b8-55');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'weighted-bag-wood-chop-squat', name: 'Weighted Bag Wood Chop Squat', url: '',
  aliases: ['Sandbag wood chop squat', 'Sandbag squat to rotational lift', 'Sandbag low-to-high chop with squat'],
  bodyPart: 'Waist (obliques)', secondary: ['Thighs (quadriceps)', 'Hips (glutes)', 'Shoulders'], equipment: ['Sandbag (weighted bag with handles)'],
  difficulty: 'Intermediate', mechanics: 'Compound (squat with trunk rotation and a diagonal lift)', plane: 'Multiplanar', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['obliques*', 'quads*'], synergist: ['glute_max*', 'ant_deltoid*', 'abs', 'side_deltoid*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'glute_med*', 'calves*'] },
  notes: { 'obliques*': 'Turn the trunk from low to high and brake the chop back down (clinical opinion; diagonal chop patterns).', 'quads*': 'Straighten the knees out of the squat.', 'glute_max*': 'Extend the hips as you stand and turn.', 'ant_deltoid*': 'Lift the bag up the diagonal.', abs: 'Control the rotation.', 'side_deltoid*': 'Hold the bag high over the shoulder.', core: 'Braces the trunk under the moving load.', 'spinal_extensors*': 'Keep the back flat in the squat.', 'forearm_flexors*': 'Grip the handles.', 'glute_med*': 'Steady the knees and hips as they turn.', 'calves*': 'Steady the feet.' },
  breathing: ['Breathe in as you squat and chop down, breathe out as you drive up and lift.', 'About 1.3 s up, 1.5 s down'],
  rx: ['2-3', '8-10 per side', '1.3 up, 1.5 down', '2 times a week', 'Heavier bag once the turn stays smooth'],
  phases: [['setup', 'Squat, bag left', 0, 0.6, 'inhale', 0.6, 'Squat down, back flat, trunk turned left, bag outside the left knee.'],
    ['liftR', 'Up and right', 0.6, 1.9, 'exhale', 1, 'Drive up and turn to the right, lifting the bag up the diagonal over the right shoulder.'],
    ['chopL', 'Chop down left', 1.9, 3.6, 'inhale', 0.7, 'Chop the bag back down to the left knee as you squat.'],
    ['liftL', 'Other side: up and left', 3.6, 5.3, 'exhale', 1, 'Switch sides: from the right knee, drive up and lift the bag over the left shoulder.'],
    ['chopR', 'Chop down right', 5.3, 7.2, 'inhale', 0.7, 'Chop back down to the right knee; reverse again after the set.']],
  mistakes: [['Turning only the arms', 'Turn the hips and trunk; the arms stay long.'], ['Knees caving in the squat', 'Push the knees out over the toes as you turn.'], ['Rounding the back at the bottom', 'Keep the chest up and the back flat.'], ['Over-arching at the top', 'Finish tall with the ribs down.']],
  kin: [['Knee flexion', 'About 90 degrees at the bottom, nearly straight at the top (clinical opinion)'], ['Trunk rotation', 'About 40 degrees toward the low side and the high side (clinical opinion)'], ['Bag path', 'Diagonal from outside the knee to above the opposite shoulder (clinical opinion)'], ['Tempo', 'About 1.3 s up and 1.5 s down (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Low-back pain: smaller turn and a lighter bag.', 'Shoulder pain overhead: finish at shoulder height.'], modify: ['Half squat.', 'Lift to shoulder height only.'], regressions: ['Bodyweight squat with a trunk turn.', 'Medicine ball wood chop.'], progressions: ['Heavier bag.', 'Lunge wood chop.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], props: [],
});

const FA = makeFamily({ toe: 12, half: 18 });
const half = 18;
function legs(knee, pitch, yaw) {
  const spec = { root: [0, 80, 0], pitch, rot: { yaw: r1(yaw), roll: 0 }, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0, z: half }, l: { c: 'flat', x: 0, z: -half } } };
  const s2 = FA.rootY(spec, knee, 'r'); spec.root[1] = s2.root[1];
  const p = FA.pose(spec); p.root.rot = { pitch: p.root.rot.pitch, yaw: r1(yaw), roll: 0 };
  return p;
}
const KB = E('KB', 72), PB = E('PB', -30), TW = E('TW', 30), HY = E('HY', 10);
// side sg = +1: low left -> high right; f = 0 (low) .. 1 (high). Turn sign: chest toward -Z (left) for a negative turn.
function key(sg, f, prev = null) {
  const e = f * f * (3 - 2 * f), turn = -sg + 2 * sg * e; // -sg at the bottom (low side) .. +sg at the top
  let p = legs(r1(KB + (8 - KB) * e), r1(PB * (1 - e)), r1(-HY * turn));
  p = F32.twist(p, r1(TW * turn));
  p.ch.sc_r = { protract: 6, elevate: r1(2 + 10 * e) }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p, FA.contacts), Sm = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const right = V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)), fwd0 = V.norm(V.cross(right, [0, 1, 0])), fw = V.dot(fwd0, [1, 0, 0]) < 0 ? V.scale(fwd0, -1) : fwd0;
  // straight-arm arc: the grip midpoint swings on a sphere round the shoulders from low (in front of and outside the knee)
  // to high (above the opposite shoulder, in front); the bag lies beyond the hands, in line with the arms
  const sideL = V.norm([0, 0, -sg]), sideH = V.norm([0, 0, sg]);
  const dLow = V.norm(V.add(V.add(V.scale(fw, E('LF', 0.55)), [0, -E('LD', 0.8), 0]), V.scale(sideL, E('LS', 0.35))));
  const dHigh = V.norm(V.add(V.add(V.scale(fw, E('HF', 0.55)), [0, E('HU', 0.65), 0]), V.scale(sideH, E('HS', 0.5))));
  const ang = V.angle(dLow, dHigh) * Math.PI / 180, sl = (t) => (Math.sin((1 - t) * ang) / Math.sin(ang));
  const dir = V.norm(V.add(V.scale(dLow, sl(e)), V.scale(dHigh, Math.sin(e * ang) / Math.sin(ang))));
  const M0 = V.add(Sm, V.scale(dir, E('HR', 50)));
  const up0 = V.scale(dir, -1), ax = V.norm(V.sub(right, V.scale(up0, V.dot(right, up0))));
  const M = S.bagClearM(W, M0, up0, ax, { dir: fw, clr: 1 });
  if (prev) for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l']) p.ch[j] = clone(prev.ch[j]);
  p = S.bagArms(p, M, { axisHint: right, keep: prev ? E('KEEP', 0.5) : 0 });
  if (prev) unwrapArms(p, prev);
  p.__turn = turn; p.__fw = fw;
  return p;
}
// keep the arm angles on the branch of the previous key (no 360-degree jumps between keys)
function unwrapArms(p, prev) { for (const [j, c] of [['shoulder_r', 'plane'], ['shoulder_r', 'axial'], ['wrist_r', 'pron'], ['shoulder_l', 'plane'], ['shoulder_l', 'axial'], ['wrist_l', 'pron']]) { let v = p.ch[j][c]; const ref = prev.ch[j][c]; while (v - ref > 180) v -= 360; while (v - ref < -180) v += 360; p.ch[j][c] = r1(v); } }
const poses = {}, N = 8;
const FS = Array.from({ length: N + 1 }, (_, i) => i / N);
for (const [n, sg] of [['a', 1], ['b', -1]]) { let prev = null; FS.forEach((f, i) => { poses[`${n}${i}`] = key(sg, f, prev); prev = poses[`${n}${i}`]; }); }
const errs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, p.__bag])), chest = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, r1(Math.atan2(-p.__fw[2], p.__fw[0]) / Math.PI * 180)]));
Object.values(poses).forEach((p) => { delete p.__bag; delete p.__turn; delete p.__fw; });
const up = (n, t0, t1) => FS.slice(1).map((_, k) => [`${n}${k + 1}`, t0 + ((t1 - t0) * (k + 1)) / N]), dn = (n, t0, t1) => FS.slice(1).map((_, k) => [`${n}${N - k - 1}`, t0 + ((t1 - t0) * (k + 1)) / N]);
const keyframes = F.keys([['a0', 0], ['a0', 0.6], ...up('a', 0.6, 1.9), [`a${N}`, 2.1], ...dn('a', 2.1, 3.6), ['b0', 3.9], ...up('b', 3.9, 5.2), [`b${N}`, 5.4], ...dn('b', 5.4, 6.9), ['a0', 7.2]]);
const ex = H.module_(meta, FA.contacts.filter((c) => /^leg_/.test(c.id)), poses, keyframes);
ex.props = [S.bagProp()];
const rep = F.CA.scan(ex, { bag: (W) => S.bagClear(W).d, bagY: (W) => S.bagMinY(W) });
const W0 = L.fk(poses.a0, ex.contacts), W4 = L.fk(poses[`a${N}`], ex.contacts), b0 = S.bagFrom(W0), b4 = S.bagFrom(W4);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))} at the bottom`); set('Knee flexion', 'peak', `${d(H.kneeOf(W4, 'r'))} at the top`);
set('Trunk rotation', 'setup', `Chest ${Math.abs(chest.a0)}° toward the low side`); set('Trunk rotation', 'peak', `${Math.abs(chest[`a${N}`])}° toward the high side (spine ${TW}°, hips ${HY}°)`);
set('Bag path', 'setup', `Bag centre ${Math.round(b0.c[1])} cm high outside the knee (knee ${Math.round(W0.knee_l.p[1])} cm)`); set('Bag path', 'peak', `${Math.round(b4.c[1])} cm high, above the opposite shoulder (${Math.round(W4.shoulder_r.p[1])} cm)`);
set('Tempo', 'setup', 'Bottom 0.6 s'); set('Tempo', 'peak', '1.3 s up, 1.5 s down, then the other side');
S.finishArms(ex, rep, { measure: 'kneeFlexion', extra: [rep.bag[0] < -1 && `bag into the body ${rep.bag[0]}`, rep.bagY[0] < 0 && 'bag through the floor', Math.max(...Object.values(errs).map((e) => Math.max(e.eR, e.eL))) > 1.5 && `hands off the handles ${JSON.stringify(errs)}`] });
console.log('  chest', JSON.stringify(chest), '\n  bag', JSON.stringify(errs));
if (process.env.DBG) { for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, ex.contacts), b = S.bagFrom(W); console.log(k, JSON.stringify(S.bagClear(W)), 'c', b.c.map(r1), 'ank', p.ch.ankle_r.dorsi, p.ch.ankle_l.dorsi); } const tl = L.R.buildTimeline(ex); for (let t = 0; t < 7.2; t += 0.1) { const W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), c = S.bagClear(W); if (c.d < -1) console.log(t.toFixed(1), JSON.stringify(c)); } }
