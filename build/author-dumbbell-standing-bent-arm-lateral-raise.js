// Dumbbell Standing Bent Arm Lateral Raise.
// Standing tall, feet about hip width (planted leg contacts), knees soft. Elbows bent about 90 degrees at the
// sides, forearms pointing forward, palms facing each other. The elbows lead the arms up and out to the sides (about 20
// degrees in front of the frontal plane) to shoulder height, forearms staying forward and level, palms turning down: 1.6 s
// up, 0.4 s pause, 2 s down. The short lever (bent elbow) lets a heavier dumbbell be used than in the straight-arm raise.
// Bilateral, a dumbbell in each hand (handle grip).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-standing-bent-arm-lateral-raise', name: 'Dumbbell Standing Bent Arm Lateral Raise', url: '',
  aliases: ['Bent-arm lateral raise', 'Bent-elbow dumbbell side raise', 'L lateral raise'],
  bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper back (trapezius)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder)', plane: 'Frontal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['lat_deltoid*'], synergist: ['ant_deltoid*', 'post_deltoid*', 'upper_traps*', 'serratus*'], stabilizer: ['infraspinatus*', 'biceps*', 'core'] },
  notes: {
    'lat_deltoid*': 'Main mover: lifts the upper arm out to the side. The lateral raise gave the highest medial deltoid activity of the exercises tested (Campos 2020).',
    'ant_deltoid*': 'Helps, more so if the elbows drift forward (Coratella 2020).', 'post_deltoid*': 'Helps lift the arm out to the side (Campos 2020).',
    'upper_traps*': 'Upward rotation of the shoulder blade near the top; shrugging shifts work from the deltoid to the trapezius (clinical opinion).',
    'serratus*': 'Upward rotation of the shoulder blade.', 'infraspinatus*': 'Rotator cuff: keeps the ball of the shoulder centred.',
    'biceps*': 'Holds the elbow bent at about 90 degrees.', core: 'Keeps the trunk still; no swinging.',
  },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 1.6 s up, short pause, about 2 s down'],
  rx: ['2-4', '10-15', '2-0.5-2 (up-pause-down, seconds)', '2-3 times a week', 'Add reps, then 1-2 kg; straight-arm lateral raise'],
  phases: [['setup', 'Elbows bent at the sides', 0, 0.6, 'natural', 0.15, 'Stand tall, feet hip width, knees soft. Elbows bent about 90 degrees at your sides, forearms forward, palms facing each other.'],
    ['raise', 'Elbows up and out', 0.6, 2.2, 'exhale', 1, 'Breathe out and lift the elbows out to the sides, a little in front of the body; the forearms stay forward and level.'],
    ['top', 'Shoulder height', 2.2, 2.6, 'hold', 0.9, 'Stop with the elbows at shoulder height, palms down; shoulders away from the ears.'],
    ['lower', 'Lower slowly', 2.6, 4.6, 'inhale', 0.7, 'Lower in about 2 s, keeping the elbow bend.'],
    ['reset', 'Pause at the sides', 4.6, 5.2, 'natural', 0.15, 'Brief pause with the elbows at the sides and repeat.']],
  mistakes: [['Swinging the weights up with the hips', 'Stand still, knees soft, use a lighter dumbbell.'],
    ['Letting the hands rise above the elbows', 'Lead with the elbows; forearms stay level.'],
    ['Shrugging toward the ears', 'Reach the elbows out, not up; keep the shoulder blades down.']],
  kin: [['Shoulder abduction', 'From the sides to about 90 degrees; raises above 90 degrees were associated with impingement signs', ['impinge2014']],
    ['Plane of elevation', 'About 20-30 degrees in front of the frontal plane (scapular plane; clinical opinion)'],
    ['Elbow flexion', 'About 90 degrees, held (clinical opinion)'],
    ['Tempo', '2 s up, 0.5 s pause, 2 s down in Coratella 2020 (straight-arm raises)', ['coratella2020']]],
  sources: ['campos2020', 'coratella2020', 'impinge2014'],
  safety: { cautions: ['A pinching feeling at the top of the shoulder is a reason to lower the range.'],
    modify: ['Pinching at the top: raise to about 70-80 degrees.'], regressions: ['Lighter dumbbells.', 'Seated bent-arm raise.'],
    progressions: ['Straight-arm lateral raise (longer lever).', 'Slower lowering (3 s).'] },
  camera: 'front', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.2, label: 'Elbows lead, up and out' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 100], label: 'Elbow about 90 degrees' }],
});

const base = F.standing({ stance: 12, knee: 6 });
const D2R = Math.PI / 180, PLANE = 20;
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {}, err = {};
let g = { plane: 20, elev: 12, axial: 0, flex: 90, pron: 80 };
FS.forEach((f, i) => {
  const p = clone(base.pose);
  p.ch.sc_r = { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) };
  const Sh = L.fk(p, base.contacts).shoulder_r.p;
  const e = (12 + (86 - 12) * f) * D2R, pl = PLANE * D2R;
  const u = [Math.sin(e) * Math.sin(pl), -Math.cos(e), Math.sin(e) * Math.cos(pl)];
  const E = V.add(Sh, V.scale(u, L.UA - 0.05));
  const fw = [1, -0.05 + 0.05 * f, 0.08], d = V.norm(V.sub(fw, V.scale(u, V.dot(fw, u)))); // forearm forward, square to the upper arm
  const Wt = V.add(E, V.scale(d, L.FA - 0.3));
  const palm = V.norm([0, -Math.sin(e), -Math.cos(e)]);
  const q = F.solveArm(p, { wrist: Wt, elbow: E, palm, wPalm: 4, guess: g });
  err[`r${i}`] = q.__err; g = F.armGuess(q); poses[`r${i}`] = F.mirrorArm(q);
});
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4'], { u0: T.raise.start, u1: T.raise.end, d0: T.lower.start, d1: T.lower.end, D: meta.timeline.duration });
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = S.scan(ex);
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'kneeFlexion', 3);

const Wb = L.fk(poses.r0, base.contacts), Wt = L.fk(poses.r4, base.contacts), set = H.setKin(ex);
set('Shoulder abduction', 'setup', `≈${Math.round(S.humElev(Wb))}° (elbows at the sides)`); set('Shoulder abduction', 'peak', `≈${Math.round(S.humElev(Wt))}° (elbow ${Math.round(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height)`);
set('Plane of elevation', 'setup', `≈${Math.round(S.planeDeg(Wb))}°`); set('Plane of elevation', 'peak', `≈${Math.round(S.planeDeg(Wt))}° in front of the frontal plane`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.6 s at the sides'); set('Tempo', 'peak', '1.6 s up, 0.4 s at the top, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })}`);
