// Butt up: from a forearm plank
// (elbows under the shoulders, forearms on the mat, feet hip width on the balls), squeeze the abdominals and pike the hips
// straight up toward the ceiling, legs and arms staying where they are, until the body forms an inverted V; hold
// briefly and lower back to a straight plank. Forearms and feet planted (b6-18 forearmPlank contacts, constant targets);
// each key solves root x / y / pitch so the elbows stay on their mat points, the straight legs keep their length to the
// planted ankles and the shoulder-hip-ankle angle is the pike angle.
const B = require('./families/b8-57');
const { L, V, H, r1, clone, keys, deg } = B;
const S = require('./families/b6-18');

const meta = B.bm({
  id: 'butt-up', name: 'Butt up', url: '',
  aliases: ['Butt-ups', 'Forearm plank pike', 'Plank hip raise to pike'], bodyPart: 'Waist (abdominals)', secondary: ['Shoulders', 'Hip flexors'],
  difficulty: 'Beginner', mechanics: 'Compound (hip flexion with spinal stabilisation) from a forearm plank', camera: 'side', sources: ['mcgill2012'], props: [B.MAT(0, 200, 70)],
  muscles: { target: ['core'], synergist: ['hip_flexors*', 'obliques*', 'ant_deltoid*'], stabilizer: ['serratus*', 'quads*', 'triceps*', 'pec*'] },
  notes: { core: 'Rectus abdominis holds the plank and pulls the hips up (McGill 2012).', 'hip_flexors*': 'Pike the hips (clinical opinion).', 'obliques*': 'Keep the hips square (clinical opinion).', 'ant_deltoid*': 'The shoulders flex as the hips rise over the elbows (clinical opinion).', 'serratus*': 'Keep the shoulder blades on the ribs (clinical opinion).', 'quads*': 'Keep the knees straight (clinical opinion).', 'triceps*': 'Press the forearms into the mat (clinical opinion).', 'pec*': 'Steady the shoulders (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s hold, 1.2 s down'],
  rx: ['2-3', '10-15', '1-0.5-1', '3 times a week', 'Pause 2 s at the top, then slower lowering'],
  phases: [['setup', 'Forearm plank', 0, 0.8, 'natural', 0.5, 'Forearm plank: elbows under the shoulders, body in one straight line.'],
    ['up', 'Butt up', 0.8, 2.0, 'exhale', 1, 'Squeeze the abs and push the hips straight up into an inverted V.'],
    ['hold', 'Hold', 2.0, 2.5, 'hold', 1, 'Legs straight, forearms pressing into the mat.'],
    ['down', 'Lower', 2.5, 3.7, 'inhale', 0.6, 'Lower the hips back to a straight plank, no sagging.'],
    ['reset', 'Plank', 3.7, 4.4, 'natural', 0.5, 'Hold the plank, then repeat.']],
  mistakes: [['Hips sagging at the bottom', 'Stop in a straight plank, abs tight.'], ['Bending the knees to get higher', 'Keep the legs straight; go only as high as the hamstrings allow.'], ['Sinking between the shoulder blades', 'Push the floor away with the forearms.']],
  kin: [['Pike angle', 'From a straight plank to an inverted V (clinical opinion)'], ['Hip height', 'Hips rise well above the shoulders (clinical opinion)'], ['Shoulder flexion', 'Increases as the hips move over the elbows (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  safety: { cautions: ['Shoulder pain: smaller pike.', 'Low back pain in the plank: shorter holds.'], modify: ['Knees down for the plank.'], regressions: ['Forearm plank.'], progressions: ['Pike from a high plank.', 'Sliders under the feet (pike pull-in).'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
});

const FP = S.forearmPlank();
const W0 = L.fk(FP.plank0, FP.contacts), D0 = { r: V.len(V.sub(W0.hip_r.p, FP.AT.r)), l: V.len(V.sub(W0.hip_l.p, FP.AT.l)) }, LINE0 = S.bodyLine(W0);
function pike(a) {
  const sol = L.solvePose(clone(FP.raw), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [FP.sphere, (W) => [(S.bodyLine(W) - a) * 1], (W) => ['r', 'l'].map((s) => (V.len(V.sub(W[`hip_${s}`].p, FP.AT[s])) - D0[s]) * 3)], { iters: 400, contacts: FP.contacts });
  const q = FP.finish(sol.pose); delete q.__cost; return q;
}
const TOP = 56, E = B.ease, at = (f) => (f <= 0 ? clone(FP.plank0) : pike(LINE0 + (TOP - LINE0) * f));
const poses = { plank: at(0), u25: at(E(0.25)), u50: at(0.5), u75: at(E(0.75)), top: at(1), topH: pike(TOP + 1.5) };
for (const s of ['r', 'l']) for (const p of Object.values(poses)) if (p.ch[`wrist_${s}`].pron <= -179.5) p.ch[`wrist_${s}`].pron = 180;
const seq = [['plank', 0], ['plank', 0.8], ['u25', 1.1], ['u50', 1.4], ['u75', 1.7], ['top', 2.0], ['topH', 2.25], ['top', 2.5], ['u75', 2.8], ['u50', 3.1], ['u25', 3.4], ['plank', 3.7], ['plank', 4.4]];
const Wt = L.fk(poses.top, FP.contacts);
B.run(meta, FP.contacts, poses, keys(seq), {
  kin: {
    'Pike angle': [`Shoulder-hip-ankle line ${deg(LINE0)} off straight (plank)`, `${deg(S.bodyLine(Wt))} (inverted V), hips ${deg(poses.top.ch.hip_r.flex)} flexed`],
    'Hip height': [`Pelvis ${r1(W0.pelvis.p[1])} cm up`, `Pelvis ${r1(Wt.pelvis.p[1])} cm up`],
    'Shoulder flexion': [deg(poses.plank.ch.shoulder_r.elev), deg(poses.top.ch.shoulder_r.elev)],
    'Tempo': ['Plank 0.8 s', '1.2 s up, 0.5 s hold, 1.2 s down'],
  },
});
