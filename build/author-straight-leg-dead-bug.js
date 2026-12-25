// Straight Leg Dead Bug:
// supine, low back flat, arms straight up over the shoulders and both legs straight up over the hips (knees
// soft). Lower the left leg, kept straight, toward the floor while the right arm reaches overhead, both stopping just
// above the mat; return; then the right leg with the left arm. The longer lever makes it harder than the bent-knee dead
// bug. No planted contacts; the pelvis and trunk stay still (lying base and arm helpers of author-dead-bug.js, core-b).
const B = require('./families/b8-57');
const { L, V, R, r1, clone, keys, deg } = B;
const C = require('./families/core-b');

const meta = B.bm({
  id: 'straight-leg-dead-bug', name: 'Straight Leg Dead Bug', url: '',
  aliases: ['Straight-leg dead bug', 'Long-lever dead bug', 'Dead bug with straight legs'], bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Shoulders'],
  difficulty: 'Intermediate', mechanics: 'Isometric anti-extension core with contralateral limb lowering', laterality: 'Bilateral, alternating', sources: ['mcgill2012'],
  muscles: { target: ['core'], synergist: ['obliques*', 'hip_flexors*'], stabilizer: ['ant_deltoid*', 'serratus*', 'quads*'], lengthened: [] },
  notes: { core: 'Rectus abdominis and the deep abdominals keep the low back flat as the long leg lowers (McGill 2012).', 'obliques*': 'Resist the rotation from opposite arm and leg (clinical opinion).', 'hip_flexors*': 'Hold the straight legs up and control the lowering (clinical opinion).', 'ant_deltoid*': 'Hold the arms up and move the reaching arm (clinical opinion).', 'serratus*': 'Keep the shoulder blades on the ribs (clinical opinion).', 'quads*': 'Keep the knees straight (clinical opinion).' },
  breathing: ['Exhale as the arm and leg lower, inhale as they return.', 'About 1.5 s down, 0.5 s pause, 1.5 s up'],
  rx: ['2-3', '6-10 per side', '1.5-0.5-1.5', '3 times a week', 'Slower lowering, then a light weight in the hands'],
  phases: [['setup', 'Arms and legs up', 0, 0.8, 'natural', 0.4, 'Lie on your back, arms straight up, legs straight up over the hips, low back pressed flat.'],
    ['reachA', 'Lower left leg, right arm', 0.8, 2.3, 'exhale', 1, 'Lower the straight left leg and reach the right arm overhead, both just above the floor.'],
    ['backA', 'Return', 2.3, 3.8, 'inhale', 0.6, 'Bring them back up without the back arching.'],
    ['reachB', 'Lower right leg, left arm', 3.8, 5.3, 'exhale', 1, 'Now the right leg and the left arm.'],
    ['backB', 'Return', 5.3, 6.8, 'inhale', 0.6, 'Back to the start.'],
    ['reset', 'Hold', 6.8, 7.4, 'natural', 0.4, 'Low back flat; repeat.']],
  mistakes: [['Low back arching off the floor', 'Lower the leg only as far as the back stays flat.'], ['Bending the lowering knee', 'Keep it long; bend the knees a little only as a regression.'], ['Rushing', 'Lower slowly with a long exhale.']],
  kin: [['Legs up', 'Both legs about vertical, knees soft (clinical opinion)'], ['Lowered leg', 'Straight leg lowered until the heel is just above the floor, if the back stays flat (clinical opinion)'], ['Reaching arm', 'From vertical to beside the ear (clinical opinion)'], ['Low back', 'Flat on the mat throughout (McGill 2012)', ['mcgill2012']], ['Tempo', 'Slow (clinical opinion)']],
  safety: { cautions: ['Low back pain: bend the knees (regular dead bug) or lower the leg less.'], modify: ['Lower only to 45 degrees.'], regressions: ['Dead bug (bent knees).'], progressions: ['Light dumbbells or a band in the hands.'] },
  still: ['pelvis'],
});

