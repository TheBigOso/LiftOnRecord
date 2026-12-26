// Cable one arm lat pulldown: seated upright on
// a box under a high pulley, feet flat on the floor (planted leg contacts). The right hand holds a single D-handle
// overhead, palm forward, arm long with the shoulder blade lifted. The elbow drives down and slightly back to the side
// of the ribs as the hand turns in to a neutral grip beside the shoulder, the shoulder blade drawn down; the trunk leans
// back a few degrees. Then the arm rises under control. The left hand rests on the left thigh. One-arm version of the
// cable dual handle lat pulldown (author-cable-dual-handle-lat-pulldown.js, b7-04). Authored on the right. Built with
// build/families/b8-07.js oneArm (b7-05 armModule) on the b5-cablepull seated box.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const P = require('./families/b8-07');

const ID = 'cable-one-arm-lat-pulldown';
const meta = M.meta({
  id: ID, name: 'Cable one arm lat pulldown', url: '',
  aliases: ['Single-arm cable lat pulldown', 'Seated one-arm pulldown (D-handle)', 'Unilateral lat pulldown'], bodyPart: 'Back (latissimus dorsi)', secondary: ['Biceps', 'Lower trapezius', 'Rear deltoid'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Box or bench (seat)'],
  mechanics: 'Compound (shoulder adduction and extension, elbow flexion)', plane: 'Frontal', side: 'right', cam: 'front',
  muscles: { target: ['lats_r'], synergist: ['biceps_r', 'rhomboids_midtrap_r', 'post_deltoid_r', 'triceps_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: draws the arm down from overhead to the side (Lusk 2010 for pulldown activation).', biceps_r: 'Bends the elbow (Lusk 2010).', rhomboids_midtrap_r: 'Draw the shoulder blade down and back (clinical opinion).', post_deltoid_r: 'Assists as the elbow finishes slightly behind the trunk (clinical opinion).', triceps_r: 'The long head assists shoulder extension (clinical opinion).', core: 'Keeps the trunk still against the one-sided pull (clinical opinion).', obliques_r: 'The working-side obliques resist side bending toward the pull (clinical opinion).', obliques_l: 'Resist side bending (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).' },
  breathing: { pattern: 'Exhale as the elbow drives down, inhale as the arm rises.', cadence: 'About 1.4 s down, 0.5 s hold, 1.9 s up' },
  rx: { reps: '10-12 per side', tempo: '1.5-0.5-2-0', progression: 'Add a plate on the stack once 12 strict reps are easy' },
  phases: M.phases5(['setup', 'pull', 'squeeze', 'return', 'reset'], ['Arm long overhead', 'Drive the elbow down', 'Squeeze', 'Rise with control', 'Stretch'],
    ['Sit tall under the pulley, right hand on the handle overhead, palm forward; left hand on the thigh.', 'Breathe out and drive the elbow down to the side of the ribs, turning the palm in.', 'Hand beside the shoulder, shoulder blade down; squeeze the side of the back.', 'Breathe in and let the arm rise slowly to full length.', 'Let the shoulder blade lift for a full stretch, then pull again.']),
  mistakes: [['Leaning far back or to the side', 'Stay tall with only a slight lean back.'], ['Pulling with the hand, not the elbow', 'Think of driving the elbow to the back pocket.'], ['Cutting the stretch short', 'Let the arm reach fully overhead each rep.'], ['Shrugging at the bottom', 'Draw the shoulder blade down.']],
  kin: [['Shoulder elevation', 'From overhead (about 160-170 degrees) to the elbow by the ribs (clinical opinion; Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)', []], ['Grip', 'Palm forward at the top, turning to neutral at the bottom (clinical opinion)', []], ['Trunk lean', 'Upright to a few degrees back (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Lower the stack slowly; do not let it yank the arm up.'], modify: ['Shoulder discomfort overhead: stop the return short of full stretch.'], regressions: ['Band single-arm pulldown.'], progressions: ['Heavier stack.', 'Pause at the bottom.'] },
  act: { lats_r: [0.15, 0.75], biceps_r: [0.1, 0.48], rhomboids_midtrap_r: [0.1, 0.42], post_deltoid_r: [0.08, 0.3], triceps_r: [0.06, 0.18], core: [0.1, 0.2], obliques_r: [0.1, 0.22], obliques_l: [0.08, 0.16], forearm_flexors_r: [0.22, 0.32] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.0, label: 'Elbow drives down to the ribs' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const sb = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const base = { pose: sb.pose, contacts: sb.contacts };
const lHand = (q) => { q.ch.shoulder_l = { plane: 40, elev: 18, axial: 0 }; q.ch.elbow_l = { flex: 40 }; q.ch.wrist_l = { pron: 90, flex: 0, dev: 0 }; return q; };
const LEAN0 = -3, LEAN1 = -9, TOPFLEX = 12;
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(sb, lean, { spine: { spine_t6: { flex: r1(2 - 5 * k) } } });
  p.ch.sc_r = { protract: r1(4 - 12 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = { protract: 2, elevate: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.5 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-6 - 0.3 * lean) };
  return p;
};
const W00 = L.fk(trunkAt(0, 0), base.contacts), W11 = L.fk(trunkAt(1, 1), base.contacts), S0 = W00.shoulder_r.p, S1 = W11.shoulder_r.p;
const R0 = L.reach(TOPFLEX) + 7, Z0 = r1(S0[2] - 2);
const G0 = [r1(S0[0] + 8), r1(S0[1] + Math.sqrt(R0 * R0 - 64 - (Z0 - S0[2]) ** 2)), Z0];
const G1 = [r1(B.extreme(W11, 'chest', [1, 0, 0])[0] + ENV('GX', 6)), r1(S1[1] + ENV('GY', 6)), r1(S1[2] + ENV('GZ', 10))];
const D0 = B.armDir(45, 160), D1 = B.armDir(ENV('PL', 10), ENV('EL', 36));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 4 * Math.sin(Math.PI * k); return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))), w = V.norm(B.lerpV([1, 0, 0], [0, 0, -1], k)); return V.norm(V.sub(w, V.scale(u, V.dot(w, u)))); };
const A = [r1(G0[0] + 2), 238, Z0];
const r = P.oneArm({ id: ID, meta, base, trunkAt, A, N: 14, post: lHand, props: [sb.seat], tower: { offset: [-45, 0], height: 248 },
  guess: { plane: 10, elev: 40, axial: 40, pron: 90, flex: 120 }, hbIds: ['head', 'jaw', 'chest', 'ribcage', 'deltoid_r'],
  path: { gripAt, elbowAt, wElbowAt: () => 0.3, palmAt, wPalm: 3 } });
const { ex, W0, We, rep } = r;
let seatLow = 1e9; H.loopReport(ex, { probe: (W) => { seatLow = Math.min(seatLow, B.thighOnSeat(W, sb.seat)); } });
if (seatLow < -1.5) M.fail(ID, `thighs into the seat ${seatLow.toFixed(2)}`);
ex.checks.measure = { name: 'trunkFlexion', min: 2, max: 20 };
const set = H.setKin(ex), d = M.deg;
set('Shoulder elevation', 'setup', `${d(B.armTrunk(W0))} from the trunk (overhead)`); set('Shoulder elevation', 'peak', `${d(B.armTrunk(We))} (elbow by the ribs)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(W0))} (arm long)`); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Grip', 'setup', 'Palm forward under the pulley'); set('Grip', 'peak', 'Neutral (palm in) beside the shoulder');
set('Trunk lean', 'setup', `${d(-M.trunkDeg(W0))} back`); set('Trunk lean', 'peak', `${d(-M.trunkDeg(We))} back`);
set('Tempo', 'setup', 'Stretch 0.6 s at the top'); set('Tempo', 'peak', '1.4 s down, 0.5 s hold, 1.9 s up');
P.finish(ID, ex, { err: M.maxErr(r.err), errEnd: r.err.end, lines: rep.lines, hb: r.hb, jump: r.jump, floor: rep.floor, slide: rep.slide, seat: seatLow.toFixed(2), elbow: C.elbowAng(We).toFixed(0) });
