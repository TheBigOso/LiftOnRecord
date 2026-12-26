// Hamstring Bridge Leg Kick, version 2:
// the hamstring bridge set-up (author-hamstring-bridge.js: heels planted well past the knees, toes pulled up,
// knees about 45 degrees at the top). Lift into the bridge on both heels, then, holding the pelvis high and level, kick
// the right leg straight up toward the ceiling, lower it back to its heel, and lower the hips. The kicking leg hands
// over to FK on an identical-looking key (b7-17 legKey). Authored on the right (kicking) leg; the player mirrors it.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const F = require('./families/b7-17');

const meta = F.meta({
  id: 'hamstring-bridge-leg-kick-version-2', name: 'Hamstring Bridge Leg Kick (VERSION 2)', url: '', refTitle: 'Hamstring Bridge Leg Kick (VERSION 2)',
  aliases: ['Hamstring bridge with leg kick', 'Heel bridge kick-up', 'Long-lever bridge leg kick'], bodyPart: 'Hips (hamstrings, glutes)', secondary: ['Core', 'Hip flexors'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Compound (hip extension hold with a leg kick)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['adductors*', 'hip_flexors_r', 'quads_r'], stabilizer: ['glute_med*', 'core', 'obliques*', 'spinal_extensors*', 'calves_l'] },
  notes: { hamstrings: 'Hold the pelvis up through the heels; the planted side works alone during the kick (Lehecka 2017).', glute_max: 'Keeps the hips extended.', adductors: 'Help hip extension.', hip_flexors_r: 'Kick the straight leg up.', quads_r: 'Keep the kicking knee straight.', glute_med: 'Keeps the pelvis level on one leg (Boren 2011).', core: 'Stops the pelvis tipping during the kick.', obliques: 'Resist rotation.', spinal_extensors: 'Hold the trunk in line.', calves_l: 'Gastrocnemius helps at the planted heel.' },
  breathing: ['Breathe out as the hips lift and as the leg kicks up, breathe in as it lowers.', 'About 1.2 s up, 1.6 s kick and return, 1.4 s down'],
  rx: { sets: '2-3', reps: '6-10 per leg', tempo: 'Controlled kick, level pelvis', progression: 'Pause with the leg up; heels further out' },
  phases: [
    { id: 'setup', label: 'Lie on the mat, heels out', end: 0.8, cue: 'Lie on your back, heels on the mat well past the knees, toes up, arms beside you.', w: 0.1 },
    { id: 'lift', label: 'Lift into the bridge', end: 2.0, breath: 'exhale', cue: 'Dig the heels in and lift until knees, hips and shoulders line up.', w: 0.75 },
    { id: 'kick', label: 'Kick the right leg up', end: 2.9, breath: 'exhale', cue: 'Keep the hips high and kick the straight right leg up toward the ceiling.', w: 1 },
    { id: 'return', label: 'Heel back down', end: 3.8, breath: 'inhale', cue: 'Lower the leg with control and set the heel back down.', w: 0.85 },
    { id: 'lower', label: 'Lower slowly', end: 5.2, breath: 'inhale', cue: 'Lower the hips slowly to the mat.', w: 0.3 },
    { id: 'reset', label: 'Touch down', end: 5.8, cue: 'Touch down and repeat.', w: 0.1 },
  ],
  mistakes: [['Hips drop as the leg kicks', 'Brace and squeeze the planted glute first.'], ['Bending the kicking knee', 'Keep it long; kick only as high as you can keep it straight.'], ['Pushing through the toes', 'Toes stay up; drive through the heel.'], ['Pelvis twisting', 'Keep both hip bones level.']],
  kin: [['Hip flexion', 'Hips extended in line with the thighs on the planted side (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 30-50 degrees on the planted leg: hamstring emphasis (McAllister 2014)', ['mcallister2014']], ['Hip height', 'Pelvis held high and level through the kick (Boren 2011)', ['boren2011']], ['Kick', 'Straight leg kicked toward vertical', []], ['Tempo', 'Controlled kick and return (clinical opinion)', []]],
  safety: { cautions: ['Hamstring cramping: bring the heels closer.'], modify: ['Smaller kick.'], regressions: ['Hamstring bridge without the kick.'], progressions: ['Single-leg hamstring bridge.'] },
  props: [{ id: 'mat', kind: 'mat', center: [2, 0, 0], size: [200, 0.6, 62] }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] },
});

