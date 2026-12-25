// Cable One Arm Reverse Fly: standing tall
// facing forward with a cable tower off to the left front, pulley at shoulder height. The right hand holds a
// D-handle on that cable (thumb up), so the arm starts long in front of the body, the hand just across the midline.
// Keeping a soft fixed elbow, the right arm sweeps out in a wide horizontal arc to the side until it is in line with the
// shoulders (a T), the shoulder blade drawing back, then returns under control. The left hand rests on the left hip.
// Feet hip width, knees soft (planted leg contacts). Authored on the right. Built with build/families/b7-05.js flyArc
// (b5-cablepull pullKeys, eq-cable arm solve) on the b3-shoulders standing base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-one-arm-reverse-fly';
const meta = M.meta({
  id: ID, name: 'Cable One Arm Reverse Fly', url: '',
  aliases: ['Single-arm cable rear delt fly', 'Standing one-arm cable reverse fly', 'Cable cross-body rear delt fly'], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff'], equipment: ['Cable machine (pulley at shoulder height)', 'D-handle'],
  mechanics: 'Isolation (shoulder horizontal abduction)', plane: 'Transverse', side: 'right', cam: 'top',
  muscles: { target: ['post_deltoid_r'], synergist: ['rhomboids_midtrap_r', 'infraspinatus_r', 'lat_deltoid_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'upper_traps_r', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { post_deltoid_r: 'Prime mover of horizontal abduction (Schoenfeld 2013; Campos 2020).', rhomboids_midtrap_r: 'Draw the shoulder blade back at the end of the arc (Schoenfeld 2013).', infraspinatus_r: 'Steadies the humeral head and helps the sweep (clinical opinion).', lat_deltoid_r: 'Assists with the arm at shoulder height (Campos 2020).', core: 'Stops the trunk turning with the arm (clinical opinion).', obliques_r: 'Resist trunk rotation (clinical opinion).', obliques_l: 'Resist trunk rotation (clinical opinion).', upper_traps_r: 'Keep low: the shoulder should not shrug (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', pec_r: 'Lengthens at the start across the body (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arm opens, inhale as it returns.', cadence: 'About 1.4 s out, 0.5 s hold, 1.9 s back' },
  rx: { reps: '12-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'open', 'hold', 'close', 'reset'], ['Arm long in front', 'Sweep out to a T', 'Squeeze', 'Return with control', 'Reset'],
    ['Stand facing the tower off to your left front; right hand on the handle, arm long in front, left hand on the hip.', 'Breathe out and sweep the right arm out in a wide arc to the side, elbow soft.', 'Arm in line with the shoulders; squeeze the back of the shoulder without shrugging.', 'Breathe in and let the arm travel back across in front of you slowly.', 'Stop with the hand just across the midline; repeat, then switch arms.']),
  mistakes: [['Turning the trunk to finish the rep', 'Keep the chest facing forward; only the arm moves.'], ['Bending and straightening the elbow', 'Hold the same soft bend throughout.'], ['Shrugging', 'Keep the shoulder down, away from the ear.'], ['Swinging back past the T', 'Stop when the arm is in line with the shoulders.']],
  kin: [['Shoulder horizontal abduction', 'From about 20 degrees across the body to the arm in a T (clinical opinion); the posterior deltoid is the prime mover (Schoenfeld 2013)', ['schoenfeld2013', 'campos2020']], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)', []], ['Cable', 'Pulley at shoulder height, opposite side (standard setup)', []], ['Trunk', 'Tall and square (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; the rear deltoid is a small muscle.'], modify: ['Shoulder discomfort: stop the arc short of the T.'], regressions: ['Band one-arm reverse fly.'], progressions: ['Heavier stack.', 'Pause in the T.'] },
  act: { post_deltoid_r: [0.1, 0.75], rhomboids_midtrap_r: [0.1, 0.55], infraspinatus_r: [0.08, 0.4], lat_deltoid_r: [0.1, 0.35], core: [0.1, 0.2], obliques_r: [0.08, 0.18], obliques_l: [0.08, 0.18], upper_traps_r: [0.08, 0.2], forearm_flexors_r: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hand sweeps out to the side' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const base = F.standing({ stance: 12, knee: 8 });
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(8 - 18 * k), elevate: 2 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const r = M.flyArc({ meta, base, trunkAt, mirror: false, post: M.leftOnHip, d0: [1, -0.06, -0.3], d1: [0.04, -0.06, 1], flex: 14, guess: { plane: 110, elev: 86, axial: -10, pron: 90, flex: 14 } });
const { ex, poses, contacts } = r;
const W0 = L.fk(poses.start, contacts), S0 = W0.shoulder_r.p;
const A = [r1(S0[0] + 110), r1(S0[1] - 4), -60];
ex.props = [EQ.cableTower(A, { offset: [10, -12], id: 'tower' }), { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r' } }];
let elb = [1e9, -1e9];
const rep = M.lineChecks(ex, [{ anchor: A, side: 'r' }], { planted: ['leg_r', 'leg_l'], extra: (W) => { const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)]; } });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
const We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
set('Shoulder horizontal abduction', 'setup', `Upper arm ${d(M.horiz(W0))} from straight ahead (across the body)`); set('Shoulder horizontal abduction', 'peak', `${d(M.horiz(We))} from straight ahead (arm in a T)`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${A[1]} cm high, front left; cable crosses in front of the body`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', `${d(M.trunkDeg(W0))} from upright, left hand on the hip`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s with the arm in front'); set('Tempo', 'peak', '1.4 s out, 0.5 s hold, 1.9 s back');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(rep)} jump ${JSON.stringify(jump)} elbow ${elb.map(r1)}`);
