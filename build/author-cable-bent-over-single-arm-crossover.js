// Cable Bent Over Single Arm Crossover:
// standing beside a cable tower, feet about hip width (planted leg
// contacts), knees bent, hips hinged with a flat back until the trunk is about 35 degrees above level; the left hand is
// braced on the front of the left thigh (the trunk and legs of author-cable-bent-over-single-arm-horizontal-row.js). The right
// hand holds a D-handle on the cable from a pulley at about shoulder height out to the right. From the arm open toward the
// pulley (stretch across the chest) the hand sweeps down and in on an arc with a fixed soft elbow bend until it crosses
// under the chest toward the left knee, squeeze, then opens back under control. authoredSide 'right' (the player mirrors).
// Fly arc from b5-cablepush flyPath; family build/families/b8-32.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const P = require('./families/b5-cablepush');
const F = require('./families/b8-32');
const ID = 'cable-bent-over-single-arm-crossover', BASE = 'cable-bent-over-single-arm-horizontal-row';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: ID, name: 'Cable Bent Over Single Arm Crossover', aliases: ['Bent-over one-arm cable crossover', 'Hinged single-arm cable fly', 'Bent-over unilateral cable chest fly'],
  ref: F.gv(17310, 'cable-bent-over-single-arm-crossover-female', 'Cable Bent Over Single Arm Crossover'),
  bodyPart: 'Chest', secondary: ['Shoulders (front deltoid)'], equipment: ['Cable machine (pulley at about shoulder height)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (horizontal adduction of one arm, hinged trunk)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r'], stabilizer: ['serratus_r', 'core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'hamstrings_r', 'hamstrings_l', 'forearm_flexors_r'], lengthened: ['pec_r', 'ant_deltoid_r'] },
  notes: { pec_r: 'Prime mover: sweeps the arm down and across under the chest (horizontal adduction).', ant_deltoid_r: 'Helps bring the arm forward and in.', biceps_r: 'Holds the soft elbow bend.', serratus_r: 'Steadies the shoulder blade.', core: 'Braces the hinged trunk.', obliques_r: 'Stop the trunk turning toward the cable.', obliques_l: 'Stop the trunk turning toward the cable.', spinal_extensors_r: 'Hold the back flat in the hinge.', spinal_extensors_l: 'Hold the back flat in the hinge.', hamstrings_r: 'Hold the hip hinge.', hamstrings_l: 'Hold the hip hinge.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as the arm sweeps in, breathe in as it opens.', 'About 1.3 s in, short squeeze, 2 s out'],
  rx: ['2-4', '10-15 each side', '1.3-0.4-2-0.5 (in-squeeze-out-stretch, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arm open', 0, 0.5, 'natural', 0.35, 'Hinge forward with a flat back, knees bent, left hand on the left thigh; the handle in the right hand, arm open toward the pulley with a soft elbow.'],
    ['pull', 'Sweep in', 0.5, 1.8, 'exhale', 0.9, 'Breathe out and sweep the hand down and across under the chest toward the left knee, elbow bend fixed.'],
    ['squeeze', 'Squeeze', 1.8, 2.2, 'hold', 1, 'Squeeze the chest with the hand past the midline.'],
    ['return', 'Open under control', 2.2, 4.2, 'inhale', 0.55, 'Breathe in and let the arm open back toward the pulley.'],
    ['reset', 'Stretch', 4.2, 4.7, 'natural', 0.35, 'Feel the stretch across the chest, trunk still, then repeat.'],
  ],
  mistakes: [['Trunk twisting with the arm', 'Brace on the left hand; the trunk stays square to the floor.'], ['Rounding the back', 'Keep a long, flat back in the hinge.'], ['Bending the elbow to pull', 'Keep the soft elbow bend fixed.'], ['Shrugging', 'Keep the shoulder away from the ear.']],
  kin: [['Trunk inclination', 'Hip hinge with a flat back (clinical opinion)'], ['Elbow flexion', 'Fixed soft bend of about 15-25 degrees (clinical opinion)'], ['Arm sweep', 'From open toward the pulley to the hand across under the chest (clinical opinion; Welsch 2005 for fly mechanics)', ['welsch2005']], ['Cable', 'Pulley about shoulder height out to the working side (clinical opinion)'], ['Tempo', 'About 1.3 s in and 2 s out (clinical opinion)']],
  sources: ['welsch2005'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Low back discomfort in the hinge: stand taller and brace on the thigh.', 'Front-of-shoulder pain in the stretch: open less.'], modify: ['Less hinge, smaller arc.'], regressions: ['Standing single-arm cable fly.', 'Lighter stack.'], progressions: ['Pause 1 s at the crossover.', 'Slower 3 s opening.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handArc', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Down and across, elbow fixed' }],
});
const base0 = require(`../src/exercises/${BASE}.json`), contacts = base0.contacts;
const pose = clone(base0.poses[base0.keyframes[0].pose]);
const W0 = L.fk(pose, contacts), Fr = CH.trunkFrame(W0), S = W0.shoulder_r.p;
const dTop = V.norm([ENV('CTX', 0.3), -1, ENV('CTZ', -0.45)]), dBot = V.norm([ENV('CBX', 0.15), ENV('CBY', 0.05), 1]);
const ELBOW = 20;
const path = P.flyPath(pose, { dTop, dBot, elbow: ELBOW, n: 6, ax: Fr.u });
const N = path.length - 1, poses = {};
for (let i = 0; i <= N; i++) poses[`k${i}`] = P.strip(path[i].pose); // k0 crossed ... kN open
const ph = meta.timeline.phases, D = meta.timeline.duration, ease = (u) => u * u * (3 - 2 * u);
const kf = [{ t: 0, pose: `k${N}` }, { t: ph[0].end, pose: `k${N}` }];
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(ph[1].start + (ph[1].end - ph[1].start) * ease((N - i) / N)).toFixed(3), pose: `k${i}` });
poses.sq = clone(poses.k0); kf.push({ t: ph[2].end, pose: 'sq' });
for (let i = 1; i <= N; i++) kf.push({ t: +(ph[3].start + (ph[3].end - ph[3].start) * ease(i / N)).toFixed(3), pose: `k${i}` });
kf.push({ t: D, pose: `k${N}` });
const ex = H.module_(meta, contacts, poses, kf);
const Wo = L.fk(poses[`k${N}`], contacts), go = EQ.gripPoint(Wo, 'r', 'handle').p;
const anchor = [r1(go[0] + ENV('AX', 0)), r1(go[1] + ENV('AY', 10)), r1(go[2] + ENV('AZ', 45))];
ex.props = [EQ.cableTower(anchor, { offset: [0, 10] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor, attach: { joint: 'wrist_r' } }];
let cross = -1e9;
const rep = F.check(ID, ex, { probe: (W) => { cross = Math.max(cross, -EQ.gripPoint(W, 'r', 'handle').p[2]); } });
const Wc = L.fk(poses.k0, contacts), set = H.setKin(ex), d = F.d;
set('Trunk inclination', 'setup', `${d(V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]))} from vertical, left hand on the thigh`); set('Trunk inclination', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wo))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wc))}`);
set('Arm sweep', 'setup', 'Arm open toward the pulley'); set('Arm sweep', 'peak', `Hand ${r1(cross)} cm past the midline under the chest`);
set('Cable', 'setup', `Pulley ${anchor[1]} cm high, ${anchor[2]} cm out to the right`); set('Cable', 'peak', `Cable clear of the body by at least ${rep.line.d} cm`);
set('Tempo', 'setup', 'Stretch 0.5 s'); set('Tempo', 'peak', '1.3 s in, 0.4 s squeeze, 2 s out');
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  costs ${path.map((k) => r1(k.pose.__cost || 0))} cross ${r1(cross)} anchor ${anchor}\n  ${JSON.stringify(rep)}`);
