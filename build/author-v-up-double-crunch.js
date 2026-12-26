// V-up Double Crunch: lying long
// on a mat, legs straight, arms straight overhead on the mat. Rep 1, the V-up: lift the straight arms, trunk and straight
// legs together, folding at the hips to balance on the buttocks with the hands reaching to the shins, and lower to the long
// lying position. Rep 2, the double crunch: curl the trunk up while the knees bend in toward the chest so the trunk and
// knees meet (arms reaching forward past the knees), and open back out to lying. Alternate the two. Bilateral. V-up body
// solve copied from author-v-up.js (trunk angle by root pitch, spine curl, lowest point grounded) with the bent-leg keys of
// author-cocoons.js.
const L = require('./lib');
const { R, V, r1, clone } = L;
const C = require('./families/core-a');
const H = require('./families/b8-59');

const meta = H.meta({
  id: 'v-up-double-crunch', name: 'V-up Double Crunch', url: '',
  aliases: ['V-up and tuck crunch combo', 'V-up to double crunch', 'Alternating V-up and knee-tuck crunch'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Mat'], difficulty: 'Advanced',
  mechanics: 'Trunk and hip flexion: straight-leg V-up alternating with a bent-knee double crunch', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['adductors*'] },
  notes: { core: 'Curls the trunk in both reps; the V-up adds a long-lever hold on the buttocks (Escamilla 2006; Andersson 1997 for sit-up and leg-raise patterns).', hip_flexors: 'Lift the straight legs in the V-up and draw the knees in during the double crunch (Andersson 1997).', quads: 'Keep the knees straight in the V-up.' },
  breathing: ['Breathe out on the way up in each rep, breathe in as you lower.', 'About 1.2 s up, short pause, 1.5 s down per rep'],
  rx: ['2-3', '6-10 of each', 'Controlled', '2-3 times a week', 'Slower lowering, then hold a light medicine ball'],
  phases: [['setup', 'Lying long', 0, 0.6, 'natural', 0.2, 'Lie long on your back, legs straight, arms straight overhead on the mat.'],
    ['vup', 'V-up', 0.6, 1.9, 'exhale', 1, 'Lift the straight arms, trunk and straight legs together into a V, hands reaching to the shins.'],
    ['vdown', 'Lower', 1.9, 3.4, 'inhale', 0.4, 'Lower both ends slowly back to lying long.'],
    ['tuck', 'Double crunch', 3.4, 4.6, 'exhale', 0.95, 'Curl up and pull the knees in to the chest so the trunk and knees meet.'],
    ['open', 'Open out', 4.6, 6.0, 'inhale', 0.35, 'Open back out to lying long; repeat the V-up.']],
  mistakes: [['Bending the knees in the V-up', 'Keep the legs straight; lift them less high if needed.'], ['Flopping back down', 'Lower both ends over about 1.5 s.'], ['Low back arching as the legs lower', 'Keep the low back pressed to the mat.']],
  kin: [['Trunk (pelvis to C7) from the floor', 'Trunk and legs meet over the hips (clinical opinion)', []], ['Hip flexion', 'Deep hip flexion at the top of both reps (clinical opinion)', []], ['Knee flexion', 'Straight in the V-up, bent in the double crunch (clinical opinion)', []], ['Tempo', 'About 1 s up, 1.5 s down (clinical opinion)', ['andersson1997', 'escamilla2006']]],
  sources: ['andersson1997', 'escamilla2006'],
  safety: { cautions: ['Low back pain: keep the legs bent (double crunch only) or the range small.', 'Neck strain: lead with the chest, not the chin.'], modify: ['Double crunch only.'], regressions: ['Cocoons or tuck crunch.', 'Single-leg V-up.'], progressions: ['Hold a light medicine ball.', 'Pause 2 s at each top.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.9, label: 'Hands to the shins' }],
  measure: 'hipFlexion',
});
const B = C.lie({ kneeFlex: 0 });
const lie = B.pose, P0 = B.P0, NECK0 = B.NECK;
const ARMS_IDS = [...C.ARM_IDS('r')];
// Arms straight overhead resting on the mat (slightly wider than the shoulders)
function armsOverhead(p) {
  const q = clone(p); q.ch.shoulder_r = { plane: 85, elev: 175, axial: 0 }; q.ch.elbow_r = { flex: 6 }; q.ch.sc_r = { protract: 0, elevate: 12 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 };
  const paths = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial'];
  const s = L.solvePose(q, paths, [
    (W) => [(C.minOf(W, ARMS_IDS) - 0.4) * 3],                                    // arm resting on the mat
    (W) => [(W.wrist_r.p[2] - W.shoulder_r.p[2] - 5) * 0.5],                      // hands a little wider than the shoulders
    (W, q) => [Math.max(0, q.ch.shoulder_r.elev - 200) * 4, Math.max(0, q.ch.shoulder_r.plane - 132) * 4], L.obj.reg('ch.shoulder_r.plane', 95, 0.03), L.obj.reg('ch.shoulder_r.axial', 0, 0.05),
  ], { iters: 400 });
  return C.mirrorArm(s.pose);
}
// Arms straight, wrists aimed at a point on the shins (fraction f from hip to ankle), hands just outside the legs
function armsToShins(p, f, out = 11, guess = [90, 80, 0]) {
  const W = L.fk(p), tgt = V.add(V.add(W.hip_r.p, V.scale(V.sub(W.ankle_r.p, W.hip_r.p), f)), [0, 4, out]);
  return C.mirrorArm(L.armToTarget(p, tgt, { flex: 6, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, guess }));
}
// Arms pointing straight up from the shoulders, angle `a` from the floor toward the feet (90 = vertical)
function armsAt(p, a, guess) {
  const W = L.fk(p), S = W.shoulder_r.p, dir = V.norm([Math.cos(a * R.DEG), Math.sin(a * R.DEG), 0.12]);
  return C.mirrorArm(L.armToTarget(p, V.add(S, V.scale(dir, L.reach(6))), { flex: 6, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, guess }));
}
// Body shape: trunk (pelvis-C7) `trunk` degrees above the floor, legs `legs` degrees, spine curl added, then grounded.
function body(k) {
  let p = clone(lie);
  C.spine(p, lie, k.curl || {}); C.neck(p, k.neck ?? NECK0);
  const setP = (q, P) => { q.root.rot.pitch = r1(P); return q; };
  if (k.trunk != null) { let lo = 0, hi = P0 + 5; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; if (C.trunkFromFloor(L.fk(setP(clone(p), P))) > k.trunk) lo = P; else hi = P; } setP(p, (lo + hi) / 2); }
  if (k.legs != null) p = C.setLegs(p, { deg: k.legs, knee: k.knee ?? 2, dorsi: k.dorsi ?? -25, abd: -3 });
  else for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: k.hip, abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: k.kn }; p.ch[`ankle_${s}`] = { dorsi: -20 }; }
  p = k.arms(p);
  // ground: the lowest point (buttocks at the top, back and heels when lying) rests on the mat
  p.root.pos[1] = r1(p.root.pos[1] - L.shapeMinY(L.fk(p)).y + 0.15);
  return p;
}
const lieKey = (p) => { // legs and arms resting on the mat
  let q = C.setLegs(clone(p), { heel: 0.2, knee: 2, dorsi: -20, abd: -3 });
  q = armsOverhead(q); q.root.pos[1] = r1(q.root.pos[1] - L.shapeMinY(L.fk(q)).y + 0.15); return q;
};
const TOP = { trunk: 52, legs: 58 };
const poses = {
  lie: lieKey(lie),
  up1: body({ trunk: 12, legs: 16, curl: { l5: 2, t12: 10, t6: 10 }, neck: 26, arms: (p) => armsAt(p, 112, [90, 150, 0]) }),
  up2: body({ trunk: 32, legs: 38, curl: { l5: 6, t12: 13, t6: 10 }, neck: 24, arms: (p) => armsAt(p, 70, [90, 110, 0]) }),
  top: body({ ...TOP, curl: { l5: 10, t12: 12, t6: 8 }, neck: 20, arms: (p) => armsToShins(p, 0.62) }),
  topHold: body({ trunk: TOP.trunk + 1, legs: TOP.legs + 1, curl: { l5: 10, t12: 12, t6: 8 }, neck: 20, arms: (p) => armsToShins(p, 0.64) }),
  down1: body({ trunk: 30, legs: 34, curl: { l5: 7, t12: 13, t6: 10 }, neck: 24, arms: (p) => armsAt(p, 62, [90, 110, 0]) }),
  down2: body({ trunk: 8, legs: 10, curl: { l5: 2, t12: 8, t6: 8 }, neck: 22, arms: (p) => armsAt(p, 120, [90, 150, 0]) }),
  // double crunch: trunk curls up while the knees come in; arms reach forward past the knees
  t1: body({ trunk: 14, hip: 50, kn: 50, curl: { l5: 3, t12: 11, t6: 10 }, neck: 26, arms: (p) => armsAt(p, 110, [90, 150, 0]) }),
  t2: body({ trunk: 28, hip: 92, kn: 100, curl: { l5: 7, t12: 14, t6: 10 }, neck: 26, arms: (p) => armsAt(p, 50, [90, 100, 0]) }),
  tuck: body({ trunk: 36, hip: 116, kn: 120, curl: { l5: 10, t12: 15, t6: 11 }, neck: 24, arms: (p) => armsAt(p, 28, [90, 80, 0]) }),
  tuckHold: body({ trunk: 37, hip: 118, kn: 121, curl: { l5: 10.5, t12: 15, t6: 11 }, neck: 24, arms: (p) => armsAt(p, 28, [90, 80, 0]) }),
  o1: body({ trunk: 22, hip: 70, kn: 70, curl: { l5: 5, t12: 12, t6: 10 }, neck: 25, arms: (p) => armsAt(p, 80, [90, 110, 0]) }),
  o2: body({ trunk: 8, hip: 25, kn: 20, curl: { l5: 2, t12: 8, t6: 8 }, neck: 22, arms: (p) => armsAt(p, 130, [90, 150, 0]) }),
};
const keyframes = H.kfs([['lie', 0], ['lie', 0.6], ['up1', 0.95], ['up2', 1.3], ['top', 1.65], ['topHold', 1.9], ['down1', 2.5], ['down2', 3.05], ['lie', 3.4],
  ['t1', 3.75], ['t2', 4.1], ['tuck', 4.4], ['tuckHold', 4.6], ['o1', 5.1], ['o2', 5.6], ['lie', 6.0]]);
