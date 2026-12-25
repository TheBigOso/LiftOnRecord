// 5 Sec Fist Against Chin:
// standing tall, feet hip width (planted). The right hand comes up and rests under the chin (the rig hand lies flat, palm up,
// as the fist's top surface), elbow down in front of the chest. Press the chin gently down into the hand while the hand
// resists, so the head barely moves (isometric neck flexion), hold 5 s, release and lower the arm. Authored on the right;
// the player mirrors it. Arm channels solved for the hand position and orientation; neck channels change by a few degrees.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const ID = '5-sec-fist-against-chin';

const meta = B.meta({
  id: ID, name: '5 Sec Fist Against Chin', aliases: ['Isometric neck flexion with fist resistance', 'Chin press into fist', 'Manual resisted neck flexion hold'],
  bodyPart: 'Neck (neck flexors)', secondary: [], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Isometric neck flexion against the hand', plane: 'Sagittal', laterality: 'One hand (authored on the right; either hand)', side: 'right',
  muscles: { target: ['upper_traps*'], synergist: ['ant_deltoid_r', 'biceps_r'], stabilizer: ['core', 'forearm_flexors_r'] },
  notes: { 'upper_traps*': 'The rig has no sternocleidomastoid or deep neck flexor muscles; the upper trapezius region stands in for the neck muscles that press the chin down (clinical opinion).', 'biceps_r': 'The arm holds the fist up against the chin pressure (clinical opinion).' },
  breathing: ['Breathe normally through the hold; do not hold the breath.', 'Hand up about 1 s, 5 s press, release about 1 s'],
  rx: ['1-2', '5-10 holds of 5 s', '5 s press, 5 s rest', 'Daily', 'Firmer press, then longer holds (up to 10 s)'],
  phases: [
    ['setup', 'Stand tall', 0, 0.6, 'natural', 0.05, 'Stand tall, eyes level, shoulders relaxed.'],
    ['place', 'Fist under the chin', 0.6, 1.6, 'natural', 0.2, 'Bring the fist up and rest it under the chin, elbow down in front of the chest.'],
    ['press', 'Press 5 s', 1.6, 6.6, 'natural', 1, 'Press the chin gently down into the fist; the fist pushes back so the head stays still. Hold 5 s.'],
    ['release', 'Release', 6.6, 7.4, 'natural', 0.2, 'Ease off slowly, then lower the arm.'],
    ['reset', 'Rest', 7.4, 8.2, 'natural', 0.05, 'Rest and repeat.'],
  ],
  mistakes: [['Letting the head nod down', 'Match the push with the fist so the head stays still.'], ['Pushing too hard', 'About half effort or less; build up over weeks.'], ['Shrugging or clenching the jaw', 'Shoulders down, teeth apart, tongue resting.'], ['Holding the breath', 'Breathe normally through the hold.']],
  kin: [['Neck', 'Still (isometric) with a slight chin tuck (clinical opinion)', []], ['Fist', 'Under the chin, elbow down in front (clinical opinion)', []], ['Trunk', 'Upright and still (clinical opinion)', []], ['Tempo', '5 s holds (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Neck pain that spreads into an arm, dizziness or headache: stop and get it checked.', 'Gentle, gradual pressure only; never jerk.'], modify: ['Seated on a chair if standing is tiring.'], regressions: ['Chin tuck without resistance.', 'Lighter press.'], progressions: ['Longer holds.', 'Isometric presses in the other directions (forehead, back of the head, sides).'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 45, pitch: 8, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion',
});

const ST = S.standing({ stance: 10, knee: 3 });
const base = clone(ST.pose), contacts = ST.contacts;
B.arm(base, 'r', [10, 8, 0], 10, [80, 0, 0], [0, 0]); B.arm(base, 'l', [10, 8, 0], 10, [80, 0, 0], [0, 0]);
const jawLow = (W) => { const g = L.R.shapeWorld(W, B.shapeOf('jaw')); return g.kind === 'capsule' ? [ (g.a[0] + g.b[0]) / 2, Math.min(g.a[1] - g.r[0], g.b[1] - g.r[1]), (g.a[2] + g.b[2]) / 2 ] : H.lowPoint(W, 'jaw'); };
function handUnderChin(p0, drop = 0) {
  const W0 = L.fk(p0, contacts), J = jawLow(W0), C = [J[0] - 1, J[1] - 2.6 - drop, 0];
  const AX = V.norm([0.45, 0, -1]);
  let best = null;
  for (const g of [[60, 40, 60, 120, 0], [80, 30, 90, 130, 90], [40, 50, 30, 120, -90], [70, 35, 0, 125, 180], [90, 25, -30, 135, 90], [100, 40, 40, 130, 0], [60, 30, -60, 130, -90]]) {
    const q = clone(p0); B.arm(q, 'r', [g[0], g[1], g[2]], g[3], [g[4], 0, 0]);
    const r = L.solvePose(q, ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'], [
      (W) => { const ax = V.norm(V.sub(W.handtip_r.p, W.wrist_r.p)), c = V.add(W.wrist_r.p, V.scale(ax, 8)); return [...V.sub(c, C).map((v) => v * 3), ...V.sub(ax, AX).map((v) => v * 2), ...V.sub(Q.rot(W.wrist_r.q, [1, 0, 0]), [0, 1, 0]).map((v) => v * 1.5)]; },
      (W, qq) => [Math.max(0, qq.ch.elbow_r.flex - 148) * 3, Math.max(0, qq.ch.wrist_r.flex - 75) * 3, Math.max(0, -85 - qq.ch.wrist_r.flex) * 3, Math.max(0, qq.ch.wrist_r.dev - 33) * 3, Math.max(0, -18 - qq.ch.wrist_r.dev) * 3, Math.max(0, qq.ch.shoulder_r.plane - 138) * 3, Math.max(0, 3 - qq.ch.shoulder_r.elev) * 5, Math.max(0, -55 - qq.ch.shoulder_r.plane) * 3],
      (W) => [Math.max(0, W.elbow_r.p[1] - (W.wrist_r.p[1] - 12)) * 0.5]], { iters: 400, contacts });
    if (!best || r.cost < best.cost) best = r;
  }
  const p = best.pose; for (const [j, c] of [['shoulder_r', 'axial'], ['wrist_r', 'pron'], ['shoulder_r', 'plane']]) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  p.__cost = best.cost; return p;
}
const neck = (p, c7, c1) => { const q = clone(p); q.ch.neck_c7 = { rot: 0, flex: c7 }; q.ch.head_c1 = { rot: 0, flex: c1 }; return q; };
const stand = neck(base, 0, 0);
const on = handUnderChin(neck(base, 2, 4));
const press = neck(on, 3, 6); // chin presses down into the hand (a couple of degrees; the hand resists)
const half = clone(stand); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) for (const c in on.ch[j]) half.ch[j][c] = r1((stand.ch[j][c] ?? 0) * 0.5 + on.ch[j][c] * 0.5);
half.ch.elbow_r.flex = r1(Math.min(148, on.ch.elbow_r.flex * 0.85));
const costs = { on: on.__cost }; delete on.__cost; delete press.__cost;
const poses = { stand, half, on, press };
const keyframes = [[0, 'stand'], [0.6, 'stand'], [1.1, 'half'], [1.6, 'on'], [2.2, 'press'], [6.0, 'press'], [6.6, 'on'], [7.0, 'half'], [7.4, 'stand'], [8.2, 'stand']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const Wp = L.fk(press, contacts), J = jawLow(Wp), handTop = (W) => { const g = L.R.shapeWorld(W, B.shapeOf('hand_r')); return g; };
const ax = V.norm(V.sub(Wp.handtip_r.p, Wp.wrist_r.p)), hc = V.add(Wp.wrist_r.p, V.scale(ax, 8));
const set = H.setKin(ex);
set('Neck', 'setup', 'Neutral'); set('Neck', 'peak', `C7 ${press.ch.neck_c7.flex}°, C1 ${press.ch.head_c1.flex}° (slight tuck, held)`);
set('Fist', 'setup', 'Arm by the side'); set('Fist', 'peak', `Under the chin (hand centre ${r1(J[1] - hc[1])} cm below the jaw), elbow ${r1(Wp.wrist_r.p[1] - Wp.elbow_r.p[1])} cm below the wrist`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1 s up, 5 s press, 0.8 s release');
B.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, on: [on.ch.shoulder_r, on.ch.elbow_r, on.ch.wrist_r], gapJaw: r1(J[1] - hc[1]), dx: r1(hc[0] - J[0]), slide: rep.slide, jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', costs.on > 2 && 'hand not under the chin', B.limits(poses).length && 'limits']);
