// Cable Incline Rear Delt Fly with Back Support:
// seated on an adjustable bench with the back pad at about 45 degrees, back and head supported, feet flat (planted leg
// contacts), facing two cable towers with the pulleys set high in front. Each hand holds the cable from the opposite
// pulley (D-handles, thumbs up), so the cables cross in front of the chest. From the arms long in front, square to the
// pad, the arms sweep out in a wide arc to the sides until they are in line with the shoulders, elbows soft and fixed,
// the shoulder blades drawing back into the pad, then return under control. The back support removes the trunk work of
// the standing and bent-over versions. Bilateral (right arm solved, left mirrored). Built with build/families/b7-05.js
// flyArc on the b3-shoulders seated (adjustable bench) base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-incline-rear-delt-fly-with-back-support';
const meta = M.meta({
  id: ID, name: 'Cable Incline Rear Delt Fly with Back Support', url: '',
  aliases: ['Back-supported incline cable reverse fly', 'Cable rear delt fly on an incline bench', 'Seated incline crossover reverse fly'], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff'], equipment: ['Cable machine (two high pulleys)', 'D-handle x2', 'Adjustable bench (45 degrees)'],
  mechanics: 'Isolation (shoulder horizontal abduction)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'infraspinatus_r', 'infraspinatus_l', 'lat_deltoid_r', 'lat_deltoid_l'], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['pec_r', 'pec_l'] },
  notes: { post_deltoid_r: 'Prime mover of horizontal abduction (Schoenfeld 2013; Campos 2020).', post_deltoid_l: 'Prime mover of horizontal abduction (Schoenfeld 2013; Campos 2020).', rhomboids_midtrap_r: 'Draw the shoulder blades back into the pad (Schoenfeld 2013).', rhomboids_midtrap_l: 'Draw the shoulder blades back into the pad (Schoenfeld 2013).', infraspinatus_r: 'Steadies the humeral head (clinical opinion).', infraspinatus_l: 'Steadies the humeral head (clinical opinion).', lat_deltoid_r: 'Assists with the arms at shoulder height (Campos 2020).', lat_deltoid_l: 'Assists with the arms at shoulder height (Campos 2020).', core: 'Light bracing; the pad supports the trunk (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', forearm_flexors_l: 'Grip the handle (clinical opinion).', pec_r: 'Lengthens at the T (clinical opinion).', pec_l: 'Lengthens at the T (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arms open, inhale as they return.', cadence: 'About 1.4 s out, 0.5 s hold, 1.9 s back' },
  rx: { reps: '12-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'open', 'hold', 'close', 'reset'], ['Arms long in front', 'Sweep out to a T', 'Squeeze', 'Return with control', 'Reset'],
    ['Sit back on the 45-degree bench facing the towers, each hand on the opposite high cable, arms long in front.', 'Breathe out and sweep both arms out in a wide arc to the sides, elbows soft.', 'Arms in line with the shoulders; press the shoulder blades back into the pad without shrugging.', 'Breathe in and let the arms travel back in front slowly.', 'Stop with the hands in front of the chest; repeat.']),
  mistakes: [['Lifting the back off the pad', 'Keep the back and head on the pad; lighten the stack.'], ['Bending the elbows to pull', 'Hold the same soft bend; the arms sweep.'], ['Shrugging', 'Keep the shoulders down.'], ['Opening past the T', 'Stop when the arms are in line with the shoulders.']],
  kin: [['Shoulder horizontal abduction', 'From the arms in front to a T (clinical opinion); the posterior deltoid is the prime mover (Schoenfeld 2013)', ['schoenfeld2013', 'campos2020']], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)', []], ['Bench', 'Back pad at about 45 degrees, back supported (clinical opinion)', []], ['Cable', 'High pulleys in front, crossed (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load.', 'Sit far enough from the towers that the cables have tension with the arms in front.'], modify: ['Shoulder discomfort: smaller arc.'], regressions: ['Band reverse fly.'], progressions: ['Heavier stack.', 'Pause in the T.'] },
  act: { post_deltoid_r: [0.1, 0.75], post_deltoid_l: [0.1, 0.75], rhomboids_midtrap_r: [0.1, 0.55], rhomboids_midtrap_l: [0.1, 0.55], infraspinatus_r: [0.08, 0.38], infraspinatus_l: [0.08, 0.38], lat_deltoid_r: [0.1, 0.32], lat_deltoid_l: [0.1, 0.32], core: [0.08, 0.14], forearm_flexors_r: [0.15, 0.25], forearm_flexors_l: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hands sweep out to the sides' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const ANGLE = 45;
const base = F.seated({ angle: ANGLE });
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(6 - 14 * k), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const a = ANGLE * Math.PI / 180, n = [Math.sin(a), Math.cos(a), 0]; // pad normal (forward and up)
const r = M.flyArc({ meta, base, trunkAt, d0: V.add(n, [0, 0, 0.06]), d1: V.add([0, 0, 1], V.scale(n, 0.16)), flex: 14, guess: { plane: 95, elev: 90, axial: -10, pron: 90, flex: 14 } });
const { ex, poses, contacts } = r;
const W0 = L.fk(poses.start, contacts), S0 = W0.shoulder_r.p;
const P0 = V.add(S0, V.scale(n, 125));
const AL = [r1(P0[0]), r1(P0[1] + 5), -55], AR = [r1(P0[0] + 8), r1(P0[1] - 5), 55]; // right hand -> left pulley, left -> right
ex.props = [base.bench.prop, EQ.cableTower(AL, { offset: [10, -12], id: 'towerL', height: Math.max(215, AL[1] + 15) }), EQ.cableTower(AR, { offset: [10, 12], id: 'towerR', height: Math.max(215, AR[1] + 25) }),
  { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: AL, attach: { joint: 'wrist_r' } }, { id: 'handle_l', kind: 'cable', attachment: 'handle', anchor: AR, attach: { joint: 'wrist_l' } }];
let elb = [1e9, -1e9], cross = 1e9, padHand = 1e9;
const B = base.bench;
const rep = M.lineChecks(ex, [{ anchor: AL, side: 'r' }, { anchor: AR, side: 'l' }], { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => {
  const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)];
  if (Math.round(t * 100) % 5 === 0) cross = Math.min(cross, M.segDist(AL, EQ.gripPoint(W, 'r').p, AR, EQ.gripPoint(W, 'l').p, 24));
  // hands stay in front of the pad plane (signed distance along the pad's forward normal n from the hinge line)
  for (const s of ['r', 'l']) padHand = Math.min(padHand, V.dot(V.sub(EQ.gripPoint(W, s).p, B.hinge), n));
} });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
if (cross < 1) M.fail(ID, `the cables touch where they cross (${cross.toFixed(2)} cm)`);
if (padHand < 4) M.fail(ID, `hands behind the pad plane (${padHand.toFixed(2)})`);
const We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
const fromN = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), n);
set('Shoulder horizontal abduction', 'setup', `Upper arm ${d(fromN(W0))} from square to the pad (arms long in front)`); set('Shoulder horizontal abduction', 'peak', `${d(fromN(We))} from square to the pad (arms in a T)`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Bench', 'setup', `Back pad ${ANGLE}°, seat ${B.top} cm, back and head on the pad`); set('Bench', 'peak', `Unchanged; hands at least ${padHand.toFixed(0)} cm in front of the pad plane`);
set('Cable', 'setup', `High pulleys (${AL[1]} / ${AR[1]} cm) in front, crossed`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm; the cables pass ${cross.toFixed(1)} cm apart`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms in front'); set('Tempo', 'peak', '1.4 s out, 0.5 s hold, 1.9 s back');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(rep)} jump ${JSON.stringify(jump)} elbow ${elb.map(r1)} cross ${cross.toFixed(2)} pad ${padHand.toFixed(2)} pulleys ${AL} / ${AR}`);
