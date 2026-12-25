// Dumbbell 3 Point Bench Press.
// Read as a reduced-contact bench press: three points of support (head and upper back, glutes, the left foot) instead of the
// usual four or five. Lying on a flat bench, glutes on the seat and the upper back and head on the pad; the left foot is
// planted (leg contact), the right leg is lifted with the hip and knee bent about 90 degrees. A dumbbell in each hand
// (handle grip, palms toward the feet): from straight arms over the shoulders the dumbbells lower beside the chest with
// the elbows about 55 degrees from the trunk, pause, then press up and slightly in. The trunk muscles resist the twist from
// the lost foot. Press path and bench fit as the dumbbell bench press (b3-chest.js). Authored right (the player mirrors).
// The 2 point version (both feet off the floor) is built here too: module.exports(spec).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const M = require('./families/b7-13');

function build(meta, { lift = ['r'], flare = 55, dip = 22, topTilt = [0.03, 1, 0.12] }) {
  const T = C.phaseT(meta), { B, base: base0, contacts: c0, foot } = C.benchBase(0);
  // lifted legs: hip and knee about 90 degrees, shin level, foot relaxed; contact removed
  const base = clone(base0);
  for (const s of lift) { delete base.ik[`leg_${s}`]; base.ch[`hip_${s}`] = { flex: 88, abd: 6, rot: 0 }; base.ch[`knee_${s}`] = { flex: 88 }; base.ch[`ankle_${s}`] = { dorsi: -10 }; }
  const contacts = c0.filter((c) => !lift.includes(c.id.slice(-1)));
  if (!contacts.length) delete base.ik;
  const W0 = L.fk(base, contacts), F = C.trunkFrame(W0), ax = V.scale(F.w, -1);
  const path = C.pressPath(base, { flare, dip, topDir: topTilt, ax, n: 6 }).map((k) => ({ f: k.f, pose: C.mirrorArm(C.strip(k.pose)) }));
  const settle = C.mirrorArm(C.strip(C.pressPath(base, { flare, dip: dip - 1.5, topDir: topTilt, ax, n: 1 })[0].pose));
  const { poses, keyframes } = C.repKeys(path, T, settle);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [Object.assign({}, B.prop, { id: 'bench' }), { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } }];
  const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] });
  const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  const dbB = C.dbAt(Wb, 'r'), dbT = C.dbAt(Wt, 'r');
  set('Support', 'setup', lift.length === 2 ? 'head and upper back, glutes; both feet off the floor (hips and knees ≈90°)' : `head and upper back, glutes, left foot (knee ${d(H.kneeOf(W0, 'l'))}); right hip and knee ≈90° in the air`);
  set('Support', 'peak', 'unchanged; hips level, no twist');
  set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wt))} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(C.elbowFlexOf(Wb))} at the bottom`);
  set('Elbow flare', 'setup', 'Arms vertical over the shoulders'); set('Elbow flare', 'peak', `${d(C.elbowFlare(Wb))} at the bottom`);
  set('Dumbbell path', 'setup', `Top: dumbbells over the shoulders`); set('Dumbbell path', 'peak', `Bottom: centres ${r1(2 * dbB.c[2])} cm apart beside the chest, rise ${r1(dbT.c[1] - dbB.c[1])} cm`);
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
  M.setMeasure(ex, 'hipFlexion', 3);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  foot ${foot} sweep ${JSON.stringify(sw)}`);
  if (sw.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
  if (sw.dbBody > 0.5 || sw.dbBench > 0 || sw.dbFloor < 0 || sw.dbGap < 1 || sw.bodyBench > 2.5) { console.error('FAIL: dumbbell or body collision'); process.exitCode = 1; }
  return ex;
}
// shared meta for the two reduced-contact presses
function spec(two) {
  const name = two ? 'Dumbbell 2 Point Bench Press' : 'Dumbbell 3 Point Bench Press';
  return {
    id: two ? 'dumbbell-2-point-bench-press' : 'dumbbell-3-point-bench-press', name,
    url: two ? '' : '',
    aliases: two ? ['Feet-up dumbbell bench press', 'Dumbbell bench press, legs raised'] : ['Single-leg dumbbell bench press', 'Dumbbell bench press, one foot up'],
    bodyPart: 'Chest (pectoralis major)', secondary: ['Shoulders (anterior deltoid)', 'Upper arms (triceps)', 'Core'], equipment: ['Dumbbell', 'Flat bench'],
    difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)', plane: 'Transverse', laterality: 'Bilateral', side: two ? 'bilateral' : 'right',
    muscles: { target: ['pec*', 'ant_deltoid*', 'triceps*'], synergist: ['serratus*'], stabilizer: ['obliques*', two ? 'hip_flexors*' : 'glute_max_l', 'biceps*', 'infraspinatus*', 'core'] },
    notes: {
      'pec*': 'Main mover: brings the upper arms across and presses the dumbbells up. Pectoralis activity was similar between barbell, Smith and dumbbell bench presses (Saeterbakken 2011).',
      'ant_deltoid*': 'Helps press the arms up.', 'triceps*': 'Straightens the elbows; dumbbell presses showed lower triceps activity than the barbell press (Saeterbakken 2011).',
      'serratus*': 'Moves the shoulder blades as the arms reach up.', 'obliques*': two ? 'Keep the pelvis and trunk from rocking with no feet on the floor (clinical opinion).' : 'Stop the trunk twisting toward the lifted leg (clinical opinion).',
      hip_flexors_r: 'Hold the legs up with the hips bent.', hip_flexors_l: 'Hold the legs up with the hips bent.',
      glute_max_l: 'The planted leg presses into the floor to steady the hips.', 'biceps*': 'Control the lowering.', 'infraspinatus*': 'Rotator cuff: keeps the shoulders centred.',
      core: 'Less leg drive means the trunk must hold the body still; unstable presses tend to lower the load you can use (Saeterbakken 2011).',
    },
    breathing: ['Breathe in as you lower, breathe out as you press.', 'About 2 s down, short pause, 1-1.5 s up'],
    rx: ['3', '8-12', '2-0.3-1.2 (down-pause-up, seconds)', '1-2 times a week', two ? 'Add reps, then weight' : 'Switch the lifted leg each set; add reps, then weight'],
    phases: [['setup', 'Arms straight over the shoulders', 0, 0.8, 'natural', 0.4, two ? 'Lie on the bench, head, upper back and glutes on it; lift both feet so the hips and knees are bent about 90 degrees. Dumbbells over the shoulders, palms toward your feet.' : 'Lie on the bench, head, upper back and glutes on it, left foot flat on the floor; lift the right leg with the hip and knee bent about 90 degrees. Dumbbells over the shoulders, palms toward your feet.'],
      ['lower', 'Lower', 0.8, 2.8, 'inhale', 0.75, 'Breathe in and lower the dumbbells beside the chest, elbows about 45-60 degrees from the body; keep the hips level.'],
      ['bottom', 'Dumbbells beside the chest', 2.8, 3.1, 'hold', 0.85, 'Brief pause, forearms vertical.'],
      ['press', 'Press up', 3.1, 4.3, 'exhale', 1, 'Breathe out and press up and slightly in without the hips rocking.'],
      ['reset', 'Reset at the top', 4.3, 5.0, 'natural', 0.4, two ? 'Arms straight over the shoulders; legs still and repeat.' : 'Arms straight over the shoulders; switch the lifted leg after the set.']],
    mistakes: [['Hips rocking or twisting as you press', 'Brace the trunk; use lighter dumbbells than for the normal bench press.'],
      ['Arching hard to make up for the missing feet', 'Keep the low back near the bench and the ribs down.'],
      ['Elbows flared to 90 degrees', 'Keep them about 45-60 degrees from the body.']],
    kin: [['Support', 'Fewer points of contact make the press less stable; unstable presses usually reduce the load lifted while pectoralis activity stays similar', ['saeterbakken2011']],
      ['Elbow flexion', 'Arms straight but not locked at the top; elbows about 90-110 degrees at the bottom (clinical opinion)'],
      ['Elbow flare', 'About 45-60 degrees from the body at the bottom (clinical opinion)'],
      ['Dumbbell path', 'Forearms vertical; dumbbells rise and come slightly together (clinical opinion)'],
      ['Tempo', 'About 2 s down and 2 s up was used in Rodriguez-Ridao 2020', ['rodriguez2020']]],
    sources: ['saeterbakken2011', 'welsch2005', 'rodriguez2020'],
    safety: { cautions: ['Use lighter dumbbells than usual: with fewer points of support it is harder to stay balanced on the bench.', 'Have a plan to set the dumbbells down safely: bring them to the chest and put the feet down first.'],
      modify: [two ? 'Balance trouble: put one foot down (3 point press).' : 'Balance trouble: both feet down (normal bench press).'], regressions: ['Dumbbell bench press with both feet down.'],
      progressions: [two ? 'Alternating-arm press with the feet up.' : 'Both feet up (2 point press).'] },
    camera: 'threeQuarter', planted: two ? [] : ['leg_l'],
    guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 3.1, to: 4.3, label: 'Press up and slightly in' }],
  };
}
module.exports = { build, spec };
if (require.main === module) build(M.meta(spec(false)), { lift: ['r'] });
