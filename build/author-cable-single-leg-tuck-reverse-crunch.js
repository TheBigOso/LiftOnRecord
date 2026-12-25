// Cable Single Leg Tuck Reverse Crunch: lying
// face up on a mat with the feet toward a cable tower, arms by the sides with the hands flat (planted), an ankle strap on
// the right ankle clipped to a low pulley past the feet. From the right leg long with the heel hovering just off the
// mat, the right knee tucks toward the chest against the cable while the pelvis curls up off the mat (posterior tilt,
// about 17 degrees, a reverse crunch); the upper back, shoulders, head and hands stay still and the left leg rests long
// on the mat (its hip extends as the pelvis curls, so the heel stays down). Pause, then uncurl and push the leg back out
// long under control. One-sided, authored on the right. Built from author-reverse-crunch.js (core-a lie, the upper-back-
// locked pelvis curl) with the ankle strap of author-cable-lying-single-leg-hip-flexion.js (gear-attach ankleStrap).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const C = require('./families/core-a');
const H = require('./families/hips');
const K = require('./families/b7-06');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');

const ID = 'cable-single-leg-tuck-reverse-crunch';
const B0 = C.lie({ kneeFlex: 0 });
const HC = C.handContacts();
const lie0 = C.plantHands(B0.pose, C.handTargets(B0.pose, { abd: 12 }), HC);
const W0 = L.fk(lie0, HC), T6 = W0.spine_t6.p, T6F = Q.rot(W0.spine_t6.q, [0, 1, 0]), P0 = lie0.root.rot.pitch;
function curl(c) {
  const p = clone(lie0); p.root.rot.pitch = r1(P0 + c);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.spine_l5.flex', 'ch.spine_t12.flex'], [
    (W) => V.sub(W.spine_t6.p, T6).map((v) => v * 4),
    (W) => V.sub(Q.rot(W.spine_t6.q, [0, 1, 0]), T6F).map((v) => v * 40),
    (W, q) => [((q.ch.spine_l5.flex - lie0.ch.spine_l5.flex) - 2 * (q.ch.spine_t12.flex - lie0.ch.spine_t12.flex)) * 0.05],
  ], { iters: 400, contacts: HC });
  return s.pose;
}
const low = (W, ids) => Math.min(...ids.map((id) => H.bottomOf(W, id)));
const CURL = 17, HIP1 = 120, KNEE1 = 118;
const ease = (u) => u * u * (3 - 2 * u);
function poseAt(f) {
  const c = CURL * ease(Math.min(1, Math.max(0, (f - 0.25) / 0.75)));
  const q = curl(c);
  // right leg: knee toward the chest; hip found so the heel hovers 4 cm at the start
  const kn = 4 + (KNEE1 - 4) * Math.min(1, f * 1.1);
  q.ch.knee_r = { flex: r1(kn) }; q.ch.ankle_r = { dorsi: 0 };
  let h;
  if (f === 0) { let a = -20, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 2, rot: 0 }; if (low(L.fk(q, HC), ['foot_r', 'calf_r', 'shank_r']) < 4) a = m; else b = m; } h = b; poseAt.h0 = h; }
  else h = poseAt.h0 + (HIP1 - c - poseAt.h0) * f; // the thigh's angle to the floor is hip flexion plus the pelvis curl
  q.ch.hip_r = { flex: r1(h), abd: r1(2 + 3 * f), rot: 0 };
  // left leg long, resting: the hip extends with the curl so the heel stays on the mat (0.3 cm)
  q.ch.knee_l = { flex: 3 }; q.ch.ankle_l = { dorsi: -12 };
  let a = -20, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_l = { flex: m, abd: -3, rot: 0 }; if (low(L.fk(q, HC), ['foot_l', 'calf_l', 'shank_l']) < 0.3) a = m; else b = m; }
  q.ch.hip_l = { flex: r1(b), abd: -3, rot: 0 };
  return q;
}
const N = 8, keys = Array.from({ length: N + 1 }, (_, i) => poseAt(i / N));
const peakHip = keys[N].ch.hip_r.flex;
const meta = K.writeMeta({
  id: ID, name: 'Cable Single Leg Tuck Reverse Crunch', url: '', uni: true, noCable: false,
  aliases: ['Ankle-strap single-leg reverse crunch', 'Supine cable knee tuck with pelvic curl', 'Lying cable single-leg tuck'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)'], equipment: ['Cable machine (low pulley)', 'Ankle strap', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (trunk and hip flexion)', plane: 'Sagittal', camera: 'side',
  muscles: { target: ['core', 'hip_flexors_r'], synergist: ['obliques*', 'quads_r'], stabilizer: ['hip_flexors_l', 'triceps*', 'lats*'], lengthened: ['glute_max_r', 'hamstrings_r'] },
  notes: { core: 'Rectus abdominis curls the pelvis up off the mat at the end of the tuck (Escamilla et al. 2006; Sarti et al. 1996).', hip_flexors_r: 'Iliopsoas draws the thigh to the chest against the cable (Andersson et al. 1997).', obliques: 'Help curl the pelvis and resist the one-sided pull.', quads_r: 'Rectus femoris assists hip flexion.', hip_flexors_l: 'Steady the resting leg and pelvis.', triceps: 'Hands press the mat for support.', lats: 'Arms press down to anchor the upper body.', glute_max_r: 'Lengthens at the top.', hamstrings_r: 'Lengthen at the top.' },
  breathing: ['Breathe out as the knee tucks and the hips curl, breathe in as the leg goes back out.', 'About 1.3 s in, short pause, 2 s out'],
  rx: ['3', '10-12 per side', '1.3-0.5-2-0.6 (tuck-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then a plate on the stack'],
  phases: [
    ['setup', 'Leg long, heel hovering', 0.6, 'Lie on your back, feet toward the tower, right ankle strapped to the low pulley, hands flat by the hips, right heel just off the mat.'],
    ['tuck', 'Tuck and curl', 1.3, 'Breathe out, draw the right knee to the chest and curl the hips up off the mat.'],
    ['hold', 'Hold the curl', 0.5, 'Pause with the knee in and the hips curled; shoulders and head down.'],
    ['return', 'Uncurl, leg out', 2.0, 'Lower the hips slowly and push the leg back out long against the cable.'],
    ['reset', 'Heel hovers', 0.6, 'Heel hovers just over the mat; repeat, then switch legs.'],
  ],
  mistakes: [['Swinging the leg in with momentum', 'Tuck smoothly and pause before curling.'], ['Lifting the head and shoulders', 'Keep the head down and relaxed.'], ['Low back arching as the leg goes out', 'Brace and stop the heel a little higher.'], ['Letting the cable snap the leg out', 'Control the return.']],
  kin: [['Pelvic curl', 'Posterior tilt lifting the hips off the mat at the top (clinical opinion; reverse-crunch pattern)', ['escamilla2006']], ['Hip flexion', 'From near 0 to about 100-120 degrees (clinical opinion)', ['andersson1997']], ['Knee flexion', 'From near straight to about 110-120 degrees (clinical opinion)'], ['Cable line', 'Low pulley past the feet, in line with the strapped ankle (standard setup)'], ['Tempo', 'Controlled, slower out (clinical opinion)']],
  sources: ['escamilla2006', 'andersson1997', 'sarti1996'],
  safety: { cautions: ['Check the strap is snug and the clip closed before each set.', 'Lie far enough from the tower that the leg cannot be pulled into it.', 'Neck or low-back discomfort: reduce the curl.'], modify: ['Bend the resting knee with the foot flat.'], regressions: ['Lying knee tuck without the cable.', 'Reverse crunch.'], progressions: ['Heavier stack.', 'Longer hold at the top.'] },
  measure: ['hipFlexion', Math.floor(peakHip - 8), Math.ceil(peakHip + 4)], planted: ['arm_r', 'arm_l'],
});
meta.props = [{ id: 'mat', kind: 'mat', center: [15, 0, 0], size: [190, 0.6, 70] }];
const Wk = L.fk(keys[0], HC);
const pulley = [r1(Wk.ankle_r.p[0] + 70), 14, r1(Wk.ankle_r.p[2] + 4)];
const strap = GA.ankleStrap(pulley, { side: 'r', ring: [1, 0, 0], id: 'strap_r', schemaAttachment: 'ankle_strap' });
const ex = K.assemble(meta, HC, keys, [{ id: 'mat', kind: 'mat', center: [15, 0, 0], size: [190, 0.6, 70] }, K.tower(pulley, [12, 0], 'tower'), strap]);
const CP = G.strapProbe(strap); let footMin = 1e9, t6 = 0, lift = 0, heelL = [1e9, -1e9];
const rep = K.check(ID, ex, { minLine: 0.5, probe: (W) => { CP.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); t6 = Math.max(t6, V.len(V.sub(W.spine_t6.p, T6))); lift = Math.max(lift, C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis'])); const hl = low(W, ['foot_l', 'calf_l', 'shank_l']); heelL = [Math.min(heelL[0], hl), Math.max(heelL[1], hl)]; } });
const fail = (m) => { console.error(`FAIL ${ID}: ${m}`); process.exitCode = 1; };
if (footMin < 0.5) fail('right foot touches the mat');
if (CP.line.d < 0.5) fail('cable through the body');
if (t6 > 0.4) fail(`upper back moves ${t6}`);
if (lift < 3) fail(`hips barely leave the mat (${lift})`);
if (heelL[0] < -0.5 || heelL[1] > 1.5) fail(`left leg off the mat ${heelL}`);
const Wt = L.fk(keys[N], HC);
K.fill(ex, {
  'Pelvic curl': ['Pelvis resting on the mat', `${K.deg(CURL)} posterior tilt; hips ${r1(lift)} cm off the mat, upper back fixed (${r1(t6)} cm)`],
  'Hip flexion': [`${K.deg(keys[0].ch.hip_r.flex)} (heel ${r1(H.bottomOf(Wk, 'foot_r'))} cm off the mat)`, K.deg(peakHip)],
  'Knee flexion': [K.deg(H.kneeOf(Wk, 'r')), K.deg(H.kneeOf(Wt, 'r'))],
  'Cable line': [`Pulley ${pulley[1]} cm high, ${r1(pulley[0] - Wk.ankle_r.p[0])} cm past the right ankle`, `Clears the body by ${r1(CP.line.d)} cm or more`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Single Leg Tuck Reverse Crunch', ex, rep), '\n  lift', r1(lift), 't6', r1(t6), 'heelL', heelL.map(r1), 'line', JSON.stringify(CP.line), 'foot', r1(footMin));
