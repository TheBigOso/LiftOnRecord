// Narrow Squat from Deficit:
// bodyweight close-stance squat standing on a 15 cm step. Feet together (ankle centres 16 cm apart), toes nearly straight,
// arms reaching forward for balance; squat down as deep as the ankles allow, the hips dropping toward the level of the
// step, then stand. The step raises the athlete so a deep squat clears the floor. Built by b6-03
// squatAuthor (the author-dumbbell-narrow-squat.js scheme, arms forward instead of dumbbells), lifted onto the step.
// Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b6-03');
const K = require('./families/b4-squats2');
const T3 = require('./families/b3-triceps');
const { derive } = require('./families/b8-60');
const BOX = 15;
const meta = derive('dumbbell-narrow-squat', {
  id: 'narrow-squat-from-deficit', name: 'Narrow Squat from Deficit', url: '',
  aliases: ['Deficit narrow squat', 'Close-stance squat on a step', 'Feet-together deficit squat', 'Elevated narrow-stance squat'],
  equipment: ['Step or plyo box (about 15 cm)', 'Body weight'], difficulty: 'Intermediate',
  cues: [['setup', 'Stand on a low step with the feet close together, toes forward, arms reaching forward.'], ['lower', 'Sit straight down, knees travelling forward over the toes, chest tall.'], ['bottom', 'Go as deep as you can with the heels down; the hips sink toward the step.'], ['rise', 'Drive through the whole foot to stand tall.'], ['reset', 'Balance and repeat.']],
  mistakes: [['Heels lifting off the step', 'Only go as deep as the ankles allow with the heels down.'], ['Knees caving in', 'Keep the knees in line with the toes.'], ['Folding forward', 'Keep the chest up and the arms reaching forward.'], ['Feet sliding off the edge', 'Keep the whole foot on the step.']],
  kin: [['Stance width (ankle centres)', 'Feet close together, narrower than hip width (clinical opinion)'], ['Knee flexion', 'Deep flexion at the bottom; the deficit adds range (clinical opinion)'], ['Hip flexion', 'Hips flex deeply with the trunk fairly upright (clinical opinion)'], ['Trunk inclination', 'Moderate forward lean (clinical opinion)'], ['Step', 'Both feet on the step, heels down through the whole rep (clinical opinion)'], ['Tempo', 'About 2 s down, 1-1.5 s up (clinical opinion)']],
}, (m) => { m.exercise.muscles.stabilizer = (m.exercise.muscles.stabilizer || []).filter((x) => !/forearm|upper_traps/.test(x)); });
const STANCE = 8, TOE = 6;
const { ex, report: r, contacts, poses } = F.squatAuthor({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 118, pitchBottom: -34, backBottom: -18, kneeOut: 0.5,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'forward', lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
// onto the step: body and foot targets up by BOX
for (const p of new Set(Object.values(ex.poses))) { p.root.pos[1] = r1(p.root.pos[1] + BOX); for (const k in p.ik) if (p.ik[k] && p.ik[k].target) p.ik[k].target = [p.ik[k].target[0], r1(p.ik[k].target[1] + BOX), p.ik[k].target[2]]; }
const W0 = L.fk(ex.poses.stand, contacts);
const step = { id: 'step', kind: 'box', center: [r1((W0.ankle_r.p[0] + W0.toe_r.p[0]) / 2 - 2), 0, 0], size: [40, BOX, 50] };
ex.props = [step];

const rep = K.scan(ex, { planted: ['leg_r', 'leg_l'] });
let over = { d: 1e9 }, hipLow = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 300; i++) { const t = (i / 300) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), contacts); const ob = T3.bodyOverBox(W, step, /^(foot_[rl]|toe_[rl])$/); if (ob.d < over.d) over = { d: r1(ob.d), id: ob.id, t: r1(t) }; hipLow = Math.min(hipLow, (W.hip_r.p[1] + W.hip_l.p[1]) / 2); } }
const Wt = L.fk(ex.poses.stand, contacts);
const lim = F.limits(ex), set = F.setKin(ex);
set('Stance width', 'setup', `${2 * STANCE} cm between ankle centres, toes out ${TOE}°, on a ${BOX} cm step`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°, ankle dorsiflexion ≈${Math.round(r.dorsi)}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
set('Step', 'setup', `Both feet on a ${BOX} cm step`); set('Step', 'peak', `Hip joints ${r1(hipLow - BOX)} cm above the step top at the bottom; body clear of the step (${over.d} cm)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
delete r.Wb; delete r.Wt;
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(r.knee[1] - 12), max: Math.ceil(r.knee[1] + 4) };
console.log(`Narrow Squat from Deficit: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  slide ${rep.slide} over ${JSON.stringify(over)} hipLow ${r1(hipLow)} limits ${JSON.stringify(lim)}`);
K.gate('narrow-squat-from-deficit', rep);
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
if (over.d < -0.5) { console.error('FAIL: body into the step'); process.exitCode = 1; }
F.gateMeasure('narrow-squat-from-deficit', ex, r.knee[1]);
