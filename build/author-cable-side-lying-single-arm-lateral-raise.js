// Cable Side Lying Single Arm Lateral Raise:
// lying on the left side on a mat, hips and knees bent and stacked, the bottom (left) hand under the side of the head.
// The right hand holds a D-handle on the cable from a low pulley beyond the feet, set at about hip height so the cable
// runs over the hips and legs. From the hand resting just above the right hip, the long arm (soft fixed elbow) raises out
// to the side in the body's frontal plane until it points at the ceiling, pauses, and lowers under control. Lying on the
// side puts the most cable tension at the bottom of the raise, the opposite of the standing dumbbell raise. The trunk stays
// stacked (pelvis still). Authored on the right. Built with build/families/b7-05.js flyArc on the b6-06 sideLie base.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const G6 = require('./families/b6-06');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-side-lying-single-arm-lateral-raise';
const meta = M.meta({
  id: ID, name: 'Cable Side Lying Single Arm Lateral Raise', url: '',
  aliases: ['Side-lying cable lateral raise', 'Lying one-arm cable side raise', 'Cable side-lying shoulder abduction'], bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Supraspinatus', 'Upper trapezius'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Mat'],
  mechanics: 'Isolation (shoulder abduction)', plane: 'Frontal', side: 'right', cam: 'front',
  muscles: { target: ['lat_deltoid_r'], synergist: ['ant_deltoid_r', 'post_deltoid_r', 'upper_traps_r', 'serratus_r'], stabilizer: ['infraspinatus_r', 'obliques_l', 'core', 'forearm_flexors_r'], lengthened: [] },
  notes: { lat_deltoid_r: 'Prime mover of abduction; side-lying with a cable loads the start of the range (Campos 2020; Reinold 2007).', ant_deltoid_r: 'Assists (Franke 2015).', post_deltoid_r: 'Assists (Franke 2015).', upper_traps_r: 'Upward rotation of the shoulder blade near the top (clinical opinion).', serratus_r: 'Upward rotation of the shoulder blade (clinical opinion).', infraspinatus_r: 'Steadies the humeral head (Reinold 2007).', obliques_l: 'Keep the trunk stacked on its side (clinical opinion).', core: 'Keeps the trunk stacked (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arm rises, inhale as it lowers.', cadence: 'About 1.4 s up, 0.5 s hold, 1.9 s down' },
  rx: { reps: '12-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'raise', 'hold', 'lower', 'reset'], ['Hand by the hip', 'Raise', 'Arm to the ceiling', 'Lower with control', 'Reset'],
    ['Lie on your left side, knees bent and stacked, feet toward the low pulley; right hand on the handle just above the hip.', 'Breathe out and raise the long arm out to the side until it points at the ceiling.', 'Pause with the arm vertical; keep the trunk stacked.', 'Breathe in and lower the arm back toward the hip slowly.', 'Stop with the hand just above the hip; repeat, then switch sides.']),
  mistakes: [['Rolling the trunk back to lift', 'Keep the hips and shoulders stacked.'], ['Bending the elbow to shorten the lever', 'Keep the same soft bend.'], ['Shrugging toward the ear', 'Keep the shoulder blade down.'], ['Resting the hand on the hip between reps', 'Hover just above it.']],
  kin: [['Shoulder abduction', 'From the arm along the side to about 90 degrees from the trunk (vertical) (clinical opinion); the lateral deltoid is the prime mover (Campos 2020)', ['campos2020', 'reinold2007', 'franke2015']], ['Elbow flexion', 'Soft and fixed, about 10-15 degrees (clinical opinion)', []], ['Body position', 'Side-lying, knees bent and stacked (clinical opinion)', []], ['Cable', 'Low pulley beyond the feet at about hip height (standard setup)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Use a light load.'], modify: ['Shoulder pinching near the top: stop at about 60-70 degrees.'], regressions: ['Side-lying raise without load.'], progressions: ['Heavier stack.', 'Pause at the top.'] },
  act: { lat_deltoid_r: [0.12, 0.72], ant_deltoid_r: [0.08, 0.32], post_deltoid_r: [0.08, 0.3], upper_traps_r: [0.08, 0.3], serratus_r: [0.08, 0.26], infraspinatus_r: [0.08, 0.28], obliques_l: [0.1, 0.18], core: [0.1, 0.16], forearm_flexors_r: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Arm rises to the ceiling' }],
  checks: { stillJoints: ['pelvis'] },
});

