// Cable Single Arm High Row: seated tall on a
// box facing a cable tower with the pulley set above head height, feet flat on the floor (planted leg contacts). The
// right hand holds a D-handle with an overhand grip. From the arm long, reaching up toward the pulley with the shoulder
// blade forward and up, the elbow pulls back and down, high and out to the side, until the hand is beside the upper
// chest with the elbow about shoulder height and the shoulder blade drawn back; then the arm reaches back up. The trunk
// stays upright and square; the left hand rests on the left thigh-hip. One-arm version of author-cable-high-row.js.
// Authored on the right. Built with build/families/b8-07.js oneArm (b7-05 armModule) on the b5-cablepull seated box.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const P = require('./families/b8-07');

const ID = 'cable-single-arm-high-row';
const meta = M.meta({
  id: ID, name: 'Cable Single Arm High Row', url: '',
  aliases: ['One-arm seated high cable row', 'Single-arm high-pulley row', 'Unilateral cable high row'], bodyPart: 'Back (upper back and rear deltoid)', secondary: ['Latissimus dorsi', 'Biceps', 'Core (anti-rotation)'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Box or bench (seat)'],
  mechanics: 'Compound (shoulder extension and horizontal abduction, elbow flexion)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['rhomboids_midtrap_r', 'post_deltoid_r'], synergist: ['lats_r', 'biceps_r', 'infraspinatus_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['rhomboids_midtrap_r', 'lats_r'] },
  notes: { rhomboids_midtrap_r: 'Draw the shoulder blade back and down at the finish (Fenwick 2009 for rows).', post_deltoid_r: 'Pulls the elbow back high and out (Schoenfeld 2013).', lats_r: 'Draws the arm down from the high reach (clinical opinion).', biceps_r: 'Bends the elbow (clinical opinion).', infraspinatus_r: 'Steadies the shoulder with the elbow high (clinical opinion).', core: 'Keeps the trunk square against the one-sided pull (clinical opinion).', obliques_r: 'Resist rotation toward the pulley (clinical opinion).', obliques_l: 'Resist rotation toward the pulley (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', spinal_extensors_r: 'Hold the trunk tall (clinical opinion).', spinal_extensors_l: 'Hold the trunk tall (clinical opinion).' },
  breathing: { pattern: 'Exhale as the elbow pulls back, inhale as the arm reaches up.', cadence: 'About 1.4 s pull, 0.5 s squeeze, 1.9 s return' },
  rx: { reps: '10-15 per side', tempo: '1.5-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'pull', 'squeeze', 'return', 'reset'], ['Arm long, reaching up', 'Row back and down', 'Squeeze', 'Reach back up', 'Stretch'],
    ['Sit tall facing the high pulley, handle in the right hand overhand, arm reaching up toward the pulley.', 'Breathe out and row the elbow back and down, high and out to the side.', 'Hand beside the upper chest, elbow about shoulder height; squeeze the shoulder blade back.', 'Breathe in and let the arm reach back up slowly.', 'Let the shoulder blade glide forward and up without leaning back.']),
  mistakes: [['Leaning back to pull', 'Stay tall; only the arm and shoulder blade move.'], ['Twisting toward the working side', 'Keep the chest square to the tower.'], ['Dropping the elbow to the ribs', 'Keep the elbow high and out for the upper back.'], ['Shrugging at the finish', 'Draw the shoulder blade back and down.']],
  kin: [['Shoulder abduction', 'From the arm reaching up toward the pulley to the elbow about shoulder height, out to the side (clinical opinion)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)', []], ['Cable', 'High pulley, in front (standard setup)', []], ['Trunk', 'Upright and square (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Keep the load modest; the shoulder works with the elbow high.'], modify: ['Shoulder discomfort: let the elbow finish a little lower.'], regressions: ['Band single-arm high row.'], progressions: ['Heavier stack.', 'Pause at the squeeze.'] },
  act: { rhomboids_midtrap_r: [0.1, 0.68], post_deltoid_r: [0.1, 0.62], lats_r: [0.1, 0.45], biceps_r: [0.1, 0.42], infraspinatus_r: [0.08, 0.3], core: [0.1, 0.22], obliques_r: [0.08, 0.2], obliques_l: [0.08, 0.2], forearm_flexors_r: [0.2, 0.3], spinal_extensors_r: [0.1, 0.18], spinal_extensors_l: [0.1, 0.18] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.0, label: 'Elbow rows back and down, out wide' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});

const sb = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const base = { pose: sb.pose, contacts: sb.contacts };
const lHand = (q) => { q.ch.shoulder_l = { plane: 40, elev: 18, axial: 0 }; q.ch.elbow_l = { flex: 40 }; q.ch.wrist_l = { pron: 90, flex: 0, dev: 0 }; return q; };
const trunkAt = (f, k) => { const p = B.leanTo(sb, 2 - 4 * k); p.ch.sc_r = { protract: r1(12 - 26 * k), elevate: r1(10 - 12 * k) }; p.ch.sc_l = { protract: 2, elevate: 0 }; p.ch.neck_c7 = { rot: 0, flex: -3 }; p.ch.head_c1 = { rot: 0, flex: -4 }; return p; };
const W00 = L.fk(trunkAt(0, 0), base.contacts), W11 = L.fk(trunkAt(1, 1), base.contacts), S0 = W00.shoulder_r.p, S1 = W11.shoulder_r.p;
const A = [r1(S0[0] + 110), 185, r1(S0[2])];
const REACH = L.reach(12) + 7, toA = V.norm(V.sub(A, S0));
const G0 = V.add(S0, V.scale(toA, REACH)), G1 = [r1(B.extreme(W11, 'chest', [1, 0, 0])[0] + +(process.env.GX ?? 8)), r1(S1[1] - +(process.env.GY ?? 2)), r1(S1[2] + +(process.env.GZ ?? 12))];
const D0 = toA, D1 = B.armDir(+(process.env.PL ?? -18), +(process.env.EL ?? 82));
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k, W) => { const u = V.norm(V.sub(B.lerpV(G0, G1, k), elbowAt(f, k, W))), Pd = V.norm([0.3, -1, 0]); return V.norm(V.sub(Pd, V.scale(u, V.dot(u, Pd)))); };
const r = P.oneArm({ id: ID, meta, base, trunkAt, A, N: 12, post: (q) => lHand(q), props: [sb.seat], tower: { height: 200, offset: [10, -12] },
  guess: { plane: 75, elev: 115, axial: -40, pron: 170, flex: 12 }, hbIds: ['chest', 'pecs_r', 'jaw', 'head', 'neck', 'deltoid_r'],
  path: { gripAt: (f, k) => B.lerpV(G0, G1, k), elbowAt, wElbowAt: (k) => 0.05 + 0.9 * k * k * k, palmAt, wPalm: 2 } });
