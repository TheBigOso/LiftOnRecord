// Cable Kneeling Single Arm Fly: tall kneeling on
// a mat (both knees down under the hips, toes tucked; planted leg contacts), trunk tall, with a cable tower on the right
// and its pulley at about shoulder height (kneeling). Kneeling takes the legs out of the move, so the trunk must resist
// the one-sided pull on its own. The right hand holds a D-handle (palm facing forward at the start). From the arm open out to the side, a
// little behind the shoulder (stretch across the chest), the arm sweeps forward and in on a wide horizontal arc with a
// soft fixed elbow until the hand is in front of the chest at the midline, squeeze, then opens back under control. The
// left hand rests on the left hip. Authored on the right. Built with build/families/b8-07.js oneArm (b7-05 flyArc) on
// the b5-cablepush tallKneel base, leaned with b6-08 kneelLean.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const M = require('./families/b7-05');
const P = require('./families/b8-07');

const ID = 'cable-kneeling-single-arm-fly';
const meta = M.meta({
  id: ID, name: 'Cable Kneeling Single Arm Fly', url: '',
  aliases: ['Tall-kneeling one-arm cable fly', 'Kneeling single-arm cable chest fly', 'Kneeling unilateral cable pec fly'], bodyPart: 'Chest (pectoralis major)', secondary: ['Front of the shoulder', 'Core (anti-rotation)'], equipment: ['Cable machine (pulley at kneeling shoulder height)', 'D-handle', 'Mat'],
  mechanics: 'Isolation (shoulder horizontal adduction)', plane: 'Transverse', side: 'right', cam: 'top',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r', 'serratus_r'], stabilizer: ['core', 'glute_max_r', 'glute_max_l', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'triceps_r'], lengthened: ['pec_r', 'ant_deltoid_r'] },
  notes: { pec_r: 'Prime mover of horizontal adduction across the arc (Welsch 2005 for fly-type activation).', ant_deltoid_r: 'Assists horizontal adduction (Welsch 2005).', biceps_r: 'Holds the soft elbow bend (clinical opinion).', serratus_r: 'Wraps the shoulder blade forward at the finish (clinical opinion).', core: 'Stops the trunk turning toward the pulley (clinical opinion).', obliques_r: 'Resist rotation from the one-sided pull (clinical opinion).', obliques_l: 'Resist rotation from the one-sided pull (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', triceps_r: 'Holds the elbow angle (clinical opinion).', glute_max_r: 'Keep the hips extended over the knees (clinical opinion).', glute_max_l: 'Keep the hips extended over the knees (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arm sweeps in, inhale as it opens.', cadence: 'About 1.4 s in, 0.5 s squeeze, 1.9 s out' },
  rx: { reps: '10-15 per side', tempo: '2-0-1.5-0.5', progression: 'Add a plate on the stack once 15 controlled reps are easy' },
  phases: M.phases5(['setup', 'sweep', 'squeeze', 'open', 'reset'], ['Arm open to the side', 'Sweep forward and in', 'Squeeze', 'Open with control', 'Stretch'],
    ['Kneel tall on a mat with the tower on your right, handle in the right hand, arm out to the side at shoulder height; left hand on the hip.', 'Breathe out and hug the arm forward and in on a wide arc, elbow soft.', 'Hand in front of the chest at the midline; squeeze the chest.', 'Breathe in and let the arm open back out slowly.', 'Stop in a comfortable stretch with the arm just behind the shoulder line.']),
  mistakes: [['Sitting back toward the heels', 'Keep the hips stacked over the knees and the glutes squeezed.'], ['Turning the trunk with the arm', 'Keep the hips and chest square; only the arm moves.'], ['Pressing instead of sweeping', 'Hold the same soft elbow bend throughout.'], ['Letting the cable pull the arm far behind the body', 'Stop the stretch just behind the shoulder line.'], ['Shrugging', 'Keep the shoulder down.']],
  kin: [['Shoulder horizontal adduction', 'From about 10-20 degrees behind the frontal plane to the hand at the midline (clinical opinion; Welsch 2005)', ['welsch2005']], ['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)', []], ['Cable', 'Pulley at shoulder height on the working side (standard setup)', []], ['Trunk', 'Tall kneeling, hips over the knees (clinical opinion)', []], ['Tempo', 'Controlled, slower opening (clinical opinion)', []]],
  safety: { cautions: ['Open only into a comfortable stretch; the front of the shoulder is exposed at the wide position.'], modify: ['Shoulder discomfort: smaller arc, lighter stack.'], regressions: ['Band single-arm chest fly.'], progressions: ['Heavier stack.', 'Pause in the squeeze.'] },
  act: { pec_r: [0.12, 0.78], ant_deltoid_r: [0.1, 0.42], biceps_r: [0.08, 0.15], serratus_r: [0.08, 0.3], core: [0.12, 0.26], glute_max_r: [0.1, 0.18], glute_max_l: [0.1, 0.18], obliques_r: [0.08, 0.2], obliques_l: [0.08, 0.2], forearm_flexors_r: [0.15, 0.25], triceps_r: [0.08, 0.15] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hand sweeps forward and in' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const kn = require('./families/b5-cablepush').tallKneel({ width: 11, toePitch: 80 }), X = require('./families/b6-08');
const base = { pose: X.kneelLean(kn, 1), contacts: kn.contacts };
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(-4 + 14 * k), elevate: 2 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const S0 = L.fk(trunkAt(0, 0), base.contacts).shoulder_r.p;
const A = [r1(S0[0] - 6), r1(S0[1] + 4), r1(S0[2] + 105)];
const r = P.oneArm({ id: ID, meta, base, trunkAt, A, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [90, 0.6, 60] }], fly: { d0: [-0.22, -0.05, 1], d1: [1, -0.08, -0.32], flex: 18 }, guess: { plane: 0, elev: 88, axial: 0, pron: 90, flex: 18 } });
const { ex, W0, We, rep, elb } = r;
const set = H.setKin(ex), d = M.deg;
set('Shoulder horizontal adduction', 'setup', `Upper arm ${d(M.horiz(W0))} from straight ahead (just behind the shoulder line)`); set('Shoulder horizontal adduction', 'peak', `${d(M.horiz(We))} from straight ahead (hand at the midline)`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${A[1]} cm high on the right`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', `${d(M.trunkDeg(W0))} from upright, tall kneeling, left hand on the hip`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.6 s with the arm open'); set('Tempo', 'peak', '1.4 s in, 0.5 s squeeze, 1.9 s out');
P.finish(ID, ex, { err: M.maxErr(r.err), lines: rep.lines, hb: r.hb, jump: r.jump, floor: rep.floor, slide: rep.slide, horiz: [M.horiz(W0), M.horiz(We)].map(r1) });
