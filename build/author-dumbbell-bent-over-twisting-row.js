// Dumbbell Bent over Twisting Row.
// Feet hip width (planted leg contacts), soft knees, hip hinge with a flat back about 25 degrees above horizontal, the left
// hand on the left thigh just above the knee. The right dumbbell hangs under the shoulder, palm in. The right elbow rows up
// and back past the trunk while the upper back turns open toward the right (thoracic rotation, about 30 degrees through the
// spine; hips and feet stay square), so the right shoulder rises and the chest faces the side at the top; then the trunk
// turns back and the arm lowers. The left hand stays on the thigh. Authored right (the player mirrors), handle grip.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-bent-over-twisting-row', name: 'Dumbbell Bent over Twisting Row', url: '',
  aliases: ['Dumbbell rotational row', 'Bent-over row with rotation', 'Dumbbell twist row'],
  bodyPart: 'Back (latissimus, rhomboids)', secondary: ['Shoulders (posterior deltoid)', 'Core (obliques)', 'Upper arms (biceps)'], equipment: ['Dumbbell'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder, elbow and thoracic rotation)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['lats_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'biceps_r', 'obliques*', 'spinal_extensors*'], stabilizer: ['forearm_flexors_r', 'hamstrings*', 'glute_max*', 'core'] },
  notes: {
    lats_r: 'Pulls the upper arm back toward the hip (Lehman 2004).', rhomboids_midtrap_r: 'Draw the shoulder blade in toward the spine at the top.',
    post_deltoid_r: 'Helps pull the arm back.', biceps_r: 'Bends the elbow.',
    obliques_r: 'Turn the trunk open as the dumbbell rises and control the turn back; rotation under load is kept modest because axial torque loads the discs (Marshall 2010).',
    obliques_l: 'Turn the trunk open as the dumbbell rises and control the turn back; rotation under load is kept modest because axial torque loads the discs (Marshall 2010).',
    'spinal_extensors*': 'Hold the flat back in the hinge while the upper back turns; bent-over rows load the low back (Fenwick 2009).',
    forearm_flexors_r: 'Grip the dumbbell.', 'hamstrings*': 'Hold the hip hinge.', 'glute_max*': 'Hold the hip hinge and keep the hips square.', core: 'Keeps the low back still while the upper back turns.',
  },
  breathing: ['Breathe out as you row and turn, breathe in as you lower and turn back.', 'About 1.4 s up, short pause, about 2 s down'],
  rx: ['2-3 per arm', '8-12', '1.5-0.4-2 (up-pause-down, seconds)', '1-2 times a week', 'Add reps, then weight; keep the turn smooth before adding load'],
  phases: [['setup', 'Hinge, arm hanging', 0, 0.8, 'inhale', 0.3, 'Hinge at the hips with a flat back, knees soft, left hand on the left thigh. Dumbbell under the right shoulder, palm in.'],
    ['row', 'Row and turn open', 0.8, 2.2, 'exhale', 1, 'Breathe out and drive the right elbow up and back while the chest turns open to the right; hips stay square.'],
    ['top', 'Top', 2.2, 2.6, 'hold', 0.9, 'Elbow above the back, chest turned toward the side; squeeze the shoulder blade in.'],
    ['lower', 'Lower and turn back', 2.6, 4.6, 'inhale', 0.7, 'Lower slowly while turning back to square, arm long under the shoulder.'],
    ['reset', 'Hang', 4.6, 5.4, 'natural', 0.3, 'Brief pause and repeat; switch sides after the set.']],
  mistakes: [['Twisting from the hips and knees', 'Keep the hips and feet square; the turn comes from the upper back.'],
    ['Rounding the back as you turn', 'Keep the chest long and the back flat through the whole turn.'],
    ['Jerking the weight up with the twist', 'Row and turn together, smoothly; lighter dumbbell.']],
  kin: [['Trunk inclination', 'Hip hinge about 20-35 degrees above horizontal, back flat (clinical opinion)'],
    ['Thoracic rotation', 'Turn open about 25-40 degrees through the upper back; keep it controlled, since axial torque loads the discs', ['marshall2010']],
    ['Elbow flexion', 'Nearly straight at the bottom, about 90 degrees at the top (clinical opinion)'],
    ['Tempo', 'Controlled, about 1.5 s up and 2 s down (clinical opinion)']],
  sources: ['lehman2004', 'fenwick2009', 'marshall2010'],
  safety: { cautions: ['Rotation under load: keep the turn smooth and moderate, and skip it if you have a disc problem or low back pain (Marshall 2010).', 'Bent-over rows load the low back; brace and keep the back flat (Fenwick 2009).'],
    modify: ['Low back strain: knee and hand on a bench (one-arm row) with a small turn.'], regressions: ['One-arm dumbbell row without the turn.', 'Lighter dumbbell.'],
    progressions: ['Slower lowering (3 s).', 'Pause 1 s turned open at the top.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Row and turn open' }],
});