const Bq = F.hamBridge();
const top = Bq.poseAt(1);
const KICK = { hip: 75, knee: 4, ankle: -20 };
const poses = { lie: Bq.poseAt(0), top, u25: Bq.poseAt(0.25), u50: Bq.poseAt(0.5), u75: Bq.poseAt(0.75), touch: Bq.poseAt(0.03),
  rel: F.legKey(top, 'r', KICK, 0), k1: F.legKey(top, 'r', KICK, 0.2), k2: F.legKey(top, 'r', KICK, 0.5), k3: F.legKey(top, 'r', KICK, 0.8), k4: F.legKey(top, 'r', KICK, 1), k5: F.legKey(top, 'r', KICK, 0.97) };
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'lie' }, { t: ph[0], pose: 'lie' }];
const add = (t, n) => keyframes.push({ t: +t.toFixed(3), pose: n });
add(ph[0] + (ph[1] - ph[0]) * 0.3, 'u25'); add(ph[0] + (ph[1] - ph[0]) * 0.55, 'u50'); add(ph[0] + (ph[1] - ph[0]) * 0.78, 'u75'); add(ph[1], 'top');
add(ph[1] + 0.08, 'rel'); add(ph[1] + 0.25, 'k1'); add(ph[1] + 0.45, 'k2'); add(ph[1] + 0.65, 'k3'); add(ph[2], 'k4'); add(ph[2] + 0.15, 'k5');
add(ph[2] + 0.35, 'k3'); add(ph[2] + 0.55, 'k2'); add(ph[2] + 0.72, 'k1'); add(ph[3] - 0.08, 'rel'); add(ph[3], 'top');
add(ph[3] + (ph[4] - ph[3]) * 0.25, 'u75'); add(ph[3] + (ph[4] - ph[3]) * 0.5, 'u50'); add(ph[3] + (ph[4] - ph[3]) * 0.75, 'u25'); add(ph[4], 'touch'); add(ph[4] + 0.25, 'lie'); add(D, 'lie');
X.wrapPoses(poses);
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] });
const foot = F.freeFootMin(ex);
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(top, Bq.contacts), Wk = L.fk(poses.k4, Bq.contacts);
const legUp = Math.round(L.V.angle(L.V.sub(Wk.ankle_r.p, Wk.hip_r.p), [0, 1, 0]));
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.lie.ch.hip_r.flex)}° (lying)`); set('Hip flexion', 'peak', `≈${Math.round(top.ch.hip_l.flex)}° on the planted leg (line ${Math.round(Bq.lineAt(Wt))}°)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'l'))}° on the planted leg`);
set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm, held through the kick`);
set('Kick', 'setup', 'Both heels planted'); set('Kick', 'peak', `Right leg straight, ${legUp}° from vertical at the top of the kick (hip ${KICK.hip}° to the pelvis)`);
set('Tempo', 'setup', `Lying ${ph[0]} s; ${r1(ph[1] - ph[0])} s up`); set('Tempo', 'peak', `${r1(ph[2] - ph[1])} s kick, ${r1(ph[3] - ph[2])} s return, ${r1(ph[4] - ph[3])} s down`);
const pk = F.fit(ex, 'hipFlexion');
console.log(`Hamstring Bridge Leg Kick v2: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} free foot ${foot.toFixed(2)} legUp ${legUp} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, 'hamstring-bridge-leg-kick-version-2', rep);
F.fail('hamstring-bridge-leg-kick-version-2', foot < -0.3 ? ['free foot through the floor'] : []);
