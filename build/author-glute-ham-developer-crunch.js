// Glute-Ham Developer Crunch.
// Seated on the round pad of a glute-ham developer (gear pack hyperextension_bench, variant 'ghd'), facing
// the foot plate: soles on the plate with the insteps hooked under the top roller (planted), knees slightly bent, arms
// crossed on the chest. Lean back with a long trunk to about parallel with the floor (hips extended over the pad), then
// sit up, curling the trunk toward the feet, and lower again. The legs stay fixed; the hip joint stays over the pad while
// the pelvis rolls on it. Authored here (b8-59) on the g3-benches GHD and crossArms helpers. Bilateral.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const GB = require('./families/gear-benches');
const G3 = require('./families/g3-benches');
const Hh = require('./families/hips');
const M4 = require('./families/b4-core2');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'glute-ham-developer-crunch', name: 'Glute-Ham Developer crunch', url: '',
  aliases: ['GHD sit-up', 'Glute-ham developer sit-up', 'GHD crunch'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Thighs (quadriceps)'], equipment: ['Glute-ham developer (GHD)'], difficulty: 'Advanced',
  mechanics: 'Trunk and hip flexion from hip extension', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['tibialis*', 'adductors*'] },
  notes: { core: 'Lifts the trunk from below parallel; the long lever and the extended start make it much harder than a floor sit-up (clinical opinion; Escamilla 2006 for sit-up variations).', hip_flexors: 'Pull the trunk up from hip extension: rectus femoris and iliopsoas work strongly (clinical opinion).', quads: 'Hold the knees slightly bent against the roller; rectus femoris also flexes the hip.', tibialis: 'The insteps pull up into the roller.' },
  breathing: ['Breathe in as you lean back, breathe out as you sit up.', 'About 1.8 s back, short pause, about 1.2 s up'],
  rx: ['2-3', '6-12', 'Controlled', '1-2 times a week', 'Start with a short range (to about 45 degrees back), then to parallel; build volume slowly'],
  phases: [['setup', 'Sitting up', 0, 0.8, 'natural', 0.3, 'Sit on the pad facing the foot plate, insteps under the roller, knees slightly bent, arms crossed on the chest.'],
    ['lower', 'Lean back', 0.8, 2.6, 'inhale', 0.7, 'Lean back with a long trunk until it is about parallel with the floor.'],
    ['bottom', 'Parallel', 2.6, 2.9, 'hold', 0.8, 'Pause at parallel; do not drop the head below the hips.'],
    ['up', 'Sit up', 2.9, 4.1, 'exhale', 1, 'Breathe out, pull the trunk up and curl toward the feet.'],
    ['top', 'Top', 4.1, 4.8, 'natural', 0.3, 'Sit tall over the pad; repeat.']],
  mistakes: [['Dropping fast below parallel', 'Lean back under control and stop at parallel.'], ['Knees locked straight', 'Keep a slight bend so the quads stay engaged.'], ['Yanking the head up', 'Keep the chin tucked and lift with the trunk.'], ['Too much volume too soon', 'GHD sit-ups are intense: start with a few short-range sets.']],
  kin: [['Trunk angle', 'From about parallel with the floor up to upright (common coaching)', []], ['Hip flexion', 'From slight hip extension over the pad to well flexed at the top (clinical opinion)', []], ['Knee flexion', 'Slightly bent and still (common coaching)', []], ['Tempo', 'Controlled lowering, strong sit-up (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Low back or hip flexor pain: shorten the range.', 'Very high intensity for beginners: start with low volume to avoid excessive soreness.', 'Set the pad so the hips sit just past its edge.'], modify: ['Lean back only to about 45 degrees.'], regressions: ['Decline sit-up.', 'Floor sit-up.'], progressions: ['Full range to parallel.', 'Hold a light plate on the chest.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});

const hb0 = GB.hyperBench({ x: 0, params: { variant: 'ghd' } });
const feet = GB.hyperFeet(hb0, { stance: 10.4 });
// supine foot: sole on the plate (facing -X), toes up (the standing foot turned -90 about z, then 180 about the leg axis)
const FROT = Q.mul(Q.axis([1, 0, 0], 180), Q.axis([0, 0, 1], -90)).map((v) => +v.toFixed(6));
const contacts = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { label: `${s === 'r' ? 'Right' : 'Left'} foot (plate, instep under the roller)`, pole: [0, 1, s === 'r' ? -0.1 : 0.1], handRot: FROT }));
const AT = { r: feet.targets.l, l: feet.targets.r };   // facing -X (yaw 180): the right foot is on the -z side
const KNEE = 22, legD = H.legLen(KNEE);
const HIP = [r1(AT.r[0] + legD), r1(AT.r[1] + 1.5), 0];   // hip-joint midpoint, fixed over the pad
let base = M4.lie({ kneeFlex: 20, headRest: 'floor' }); delete base.ik;
base.root.rot = { yaw: 180, pitch: 90, roll: 0 };
const mid = (W) => V.scale(V.add(W.hip_r.p, W.hip_l.p), 0.5);
const trunkAng = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[1], d[0]) / R.DEG; };
function key(a, curl = 0, neck = 0) {
  let q = clone(base);
  q.ch.spine_l5 = { rot: 0, flex: r1(curl * 0.3), latFlex: 0 }; q.ch.spine_t12 = { rot: 0, flex: r1(curl * 0.4), latFlex: 0 }; q.ch.spine_t6 = { rot: 0, flex: r1(curl * 0.3), latFlex: 0 };
  q.ch.neck_c7 = { rot: 0, flex: r1(neck * 0.5) }; q.ch.head_c1 = { rot: 0, flex: r1(neck * 0.5) };
  q = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => V.sub(mid(W), HIP).map((v) => v * 3), (W) => [(trunkAng(W) - a) * 0.5]], { iters: 300 }).pose;
  q.root.rot = { yaw: 180, pitch: q.root.rot.pitch, roll: 0 };
  for (const s of ['r', 'l']) { q.ch[`hip_${s}`] = { flex: 10, abd: 0, rot: 0 }; q.ch[`knee_${s}`] = { flex: KNEE }; q.ch[`ankle_${s}`] = { dorsi: 0 }; }
  q.ik = { leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  for (const s of ['r', 'l']) q = Hh.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), AT[s], { abd: 0, rot: 0, handRot: FROT });
  q = G3.crossArms(q); delete q.__err; delete q.__cost;
  return q;
}
const KEYS = [['top', 62, 14, 14], ['d1', 45, 8, 10], ['d2', 28, 4, 6], ['d3', 12, 1, 2], ['bottom', -4, 0, 0], ['bottomHold', -5, 0, 0], ['u1', 18, 4, 6], ['u2', 40, 10, 12], ['topHold', 63, 15, 14]];
const poses = {}; for (const [n, a, c, nk] of KEYS) poses[n] = key(a, c, nk);
// pad: round thigh pad moved under the buttocks; search the distance along the leg line and the drop for contact at the
// bottom with the least sinking over all keys
const SK = /^(?!buttock_|pelvis|thigh_|quad_)/;
const Ws = Object.values(poses).map((q) => L.fk(q, contacts));
let best = null;
for (let dd = 66; dd <= 96; dd += 1) {
  const at = (drop) => GB.hyperBench({ x: 0, params: { variant: 'ghd', padDist: dd, padDrop: r1(drop) } });
  let lo = 0, hi = 40; for (let i = 0; i < 18; i++) { const mm = (lo + hi) / 2; if (Math.min(...Ws.map((W) => GB.bodyClear(W, at(mm), { skip: SK, parts: /^pad2$/ }).d)) < 0.1) lo = mm; else hi = mm; }
  const hb = at(hi), clear = GB.bodyClear(Ws[4], hb, { skip: SK, parts: /^pad2$/ }).d;
  const score = -Math.abs(clear) - Math.abs(dd - (HIP[0] - AT.r[0] + 2)) * 0.01;
  if (!best || score > best.score) best = { score, hb, clear, dd, drop: hi };
}
const hb = best.hb;
const keyframes = [['top', 0], ['top', 0.8], ['d1', 1.25], ['d2', 1.7], ['d3', 2.15], ['bottom', 2.6], ['bottomHold', 2.75], ['bottom', 2.9], ['u1', 3.3], ['u2', 3.7], ['topHold', 4.1], ['top', 4.8]].map(([pose, t]) => ({ t, pose }));
const ex = H.assemble(m, { contacts, poses, keyframes, props: [hb.prop] });
const pr = { body: { d: 1e9 }, seat: { d: 1e9 }, low: 1e9 };
const tl = R.buildTimeline(ex);
for (let i = 0; i <= 300; i++) { const t = (i / 300) * tl.duration, W = R.evalPose(L.rig, tl.pose(t), contacts);
  const b = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_)/, parts: /^(?!pad2$)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +t.toFixed(2) });
  const s = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_)/, parts: /^pad2$/ }); if (s.d < pr.seat.d) pr.seat = Object.assign(s, { t: +t.toFixed(2) });
  pr.low = Math.min(pr.low, L.shapeMinY(W).y); }
