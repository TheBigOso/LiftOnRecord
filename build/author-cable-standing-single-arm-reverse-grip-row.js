// Cable Standing Single Arm Reverse grip Row:
// standing facing a cable tower with the pulley at about waist height, feet hip width (planted leg contacts), knees bent
// about 20 degrees, chest tall with a slight forward lean, braced and still. The right hand holds a D-handle with an
// underhand grip (palm up). From the arm long toward the pulley (shoulder blade forward), the elbow drives straight back
// close to the side until the hand reaches the lower ribs and the shoulder blade is drawn back, then the arm reaches
// forward again. The left hand rests on the left hip. Authored on the right. Built with build/families/b8-07.js oneArm
// (b7-05 armModule, b5-cablepull pullKeys) on the b3-shoulders standing base, following author-cable-standing-row.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const P = require('./families/b8-07');

const ID = 'cable-standing-single-arm-reverse-grip-row';
const meta = M.meta({
  id: ID, name: 'Cable Standing Single Arm Reverse grip Row', url: '',
  aliases: ['One-arm underhand cable row', 'Standing single-arm supinated cable row', 'Single-arm reverse-grip cable row'], bodyPart: 'Back (latissimus dorsi)', secondary: ['Middle back (rhomboids, middle trapezius)', 'Biceps', 'Rear deltoid'], equipment: ['Cable machine (pulley at waist height)', 'D-handle'],
  mechanics: 'Compound (shoulder extension, elbow flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['lats_r'], synergist: ['rhomboids_midtrap_r', 'biceps_r', 'post_deltoid_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'quads_r', 'quads_l'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: the elbow travels back close to the side (shoulder extension); rows load the latissimus well (Fenwick 2009).', rhomboids_midtrap_r: 'Draw the shoulder blade back at the finish (Fenwick 2009).', biceps_r: 'The underhand grip puts the biceps in a strong line of pull (clinical opinion).', post_deltoid_r: 'Assists shoulder extension past the trunk (clinical opinion).', core: 'Braces against the one-sided pull (clinical opinion).', obliques_r: 'Resist trunk rotation toward the pulley (clinical opinion).', obliques_l: 'Resist trunk rotation toward the pulley (clinical opinion).', spinal_extensors_r: 'Hold the tall chest in the slight lean (Fenwick 2009).', spinal_extensors_l: 'Hold the tall chest in the slight lean (Fenwick 2009).', forearm_flexors_r: 'Grip the handle (clinical opinion).', quads_r: 'Hold the soft knee bend (clinical opinion).', quads_l: 'Hold the soft knee bend (clinical opinion).' },
  breathing: { pattern: 'Exhale as the elbow drives back, inhale as the arm reaches forward.', cadence: 'About 1.4 s pull, 0.5 s squeeze, 1.9 s return' },
  rx: { reps: '10-12 per side', tempo: '1.5-0.5-2-0', progression: 'Add a plate on the stack once 12 strict reps are easy' },
  phases: M.phases5(['setup', 'pull', 'squeeze', 'return', 'reset'], ['Arm long, palm up', 'Drive the elbow back', 'Squeeze', 'Reach forward', 'Stretch'],
    ['Face the tower, handle in the right hand palm up, knees soft, chest tall with a slight lean; left hand on the hip.', 'Breathe out and drive the elbow straight back, close to the side.', 'Hand at the lower ribs; squeeze the shoulder blade back and down.', 'Breathe in and let the arm reach forward slowly.', 'Let the shoulder blade glide forward without twisting the trunk.']),
  mistakes: [['Twisting the trunk to pull', 'Keep the hips and shoulders square to the tower.'], ['Flaring the elbow', 'Keep the elbow close to the side with the palm up.'], ['Curling the weight with the biceps', 'Think of driving the elbow back, not lifting the hand.'], ['Shrugging at the finish', 'Draw the shoulder blade back and down.']],
  kin: [['Shoulder extension', 'From the arm reaching forward to the elbow just behind the trunk (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)', []], ['Grip', 'Underhand (supinated) D-handle (clinical opinion)', []], ['Cable', 'Pulley at about waist height (standard setup)', []], ['Trunk', 'Slight forward lean, knees soft, braced (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Keep the back neutral; brace before each pull.'], modify: ['Low-back discomfort: stand more upright with a lighter stack.'], regressions: ['Band single-arm row.'], progressions: ['Heavier stack.', 'Pause at the squeeze.'] },
  act: { lats_r: [0.12, 0.72], rhomboids_midtrap_r: [0.1, 0.55], biceps_r: [0.1, 0.5], post_deltoid_r: [0.08, 0.35], core: [0.12, 0.25], obliques_r: [0.1, 0.22], obliques_l: [0.1, 0.22], spinal_extensors_r: [0.15, 0.25], spinal_extensors_l: [0.15, 0.25], forearm_flexors_r: [0.2, 0.32], quads_r: [0.12, 0.15], quads_l: [0.12, 0.15] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.0, label: 'Elbow drives back' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const base = F.standing({ stance: 12, knee: 20, lean: 12 });
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(12 - 24 * k), elevate: r1(1 - 4 * k) }; p.ch.sc_l = { protract: 2, elevate: 0 }; p.ch.neck_c7 = { rot: 0, flex: -5 }; p.ch.head_c1 = { rot: 0, flex: -2 }; return p; };
const W00 = L.fk(trunkAt(0, 0), base.contacts), W11 = L.fk(trunkAt(1, 1), base.contacts), S0 = W00.shoulder_r.p;
const A = [r1(S0[0] + 125), 100, r1(S0[2] - 4)];
const REACH = L.reach(12) + 7, toA = V.norm(V.sub(A, S0));
const G0 = V.add(S0, V.scale(toA, REACH)), G1 = [r1(B.extreme(W11, 'abdomen', [1, 0, 0])[0] + +(process.env.GX ?? 11)), r1(W11.shoulder_r.p[1] - +(process.env.GY ?? 30)), r1(S0[2] + 3)];
const D0 = toA, D1 = B.armDir(-55, 35);
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
// underhand: palm square to the forearm, facing up (and back toward the body at the finish)
const palmAt = (f, k, W) => { const u = V.norm(V.sub(B.lerpV(G0, G1, k), elbowAt(f, k, W))), Pu = V.norm([-0.1, 1, +(process.env.PZ ?? -0.3)]); return V.norm(V.sub(Pu, V.scale(u, V.dot(u, Pu)))); };
const r = P.oneArm({ id: ID, meta, base, trunkAt, A, N: 12, guess: { plane: 85, elev: 80, axial: -60, pron: -10, flex: 15 },
  hbIds: ['abdomen', 'ribcage', 'pelvis', 'thigh_r'],
  path: { gripAt: (f, k) => B.lerpV(G0, G1, k), elbowAt, wElbowAt: (k) => 0.05 + 0.9 * k * k * k, palmAt, wPalm: 2 } });
const { ex, W0, We, rep } = r;
const set = H.setKin(ex), d = M.deg;
const ext = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)) * Math.sign((W.elbow_r.p[0] - W.shoulder_r.p[0]) || 1);
set('Shoulder extension', 'setup', `Upper arm ${d(ext(W0))} forward of the trunk line (reaching to the pulley)`); set('Shoulder extension', 'peak', `${d(Math.abs(ext(We)))} ${ext(We) < 0 ? 'behind' : 'forward of'} the trunk line, elbow by the side`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(W0))} (arm long)`); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Grip', 'setup', 'Underhand, palm up'); set('Grip', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${A[1]} cm high, in line with the right shoulder`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', `${d(M.trunkDeg(W0))} forward of upright, knees ${d(H.kneeOf(W0, 'r'))}, left hand on the hip`); set('Trunk', 'peak', 'Unchanged (pelvis still)');
set('Tempo', 'setup', 'Stretch 0.6 s with the arm long'); set('Tempo', 'peak', '1.4 s pull, 0.5 s squeeze, 1.9 s return');
P.finish(ID, ex, { err: M.maxErr(r.err), errEnd: r.err.end, lines: rep.lines, hb: r.hb, jump: r.jump, floor: rep.floor, slide: rep.slide, elbow: C.elbowAng(We).toFixed(0), ext: ext(We).toFixed(0) });
