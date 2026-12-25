// Hamstring Bridge March: the
// hamstring bridge set-up (author-hamstring-bridge.js: heels planted well past the knees, toes pulled up, knees about 45
// degrees at the top). Lift into the bridge, then keep the pelvis high and level while the right foot lifts off (knee
// bends, thigh rises toward vertical), set it back on the heel, then the left; lower. One march per leg per loop. Hands
// planted beside the hips. A lifting leg hands over to FK on an identical-looking key (b7-17 legKey).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const F = require('./families/b7-17');

const meta = F.meta({
  id: 'hamstring-bridge-march', name: 'Hamstring Bridge March', url: '', refTitle: 'Hamstring Bridge March',
  aliases: ['Heel bridge march', 'Long-lever bridge march', 'Marching hamstring bridge'], bodyPart: 'Hips (hamstrings, glutes)', secondary: ['Core'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Isolation (hip extension, single-leg holds)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['adductors*', 'calves*'], stabilizer: ['glute_med*', 'core', 'obliques*', 'spinal_extensors*', 'hip_flexors*'] },
  notes: { hamstrings: 'Hold the pelvis up through the heel with the knee nearly straight (Lehecka 2017).', glute_max: 'Extends the hip and keeps the pelvis high.', adductors: 'Help hip extension.', calves: 'Gastrocnemius helps the knee flexors at the planted heel.', glute_med: 'Keeps the pelvis level when one foot lifts (Boren 2011).', core: 'Stops the pelvis tipping when one foot lifts.', obliques: 'Resist pelvic rotation on one leg.', spinal_extensors: 'Hold the trunk in line.', hip_flexors: 'Lift the free knee.' },
  breathing: ['Breathe out as you lift into the bridge, breathe steadily through the marches, breathe in as you lower.', 'About 1.2 s up, 1.2 s per march, 1.4 s down'],
  rx: { sets: '2-3', reps: '6-10 marches per leg', tempo: 'Slow, controlled marches', progression: 'Feet further out, longer holds on one leg' },
  phases: [
    { id: 'setup', label: 'Lie on the mat, heels out', end: 0.8, cue: 'Lie on your back, heels on the mat well past the knees, toes up, arms beside you.', w: 0.1 },
    { id: 'lift', label: 'Lift into the bridge', end: 2.0, breath: 'exhale', cue: 'Dig the heels in and lift the hips until knees, hips and shoulders line up.', w: 0.75 },
    { id: 'marchR', label: 'Right foot up', end: 3.2, cue: 'Keep the hips high and level; lift the right foot, then set it back on the heel.', w: 0.95 },
    { id: 'marchL', label: 'Left foot up', end: 4.4, cue: 'Now the left foot; do not let the pelvis drop or twist.', w: 0.95 },
    { id: 'lower', label: 'Lower slowly', end: 5.8, breath: 'inhale', cue: 'Lower the hips slowly to the mat.', w: 0.3 },
    { id: 'reset', label: 'Touch down, reset', end: 6.4, cue: 'Touch down and reset.', w: 0.1 },
  ],
  mistakes: [['Hips drop when a foot lifts', 'Squeeze the glutes and keep the pelvis level before lifting.'], ['Pelvis twists toward the lifted leg', 'Brace the abs; press the planted heel down.'], ['Pushing through the toes', 'Toes stay up; drive through the heels.'], ['Arching the low back', 'Ribs down; lift with the hips.']],
  kin: [['Hip flexion', 'Hips extended in line with the thighs at the top (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 30-50 degrees on the planted leg: hamstring emphasis (McAllister 2014)', ['mcallister2014']], ['Hip height', 'Pelvis held high and level through the marches (Boren 2011)', ['boren2011']], ['Lifted leg', 'Foot clears the mat; thigh rises toward vertical', []], ['Tempo', 'Slow marches with a level pelvis (clinical opinion)', []]],
  safety: { cautions: ['Hamstring cramping: bring the heels closer.'], modify: ['Smaller marches (just lift the heel).'], regressions: ['Hamstring bridge without the march.'], progressions: ['Single-leg hamstring bridge.'] },
  props: [{ id: 'mat', kind: 'mat', center: [2, 0, 0], size: [200, 0.6, 62] }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] },
});

const Bq = F.hamBridge();
const top = Bq.poseAt(1);
const LIFT = { hip: 65, knee: 85, ankle: -5 };
const poses = { lie: Bq.poseAt(0), top, u25: Bq.poseAt(0.25), u50: Bq.poseAt(0.5), u75: Bq.poseAt(0.75), touch: Bq.poseAt(0.03) };
for (const s of ['r', 'l']) { poses[`rel_${s}`] = F.legKey(top, s, LIFT, 0); poses[`${s}1`] = F.legKey(top, s, LIFT, 0.15); poses[`${s}2`] = F.legKey(top, s, LIFT, 0.55); poses[`${s}3`] = F.legKey(top, s, LIFT, 1); poses[`${s}3b`] = F.legKey(top, s, LIFT, 0.97); }
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'lie' }, { t: ph[0], pose: 'lie' }];
const add = (t, n) => keyframes.push({ t: +t.toFixed(3), pose: n });
add(ph[0] + (ph[1] - ph[0]) * 0.3, 'u25'); add(ph[0] + (ph[1] - ph[0]) * 0.55, 'u50'); add(ph[0] + (ph[1] - ph[0]) * 0.78, 'u75'); add(ph[1], 'top');
function march(s, t0, t1) { add(t0 + 0.06, `rel_${s}`); add(t0 + 0.18, `${s}1`); add(t0 + 0.34, `${s}2`); add(t0 + 0.5, `${s}3`); add(t0 + 0.7, `${s}3b`); add(t0 + 0.86, `${s}2`); add(t0 + 1.0, `${s}1`); add(t1 - 0.08, `rel_${s}`); add(t1, 'top'); }
march('r', ph[1], ph[2]); march('l', ph[2], ph[3]);
add(ph[3] + (ph[4] - ph[3]) * 0.25, 'u75'); add(ph[3] + (ph[4] - ph[3]) * 0.5, 'u50'); add(ph[3] + (ph[4] - ph[3]) * 0.75, 'u25'); add(ph[4], 'touch'); add(ph[4] + 0.25, 'lie'); add(D, 'lie');
X.wrapPoses(poses);
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] });
const foot = F.freeFootMin(ex);
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(top, Bq.contacts), Wm = L.fk(poses.r3, Bq.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.lie.ch.hip_r.flex)}° (lying)`); set('Hip flexion', 'peak', `≈${Math.round(top.ch.hip_r.flex)}° on the planted leg (line ${Math.round(Bq.lineAt(Wt))}°)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° on the planted leg`);
set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm, held through the marches`);
set('Lifted leg', 'setup', 'Both heels planted'); set('Lifted leg', 'peak', `Hip ${LIFT.hip}°, knee ${LIFT.knee}°; foot ${r1(H.bottomOf(Wm, 'foot_r'))} cm off the mat`);
set('Tempo', 'setup', `Lying ${ph[0]} s; ${r1(ph[1] - ph[0])} s up`); set('Tempo', 'peak', `${r1(ph[2] - ph[1])} s per march, ${r1(ph[4] - ph[3])} s down`);
const pk = F.fit(ex, 'hipFlexion');
console.log(`Hamstring Bridge March: feet x ${Bq.AX} roll ${Bq.DP_TOP} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} free foot ${foot.toFixed(2)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, 'hamstring-bridge-march', rep);
F.fail('hamstring-bridge-march', foot < -0.3 ? ['free foot through the floor'] : []);
