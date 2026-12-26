// Dumbbell Standing Internal Rotation.
// Standing tall, feet hip width (planted leg contacts), knees soft. The right upper arm stays by the side with the
// elbow bent 90 degrees and fixed, forearm level, thumb up. The forearm swings about the upper arm from pointing forward and
// out (external rotation) in toward the stomach (internal rotation) and back, the elbow staying at the side: 1.6 s in,
// 0.4 s pause, 2 s out. The left arm hangs relaxed. Authored right (the player mirrors), one dumbbell (handle grip).
// Note: standing with a dumbbell, gravity loads the forearm downward, not across the body, so the rotator cuff mostly holds
// the forearm level; a cable or band at elbow height gives true internal-rotation resistance (said in the meta).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-standing-internal-rotation', name: 'Dumbbell Standing Internal Rotation', url: '',
  aliases: ['Standing dumbbell shoulder internal rotation', 'Elbow-at-side internal rotation'],
  bodyPart: 'Shoulders (rotator cuff: subscapularis)', secondary: ['Chest', 'Upper arms (biceps, holding the elbow bend)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder rotation)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['lats_r', 'ant_deltoid_r'], stabilizer: ['biceps_r', 'infraspinatus_r', 'lat_deltoid_r', 'core'] },
  notes: {
    pec_r: 'Turns the arm in (internal rotation). The main internal rotator, the subscapularis (rotator cuff, under the shoulder blade), is not drawn in this rig; the glow here stands for both. With a dumbbell the load acts downward, so the work is mainly holding the forearm level and controlling the turn.', lats_r: 'Helps internal rotation and keeps the upper arm by the side.',
    ant_deltoid_r: 'Helps internal rotation and holds the upper arm slightly forward.', biceps_r: 'Holds the elbow bent at 90 degrees against the dumbbell.',
    infraspinatus_r: 'Controls the return out (eccentric external rotators work in the opposite direction).', lat_deltoid_r: 'Keeps a small gap between the elbow and the side.',
    core: 'Keeps the trunk still; no twisting.',
  },
  breathing: ['Breathe out as the forearm comes in, breathe in as it goes back out.', 'About 1.5-2 s each way'],
  rx: ['2-3 per arm', '12-20', 'Slow: 2 s in, short pause, 2 s out', '2-3 times a week', 'More reps; move to a cable or band at elbow height for true rotation resistance'],
  phases: [['setup', 'Forearm forward and out', 0, 0.6, 'natural', 0.25, 'Stand tall, right elbow at your side bent 90 degrees, forearm level and turned out, thumb up.'],
    ['in', 'Turn in', 0.6, 2.2, 'exhale', 1, 'Breathe out and swing the forearm in toward your stomach; the elbow stays pinned at your side.'],
    ['hold', 'In at the stomach', 2.2, 2.6, 'hold', 0.85, 'Pause with the dumbbell in front of the stomach, wrist straight.'],
    ['out', 'Turn back out', 2.6, 4.6, 'inhale', 0.6, 'Turn back out slowly to the start.'],
    ['reset', 'Pause', 4.6, 5.2, 'natural', 0.25, 'Brief pause and repeat; switch arms after the set.']],
  mistakes: [['Elbow drifting away from the side', 'Keep the elbow touching the side, or a rolled towel between the elbow and the ribs.'],
    ['Twisting the trunk to move the dumbbell', 'Only the forearm turns; hips and chest face forward.'],
    ['Going too heavy', 'This is a light, controlled cuff exercise; use a cable or band for real load.']],
  kin: [['Shoulder rotation', 'From about 40 degrees of external rotation to about 50 degrees of internal rotation with the elbow at the side (clinical opinion)'],
    ['Elbow position', 'Upper arm by the side, elbow bent 90 degrees and still (clinical opinion)'],
    ['Elbow flexion', 'About 90 degrees, held (clinical opinion)'],
    ['Tempo', 'Slow and controlled (clinical opinion)']],
  sources: ['reinold2007'],
  safety: { cautions: ['With a dumbbell, gravity pulls the forearm down, not outward, so this mainly trains holding the forearm level; for real internal-rotation resistance use a cable or band at elbow height.', 'Stop if a pinching or sharp pain is felt in the shoulder.'],
    modify: ['Smaller range if the shoulder is irritable.'], regressions: ['No weight, slow rotations.'],
    progressions: ['Cable or band internal rotation at elbow height.', 'Side-lying internal rotation with a dumbbell (gravity resists the turn).'] },
  camera: 'front', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Forearm turns in, elbow still' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 100], label: 'Elbow 90 degrees' }],
});

const base = F.standing({ stance: 12, knee: 6 });
const P0 = clone(base.pose);
P0.ch.sc_r = { protract: 2, elevate: 0 };
P0.ch.shoulder_l = { plane: 10, elev: 8, axial: 10 }; P0.ch.elbow_l = { flex: 12 }; P0.ch.wrist_l = { pron: 80, flex: 0, dev: 0 };
const D2R = Math.PI / 180, ELEV = 14, PLANE = 40;
const Sh = L.fk(P0, base.contacts).shoulder_r.p;
const u = [Math.sin(ELEV * D2R) * Math.sin(PLANE * D2R), -Math.cos(ELEV * D2R), Math.sin(ELEV * D2R) * Math.cos(PLANE * D2R)];
const E = V.add(Sh, V.scale(u, L.UA - 0.05));
const PHI = [-40, -18, 5, 28, Number(process.env.PHI1 ?? 50)]; // forearm angle from straight ahead, + toward the midline
const poses = {}, err = {};
let g = { plane: 40, elev: 14, axial: 0, flex: 90, pron: 80 };
PHI.forEach((phi, i) => {
  const c = Math.cos(phi * D2R), s = Math.sin(phi * D2R);
  const d0 = [c, 0, -s], d = V.norm(V.sub(d0, V.scale(u, V.dot(d0, u)))); // level forearm, square to the upper arm
  const palm = V.norm([-s, 0, -c]);
  const q = F.solveArm(P0, { wrist: V.add(E, V.scale(d, L.FA - 0.3)), elbow: E, palm, wPalm: 4, guess: g });
  err[`r${i}`] = q.__err; delete q.__err; g = F.armGuess(q); poses[`r${i}`] = q;
});
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4'], { u0: T.in.start, u1: T.in.end, d0: T.out.start, d1: T.out.end, D: meta.timeline.duration });
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = S.handProps(['r']);
const rep = S.scan(ex, { sides: ['r'] });
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'kneeFlexion', 3);
const Wb = L.fk(poses.r0, base.contacts), Wt = L.fk(poses.r4, base.contacts), set = H.setKin(ex);
const foreAng = (W) => { const v = V.sub(W.wrist_r.p, W.elbow_r.p); return Math.round(Math.atan2(-v[2], v[0]) / D2R); };
set('Shoulder rotation', 'setup', `forearm ≈${-foreAng(Wb)}° out from straight ahead (axial ${poses.r0.ch.shoulder_r.axial}°)`); set('Shoulder rotation', 'peak', `forearm ≈${foreAng(Wt)}° in toward the stomach (axial ${poses.r4.ch.shoulder_r.axial}°)`);
set('Elbow position', 'setup', `upper arm ≈${Math.round(S.humElev(Wb))}° from the trunk`); set('Elbow position', 'peak', `elbow moves ${V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)).toFixed(1)} cm`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.6 s turned out'); set('Tempo', 'peak', '1.6 s in, 0.4 s pause, 2.0 s out');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })}`);
