// Isometric Mid Thighs Pull: an
// isometric pull against a barbell locked under the safety pins of a power rack at mid-thigh height. Feet hip width
// under the bar, toes out 8 degrees; overhand grip just outside the thighs (54 cm), arms straight; knees bent about 40
// degrees, hips back, trunk inclined about 25 degrees with a flat back, shoulders over the bar (the second-pull position
// of a clean). Set up, take the slack out, pull as hard as possible straight up for about 4 s while the bar cannot move,
// relax. Built like author-barbell-rack-pull.js (balanced hinge from b3-back.js with straight arms to the bar,
// b5-bbhinge.js hangBar); the pelvis pitch is solved so the bar sits at the middle of the thigh, and the pins sit just on top
// of the bar. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const X = require('./families/b5-bbhinge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'isometric-mid-thighs-pull', name: 'Isometric Mid Thighs Pull', url: '',
  aliases: ['Isometric mid-thigh pull', 'IMTP', 'Mid-thigh isometric pull'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, hamstrings)', 'Back (erectors, traps)', 'Forearms (grip)'], equipment: ['Barbell', 'Power rack with safety pins'], difficulty: 'Intermediate',
  mechanics: 'Isometric (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  load: 'The bar does not move: effort is set by how hard you pull. Build up over 1-2 s and never jerk the bar.',
  muscles: { target: ['quads*', 'glute_max*', 'hamstrings*'], synergist: ['spinal_extensors*', 'adductors*', 'calves*', 'upper_traps*'], stabilizer: ['core', 'forearm_flexors*', 'lats*', 'rhomboids_midtrap*'] },
  notes: { quads: 'Push the floor away with the knees bent about 40 degrees.', glute_max: 'Drive the hips forward and up against the fixed bar.', hamstrings: 'Extend the hips from the hinged position.',
    spinal_extensors: 'Hold the back flat under the maximal pull.', upper_traps: 'Shoulders stay down at first, then the traps tense as the pull peaks.', forearm_flexors: 'Grip the bar hard.' },
  breathing: ['Take a breath and brace before the pull; hold it briefly or breathe out slowly through pursed lips during the effort; relax and breathe after.', 'About 1.5 s set up, 4 s maximal pull, 2 s relax'],
  rx: ['3-5', '1 pull of 3-5 s', 'Maximal effort, long rests (2-3 min)', '1-2 times a week', 'Pull harder, or test peak force on a force plate'],
  phases: [['setup', 'Set the position', 0, 1.5, 'natural', 0.2, 'Bar at mid-thigh under the pins, feet hip width, grip just outside the thighs, knees bent, back flat.'],
    ['slack', 'Take the slack out', 1.5, 2.3, 'inhale', 0.5, 'Brace and pull the slack out of the bar and the arms.'],
    ['pull', 'Pull hard', 2.3, 6.3, 'natural', 1.0, 'Drive the feet into the floor and pull up as hard as you can; the bar does not move.'],
    ['relax', 'Relax', 6.3, 8.3, 'exhale', 0.15, 'Ease off and relax.']],
  mistakes: [['Rounding the back', 'Set a flat back before pulling; keep the chest proud.'], ['Bending the elbows', 'Keep the arms long; the legs and hips do the pulling.'],
    ['Jerking into the bar', 'Take the slack out first, then build up the force.'], ['Bar too high or low', 'Set the pins so the bar sits at mid-thigh in your pulling position.']],
  kin: [['Knee flexion', 'About 125-145 degrees knee angle (35-55 degrees of flexion) in common testing protocols (common practice)', []], ['Hip flexion', 'About 140-150 degrees hip angle, trunk inclined (common practice)', []],
    ['Bar height', 'Mid-thigh, the second-pull position of the clean (NSCA power clean)', ['nsca_clean']], ['Trunk inclination', 'Upright to slightly forward, shoulders over the bar (common practice)', []], ['Tempo', 'About 1 s to build up, 3-5 s maximal (common practice)', []]],
  sources: ['nsca_clean', 'lee2018'],
  safety: { cautions: ['Avoid with uncontrolled high blood pressure: maximal isometric efforts raise blood pressure sharply.'], modify: ['Low back pain: pull at a lower effort.'], regressions: ['Submaximal pulls.', 'Rack pull.'], progressions: ['Maximal effort with force measurement.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [35, 55], label: 'Knees about 40' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const HALF = 13, GW = 54, KG = 60, MIDFOOT = 5, CLEAR = 0.8;
const F = makeFamily({ toe: 8, half: HALF });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const st = {};
const arms = (p) => { const q = X.hangBar(p, F.contacts, { gw: GW, clear: CLEAR, state: st }); delete q.__bar; return q; };
const hinge = (pitch, knee, sc = { protract: 6, elevate: -4 }) => B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: -3, t12: 0, t6: 1 }, sc, kg: KG, midfoot: MIDFOOT, arms });
const KNEE = +(process.env.KN ?? 40);
let pa = -5, pb = -60;
for (let i = 0; i < 22; i++) { const pm = (pa + pb) / 2, rr = hinge(pm, KNEE), b = EQ.barAt(rr.W, BB.GRIP).c, mid = (rr.W.hip_r.p[1] + rr.W.knee_r.p[1]) / 2; if (b[1] > mid) pa = pm; else pb = pm; }
const PITCH = r1((pa + pb) / 2);
st.keep = false;
const set0 = hinge(PITCH, KNEE).pose; st.keep = true;
const pull = clone(set0); pull.ch.neck_c7.flex = r1(pull.ch.neck_c7.flex - 2); pull.ch.head_c1.flex = r1(pull.ch.head_c1.flex - 2); // bar locked: only the gaze lifts as the effort builds
const poses = { set: set0, pull };
const keyframes = [{ t: 0, pose: 'set' }, { t: 1.5, pose: 'set' }, { t: 2.3, pose: 'pull' }, { t: 6.3, pose: 'pull' }, { t: 7.3, pose: 'set' }, { t: 8.3, pose: 'set' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const W0 = F.fk(set0), b0 = EQ.barAt(W0, BB.GRIP);
const PIN_Y = r1(b0.c[1] + EQ.BAR.shaftR + 2.1);   // the player draws a 4 cm safety centred on safetyY: its underside on top of the bar
const RACK_X = r1(b0.c[0] - 25);
const rk = EQ.rack({ x: RACK_X, depth: 120, height: 230, width: 120, hookY: 150, safetyY: PIN_Y });
ex.props = [rk.prop, BB.barbellProp()];
let barMove = 0; const probe = (W) => { barMove = Math.max(barMove, V.len(V.sub(EQ.barAt(W, BB.GRIP).c, b0.c))); };
const sw = BB.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
H.kin(ex, {
  'Knee flexion': [`${H.deg(B.kneeOf(W0, 'r'))} (knee angle ${H.deg(180 - B.kneeOf(W0, 'r'))})`, 'Unchanged: isometric'],
  'Hip flexion': [`${H.deg(set0.ch.hip_r.flex)} (joint channel)`, 'Unchanged: isometric'],
  'Bar height': [`${r1(b0.c[1])} cm, halfway between the hip and knee joints; grip ${GW} cm`, `Bar fixed under the pins (moves ${r1(barMove)} cm or less)`],
  'Trunk inclination': [H.deg(B.trunkLean(W0)), 'Unchanged, back flat'],
  Tempo: ['Set up 1.5 s, take the slack out 0.8 s', '4 s maximal pull, 1 s to ease off, 1 s rest'],
});
H.finish(ex, m, { pad: 4, probe, extra: { pitch: PITCH, sweep: { barBody: sw.barBody, barFloor: sw.barFloor, widthRange: sw.widthRange }, err: st.err } });
console.log('  bar move', r1(barMove));
if (sw.widthRange > 1.0 || st.err > 0.5 || sw.barBody < 0 || barMove > 1.0) { console.error('FAIL bar'); process.exitCode = 1; }