const TRUNK = 25, ROT = Number(process.env.ROT ?? 30);
const hb = F.hinge({ stance: 13, knee: 24, trunk: TRUNK });
const W0 = L.fk(hb.pose, hb.contacts);
const thighPt = V.add(V.add(V.scale(W0.knee_l.p, 0.8), V.scale(W0.hip_l.p, 0.2)), [4, 8.5, 1]);
const slerp = (a, b, t) => { const om = Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))); if (om < 1e-4) return a; const s = Math.sin(om); return V.add(V.scale(a, Math.sin((1 - t) * om) / s), V.scale(b, Math.sin(t * om) / s)); };
const DOWN = V.norm([0.05, -1, 0.06]), TOP = V.norm([-0.75, 0.45, 0.32]);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, err = {}, errL = {};
let g = { plane: 80, elev: 70, axial: -60, flex: 10, pron: 10 }, gl = { plane: 70, elev: 40, axial: 0, flex: 20, pron: 60 };
FS.forEach((f, i) => {
  const p = clone(hb.pose), k = f * f * (3 - 2 * f), r = ROT * k;
  p.ch.spine_l5 = { ...p.ch.spine_l5, rot: r1(r * 0.15) }; p.ch.spine_t12 = { ...p.ch.spine_t12, rot: r1(r * 0.4) }; p.ch.spine_t6 = { ...p.ch.spine_t6, rot: r1(r * 0.45) };
  p.ch.neck_c7 = { ...p.ch.neck_c7, rot: r1(-r * 0.35) }; p.ch.head_c1 = { ...p.ch.head_c1, rot: r1(-r * 0.25) }; // eyes stay toward the floor
  p.ch.sc_r = { protract: r1(6 - 20 * f), elevate: r1(2 * f) };
  // left hand stays on the thigh
  const pl = M.armTo(p, 'l', { wrist: thighPt, palm: V.norm([-0.35, -1, 0.1]), wPalm: 3, guess: gl, contacts: hb.contacts });
  errL[`r${i}`] = pl.__err; delete pl.__err; gl = M.armGuess(pl, 'l');
  const Sh = L.fk(pl, hb.contacts).shoulder_r.p;
  const ud = V.norm(slerp(DOWN, TOP, k * 0.5 + f * 0.5)), E = V.add(Sh, V.scale(ud, L.UA - 0.05));
  const fd = V.norm([0.05 - 0.1 * f, -1, 0.02]);
  const q = F.solveArm(pl, { wrist: V.add(E, V.scale(fd, L.FA - 0.3)), elbow: E, palm: [0, 0, -1], wPalm: 3, guess: g });
  err[`r${i}`] = q.__err; delete q.__err; g = F.armGuess(q); poses[`r${i}`] = q;
});
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4', 'r5'], { u0: T.row.start, u1: T.row.end, d0: T.lower.start, d1: T.lower.end, D: meta.timeline.duration });
const ex = H.module_(meta, hb.contacts, poses, keyframes);
ex.props = S.handProps(['r']);
const rep = S.scan(ex, { sides: ['r'] });
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'trunkFlexion', 3);
const Wb = L.fk(poses.r0, hb.contacts), Wt = L.fk(poses.r5, hb.contacts);
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) * 180 / Math.PI;
const shTilt = (W) => Math.asin((W.shoulder_r.p[1] - W.shoulder_l.p[1]) / V.len(V.sub(W.shoulder_r.p, W.shoulder_l.p))) * 180 / Math.PI;
const set = H.setKin(ex);
set('Trunk inclination', 'setup', `≈${Math.round(trunkUp(Wb))}° above horizontal, left hand on the thigh`); set('Trunk inclination', 'peak', 'hinge held; hips square');
set('Thoracic rotation', 'setup', `square (shoulder line ${Math.round(shTilt(Wb))}° to the floor)`); set('Thoracic rotation', 'peak', `${ROT}° through the spine (shoulder line ${Math.round(shTilt(Wt))}° to the floor)`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Hold the hinge 0.8 s'); set('Tempo', 'peak', '1.4 s up with the turn, 0.4 s at the top, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errL, err, ...rep })}`);
