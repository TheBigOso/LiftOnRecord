// Medicine Ball Kneeling Donkey Kick:
// all fours on a mat (hands under the shoulders, left knee under the
// hip, both planted). A small medicine ball is squeezed in the crease behind the right knee (knee bent about 110
// degrees), the right knee hovering just above the mat. The hip extends and the sole presses up toward the ceiling
// until the thigh is level with the floor, short squeeze, controlled return; the ball stays pinched between the calf and
// the back of the thigh. Pelvis and trunk stay still. authoredSide 'right'.
// Gear: a medicine-ball-coloured ball body-mounted on the right knee (stability_ball held item riding the knee frame,
// src/gear/g3attach-balls.js). Base and rhythm from author-donkey-kick.js.
const L = require('./lib');
const { R, V, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const F8 = require('./families/b8-50');
const { G, GA } = F8;
const meta = F8.meta({
  id: 'medicine-ball-kneeling-donkey-kick', name: 'Medicine Ball Kneeling Donkey Kick', url: '', refTitle: 'Medicine Ball Kneeling Donkey Kick',
  aliases: ['Weighted donkey kick', 'Ball-behind-knee kickback', 'Quadruped hip extension with medicine ball'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Hamstrings', 'Core'], equipment: ['Medicine ball', 'Mat'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r'], stabilizer: ['core', ...G.both('spinal_extensors'), 'glute_med_l', ...G.both('serratus')], lengthened: ['hip_flexors_r'] },
  notes: { glute_max_r: 'Extends the hip with the knee bent (Neto 2020).', hamstrings_r: 'Squeeze the ball and help extend the hip (clinical opinion).', core: 'Stops the low back arching (clinical opinion).', glute_med_l: 'Steadies the pelvis over the support knee (clinical opinion).' },
  breathing: { pattern: 'Exhale as the leg lifts, inhale as it lowers.', cadence: 'About 1.2 s up, 0.6 s squeeze, 1.6 s down' },
  rx: { reps: '12-15 each side', tempo: '1.2-0.6-1.6-0.5' },
  phases: [
    { id: 'setup', label: 'All fours, ball behind the knee', end: 0.8, cue: 'Hands under the shoulders, knee under the hip, ball squeezed behind the right knee.', w: 0.15 },
    { id: 'up', label: 'Kick up', end: 2.0, breath: 'exhale', cue: 'Breathe out and press the sole toward the ceiling until the thigh is level.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.6, cue: 'Squeeze the glute; keep the ball pinched and the back flat.', w: 1 },
    { id: 'down', label: 'Lower', end: 4.2, breath: 'inhale', cue: 'Breathe in and lower until the knee hovers just above the mat.', w: 0.15 },
    { id: 'reset', label: 'Hover', end: 5.0, cue: 'Hover; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Arching the low back', 'Brace; stop when the thigh is level.'], ['Dropping the ball', 'Keep squeezing calf to thigh.'], ['Rotating the hips open', 'Hips square to the floor.'], ['Swinging', 'Lift and lower slowly.']],
  kin: [['Hands and knees', 'Quadruped base (standard setup)', []], ['Hip extension', 'Thigh from vertical to level (standard coaching); quadruped hip extension excites the gluteus maximus (Neto 2020)', ['neto2020']], ['Knee flexion', 'About 110 degrees, ball pinched (standard coaching)', []], ['Pelvis and trunk', 'Still, neutral spine (standard coaching)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a soft, small medicine ball.', 'Pad the support knee.'], modify: ['No ball.'], regressions: ['Donkey kick.'], progressions: ['Ankle weight, or cable donkey kickback.'] },
  act: { glute_max_r: [0.12, 0.7], hamstrings_r: [0.2, 0.45], core: [0.12, 0.25], spinal_extensors_r: [0.1, 0.22], spinal_extensors_l: [0.1, 0.22], glute_med_l: [0.1, 0.22], serratus_r: [0.08, 0.15], serratus_l: [0.08, 0.15] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [160, 0.6, 62] }],
  guides: [],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const A = P.allFours(), { fours, contacts, Wf } = A;
// hip flexion that puts the thigh level (knee at hip height), from the all-fours trunk pitch
const THIGH_LEVEL = (() => { const q = clone(fours); q.ik.leg_r.weight = 0; let a = -40, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; if (L.fk(q).knee_r.p[1] > L.fk(q).hip_r.p[1]) a = m; else b = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, THIGH_LEVEL - 1);
const h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi, KNEE = 112, F0 = 0.35; // F0: knee hovering
// f: 0 = planted, 1 = thigh level. The knee keeps about 90 degrees (a little more early on so the toes clear the mat).
function kick(f) {
  const q = clone(fours), e = f;
  q.ch.hip_r = { flex: r1(h0.flex + (HIP_TOP - h0.flex) * e), abd: r1(h0.abd * (1 - e)), rot: r1(h0.rot * (1 - e)) };
  q.ch.knee_r = { flex: KNEE };
  q.ch.ankle_r = { dorsi: r1(a0 + (-5 - a0) * Math.min(1, f / 0.7)) };   // foot flexes so the sole faces the ceiling
  q.ik.leg_r.weight = 0;
  return q;
}
const at = (u) => kick(F0 + (1 - F0) * u);
const poses = { fours: at(0), peel: at(0.06), k1: at(0.25), k2: at(0.5), k3: at(0.75), top: at(1), squeeze: at(1.03), near: at(0.03) };
const keyframes = [{ t: 0, pose: 'fours' }, { t: 0.8, pose: 'fours' }, { t: 0.95, pose: 'peel' }, { t: 1.25, pose: 'k1' }, { t: 1.5, pose: 'k2' }, { t: 1.75, pose: 'k3' }, { t: 2.0, pose: 'top' }, { t: 2.3, pose: 'squeeze' }, { t: 2.6, pose: 'top' },
  { t: 3.0, pose: 'k3' }, { t: 3.4, pose: 'k2' }, { t: 3.8, pose: 'k1' }, { t: 4.05, pose: 'near' }, { t: 4.2, pose: 'fours' }, { t: 5.0, pose: 'fours' }];
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const kneeFixed = ['l'].map((s) => ({ joint: `knee_${s}`, p: Wf[`knee_${s}`].p }));
// ball pinched behind the right knee: centre solved at the start pose so it touches the calf and the back of the thigh
const BALL = 18, W0b = L.fk(poses.fours, contacts);
const ballAt = (c) => ({ c, r: BALL / 2, rx: BALL / 2, ry: BALL / 2 });
const sol = R.solveLM([W0b.knee_r.p[0] - 9, W0b.knee_r.p[1] + 10], (x) => { const b = ballAt([x[0], x[1], W0b.knee_r.p[2]]); return [(GA.shapeBallGap(W0b, b, 'calf_r') + 0.4) * 3, (Math.min(GA.shapeBallGap(W0b, b, 'thigh_r'), GA.shapeBallGap(W0b, b, 'quad_r')) + 0.4) * 3]; }, { iters: 300 });
const BC = [sol.x[0], sol.x[1], W0b.knee_r.p[2]];
const ballProp = { id: 'medball', kind: 'stability_ball', size: [BALL, BALL, BALL], color: '#2a2d33', attach: { joint: 'knee_r', offset: GA.toFrame(W0b, 'knee_r', BC).map(r1) }, params: { squash: 0 } };
ex.props = ex.props.concat([ballProp]);
const ballW = (W) => ballAt(GA.fromFrame(W, 'knee_r', ballProp.attach.offset));
let pinch = [1e9, -1e9], bodyBall = 1e9, ballLow = 1e9;
const sw = P.sweep(ex, kneeFixed);
let footMin = 1e9; H.loopReport(ex, { probe: (W, pz) => { if (pz.ik.leg_r.weight < 0.999) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'));
  const b = ballW(W), g = Math.max(GA.shapeBallGap(W, b, 'calf_r'), GA.shapeBallGap(W, b, 'thigh_r')); pinch = [Math.min(pinch[0], g), Math.max(pinch[1], g)]; bodyBall = Math.min(bodyBall, GA.ballClear(W, b, { skip: /^(calf|thigh|quad|shank)_r$/ }).d); ballLow = Math.min(ballLow, b.c[1] - BALL / 2); } });
const Wt = L.fk(poses.top, contacts);
const thighAng = (W) => Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], W.hip_r.p[0] - W.knee_r.p[0]) / R.DEG; // + = above level (behind the hip)
const set = H.setKin(ex);
set('Hands and knees', 'setup', `Hands under the shoulders, knees under the hips (hip ${Math.round(h0.flex)}°, knee ${Math.round(k0)}°)`); set('Hands and knees', 'peak', 'Hands and the left knee stay planted');
set('Hip extension', 'setup', `Hip ${Math.round(h0.flex)}° flexion (thigh vertical)`); set('Hip extension', 'peak', `Hip ${Math.round(poses.top.ch.hip_r.flex)}° (thigh ${Math.round(thighAng(Wt))}° from level)`);
set('Knee flexion', 'setup', `≈${Math.round(P.kneeAngle(Wf, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(P.kneeAngle(Wt, 'r'))}° (sole toward the ceiling)`);
set('Pelvis and trunk', 'setup', `Trunk ${Math.round(-fours.root.rot.pitch)}° from vertical, neutral spine`); set('Pelvis and trunk', 'peak', 'Unchanged (pelvis fixed, no rotation or arch)');
set('Tempo', 'setup', '0.8 s on all fours'); set('Tempo', 'peak', '1.2 s up, 0.6 s squeeze, 1.6 s down');
const pk = F8.peakOf(ex, 'hipFlexion'); ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 3), max: Math.ceil(pk + 3) };
console.log(`Medicine Ball Kneeling Donkey Kick: wrote ${L.write(ex)} pinch ${pinch.map(r1)} bodyBall ${r1(bodyBall)} ballLow ${r1(ballLow)}  thighLevel=${THIGH_LEVEL} hipTop=${HIP_TOP}\n  sweep ${JSON.stringify(sw)} liftedFootMin ${footMin.toFixed(2)} thigh ${r1(thighAng(Wt))} knee ${r1(P.kneeAngle(Wt, 'r'))}`);
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted hand or knee slides'); process.exitCode = 1; }
if (pinch[1] > 1 || bodyBall < -1 || ballLow < 0 || footMin < 0.5 || sw.floor < -0.5) { console.error('FAIL: ball not pinched, into the body, floor or foot'); process.exitCode = 1; }
