// Sitting Frog Crunch on a padded stool:
// seated on the front half of a padded stool, leaning back about 35
// degrees on straight-ish arms with the hands gripping the stool edges behind the hips, legs long in front with the feet
// off the floor. Crunch: draw the knees in toward the chest, letting them open out (frog: knees apart, heels together)
// while the trunk curls forward to meet them; pause, then push the legs long again and lean back. Built on the b8-51 stool
// base (G.seatedBase pose rolled about the buttocks, hands planted on the stool top every key). Bilateral.
const F = require('./families/b8-51');
const { H33, L, r1 } = F;
const ID = 'sitting-frog-crunch-on-a-padded-stool';
const m = F.meta({
  id: ID, name: 'Sitting Frog Crunch on a padded stool', url: '',
  aliases: ['Seated frog crunch on a stool', 'Seated frog tuck', 'Stool frog knee tuck'],
  bodyPart: 'Waist (abdominals, hip flexors)', secondary: ['Hips (hip flexors)', 'Thighs'], equipment: ['Padded stool'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip and trunk flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['rectus_abdominis', 'iliopsoas*'], synergist: ['obliques*', 'rectus_femoris*', 'adductors*'], stabilizer: ['core', 'triceps*', 'post_deltoid*'] },
  notes: { rectus_abdominis: 'Curls the trunk toward the knees and holds the pelvis as the legs move (clinical opinion).', iliopsoas: 'Pulls the knees in toward the chest.', rectus_femoris: 'Helps flex the hips.', triceps: 'Hold the lean on the hands.' },
  breathing: ['Exhale as the knees come in, inhale as the legs go long.', 'About 1 s in, 0.4 s pause, 1.2 s out'],
  rx: ['2-4', '10-20', '1-0-1-0', '2-3 times a week', 'Slower reps or hold the tuck longer.'],
  phases: [['setup', 'Lean back, legs long', 0, 0.6, 'natural', 0.35, 'Sit near the front of the stool, lean back on the hands, legs long with the feet off the floor.'],
    ['tuck', 'Knees in', 0.6, 1.6, 'exhale', 1, 'Draw the knees in toward the chest, knees opening out, and curl the trunk forward to meet them.'],
    ['hold', 'Squeeze', 1.6, 2.0, 'natural', 1, 'Pause and squeeze the abs.'],
    ['extend', 'Legs long', 2.0, 3.2, 'inhale', 0.55, 'Push the legs long again and lean back, feet still off the floor.'],
    ['reset', 'Reset', 3.2, 3.8, 'natural', 0.35, 'Stay in the lean; repeat.']],
  mistakes: [['Feet touching down between reps', 'Keep the feet hovering throughout.'], ['Rounding the shoulders forward', 'Keep the chest open; curl from the abs.'], ['Swinging the legs', 'Move with control in and out.'], ['Sitting too far back on the stool', 'Sit on the front half so the legs move freely.']],
  kin: [['Hip flexion', 'Knees drawn in toward the chest (common coaching)', []], ['Trunk lean', 'Leaning back on the hands, curling forward into the tuck (common coaching)', []], ['Feet', 'Off the floor throughout', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006', 'andersson1997'],
  safety: { cautions: ['Low-back pain: keep the lean small and the legs bent.'], modify: ['Wrist pain: hold the stool edges with the hands turned out.'], regressions: ['Tap the feet down between reps.'], progressions: ['Slower tempo.', 'Hold a light dumbbell between the feet.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } }, planted: ['arm_r', 'arm_l'], still: [], measure: 'hipFlexion',
});
const leg = (th, knee, abd, ankle) => ({ th, knee, abd, rot: -4, ankle });
const K = {
  long: { lean: 34, spine: 2, r: leg(-3, 6, 5, -25), l: leg(-3, 6, 5, -25) },
  q1: { lean: 30, spine: 6, r: leg(8, 40, 9, -15), l: leg(8, 40, 9, -15) },
  q2: { lean: 24, spine: 12, r: leg(36, 86, 15, -5), l: leg(36, 86, 15, -5) },
  tuck: { lean: 16, spine: 20, neck: 18, r: leg(62, 122, 20, 0), l: leg(62, 122, 20, 0) },
  tuckH: { lean: 15, spine: 21, neck: 19, r: leg(64, 124, 21, 0), l: leg(64, 124, 21, 0) },
};
const list = [[0, 'long'], [0.6, 'long'], [0.95, 'q1'], [1.3, 'q2'], [1.6, 'tuck'], [2.0, 'tuckH'], [2.4, 'q2'], [2.8, 'q1'], [3.2, 'long'], [3.8, 'long']];
F.stoolEx(m, K, list, { kin: (ex, P, S) => {
  const Wl = L.fk(P.long, S.contacts), Wt = L.fk(P.tuck, S.contacts);
  H33.kin(ex, { 'Hip flexion': [H33.deg(P.long.ch.hip_r.flex), `${H33.deg(P.tuck.ch.hip_r.flex)}, knees ${r1(F.V.len(F.V.sub(Wt.knee_r.p, Wt.knee_l.p)))} cm apart`],
    'Trunk lean': [`${H33.deg(F.G.trunkLean(Wl))} back`, `${H33.deg(F.G.trunkLean(Wt))} in the tuck`], Feet: [`${r1(F.H.bottomOf(Wl, 'foot_r'))} cm off the floor`, `${r1(F.H.bottomOf(Wt, 'foot_r'))} cm`], Tempo: ['0.6 s set', '1 s in, 0.4 s squeeze, 1.2 s out'] });
} });
