// Lying Bent Leg Tuck: supine on a mat,
// arms by the sides palms down (planted hands), low back pressed down, both legs straight and hovering a few cm off the
// mat; bend both knees together and pull them in toward the chest, then extend both legs back out to the hover without
// letting the heels touch. Base and leg setter as the lying alternate knee tuck (b6-19 supineHands, core-a setLegs); here
// both legs move together. Bilateral, symmetric.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b6-19');
const K = require('./families/b7-28');
const P = require('./families/b8-56');
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = P.meta({
  id: 'lying-bent-leg-tuck', name: 'Lying Bent Leg Tuck', url: '',
  aliases: ['Supine double knee tuck', 'Lying knees-to-chest tuck', 'Lying leg tuck (both legs)'],
  bodyPart: 'Waist (abdominals) and hip flexors', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (hip and knee flexion with a braced trunk)', laterality: 'Bilateral, symmetric', camera: 'threeQuarter',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['adductors*', 'triceps*', 'post_deltoid*'] },
  notes: { core: 'Holds the pelvis and low back down while both legs move (Escamilla 2006).', hip_flexors: 'Draw both thighs in toward the chest and hold the legs off the floor.', obliques: 'Brace the trunk.', quads: 'Straighten the knees on the way out.', adductors: 'Keep the legs together.', triceps: 'Press the hands lightly into the mat for balance.', post_deltoid: 'Press the arms into the mat.' },
  breathing: ['Breathe out as the knees tuck in, breathe in as the legs extend.', 'About 1.2 s in, 1.4 s out'],
  rx: ['2-3', '10-15', '1.2-0.3-1.4-0', '2-3 times a week', 'Hover the extended legs lower, then add a pelvic curl at the top (reverse crunch)'],
  phases: [['setup', 'Legs hovering', 0, 0.7, 'natural', 0.5, 'Lie on your back, arms by the sides palms down, low back pressed down, both legs straight and hovering just off the mat.'],
    ['tuck', 'Knees in', 0.7, 1.9, 'exhale', 0.9, 'Bend both knees together and pull them in toward the chest.'],
    ['hold', 'Tucked', 1.9, 2.2, 'hold', 0.8, 'Short pause with the knees over the chest; low back stays down.'],
    ['out', 'Legs out', 2.2, 3.6, 'inhale', 0.85, 'Extend both legs back out slowly to the hover; do not let the heels touch.'],
    ['reset', 'Hover', 3.6, 4.1, 'natural', 0.6, 'Hover briefly; go again.']],
  mistakes: [['Low back arching off the mat as the legs go out', 'Press the low back down; stop the legs higher if needed.'], ['Heels resting on the floor between reps', 'Keep the legs hovering.'], ['Pushing hard on the hands', 'The hands rest lightly for balance.'], ['Swinging the legs', 'Move about 1 s each way under control.']],
  kin: [['Hip flexion', 'Knees near the chest, about 110-120 degrees (clinical opinion)'], ['Straight legs', 'Hovering a few centimetres off the mat (Andersson 1997)', ['andersson1997']], ['Low back', 'Pressed toward the mat (clinical opinion)'], ['Tempo', 'About 1.2 s in, 1.4 s out (clinical opinion)']],
  sources: ['andersson1997', 'escamilla2006'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: ['Low-back pain: keep the legs higher on the way out or tap the heels down between reps (clinical opinion).'], modify: ['Tap the heels down between reps.'], regressions: ['Lying alternate knee tuck.', 'Supine marching with bent knees.'], progressions: ['Legs hovering lower.', 'Reverse crunch with leg drop.'] },
});
const { base, HC } = F.supineHands({ abd: 14 });
const HOVER = ENV('HOVER', 9);
const hover = C.setLegs(base, { heel: HOVER, knee: 3, dorsi: -25 });
const h0 = hover.ch.hip_r, TUCK_HIP = ENV('HIP', 112), TUCK_KNEE = ENV('KNEE', 122);
function tuck(f) { // both legs: 0 = hovering straight, 1 = knees to the chest
  const q = clone(hover), e = f * f * (3 - 2 * f);
  for (const s of ['r', 'l']) {
    q.ch[`hip_${s}`] = { flex: r1(h0.flex + (TUCK_HIP - h0.flex) * f), abd: h0.abd, rot: 0 };
    q.ch[`knee_${s}`] = { flex: r1(3 + (TUCK_KNEE - 3) * Math.min(1, e * 1.25)) };
    q.ch[`ankle_${s}`] = { dorsi: r1(-25 + 15 * f) };
  }
  return q;
}
const poses = { hover, t1: tuck(0.25), t2: tuck(0.55), t3: tuck(0.8), top: tuck(1) };
K.wrapAll(poses);
const keyframes = P.kfAt(meta, [['setup', 0, 'hover'], ['setup', 1, 'hover'], ['tuck', 0.3, 't1'], ['tuck', 0.6, 't2'], ['tuck', 0.82, 't3'], ['tuck', 1, 'top'], ['hold', 1, 'top'],
  ['out', 0.2, 't3'], ['out', 0.45, 't2'], ['out', 0.72, 't1'], ['out', 1, 'hover'], ['reset', 1, 'hover']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 62] }];
let heelMin = 1e9, legGap = 1e9;
const rep = C.scan(ex, {});
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 600) * ex.timeline.duration), HC); heelMin = Math.min(heelMin, C.minOf(W, ['foot_l', 'calf_l', 'shank_l', 'foot_r', 'calf_r', 'shank_r'])); legGap = Math.min(legGap, Math.abs(W.knee_r.p[2] - W.knee_l.p[2])); } }
const Wt = L.fk(poses.top, HC), Wh = L.fk(hover, HC);
K.kinFill(ex, {
  'Hip flexion': [`≈${Math.round(h0.flex)}° (legs hovering)`, `≈${Math.round(poses.top.ch.hip_r.flex)}° with the knees at ≈${Math.round(C.kneeOf(Wt, 'r'))}°`],
  'Straight legs': [`Heels ${r1(C.minOf(Wh, ['foot_r', 'calf_r', 'shank_r']))} cm off the mat`, `Lowest point ${r1(heelMin)} cm over the loop`], 'Low back': ['Pelvis and back on the mat', 'Unchanged'], Tempo: ['0.7 s hover', '1.2 s in, 0.3 s pause, 1.4 s out'],
});
K.measureFit(ex, 'hipFlexion', 5);
C.guard(meta.exercise.id, rep, [heelMin < 2 && `a leg touches the mat (${r1(heelMin)} cm)`, legGap < 8 && `knees collide (${r1(legGap)})`]);
console.log(`Lying Bent Leg Tuck: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} heelMin ${r1(heelMin)} kneeGap ${r1(legGap)} measure ${JSON.stringify(ex.checks.measure)}`);
