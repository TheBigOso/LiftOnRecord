// Alternate Leg Reach Crunch:
// supine on a mat, legs long, arms overhead on the mat. The straight right leg rises toward vertical while the head and
// shoulders curl straight up (no twist) and both hands reach up along the raised leg toward the foot (they reach the
// shin: with a straight leg the toes are out of reach for most people); squeeze, lower; then the left leg. The pelvis
// stays on the mat; the other leg stays long on the mat. Bilateral, alternating (the left side is the mirror of the
// right). Built as author-lying-alternate-toe-touch-floor.js (b6-20 / core-b) with both arms reaching and no trunk turn.
const F = require('./families/b6-20');
const { L, V, r1, clone, CB } = F;
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'alternate-leg-reach-crunch';
const meta = F7.meta({
  id: ID, name: 'Alternate Leg Reach Crunch', url: K.GV(17839, 'alternate-leg-reach-crunch-female'), refTitle: 'Alternate Leg Reach Crunch (female)',
  aliases: ['Alternating single-leg crunch reach', 'Single-leg toe reach crunch, alternating', 'Lying alternate leg raise with crunch reach'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (trunk flexion with single-leg hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 42, pitch: 16, label: '3/4' } },
  muscles: { target: ['core'], synergist: [...F7.both('hip_flexors', 'obliques')], stabilizer: [...F7.both('quads', 'ant_deltoid')], lengthened: F7.both('hamstrings') },
  notes: { core: 'Rectus abdominis curls the trunk up toward the raised leg (Escamilla 2006).', hip_flexors_r: 'Lift the straight leg (clinical opinion).', hip_flexors_l: 'Lift the straight leg (clinical opinion).', obliques_r: 'Help curl the trunk (Escamilla 2006).', obliques_l: 'Help curl the trunk (Escamilla 2006).', hamstrings_r: 'Lengthen on the raised straight leg (clinical opinion).', hamstrings_l: 'Lengthen on the raised straight leg (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl up and reach, in as you lower.', cadence: 'About 1.4 s up, 1 s down per side' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: '1-0-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Pause at the top; hold a light plate' },
  phases: [
    { id: 'setup', label: 'Lie flat', end: 0.6, cue: 'Lie on your back, legs long, arms overhead on the mat.', w: 0.15 },
    { id: 'reach', label: 'Right leg up, reach', end: 2.0, breath: 'exhale', cue: 'Lift the straight right leg and curl up, reaching both hands toward the right foot.', w: 1 },
    { id: 'lower', label: 'Lower', end: 3.4, breath: 'inhale', cue: 'Lower the leg and the shoulders; arms back overhead.', w: 0.15 },
    { id: 'reach2', label: 'Left leg up, reach', end: 4.8, breath: 'exhale', cue: 'Lift the straight left leg and curl up, reaching both hands toward the left foot.', w: 1 },
    { id: 'lower2', label: 'Lower', end: 6.4, breath: 'inhale', cue: 'Lower and keep alternating.', w: 0.15 },
  ],
  mistakes: [['Bending the raised knee a lot', 'Keep the leg long; reach only as far as the shin.'], ['Pulling with the neck', 'Lead with the chest, chin off the chest.'], ['Bottom leg lifting off the mat', 'Press the other leg into the mat.'], ['Jerking up', 'Smooth curl, smooth lowering.']],
  kin: [['Trunk curl', 'Shoulder blades curl off the mat (clinical opinion)', ['escamilla2006']], ['Lifted leg', 'Straight, raised to about 70-80 degrees (clinical opinion)', []], ['Hand reach', 'Both hands reach up the raised shin toward the foot (clinical opinion)', []], ['Tempo', 'About 1.4 s up and 1 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Neck strain: smaller curl.', 'Tight hamstrings: bend the raised knee a little.'], modify: ['Bend the raised knee.'], regressions: ['Crunch with the feet on the floor.'], progressions: ['Hold a light plate.', 'V-up.'] },
  act: Object.assign({ core: [0.08, 0.6] }, F7.act2({ hip_flexors: [0.05, 0.4], obliques: [0.05, 0.3], quads: [0.05, 0.2], ant_deltoid: [0.03, 0.2], hamstrings: [0.02, 0.06] })),
  cite: ['escamilla2006'],
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hands reach up the raised leg' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: [] },
});
const handLow = (W, s) => Math.min(...(s === 'r' ? CB.ARM_R : CB.ARM_L).map((id) => CB.bottomOf(W, id)));
let rest = CB.headDown(CB.lie({ kneeFlex: 0, spine: { l5: -2, t12: 2, t6: 4 }, pitch: 92 }), 0.2);
for (const s of ['r', 'l']) { rest.ch[`knee_${s}`] = { flex: 2 }; rest.ch[`ankle_${s}`] = { dorsi: -22 }; rest.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; }
rest = L.solvePose(rest, ['ch.hip_r.flex'], [(W) => [(F.heelLow(W, 'r') - 0.3) * 2]]).pose; rest.ch.hip_l = clone(rest.ch.hip_r);
function armOver(pose, s, hover) {
  const solve = (p0) => {
    const p = clone(p0);
    p.ch.elbow_r = { flex: 8 }; p.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; p.ch.shoulder_r = { plane: 90, elev: 170, axial: 0 }; p.ch.sc_r = { protract: 2, elevate: 12 };
    return L.solvePose(p, ['ch.shoulder_r.elev'], [(W) => [(handLow(W, 'r') - hover) * 2], L.obj.reg('ch.shoulder_r.elev', 180, 0.02), (W, q) => [Math.max(0, q.ch.shoulder_r.elev - 205) * 5]]).pose;
  };
  return s === 'r' ? solve(pose) : F.mirrorArmSolve(pose, solve);
}
rest = L.groundPose(armOver(armOver(rest, 'r', 0.5), 'l', 0.5));
const HAND = 10;
function reach(k) {
  let p = clone(rest);
  for (const [j, a] of [['spine_l5', k.l5], ['spine_t12', k.t12], ['spine_t6', k.t6]]) p.ch[j] = { rot: 0, latFlex: 0, flex: r1(rest.ch[j].flex + a) };
  CB.neck(p, k.neck, 0);
  p = F.leg(p, 'r', { flex: k.hip, abd: 0, rot: 0, knee: 3, dorsi: -20 });
  p.ch.sc_r = { protract: 18, elevate: 8 }; p.ch.sc_l = { protract: 18, elevate: 8 };
  const W = L.fk(p), Kn = W.knee_r.p, A = W.ankle_r.p, touch = V.add(Kn, V.scale(V.sub(A, Kn), k.along));
  const info = {};
  for (const s of ['r', 'l']) {
    const tp = V.add(touch, [0, 0, s === 'r' ? +(process.env.ZO || 11) : -(process.env.ZO || 11)]);
    const S = W[`shoulder_${s}`].p, dir = V.norm(V.sub(tp, S)), dist = V.len(V.sub(tp, S));
    const wrist = V.add(S, V.scale(dir, Math.min(L.reach(4), dist - HAND)));
    if (s === 'r') p = L.armToTarget(p, wrist, { wrist: { pron: 0, flex: 0, dev: 0 }, guess: [90, 120, 0] });
    else p = F.mirrorArmSolve(p, (m) => L.armToTarget(m, F.flipZ(wrist), { wrist: { pron: 0, flex: 0, dev: 0 }, guess: [90, 120, 0] }));
    const Wq = L.fk(p); info[s] = +V.len(V.sub(V.add(Wq[`wrist_${s}`].p, V.scale(V.norm(V.sub(Wq[`wrist_${s}`].p, Wq[`elbow_${s}`].p)), HAND)), tp)).toFixed(1);
  }
  p.__info = info;
  return p;
}
const KR = { l5: 6, t12: 20, t6: 17, neck: 30, hip: 74, along: 0.3 };
const reachR = reach(KR), holdR = reach(Object.assign({}, KR, { t12: 22, t6: 18, hip: 77, along: 0.35, neck: 32 }));
const infoR = reachR.__info, infoH = holdR.__info; delete reachR.__info; delete holdR.__info;
const poses = { rest, reachR, holdR, reachL: CB.mirror(reachR), holdL: CB.mirror(holdR) };
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.6, pose: 'rest' }, { t: 1.6, pose: 'reachR' }, { t: 2.0, pose: 'holdR' }, { t: 3.0, pose: 'rest' }, { t: 3.4, pose: 'rest' },
  { t: 4.4, pose: 'reachL' }, { t: 4.8, pose: 'holdL' }, { t: 5.8, pose: 'rest' }, { t: 6.4, pose: 'rest' }];
