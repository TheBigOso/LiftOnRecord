// Cable Single Arm Crossover: standing, feet hip
// width (planted leg contacts), knees soft, trunk leaning a little forward, with a cable tower on the right and its pulley
// set HIGH (above head height). The right hand holds a D-handle. From the arm open up and out toward the pulley (stretch
// across the chest), the arm sweeps down and across the body on a wide arc with a soft fixed elbow until the hand
// crosses the midline in front of the left hip, squeeze, then rises back under control. One-arm version of the cable
// standing crossover (high-to-low line, lower chest bias). The
// left hand rests on the left hip. Authored on the right. Built with build/families/b8-07.js oneArm (b7-05 flyArc).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const M = require('./families/b7-05');
const P = require('./families/b8-07');
const EQgrip = (W) => require('./families/equip').gripPoint(W, 'r').p;

const ID = 'cable-single-arm-crossover';
const meta = M.meta({
  id: ID, name: 'Cable Single Arm Crossover', url: '',
  aliases: ['One-arm high cable crossover', 'Single-arm high-to-low cable fly', 'Unilateral cable crossover'], bodyPart: 'Chest (lower pectoralis major)', secondary: ['Front of the shoulder', 'Core (anti-rotation)'], equipment: ['Cable machine (high pulley)', 'D-handle'],
  mechanics: 'Isolation (shoulder adduction and horizontal adduction)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'lats_r', 'serratus_r', 'biceps_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'triceps_r'], lengthened: ['pec_r', 'ant_deltoid_r'] },
  notes: { pec_r: 'Prime mover; the high-to-low line favours the sternal fibres (clinical opinion; Welsch 2005 for fly-type activation).', lats_r: 'Helps draw the arm down from above the shoulder (clinical opinion).', ant_deltoid_r: 'Assists horizontal adduction (Welsch 2005).', biceps_r: 'Holds the soft elbow bend (clinical opinion).', serratus_r: 'Wraps the shoulder blade forward at the finish (clinical opinion).', core: 'Stops the trunk turning toward the pulley (clinical opinion).', obliques_r: 'Resist rotation from the one-sided pull (clinical opinion).', obliques_l: 'Resist rotation from the one-sided pull (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', triceps_r: 'Holds the elbow angle (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arm sweeps down and across, inhale as it rises.', cadence: 'About 1.4 s in, 0.5 s squeeze, 1.9 s out' },
  rx: { reps: '10-15 per side', tempo: '2-0-1.5-0.5', progression: 'Add a plate on the stack once 15 controlled reps are easy' },
  phases: M.phases5(['setup', 'sweep', 'squeeze', 'open', 'reset'], ['Arm up and out', 'Sweep down and across', 'Squeeze', 'Rise with control', 'Stretch'],
    ['Stand with the high pulley on your right, handle in the right hand, arm up and out toward the pulley; lean in a little, left hand on the hip.', 'Breathe out and sweep the arm down and across the body on a wide arc, elbow soft.', 'Hand just past the midline in front of the left hip; squeeze the chest.', 'Breathe in and let the arm rise back up and out slowly.', 'Stop in a comfortable stretch with the arm up and out.']),
  mistakes: [['Turning the trunk with the arm', 'Keep the hips and chest square; only the arm moves.'], ['Pressing instead of sweeping', 'Hold the same soft elbow bend throughout.'], ['Letting the stack yank the arm up and back', 'Rise slowly and stop in a comfortable stretch.'], ['Shrugging', 'Keep the shoulder down.']],
  kin: [['Shoulder horizontal adduction', 'From the arm up and out above shoulder height to the hand across the midline in front of the hip (clinical opinion; Welsch 2005)', ['welsch2005']], ['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)', []], ['Cable', 'High pulley on the working side, above head height (standard setup)', []], ['Trunk', 'Slight forward lean, square to the front (clinical opinion)', []], ['Tempo', 'Controlled, slower opening (clinical opinion)', []]],
  safety: { cautions: ['Open only into a comfortable stretch; the front of the shoulder is exposed at the wide position.'], modify: ['Shoulder discomfort: smaller arc, lighter stack.'], regressions: ['Cable standing single-arm fly (pulley at shoulder height).'], progressions: ['Heavier stack.', 'Pause in the squeeze.'] },
  act: { pec_r: [0.12, 0.78], ant_deltoid_r: [0.1, 0.4], lats_r: [0.05, 0.25], biceps_r: [0.08, 0.15], serratus_r: [0.08, 0.3], core: [0.1, 0.22], obliques_r: [0.08, 0.2], obliques_l: [0.08, 0.2], forearm_flexors_r: [0.15, 0.25], triceps_r: [0.08, 0.15] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hand sweeps down and across' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const base = F.standing({ stance: 12, knee: 8, lean: 10 });
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(-4 + 14 * k), elevate: 2 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const S0 = L.fk(trunkAt(0, 0), base.contacts).shoulder_r.p;
const A = [r1(S0[0] - 4), 205, r1(S0[2] + 85)];
const r = P.oneArm({ id: ID, meta, base, trunkAt, A, fly: { d0: [-0.08, 0.62, 1], d1: [0.62, -0.72, -0.3], flex: 18 }, guess: { plane: 0, elev: 130, axial: 0, pron: 90, flex: 18 } });
const { ex, W0, We, rep, elb } = r;
const set = H.setKin(ex), d = M.deg;
const elev = (W) => L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
set('Shoulder horizontal adduction', 'setup', `Upper arm ${d(elev(W0))} up from hanging, out to the side (toward the pulley)`); set('Shoulder horizontal adduction', 'peak', `${d(elev(We))} up from hanging, hand ${r1(-EQgrip(We)[2])} cm left of the midline, ${r1(EQgrip(We)[1])} cm high`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Cable', 'setup', `High pulley ${A[1]} cm high on the right`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', `${d(M.trunkDeg(W0))} from upright, left hand on the hip`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.6 s with the arm up and out'); set('Tempo', 'peak', '1.4 s down, 0.5 s squeeze, 1.9 s up');
P.finish(ID, ex, { err: M.maxErr(r.err), lines: rep.lines, hb: r.hb, jump: r.jump, floor: rep.floor, slide: rep.slide, horiz: [M.horiz(W0), M.horiz(We)].map(r1) });
