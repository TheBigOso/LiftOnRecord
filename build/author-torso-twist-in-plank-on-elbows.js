// Torso Twist in Plank on Elbows:
// the forearm plank hip twist (plank hip dips). Forearm plank on a mat, elbows under the shoulders, forearms parallel, on
// the balls of the feet. Keeping the shoulders over the elbows, rotate the pelvis and lower trunk so the right hip turns
// down toward the mat, back through the centre, then the left hip; the feet roll with the hips. Forearms and feet planted.
// Plank frame from b6-18 forearmPlank (author-front-plank.js solve). Each twist key turns the whole body rigidly about
// the shoulder-to-ankle line (root quaternion, YZX Euler as author-front-plank-to-side-plank.js), then the spine counter-
// rotates and the root re-solves so the chest stays square and both elbows keep their mat points.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const P = require('./families/prone');
const BP = require('./families/b6-18');
const H = require('./families/hips');
const X = require('./families/b6-14');
const M = require('./families/b8-26');
const meta = M.metaFrom('front-plank', {
  id: 'torso-twist-in-plank-on-elbows', name: 'Torso Twist in Plank on Elbows', url: '',
  guides: [{ id: 'hipPath', kind: 'path', joint: 'hip_r', from: 0.8, to: 1.6, label: 'Right hip turns toward the mat' }],
  breathing: { pattern: 'Breathe out as the hips turn down, breathe in as they come back to the centre.', cadence: 'About 1 s each way' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: '1 s down, short pause, 1 s back', holds: 'Hold the plank line throughout', progression: 'Slower twists with a pause near the mat' },
  aliases: ['Forearm plank hip twist', 'Plank hip dips', 'Elbow plank hip rotation'],
  bodyPart: 'Waist (obliques)', mechanics: 'Isolation (trunk rotation in a plank)', plane: 'Transverse',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['serratus_r', 'serratus_l', 'ant_deltoid_r', 'ant_deltoid_l', 'hip_flexors_r', 'hip_flexors_l', 'quads_r', 'quads_l'], stabilizer: ['glute_max_r', 'glute_max_l', 'glute_med_r', 'glute_med_l', 'lats_r', 'lats_l', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { obliques_r: 'Rotate the pelvis under the fixed rib cage and stop it dropping.', obliques_l: 'Rotate the pelvis under the fixed rib cage and stop it dropping.', core: 'Holds the plank line while the hips turn.', serratus_r: 'Keeps the shoulder blades on the ribs over the elbows.', serratus_l: 'Keeps the shoulder blades on the ribs over the elbows.', glute_med_r: 'Steadies the pelvis as it turns.', glute_med_l: 'Steadies the pelvis as it turns.' },
  phases: [
    { id: 'setup', label: 'Forearm plank', end: 0.8, w: 0.6, cue: 'Forearms flat, elbows under the shoulders, on the balls of the feet, one straight line from head to heels.' },
    { id: 'twistR', label: 'Right hip toward the mat', end: 1.9, breath: 'exhale', w: 1, cue: 'Breathe out and turn the hips so the right hip lowers toward the mat; shoulders stay square over the elbows.' },
    { id: 'centre1', label: 'Back to centre', end: 2.7, breath: 'inhale', w: 0.6, cue: 'Turn back through the plank without letting the hips sag.' },
    { id: 'twistL', label: 'Left hip toward the mat', end: 3.8, breath: 'exhale', w: 1, cue: 'Breathe out and turn the left hip down toward the mat.' },
    { id: 'centre2', label: 'Back to centre', end: 4.6, breath: 'inhale', w: 0.6, cue: 'Return to the straight plank and repeat.' },
  ],
  mistakes: [['Shoulders twisting with the hips', 'Keep the chest square and the elbows pressing evenly.'], ['Hips sagging or piking', 'Hold one line from head to heels.'], ['Dropping the hip onto the mat', 'Turn the hip toward the mat under control; do not rest on it.'], ['Rushing', 'About 1 s each way.']],
  kin: { 'Hip flexion': ['Pelvis rotation', 'About 30-45 degrees each way about the body line, chest square (clinical opinion)'], 'Trunk angle': ['Chest rotation', 'Chest stays nearly square to the mat (clinical opinion)'] },
  safety: { modify: ['Low back discomfort: smaller twist.'], regressions: ['Front plank hold.', 'Kneeling plank hip twist.'], progressions: ['Slower twists with a pause near the mat.'] },
});

const FP = BP.forearmPlank();
const { contacts, E, sphere } = FP;
const base = clone(FP.plank0); base.root.rot = { yaw: 0, pitch: base.root.rot.pitch, roll: 0 };
for (const s of ['r', 'l']) if (base.ch[`wrist_${s}`].pron <= -179.5) base.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(base, contacts);
const S0 = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5), A0 = V.scale(V.add(W0.ankle_r.p, W0.ankle_l.p), 0.5);
const AX = V.norm(V.sub(A0, S0));
const rootQ = (r) => Q.mul(Q.mul(Q.axis([0, 1, 0], r.yaw || 0), Q.axis([0, 0, 1], r.pitch || 0)), Q.axis([1, 0, 0], r.roll || 0));
function euler(q) {
  const ex = Q.rot(q, [1, 0, 0]), b = Math.asin(Math.max(-1, Math.min(1, ex[1]))), a = Math.atan2(-ex[2], ex[0]);
  const qi = Q.conj(Q.mul(Q.axis([0, 1, 0], a / R.DEG), Q.axis([0, 0, 1], b / R.DEG))), ey = Q.rot(Q.mul(qi, q), [0, 1, 0]);
  return { yaw: +(a / R.DEG).toFixed(3), pitch: +(b / R.DEG).toFixed(3), roll: +(Math.atan2(ey[2], ey[1]) / R.DEG).toFixed(3) };
}
const D0 = { r: V.len(V.sub(W0.hip_r.p, base.ik.leg_r.target)), l: V.len(V.sub(W0.hip_l.p, base.ik.leg_l.target)) };
const legReach = (W) => ['r', 'l'].map((s) => Math.max(0, V.len(V.sub(W[`hip_${s}`].p, base.ik[`leg_${s}`].target)) - D0[s] + 0.3) * 4);
const shoulderLevel = (W) => [(W.shoulder_r.p[1] - W.shoulder_l.p[1]) * 1.5];
// th > 0: right hip turns down toward the mat
function twist(th) {
  const p = clone(base);
  // sign: try +th, keep the one that lowers the right hip
  const mk = (a) => { const q = clone(p), qr = Q.axis(AX, a); q.root.rot = euler(Q.mul(qr, rootQ(p.root.rot))); q.root.pos = V.add(S0, Q.rot(qr, V.sub(p.root.pos, S0))).map((v) => +v.toFixed(3)); return q; };
  const sg = L.fk(mk(5), contacts).hip_r.p[1] < W0.hip_r.p[1] ? 1 : -1;
  const q = mk(sg * th);
  const sol = BP.solve(q, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'ch.spine_l5.rot', 'ch.spine_t12.rot', 'ch.spine_t6.rot'], [sphere, shoulderLevel, legReach,
    (W, z) => [(z.ch.spine_t12.rot - z.ch.spine_t6.rot) * 0.3, (z.ch.spine_l5.rot - z.ch.spine_t12.rot * 0.24) * 0.3]], contacts, 600);
  const out = P.fitAll(sol.pose, contacts); out.__cost = sol.cost; return out;
}
const TH = +(process.env.TH || 34);
const poses = { plank: P.fitAll(clone(base), contacts) };
const NK = 6, FS = Array.from({ length: NK }, (_, i) => +(((i + 1) / NK)).toFixed(3));
const ease = (u) => u * u * (3 - 2 * u);
for (let i = 0; i < NK; i++) { const f = ease((i + 1) / NK); poses[`r${i}`] = twist(TH * f); }
poses.rH = twist(TH * 1.04);
const CB = require('./families/core-b');
for (const k of Object.keys(poses)) if (k[0] === 'r') { poses['l' + k.slice(1)] = CB.mirror(poses[k]); poses['l' + k.slice(1)].__cost = poses[k].__cost; }
const cost = Math.max(...Object.values(poses).map((p) => p.__cost || 0));
for (const p of Object.values(poses)) delete p.__cost;
const keyframes = [{ t: 0, pose: 'plank' }];
const side = (s, t0, tTop, tHold, tEnd) => {
  keyframes.push({ t: t0, pose: 'plank' });
  for (let i = 0; i < NK; i++) keyframes.push({ t: +(t0 + ((tTop - t0) * (i + 1)) / NK).toFixed(3), pose: `${s}${i}` });
  keyframes.push({ t: +((tTop + tHold) / 2).toFixed(3), pose: `${s}H` }, { t: tHold, pose: `${s}${NK - 1}` });
  for (let i = NK - 2; i >= 0; i--) keyframes.push({ t: +(tHold + ((tEnd - tHold) * (NK - 1 - i)) / NK).toFixed(3), pose: `${s}${i}` });
};
side('r', 0.8, 1.6, 1.9, 2.7); side('l', 2.7, 3.5, 3.8, 4.6);
keyframes.push({ t: 4.6, pose: 'plank' });
for (let i = keyframes.length - 1; i > 0; i--) if (keyframes[i].t <= keyframes[i - 1].t + 1e-3) keyframes.splice(i, 1);
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wr = L.fk(poses[`r${NK - 1}`], contacts);
const pelvisRot = (W) => { const v = V.sub(W.hip_l.p, W.hip_r.p); return Math.round(Math.asin(Math.min(1, Math.abs(v[1]) / V.len(v))) / R.DEG); };
const chestRot = (W) => { const v = V.sub(W.shoulder_l.p, W.shoulder_r.p); return Math.round(Math.asin(Math.min(1, Math.abs(v[1]) / V.len(v))) / R.DEG); };
const set = H.setKin(ex), deg = (v) => `≈${Math.round(v)}°`;
set('Body line', 'setup', `${deg(BP.bodyLine(W0))} off straight`); set('Body line', 'peak', `${deg(BP.bodyLine(Wr))} at the twist`);
set('Elbow position', 'setup', 'Under the shoulders'); set('Elbow position', 'peak', 'Unchanged (planted)');
set('Elbow flexion', 'setup', deg(P.elbowAngle(W0, 'r'))); set('Elbow flexion', 'peak', deg(P.elbowAngle(Wr, 'r')));
set('Pelvis rotation', 'setup', 'Square to the mat'); set('Pelvis rotation', 'peak', `≈${pelvisRot(Wr)}° (hip line tilt); right hip ${r1(Wr.hip_r.p[1])} cm above the mat`);
set('Knee flexion', 'setup', deg(P.kneeAngle(W0, 'r'))); set('Knee flexion', 'peak', deg(P.kneeAngle(Wr, 'r')));
set('Chest rotation', 'setup', 'Square'); set('Chest rotation', 'peak', `≈${chestRot(Wr)}° (shoulder line tilt)`);
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '1.1 s to each side with a short pause, 0.8 s back');

X.fitMeasure(ex, 'trunkFlexion', 3);
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s] })));
console.log(`Torso Twist in Plank on Elbows: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} cost ${cost.toFixed(4)} pelvis ${pelvisRot(Wr)} chest ${chestRot(Wr)} spine ${JSON.stringify([poses[`r${NK - 1}`].ch.spine_l5, poses[`r${NK - 1}`].ch.spine_t12, poses[`r${NK - 1}`].ch.spine_t6])} hipR ${r1(Wr.hip_r.p[1])}`);
X.finishChecks(ex, 'torso-twist-in-plank-on-elbows', { slide: sw.slide, floor: sw.floor });
if (sw.drift > 0.3) { console.error('FAIL: elbow drifts'); process.exitCode = 1; }
