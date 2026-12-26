// Cable Standing Single Delt Row: standing tall
// facing a cable tower with the pulley at shoulder height, set a little to the left. The right hand holds a D-handle
// overhand (palm down); the left hand rests on the left hip. From the arm long toward the pulley, the elbow pulls straight
// back and out at shoulder height (upper arm out to the side) until the hand is in front of the shoulder and the shoulder
// blade is drawn back, then the arm reaches forward again under control. Feet hip width, knees soft (planted leg
// contacts). Authored on the right. Built with build/families/b7-05.js armModule on the b3-shoulders standing base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-standing-single-delt-row';
const meta = M.meta({
  id: ID, name: 'Cable Standing Single Delt Row', url: '',
  aliases: ['One-arm cable rear delt row', 'Standing single-arm high cable row (elbow out)', 'Cable single-arm rear deltoid row'], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Biceps'], equipment: ['Cable machine (pulley at shoulder height)', 'D-handle'],
  mechanics: 'Compound (horizontal abduction, elbow flexion)', plane: 'Transverse', side: 'right', cam: 'top',
  muscles: { target: ['post_deltoid_r'], synergist: ['rhomboids_midtrap_r', 'infraspinatus_r', 'biceps_r', 'lat_deltoid_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'upper_traps_r'], lengthened: [] },
  notes: { post_deltoid_r: 'Horizontal abduction with the elbow out at shoulder height (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draw the shoulder blade back at the end (clinical opinion; Fenwick 2009).', infraspinatus_r: 'Steadies the humeral head (clinical opinion).', biceps_r: 'Bends the elbow (clinical opinion).', lat_deltoid_r: 'Holds the elbow up at shoulder height (clinical opinion).', core: 'Stops the trunk turning toward the pulley (clinical opinion).', obliques_r: 'Resist trunk rotation (clinical opinion).', obliques_l: 'Resist trunk rotation (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', upper_traps_r: 'Keep low: no shrug (clinical opinion).' },
  breathing: { pattern: 'Exhale as the elbow pulls back, inhale as the arm reaches forward.', cadence: 'About 1.4 s pull, 0.5 s hold, 1.9 s return' },
  rx: { reps: '12-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'pull', 'hold', 'return', 'reset'], ['Arm long to the pulley', 'Row the elbow back and out', 'Squeeze', 'Reach forward', 'Reset'],
    ['Stand facing the tower, pulley at shoulder height a little to your left; right hand on the handle, palm down, arm long; left hand on the hip.', 'Breathe out and pull the elbow straight back and out at shoulder height.', 'Hand in front of the shoulder, elbow out to the side; squeeze the back of the shoulder.', 'Breathe in and let the arm reach forward again slowly.', 'Let the shoulder blade spread; repeat, then switch arms.']),
  mistakes: [['Elbow dropping to the ribs', 'Keep the elbow out at shoulder height.'], ['Turning the trunk away from the pulley', 'Keep the chest square; only the arm moves.'], ['Shrugging', 'Keep the shoulder down.'], ['Letting the cable pull the arm forward fast', 'Return in about 2 s.']],
  kin: [['Shoulder horizontal abduction', 'From the arm reaching forward to the elbow in line with the shoulders (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'From near straight to about 90-110 degrees (clinical opinion)', []], ['Cable', 'Pulley at shoulder height in front (standard setup)', []], ['Trunk', 'Tall and square (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; the rear deltoid is a small muscle.'], modify: ['Shoulder pinching: keep the elbow a little below shoulder height.'], regressions: ['Band one-arm rear delt row.'], progressions: ['Heavier stack.', 'Pause in the squeeze.'] },
  act: { post_deltoid_r: [0.1, 0.74], rhomboids_midtrap_r: [0.1, 0.6], infraspinatus_r: [0.08, 0.36], biceps_r: [0.05, 0.36], lat_deltoid_r: [0.08, 0.32], core: [0.1, 0.22], obliques_r: [0.08, 0.2], obliques_l: [0.08, 0.2], forearm_flexors_r: [0.15, 0.28], upper_traps_r: [0.08, 0.2] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.0, label: 'Elbow rows back and out' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const base = F.standing({ stance: 12, knee: 8 });
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(8 - 18 * k), elevate: 2 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const W00 = L.fk(trunkAt(0, 0), base.contacts), S00 = W00.shoulder_r.p;
const A = [r1(S00[0] + 110), r1(S00[1] - 2), r1(S00[2] - 25)];
const REACH = L.reach(14) + 6, toA = V.norm(V.sub(A, S00));
const G0 = V.add(S00, V.scale(toA, REACH)), G1 = [r1(S00[0] + +(process.env.GX ?? 22)), r1(S00[1] + +(process.env.GY ?? -2)), r1(S00[2] + +(process.env.GZ ?? 2))];
const B5 = require('./families/b5-cablepull');
const D0 = toA, D1 = B5.armDir(+(process.env.PL ?? -8), +(process.env.EL ?? 86));
const r = M.armModule({ meta, base, trunkAt, mirror: false, post: M.leftOnHip, N: 12, guess: { plane: 95, elev: 88, axial: -60, pron: 170, flex: 14 },
  gripAt: (f, k) => { const g = B5.lerpV(G0, G1, k); g[1] += 2 * Math.sin(Math.PI * k); return g; },
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B5.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 + 0.5 * k,
  palmAt: () => [0, -1, 0], wPalm: +(process.env.WP ?? 0.6) });
const { ex, poses, contacts } = r;
const W0 = L.fk(poses.start, contacts), S0 = W0.shoulder_r.p;
ex.props = [EQ.cableTower(A, { offset: [10, -12], id: 'tower' }), { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r' } }];
let hb = { d: 1e9 };
const rep = M.lineChecks(ex, [{ anchor: A, side: 'r' }], { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => { const g = EQ.gripPoint(W, 'r').p; for (const sid of ['chest', 'pecs_r', 'deltoid_r', 'jaw', 'head']) { const d = EQ.pointShape(W, g, sid) - 3; if (d < hb.d) hb = { d: +d.toFixed(2), id: sid, t: +t.toFixed(2) }; } } });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
if (hb.d < 0) M.fail(ID, `handle into the body ${JSON.stringify(hb)}`);
const We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
set('Shoulder horizontal abduction', 'setup', `Upper arm ${d(M.horiz(W0))} from straight ahead (arm reaching to the pulley)`); set('Shoulder horizontal abduction', 'peak', `${d(M.horiz(We))} from straight ahead (elbow out, ${r1(We.elbow_r.p[1] - We.shoulder_r.p[1])} cm vs the shoulder)`);
set('Elbow flexion', 'setup', d(C.elbowAng(W0))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Cable', 'setup', `Pulley ${A[1]} cm high in front, ${-A[2] + S0[2]} cm to the left of the right shoulder`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', `${d(M.trunkDeg(W0))} from upright, left hand on the hip`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s with the arm long'); set('Tempo', 'peak', '1.4 s pull, 0.5 s hold, 1.9 s return');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(r.err.end)} ${JSON.stringify(rep.lines)} hand ${JSON.stringify(hb)} jump ${JSON.stringify(jump)} elbow ${C.elbowAng(We).toFixed(0)} horiz ${M.horiz(We).toFixed(0)}`);