const Wt = L.fk(poses.topHold, contacts), Wb = L.fk(poses.bottom, contacts);
H.kin(ex, {
  'Trunk angle': [`${Math.round(trunkAng(Wt))}° above horizontal (sitting up)`, `${Math.round(trunkAng(Wb))}° at the bottom (about parallel)`],
  'Hip flexion': [`≈${Math.round(poses.bottom.ch.hip_r.flex)}° at the bottom`, `≈${Math.round(poses.topHold.ch.hip_r.flex)}° at the top`],
  'Knee flexion': [`≈${Math.round(Hh.kneeOf(Wb, 'r'))}°`, 'Unchanged (feet hooked)'],
  Tempo: ['Top 0.8 s', '1.8 s back, 0.3 s pause, 1.2 s up, 0.7 s at the top'],
});
H.finish(ex, m, { pad: 4, extra: { pad: { dd: best.dd, drop: r1(best.drop), clear: best.clear }, body: pr.body, seat: pr.seat, low: r1(pr.low) },
  fails: [pr.body.d < -1 && `body into the GHD frame ${JSON.stringify(pr.body)}`, pr.seat.d < -1.5 && `sinks into the pad ${JSON.stringify(pr.seat)}`].filter(Boolean) });
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const W = L.fk(p, contacts); console.log(n, V.len(V.sub(W.ankle_r.p, AT.r)).toFixed(2), V.len(V.sub(W.hip_r.p, AT.r)).toFixed(2), legD.toFixed(2), JSON.stringify(p.ch.hip_r), p.ch.knee_r.flex, W.hip_r.p.map(r1)); }
