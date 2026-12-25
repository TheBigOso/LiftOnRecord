// Lying Supine Knee Extension:
// active knee extension in supine (a quadriceps rehab drill). Lying on the back on a mat, arms resting beside the body,
// left leg long on the mat. The right hip is held at about 90 degrees with the thigh vertical and the knee bent 90
// degrees; keeping the thigh still, straighten the knee until the leg points up (toes pulled back), hold briefly, bend it
// back slowly. Authored on the right (the player mirrors). No planted contacts: pelvis, trunk and right thigh stay still.
// Supine base and tabletop leg from build/families/b7-33.js (author-lying-alternating-legs-extension.js).
const L = require('./lib');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'lying-supine-knee-extension', name: 'Lying Supine Knee Extension', url: '',
  aliases: ['Supine active knee extension', 'Supine 90/90 knee extension', 'Lying knee straightening (thigh vertical)'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors', 'Thighs (hamstrings, lengthened)'], equipment: ['Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (knee extension)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['quads_r'], synergist: ['hip_flexors_r'], stabilizer: ['core'], lengthened: ['hamstrings_r', 'calves_r'] },
  notes: { quads_r: 'Straighten the knee against gravity and hold it straight.', hip_flexors_r: 'Hold the thigh vertical while the knee moves.', core: 'Keeps the pelvis and low back still on the mat.', hamstrings_r: 'Lengthen as the knee straightens with the hip flexed.', calves_r: 'Lengthen as the toes pull back.' },
  breathing: ['Exhale as the knee straightens, inhale as it bends.', 'About 1.5 s up, 1 s hold, 2 s down'],
  rx: ['2-3', '10-15 per leg', '1.5-1-2-0', '3-5 times a week (rehab)', 'Longer holds, then an ankle weight'],
  phases: [['setup', 'Thigh vertical, knee bent', 0, 0.8, 'natural', 0.2, 'Lie on your back, left leg long, right thigh vertical with the knee bent 90 degrees, arms on the mat.'],
    ['extend', 'Straighten the knee', 0.8, 2.3, 'exhale', 0.8, 'Keeping the thigh still, straighten the knee and pull the toes back.'],
    ['hold', 'Hold', 2.3, 3.3, 'natural', 0.9, 'Hold the knee straight; the thigh stays vertical.'],
    ['bend', 'Bend back', 3.3, 5.3, 'inhale', 0.3, 'Bend the knee slowly back to 90 degrees.'],
    ['reset', 'Reset', 5.3, 5.8, 'natural', 0.2, 'Pause, then repeat.']],
  mistakes: [['Thigh drifting toward the face or away', 'Keep the thigh vertical; only the shin moves.'], ['Low back arching', 'Brace gently and keep the pelvis on the mat.'], ['Snapping the knee straight', 'Straighten under control and hold.'], ['Forcing a tight hamstring', 'Stop where you feel a mild stretch.']],
  kin: [['Hip flexion', 'About 90 degrees, held still (common coaching)', []], ['Knee flexion', 'From about 90 degrees to nearly straight (common coaching)', []], ['Thigh', 'Stays vertical (clinical opinion)', []], ['Tempo', 'Slow, with a hold at the top (clinical opinion)', []]],
  sources: [],
  safety: { modify: ['Tight hamstrings: stop short of straight, or let the thigh tip a little away from the body.'], regressions: ['Hold the back of the thigh with both hands.'], progressions: ['Light ankle weight.', 'Longer holds.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [0, 15], label: 'Knee nearly straight' }],
  planted: [], still: ['pelvis', 'knee_r'], measure: 'kneeFlexion',
});
const base = H.supineBase();
const bent = H.legTable(base, 'r', -10);
const straight = L.clone(bent); straight.ch.knee_r = { flex: 6 }; straight.ch.ankle_r = { dorsi: 12 };
const hold = L.clone(straight); hold.ch.knee_r = { flex: 4 }; hold.ch.ankle_r = { dorsi: 14 };
const poses = { bent, k25: H.mixLeg(bent, straight, 'r', 0.25), k50: H.mixLeg(bent, straight, 'r', 0.5), k75: H.mixLeg(bent, straight, 'r', 0.75), straight, hold };
const keyframes = [{ t: 0, pose: 'bent' }, { t: 0.8, pose: 'bent' }, { t: 1.15, pose: 'k25' }, { t: 1.5, pose: 'k50' }, { t: 1.9, pose: 'k75' }, { t: 2.3, pose: 'straight' }, { t: 2.8, pose: 'hold' }, { t: 3.3, pose: 'straight' },
  { t: 3.8, pose: 'k75' }, { t: 4.3, pose: 'k50' }, { t: 4.8, pose: 'k25' }, { t: 5.3, pose: 'bent' }, { t: 5.8, pose: 'bent' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wb = L.fk(bent), Ws = L.fk(straight);
H.kin(ex, {
  'Hip flexion': [H.deg(bent.ch.hip_r.flex), 'Unchanged (thigh held)'],
  'Knee flexion': [H.deg(bent.ch.knee_r.flex), `${H.deg(straight.ch.knee_r.flex)}; heel ${Math.round(Ws.ankle_r.p[1])} cm above the mat`],
  Thigh: [`Vertical (knee ${Math.round(Wb.knee_r.p[1])} cm above the mat)`, 'Unchanged'],
  Tempo: ['0.8 s set', '1.5 s up, 1 s hold, 2 s down'],
});
H.finish(ex, m, { pad: 4 });