const side = G6.sideLie(), b0 = side.pose;
const W0 = L.fk(b0);
const axis = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
const fwd0 = Q.rot(W0.spine_t6.q, [1, 0, 0]), fr = V.norm(V.sub(fwd0, V.scale(axis, V.dot(fwd0, axis))));
let up = V.norm(V.cross(axis, fr)); if (up[1] < 0) up = V.scale(up, -1); // away from the floor, perpendicular to the trunk
const A0 = +(process.env.A0 ?? 4) * Math.PI / 180;
const d0 = V.add(V.add(V.scale(axis, -Math.cos(A0)), V.scale(up, Math.sin(A0))), V.scale(fr, 0.12)), d1 = V.add(up, V.scale(fr, 0.06));
const base = { pose: b0, contacts: [] };
const trunkAt = (f, k) => { const p = clone(b0); p.ch.sc_r = { protract: 2, elevate: r1(6 * k) }; return p; };
const r = M.flyArc({ meta, base, trunkAt, mirror: false, d0, d1, flex: 12, guess: { plane: 40, elev: 20, axial: 0, pron: 90, flex: 12 } });
const { ex, poses, contacts } = r;
const Wp = L.fk(poses.start, contacts);
const hipTop = Math.max(M.shapeTop(Wp, 'pelvis'), M.shapeTop(Wp, 'buttock_r'), M.shapeTop(Wp, 'thigh_r'), M.shapeTop(Wp, 'quad_r'));
const Pp = V.add(Wp.hip_r.p, V.scale(axis, -+(process.env.AD ?? 130)));
const A = [r1(Pp[0] - 12 * fr[0]), r1(hipTop + +(process.env.AY ?? 10)), r1(Pp[2] - 12 * fr[2])];
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0]), 0, r1(W0.pelvis.p[2])], size: [180, 0.6, 80] }, EQ.cableTower(A, { offset: [0, 0], id: 'tower' }), { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r' } }];
let hb = { d: 1e9 };
const rep = M.lineChecks(ex, [{ anchor: A, side: 'r' }], { extra: (W, pz, t) => { const g = EQ.gripPoint(W, 'r').p; for (const sid of ['pelvis', 'buttock_r', 'thigh_r', 'quad_r', 'abdomen', 'ribcage']) { const d = EQ.pointShape(W, g, sid) - 3; if (d < hb.d) hb = { d: +d.toFixed(2), id: sid, t: +t.toFixed(2) }; } } });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
if (hb.d < 0) M.fail(ID, `handle into the body ${JSON.stringify(hb)}`);
const We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
set('Shoulder abduction', 'setup', `${d(M.armTrunk(Wp))} from the trunk line (hand just above the hip)`); set('Shoulder abduction', 'peak', `${d(M.armTrunk(We))} from the trunk line (arm pointing at the ceiling)`);
set('Elbow flexion', 'setup', d(C.elbowAng(Wp))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Body position', 'setup', `On the left side, hips ${d(b0.ch.hip_l.flex)}, knees ${d(b0.ch.knee_l.flex)}, left hand under the head`); set('Body position', 'peak', 'Unchanged (trunk stays stacked)');
set('Cable', 'setup', `Pulley ${A[1]} cm high beyond the feet`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm; handle ${hb.d} cm or more off the hip`);
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.4 s up, 0.5 s hold, 1.9 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  pulley ${A} err ${M.maxErr(r.err)} ${JSON.stringify(rep.lines)} hand ${JSON.stringify(hb)} jump ${JSON.stringify(jump)} floor ${rep.floor} abd ${M.armTrunk(We).toFixed(0)}`);
