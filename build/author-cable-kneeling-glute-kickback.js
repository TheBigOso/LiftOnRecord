// Cable Kneeling Glute Kickback: on all fours on
// a mat (hands under the shoulders, knees under the hips), an ankle strap on the right ankle clipped to a low pulley
// straight behind the athlete. From the right knee hovering under the hip, the leg kicks straight back: the hip extends
// while the knee straightens, until the whole leg is long and about level with the trunk (toes down); short squeeze,
// then the knee is drawn back under the hip under control. Differs from author-cable-donkey-kickback.js (knee held at 90
// degrees, sole to the ceiling) by the knee extending into a long leg. Authored on the right.
// Built on the all-fours base (build/families/prone.js), gear GA.ankleStrap on a low pulley, helpers gear-g3attach.js.
const L = require('./lib');
const { R, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const M = require('./families/b7-05');

const ID = 'cable-kneeling-glute-kickback';
const meta = M.meta({
  id: ID, name: 'Cable Kneeling Glute Kickback', url: '',
  aliases: ['Quadruped cable kickback, straight leg', 'Kneeling ankle-strap kickback', 'Cable glute kickback on all fours'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Hamstrings', 'Core'], equipment: ['Cable machine (low pulley)', 'Ankle strap', 'Mat'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'quads_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_l', 'serratus_r', 'serratus_l', 'triceps_r', 'triceps_l'], lengthened: ['hip_flexors_r'] },
  notes: { glute_max_r: 'Quadruped hip extension against the cable (Macadam 2019; Neto 2020).', hamstrings_r: 'Assist more than in the bent-knee donkey kick, as the knee straightens (clinical opinion).', quads_r: 'Straighten the knee into the long leg (clinical opinion).', core: 'Holds the spine neutral (clinical opinion).', obliques_r: 'Stop the pelvis rotating (clinical opinion).', obliques_l: 'Stop the pelvis rotating (clinical opinion).', glute_med_l: 'Steadies the support hip (clinical opinion).', serratus_r: 'Holds the shoulder blades on the ribs (clinical opinion).', serratus_l: 'Holds the shoulder blades on the ribs (clinical opinion).', triceps_r: 'Keep the support arm straight (clinical opinion).', triceps_l: 'Keep the support arm straight (clinical opinion).', hip_flexors_r: 'Lengthen at the end of the kick (clinical opinion).' },
  breathing: { pattern: 'Exhale as the leg kicks back, inhale as the knee returns.', cadence: 'About 1.2 s back, 0.6 s squeeze, 1.6 s in' },
  rx: { reps: '10-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 controlled reps are easy' },
  phases: [
    { id: 'setup', label: 'All fours, strap on', end: 0.8, cue: 'Strap the right ankle to the low pulley behind you; hands under the shoulders, knees under the hips, back flat.', w: 0.1 },
    { id: 'kick', label: 'Kick straight back', end: 2.0, breath: 'exhale', cue: 'Breathe out and push the right foot straight back until the leg is long and level with the back.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.6, cue: 'Squeeze the glute; keep the hips square and the low back flat.', w: 1 },
    { id: 'return', label: 'Knee back in', end: 4.2, breath: 'inhale', cue: 'Breathe in and draw the knee back under the hip slowly against the cable.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Hover the knee just over the mat; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Kicking above level by arching the back', 'Stop when the leg is level with the trunk.'], ['Rotating the hip open', 'Keep both hip bones facing the floor.'], ['Swinging with momentum', 'Pause at the end of each kick.'], ['Rushing the return', 'Draw the knee in over about 1.5 s.']],
  kin: [['Hands and knees', 'Hands under the shoulders, knees under the hips (clinical opinion)', []], ['Hip extension', 'From about 90 degrees of flexion to the leg level with the trunk (clinical opinion); quadruped hip extension excites the gluteus maximus (Macadam 2019; Neto 2020)', ['macadam2019', 'neto2020']], ['Knee flexion', 'From about 90 degrees to nearly straight (clinical opinion)', []], ['Cable line', 'Low pulley straight behind the strapped ankle (standard setup)', []], ['Tempo', 'Controlled, squeeze at the end (clinical opinion)', []]],
  safety: { cautions: ['Check the strap is snug and the clip is closed before each set.', 'Wrist discomfort: use fists or forearms.'], modify: ['Knee discomfort: fold the mat under the support knee.'], regressions: ['Kneeling kickback without load.'], progressions: ['Heavier stack.', 'Longer squeeze.'] },
  act: { glute_max_r: [0.1, 0.74], hamstrings_r: [0.08, 0.45], quads_r: [0.05, 0.25], core: [0.15, 0.32], obliques_r: [0.1, 0.26], obliques_l: [0.1, 0.24], glute_med_l: [0.15, 0.28], serratus_r: [0.15, 0.22], serratus_l: [0.15, 0.22], triceps_r: [0.12, 0.18], triceps_l: [0.12, 0.18] },
  props: [{ id: 'mat', kind: 'mat', center: [-5, 0, 0], size: [180, 0.6, 62] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Foot kicks straight back' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [-15, 5], label: 'Leg level with the trunk' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const A = P.allFours(), { fours, contacts, Wf } = A;
const h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
const HIP_TOP = +(process.env.HT ?? 2), KNEE_TOP = 6, HOVER = 0.13;
function kick(f) {
  const e = HOVER + (1 - HOVER) * f, q = clone(fours), ke = Math.min(1, Math.max(0, (e - 0.1) / 0.85));
  q.ch.hip_r = { flex: r1(h0.flex + (HIP_TOP - h0.flex) * e), abd: r1(h0.abd * (1 - e)), rot: r1(h0.rot * (1 - e)) };
  q.ch.knee_r = { flex: r1(k0 + (KNEE_TOP - k0) * G.ease(ke) + 10 * Math.sin(Math.PI * ke) * (ke < 0.5 ? 1 : 0.4)) };
  q.ch.ankle_r = { dorsi: r1(a0 + (-35 - a0) * Math.min(1, e)) };
  q.ik.leg_r.weight = 0;
  // keep the foot and shin clear of the mat: bend the knee more where the schedule would push the foot down
  const low = (qq) => { const W = L.fk(qq, contacts); return H.bottomOf(W, 'foot_r'); };
  if (low(q) < 2) { let a = q.ch.knee_r.flex, b = 140; for (let i = 0; i < 40; i++) { q.ch.knee_r.flex = (a + b) / 2; if (low(q) < 2) a = q.ch.knee_r.flex; else b = q.ch.knee_r.flex; } q.ch.knee_r.flex = r1(b + 0.3); }
  return q;
}
const { poses, keyframes } = G.rep(kick, { back: 4.2, hold: 2.6, holdF: 1.03 });
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wr = L.fk(poses.rest, contacts);
const PULLEY = [r1(Wr.ankle_r.p[0] - 80), 30, r1(Wr.ankle_r.p[2])];
const strap = GA.ankleStrap(PULLEY, { side: 'r', ring: [-1, 0, 0], id: 'strap', schemaAttachment: 'ankle_strap' });
ex.props = ex.props.concat([EQ.cableTower(PULLEY, { offset: [-12, 0], id: 'tower' }), strap]);
const sw = P.sweep(ex, [{ joint: 'knee_l', p: Wf.knee_l.p }]);
const CP = G.strapProbe(strap); let footMin = 1e9;
H.loopReport(ex, { probe: (W) => { CP.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'thigh_r')); } });
const Wt = L.fk(poses.top, contacts);
const thighAng = (W) => Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], Math.hypot(W.hip_r.p[0] - W.knee_r.p[0], W.hip_r.p[2] - W.knee_r.p[2])) / R.DEG;
const set = H.setKin(ex);
set('Hands and knees', 'setup', `Hands under the shoulders, knees under the hips (hip ${Math.round(h0.flex)}°)`); set('Hands and knees', 'peak', 'Hands and the left knee stay planted');
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexion (knee just off the mat)`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}° (thigh ${Math.round(thighAng(Wt))}° from level)`);
set('Knee flexion', 'setup', `≈${Math.round(P.kneeAngle(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(P.kneeAngle(Wt, 'r'))}° (leg long)`);
set('Cable line', 'setup', `Pulley straight behind, ${PULLEY[1]} cm high; cable ${Math.round(CP.cable[0])} cm`); set('Cable line', 'peak', `Cable ${Math.round(CP.cable[1])} cm; clears the body by ${CP.line.d.toFixed(1)} cm or more`);
set('Tempo', 'setup', '0.8 s on all fours'); set('Tempo', 'peak', '1.2 s back, 0.6 s squeeze, 1.6 s in');
ex.checks.measure = { name: 'hipFlexion', min: 60, max: 95 };
console.log(`${ID}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} liftedMin ${footMin.toFixed(2)} line ${JSON.stringify(CP.line)} cable ${G.fmt(CP.cable)}`);
if (sw.slide > 0.05 || sw.drift > 0.05) M.fail(ID, 'planted hand or knee slides');
if (footMin < 0.5) M.fail(ID, 'lifted leg touches the mat');
if (CP.line.d < 0.5) M.fail(ID, 'cable passes through the body');
