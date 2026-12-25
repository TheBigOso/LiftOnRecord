// Single Leg Hamstring Bridge:
// the hamstring bridge set-up (author-hamstring-bridge.js: heel planted well past the knee, toes pulled up, knee about 45
// degrees at the top) on the right leg only. The left leg is held straight up toward the ceiling (FK leg, kept at a
// constant angle in space as the pelvis rises); drive through the right heel to lift the hips until knee, hip and
// shoulder line up, squeeze, lower. Authored on the right (working) leg; the player mirrors it.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const F = require('./families/b7-17');

const meta = F.meta({
  id: 'single-leg-hamstring-bridge', name: 'Single Leg Hamstring Bridge', url: '', refTitle: 'Single Leg Hamstring Bridge',
  aliases: ['Single-leg heel bridge', 'One-leg hamstring bridge', 'Single-leg long-lever bridge'], bodyPart: 'Hips (hamstrings, glutes)', secondary: ['Core'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['hamstrings_r', 'glute_max_r'], synergist: ['adductors_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'spinal_extensors*', 'hip_flexors_l'] },
  notes: { hamstrings_r: 'Lift the pelvis through the heel with the knee nearly straight (Lehecka 2017).', glute_max_r: 'Extends the hip.', adductors_r: 'Help hip extension.', calves_r: 'Gastrocnemius helps the knee flexors at the heel.', glute_med_r: 'Keeps the pelvis level on one leg (Boren 2011).', core: 'Holds the trunk in line.', obliques: 'Stop the pelvis rotating.', spinal_extensors: 'Hold the spine long.', hip_flexors_l: 'Hold the free leg up.' },
  breathing: ['Breathe out as the hips lift, breathe in as you lower.', 'About 1.5 s up, 1 s squeeze, 2 s down'],
  rx: { sets: '2-3', reps: '6-12 per leg', tempo: '2-1-2-0', progression: 'Pause longer at the top; heel further out' },
  phases: [
    { id: 'setup', label: 'Lie down, left leg up', end: 0.8, cue: 'Lie on your back, right heel on the mat well past the knee, toes up; left leg straight up, arms beside you.', w: 0.12 },
    { id: 'lift', label: 'Drive through the heel', end: 2.3, breath: 'exhale', cue: 'Dig the right heel in and lift the hips until knee, hip and shoulder line up.', w: 0.9 },
    { id: 'hold', label: 'Squeeze', end: 3.3, cue: 'Squeeze the glute and hamstring; keep the pelvis level.', w: 1 },
    { id: 'lower', label: 'Lower slowly', end: 5.3, breath: 'inhale', cue: 'Lower the hips slowly to the mat, left leg still up.', w: 0.3 },
    { id: 'reset', label: 'Touch down', end: 6.0, cue: 'Touch down and repeat.', w: 0.12 },
  ],
  mistakes: [['Pelvis drops on the free-leg side', 'Brace and keep both hip bones level.'], ['Pushing through the toes', 'Toes stay up; drive through the heel.'], ['Arching the low back', 'Ribs down; lift with the hips.'], ['Free leg swinging to help', 'Hold it still, straight up.']],
  kin: [['Hip flexion', 'Hip extended in line with the thigh at the top (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 30-50 degrees on the working leg: hamstring emphasis (McAllister 2014)', ['mcallister2014']], ['Ankle', 'Toes up, heel on the mat (clinical opinion)', []], ['Hip height', 'Pelvis level on one leg (Boren 2011)', ['boren2011']], ['Tempo', 'About 2 s up, 1 s squeeze, 2 s down (clinical opinion)', []]],
  safety: { cautions: ['Hamstring cramping: bring the heel closer.'], modify: ['Bend the free knee and hold it toward the chest.'], regressions: ['Hamstring bridge on both heels.'], progressions: ['Heel on a step or bench.'] },
  props: [{ id: 'mat', kind: 'mat', center: [2, 0, 0], size: [200, 0.6, 62] }],
  checks: { stillJoints: ['ankle_r', 'wrist_r', 'wrist_l'], plantedContacts: ['leg_r', 'arm_r', 'arm_l'] },
});

const Bq = F.hamBridge();
// free left leg: straight, about vertical in space; the hip flexion falls as the pelvis rolls up (keeps its world angle)
const HIP0 = 82;
const lift = (f) => ({ s: 'l', ch: { hip: { flex: r1(HIP0 - Bq.DP_TOP * f), abd: 0, rot: 0 }, knee: { flex: 6 }, ankle: { dorsi: -15 } } });
const at = (f) => Bq.poseAt(f, { lift: lift(Math.min(f, 1.03)) });
const poses = { lie: at(0), u25: at(0.25), u50: at(0.5), u75: at(0.75), top: at(1), squeeze: at(1.03), touch: at(0.03) };
const keyframes = [['lie', 0], ['lie', 0.8], ['u25', 1.2], ['u50', 1.6], ['u75', 1.95], ['top', 2.3], ['squeeze', 2.8], ['top', 3.3], ['u75', 3.8], ['u50', 4.3], ['u25', 4.8], ['touch', 5.3], ['lie', 5.6], ['lie', 6.0]].map(([pose, t]) => ({ t, pose }));
X.wrapPoses(poses);
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'arm_r', 'arm_l'] });
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.lie.ch.hip_r.flex)}° (lying)`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (line ${Math.round(Bq.lineAt(Wt))}°)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top`);
set('Ankle', 'setup', `Toes up 35° off the mat, heel down (ankle ≈${Math.round(H.dorsiOf(Wl, 'r'))}°)`); set('Ankle', 'peak', `Unchanged foot; ankle ≈${Math.round(H.dorsiOf(Wt, 'r'))}°`);
set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor; left leg up`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm (+${r1(Wt.hip_r.p[1] - Wl.hip_r.p[1])} cm) on one leg`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.5 s up, 1.0 s squeeze, 2.0 s down, 0.7 s reset');
const pk = F.fit(ex, 'rootTravel', 2);
console.log(`Single Leg Hamstring Bridge: feet x ${Bq.AX} roll ${Bq.DP_TOP} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} travel ${pk.toFixed(1)}`);
X.finishChecks(ex, 'single-leg-hamstring-bridge', rep);