const ex = CB.moduleOf(meta, poses, keyframes, []);
const pk = Math.max(holdR.ch.hip_r.flex, reachR.ch.hip_r.flex);
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk) - 3, max: Math.ceil(pk) + 3 };
const rep = CB.scan(ex, { still: ['pelvis'] });
const Wh = L.fk(holdR), Wr = L.fk(rest);
const trunkUp = (W) => 90 - V.angle(V.sub(W.neck_c7.p, W.spine_t12.p), [0, 1, 0]);
F.setKin(ex, 'Trunk curl', `Lying (upper trunk ${F.deg(trunkUp(Wr))})`, `Upper trunk ${F.deg(trunkUp(Wh))} from the floor`);
F.setKin(ex, 'Lifted leg', 'On the mat', `Hip ${F.deg(holdR.ch.hip_r.flex)}, knee straight`);
F.setKin(ex, 'Hand reach', 'Arms overhead on the mat', `Both hands at the shin, about a third of the way from the knee to the ankle (gaps ${infoH.r} / ${infoH.l} cm)`);
F.setKin(ex, 'Tempo', 'Rest 0.6 s', '1 s up, 0.4 s squeeze, 1 s down, 0.4 s rest; then the other side');
const G20 = require('./families/b6-20');
const gap = G20.shapeGap(Wh, ['hand_r', 'hand_l', 'forearm_r', 'forearm_l'], ['head', 'jaw', 'nose', 'thigh_r', 'quad_r', 'shank_r']);
Object.assign(rep, { reach: infoR, hold: infoH, gap });
CB.finish(ex, rep, meta.exercise.name);
if (infoH.r > 5 || infoH.l > 5) { console.error(`FAIL ${ID}: hands do not reach the shin`); process.exitCode = 1; }
if (gap.d < -1) { console.error(`FAIL ${ID}: arm into the body ${JSON.stringify(gap)}`); process.exitCode = 1; }