let base = C.lie({ kneeFlex: 90, spine: { l5: 3, t12: 2, t6: 4 }, pitch: 93 });
base = C.headDown(base, 0.2);
function armUp(pose, s, elbow = 4) {
  const p = clone(pose); p.ch[`elbow_${s}`] = { flex: elbow }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`shoulder_${s}`] = { plane: 90, elev: 90, axial: 0 };
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(W[`wrist_${s}`].p[0] - W[`shoulder_${s}`].p[0]) * 2]]).pose;
}
function armOver(pose, s, hover = 4) {
  const p = clone(pose); p.ch[`elbow_${s}`] = { flex: 6 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`shoulder_${s}`] = { plane: 90, elev: 160, axial: 0 };
  const ids = (s === 'r' ? C.ARM_R : C.ARM_L);
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
// straight leg up: ankle over the hip (thigh about vertical), knee soft
function legUp(pose, s) {
  const p = clone(pose); p.ch[`hip_${s}`] = { flex: 85, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 5 }; p.ch[`ankle_${s}`] = { dorsi: -10 };
  return L.solvePose(p, [`ch.hip_${s}.flex`], [(W) => [(W[`ankle_${s}`].p[0] - W[`hip_${s}`].p[0]) * 2]]).pose;
}
function legLow(pose, s, hover = 8) {
  const p = clone(pose); p.ch[`hip_${s}`] = { flex: 20, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 4 }; p.ch[`ankle_${s}`] = { dorsi: -15 };
  const ids = (s === 'r' ? C.LEG_R : C.LEG_L).filter((id) => !/thigh|quad/.test(id));
  return L.solvePose(p, [`ch.hip_${s}.flex`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
const top = armUp(armUp(legUp(legUp(base, 'r'), 'l'), 'r'), 'l');
const lerpPose = (a, b, f) => { const p = clone(a); for (const j in b.ch) for (const c in b.ch[j]) if (typeof b.ch[j][c] === 'number') p.ch[j][c] = r1(a.ch[j][c] + (b.ch[j][c] - a.ch[j][c]) * f); return p; };
const reachA = armOver(legLow(top, 'l', 8), 'r', 4), holdA = armOver(legLow(top, 'l', 6.5), 'r', 3);
const poses = { top, midA: lerpPose(top, reachA, 0.5), reachA, holdA };
poses.midB = C.mirror(poses.midA); poses.reachB = C.mirror(reachA); poses.holdB = C.mirror(holdA);
const seq = [['top', 0], ['top', 0.8], ['midA', 1.5], ['reachA', 2.1], ['holdA', 2.3], ['reachA', 2.5], ['midA', 3.1], ['top', 3.8], ['midB', 4.5], ['reachB', 5.1], ['holdB', 5.3], ['reachB', 5.5], ['midB', 6.1], ['top', 6.8], ['top', 7.4]];
const Wt = L.fk(top), Wh = L.fk(holdA);
const heel = (W, s) => Math.min(C.bottomOf(W, `foot_${s}`), C.bottomOf(W, `calf_${s}`), C.bottomOf(W, `shank_${s}`));
const hand = (W, s) => Math.min(...(s === 'r' ? C.ARM_R : C.ARM_L).map((id) => C.bottomOf(W, id)));
B.run(meta, [], poses, keys(seq), {
  kin: {
    'Legs up': [`Hips ${deg(top.ch.hip_r.flex)}, knees ${deg(C.kneeOf(Wt, 'r'))}`, 'The other leg stays up'],
    'Lowered leg': ['Vertical', `Hip ${deg(holdA.ch.hip_l.flex)}, knee ${deg(C.kneeOf(Wh, 'l'))}, heel ${Math.round(heel(Wh, 'l'))} cm above the mat`],
    'Reaching arm': [`Shoulder flexion ${deg(top.ch.shoulder_r.elev)} (vertical)`, `${deg(holdA.ch.shoulder_r.elev)} overhead, hand ${Math.round(hand(Wh, 'r'))} cm above the mat`],
    'Low back': [`Lumbar segment ${deg(base.ch.spine_l5.flex)} (flat)`, 'Unchanged: pelvis and trunk do not move'],
    'Tempo': ['Start 0.8 s', '1.5 s down, 0.4 s pause, 1.5 s up, per side'],
  },
});