const ex = H.assemble(meta, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topHold), Wk = L.fk(poses.tuckHold), d = (v) => `≈${Math.round(v)}°`;
const contactAt = (W) => L.shapeMinY(W).id.replace(/_[rl]$/, '');
H.kin(ex, {
  'Trunk (pelvis to C7) from the floor': [d(C.trunkFromFloor(Wl)), `${d(C.trunkFromFloor(Wt))} in the V-up (balanced on the ${contactAt(Wt)}), ${d(C.trunkFromFloor(Wk))} in the double crunch`],
  'Hip flexion': [d(poses.lie.ch.hip_r.flex), `${d(poses.topHold.ch.hip_r.flex)} (V-up), ${d(poses.tuckHold.ch.hip_r.flex)} (double crunch)`],
  'Knee flexion': ['Straight', `Straight in the V-up, ${d(C.kneeOf(Wk, 'r'))} in the double crunch`],
  Tempo: ['Lie 0.6 s', 'V-up 1.05 s up, 0.25 s hold, 1.5 s down; double crunch 1 s in, 0.2 s squeeze, 1.4 s out'],
});
H.finish(ex, meta, { pad: 5, extra: { vupSupport: contactAt(Wt), tuckSupport: contactAt(Wk) }, fails: [/^(arm|fore|hand|head)/.test(contactAt(Wt)) && 'V-up not balanced on the hips', /^(arm|fore|hand|head)/.test(contactAt(Wk)) && 'tuck not on the hips'].filter(Boolean) });