const { ex, W0, We, rep } = r;
let seatLow = 1e9; H.loopReport(ex, { probe: (W) => { seatLow = Math.min(seatLow, B.thighOnSeat(W, sb.seat)); } });
if (seatLow < -1.5) M.fail(ID, `thighs into the seat ${seatLow.toFixed(2)}`);
const set = H.setKin(ex), d = M.deg;
set('Shoulder abduction', 'setup', `Upper arm ${d(B.armTrunk(W0))} from the trunk, reaching up toward the pulley`); set('Shoulder abduction', 'peak', `${d(B.armTrunk(We))} from the trunk (elbow ${Math.round(We.elbow_r.p[1] - We.shoulder_r.p[1])} cm from shoulder height, ${Math.round(We.shoulder_r.p[0] - We.elbow_r.p[0])} cm behind)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(W0))} (arm long)`); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Cable', 'setup', `Pulley ${A[1]} cm high, in line with the right shoulder`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', `${d(Math.abs(M.trunkDeg(W0)))} from upright, seated tall`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.6 s with the arm long'); set('Tempo', 'peak', '1.4 s pull, 0.5 s squeeze, 1.9 s return');
P.finish(ID, ex, { err: M.maxErr(r.err), errEnd: r.err.end, lines: rep.lines, hb: r.hb, jump: r.jump, floor: rep.floor, slide: rep.slide, seat: seatLow.toFixed(2), elbow: C.elbowAng(We).toFixed(0) });
