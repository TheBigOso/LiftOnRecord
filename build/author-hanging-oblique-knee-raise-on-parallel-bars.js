// Hanging Oblique Knee Raise on Parallel Bars:
// support on a dip station, arms straight, hands on the parallel bars (neutral grip), shoulders pressed
// down, legs hanging. The bent knees rise up and across toward one side: the pelvis turns toward that side (root yaw) and
// the trunk side-bends so that hip comes up toward the ribs, while the spine counter-rotates so the shoulders stay square
// and the upper trunk stays still over the hands. Lower to the still hang, then the other side. Bilateral, alternating.
// Dip station and bar hands from the gear pack (as author-vertical-leg-raise-on-parallel-bars.js); each key solves the
// root (position, pitch, roll) and one spine twist so T6 keeps its place and the shoulder line stays square; arms fitted to
// the planted hands every key.
const F = require('./families/b7-29');
const { L, V, R, r1, clone, H } = F;
const GB = require('./families/gear-benches');

const meta = F.meta({
  id: 'hanging-oblique-knee-raise-on-parallel-bars', name: 'Hanging Oblique Knee Raise on Parallel Bars', url: '',
  aliases: ['Dip station oblique knee raise', 'Parallel bar side knee raise', 'Support hold oblique knee tuck'],
  bodyPart: 'Waist (obliques)', secondary: ['Lower abdominals', 'Hip flexors', 'Shoulders'], equipment: ['Dip station (parallel bars)', 'Body weight'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip flexion with trunk rotation and side bend)', plane: 'Multiplanar', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['obliques*', 'abs'], synergist: ['hip_flexors*'], stabilizer: ['triceps*', 'lower_traps*', 'lats*', 'pec*', 'serratus*', 'forearm_flexors*', 'core'] },
  notes: { 'obliques*': 'Turn the pelvis and bend the trunk toward the rising knees (clinical opinion; oblique work, Escamilla 2006).', abs: 'Curl the pelvis up at the top of each raise (Escamilla 2006).', 'hip_flexors*': 'Lift the thighs (Juker 1998).', 'triceps*': 'Keep the elbows straight in the support.', 'lower_traps*': 'Hold the shoulders down.', 'lats*': 'Press the shoulders down and steady the trunk.', 'pec*': 'Steady the support.', 'serratus*': 'Keep the shoulder blades on the rib cage.', 'forearm_flexors*': 'Grip the bars.', core: 'Stops the legs swinging.' },
  breathing: ['Breathe out as the knees rise, breathe in as they lower.', 'About 1.2 s up, short hold, 1.5 s down'],
  rx: ['2-3', '6-10 per side (alternating)', '1.2-0.4-1.5', '2-3 times a week', 'Higher knees, then straighter legs'],
  phases: [['setup', 'Support', 0, 0.5, 'natural', 0.3, 'Arms straight on the bars, shoulders down, legs hanging still.'],
    ['right', 'Knees to the right', 0.5, 3.7, 'exhale', 1, 'Draw both knees up and across toward the right side, turning the hips; shoulders stay square. Lower slowly.'],
    ['rest', 'Still hang', 3.7, 4.2, 'inhale', 0.3, 'Back to a still support.'],
    ['left', 'Knees to the left', 4.2, 7.4, 'exhale', 1, 'Now up and across to the left; lower under control.'],
    ['reset', 'Still hang', 7.4, 8.4, 'natural', 0.3, 'Settle without swinging and repeat.']],
  mistakes: [['Swinging the legs up', 'Raise and lower under control; pause at the still hang.'], ['Shoulders shrugging or the arms bending', 'Press down through straight arms.'], ['Turning the shoulders with the hips', 'Keep the chest facing forward; only the hips turn.']],
  kin: [['Hip flexion', 'Thighs to about level or a little above (clinical opinion)'], ['Pelvis rotation', 'About 15-30 degrees toward the working side; the bars limit how far the knees can swing (clinical opinion)'], ['Trunk side bend', 'Working side shortens (clinical opinion)'], ['Knees', 'About 90-100 degrees at the top (clinical opinion)'], ['Tempo', 'About 1 s up and 1.5 s down per side (clinical opinion)']],
  sources: ['escamilla2006', 'juker1998'],
  safety: { cautions: ['Shoulder pain in the support: switch to a captain\'s chair.', 'Mount the bars from a box or step.'], modify: ['Smaller knee lift.'], regressions: ['Captain\'s chair knee raise.', 'Dip station knee raise (straight up).'], progressions: ['Straight-leg oblique raise.', 'Hanging oblique knee raise from a bar.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } }, planted: ['arm_r', 'arm_l'], props: [],
});

const params = { barH: 130, gap: +(process.env.GAP || 66), barLen: +(process.env.BL || 110) };
const ds = GB.dipStation({ x: 0, params });
const hands = GB.dipHands(ds, { x: 0, tilt: 35, pole: 0.5 });
const HAND = { r: hands.r.wrist, l: hands.l.wrist };
const contacts = [hands.r.contact, hands.l.contact];
const SC = { protract: -4, elevate: -6 };
const base0 = (() => {
  const p = L.POSES.standing().pose; delete p.ik;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 3 }, head_c1: { rot: 0, flex: 3 },
    sc_r: clone(SC), sc_l: clone(SC), hip_r: { flex: 4, abd: 1, rot: 0 }, hip_l: { flex: 4, abd: 1, rot: 0 }, knee_r: { flex: 12 }, knee_l: { flex: 12 }, ankle_r: { dorsi: -25 }, ankle_l: { dorsi: -25 } });
  p.root.rot = { pitch: 0, yaw: 0, roll: 0 };
  return p;
})();
const fitRoot = (shY) => L.solvePose(base0, ['root.pos.0', 'root.pos.1'], [(W) => [(W.shoulder_r.p[0] - HAND.r[0] - 1) * 3, (W.shoulder_r.p[1] - shY) * 3]], { iters: 200 }).pose;
let lo = HAND.r[1] + 20, hi = HAND.r[1] + 70, shY = 0;
for (let i = 0; i < 40; i++) { shY = (lo + hi) / 2; const W = L.fk(fitRoot(shY)); if (V.len(V.sub(W.shoulder_r.p, HAND.r)) > L.reach(6)) hi = shY; else lo = shY; }
const base = fitRoot(shY);
const W0 = L.fk(base), T6 = W0.spine_t6.p.slice();
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 0, elev: 5, axial: 0 }, [`elbow_${s}`]: { flex: 6 }, [`wrist_${s}`]: { pron: 90, flex: -30, dev: 0 } }, { [`shoulder_${s}`]: { plane: 30, elev: 10, axial: 30 }, [`elbow_${s}`]: { flex: 6 }, [`wrist_${s}`]: { pron: 60, flex: -30, dev: 0 } }];
const YAW = +(process.env.YAW || 15), SIDE = +(process.env.SIDE || 7);
// sg = +1 right, -1 left; f = 0..1 of the raise
function key(sg, f) {
  const thigh = 4 + 92 * f, tilt = 10 * f * f;
  const q = clone(base);
  q.ch.spine_l5.flex = r1(tilt * 0.6); q.ch.spine_t12.flex = r1(tilt * 0.4);
  const bend = sg * SIDE * f;
  for (const sd of ['r', 'l']) {
    const s = sd === 'r' ? 1 : -1;
    q.ch[`hip_${sd}`] = { flex: r1(thigh - tilt + sg * s * 4 * f), abd: r1(1 - sg * s * 2 * f), rot: 0 };
    q.ch[`knee_${sd}`] = { flex: r1(12 + 88 * f) }; q.ch[`ankle_${sd}`] = { dorsi: r1(-25 + 7 * f) };
  }
  const yaw = r1(-sg * YAW * f);
  const mk = (x) => { const p = clone(q); p.root.pos = [x[0], x[1], x[2]]; p.root.rot = { pitch: r1(tilt), yaw, roll: x[3] }; ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j].rot = x[4] * [0.1, 0.45, 0.45][i]; p.ch[j].latFlex = bend * [0.4, 0.4, 0.2][i]; }); return p; };
  const res = (x) => { const W = L.fk(mk(x)); const d = V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)); return [...V.sub(W.spine_t6.p, T6).map((v) => v * 3), d[0] * 20, d[1] * 20]; };
  const sol = R.solveLM([base.root.pos[0], base.root.pos[1], 0, -bend, -yaw], res, { iters: 400 });
  let p = mk(sol.x.map(r1));
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) { p.ch[j].rot = r1(p.ch[j].rot); p.ch[j].latFlex = r1(p.ch[j].latFlex); }
  p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) { p = H.fitArm(p, sd, contacts.find((c) => c.id === `arm_${sd}`), HAND[sd], GUESS(sd)); p[`__c${sd}`] = p.__cost; delete p.__cost; }
  p.__sol = sol.cost;
  return p;
}
const poses = { hang: key(1, 0) };
for (const [n, sg] of [['r', 1], ['l', -1]]) { poses[`${n}25`] = key(sg, 0.25); poses[`${n}Mid`] = key(sg, 0.5); poses[`${n}75`] = key(sg, 0.75); poses[`${n}Top`] = key(sg, 1); poses[`${n}Hold`] = key(sg, 1.03); }
const costs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, [+p.__sol.toFixed(3), +Math.max(p.__cr, p.__cl).toFixed(2)]])); Object.values(poses).forEach((p) => { delete p.__cr; delete p.__cl; delete p.__sol; });
const side = (n, t0) => [[`${n}25`, t0 + 0.3], [`${n}Mid`, t0 + 0.6], [`${n}75`, t0 + 0.9], [`${n}Top`, t0 + 1.2], [`${n}Hold`, t0 + 1.6], [`${n}75`, t0 + 2.0], [`${n}Mid`, t0 + 2.4], [`${n}25`, t0 + 2.8], ['hang', t0 + 3.2]];
const keyframes = F.keys([['hang', 0], ['hang', 0.5], ...side('r', 0.5), ['hang', 4.2], ...side('l', 4.2), ['hang', 8.4]]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ds.prop];
const rep = F.CA.scan(ex, { body: (W) => GB.bodyClear(W, ds, { skip: /^(hand_|thumb_|forearm_)/ }).d, feet: (W) => L.shapeMinY(W).y, t6: (W) => V.len(V.sub(W.spine_t6.p, T6)), legs: (W) => F.legGap(W).d });
const p = poses.rHold, Wt = L.fk(p, contacts);
const twist = ['spine_l5', 'spine_t12', 'spine_t6'].reduce((a, j) => a + p.ch[j].rot, 0);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${base.ch.hip_r.flex}° in the support`); set('Hip flexion', 'peak', `≈${Math.round(p.ch.hip_r.flex)}° (right) / ${Math.round(p.ch.hip_l.flex)}° (left) at the top`);
set('Pelvis rotation', 'setup', 'Square to the bars'); set('Pelvis rotation', 'peak', `≈${Math.round(Math.abs(p.root.rot.yaw))}° toward the working side; spine counter-rotates ${Math.round(Math.abs(twist))}° so the shoulders stay square`);
set('Trunk side bend', 'setup', 'Upright'); set('Trunk side bend', 'peak', `Working side shortens (pelvis roll ${Math.round(p.root.rot.roll)}°, spine side bend ${r1(p.ch.spine_l5.latFlex + p.ch.spine_t12.latFlex + p.ch.spine_t6.latFlex)}°)`);
set('Knees', 'setup', `≈${base.ch.knee_r.flex}°`); set('Knees', 'peak', `≈${p.ch.knee_r.flex}°`);
set('Tempo', 'setup', 'Support 0.5 s'); set('Tempo', 'peak', 'Per side: 1.2 s up, 0.4 s hold, 1.6 s down, 0.5 s still');
F.finish(ex, rep, { extra: [rep.feet[0] < 2 && `feet near the floor ${rep.feet[0]}`, rep.body[0] < -0.5 && `body into the station ${rep.body[0]}`, rep.t6[1] > 1.5 && `upper trunk moves ${rep.t6[1]}`, Math.max(...Object.values(costs).map((c) => c[1])) > 2 && 'arm fit', rep.legs[0] < -0.8 && `legs interpenetrate ${rep.legs[0]}`] });
console.log('  costs', JSON.stringify(costs), 'top root', JSON.stringify(p.root), 'twist', r1(twist));
if (process.env.DBG) for (const [n, q] of Object.entries(poses)) console.log(n, JSON.stringify(GB.bodyClear(L.fk(q, contacts), ds, { skip: /^(hand_|thumb_|forearm_)/ })));
if (process.env.DBG2) { const tl = R.buildTimeline(ex); for (let t = 0; t <= 8.4; t += 0.1) { const b = GB.bodyClear(R.evalPose(L.rig, tl.pose(t), contacts), ds, { skip: /^(hand_|thumb_|forearm_)/ }); if (b.d < 0) console.log(t.toFixed(1), JSON.stringify(b)); } }
