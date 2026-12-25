// RKC Plank: the "hard-style"
// forearm plank. Forearms on the mat with the elbows well in front of the shoulders (under the eyes), forearms parallel,
// toes tucked. Lift into the plank, then create full-body tension: pull the elbows toward the toes and the toes toward the
// elbows, squeeze the glutes and quads hard and tuck the pelvis under (posterior tilt), holding short, intense efforts
// while breathing behind the brace; release, lower the knees. Built like author-front-plank.js (prone family: the elbow
// points stay planted because the shoulders stay one upper-arm length from them in every key) with the elbows set
// forward and a tension key with a posterior pelvic tilt.
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const B = require('./families/b8-64');
const ID = 'rkc-plank';
const meta = B.derive('front-plank', ID, {
  url: '', name: 'RKC Plank',
  aliases: ['Hard-style plank', 'RKC hardstyle plank', 'Long-lever tension plank'], difficulty: 'Intermediate',
  mechanics: 'Isometric (anti-extension with maximal full-body tension and a posterior pelvic tilt)',
  muscles: { target: ['core', 'obliques*'], synergist: ['glute_max*', 'quads*', 'serratus*', 'ant_deltoid*', 'lats*'], stabilizer: ['pec*', 'hip_flexors*', 'triceps*'] },
  cueText: { c1: 'Forearm plank: elbows a hand-width in front of the shoulders (under the eyes), forearms parallel, on the balls of the feet, body in one line.', c2: 'Build tension: squeeze the glutes and quads, tuck the pelvis under, pull the elbows toward the toes.', c3: 'Pull the elbows toward the toes and the toes toward the elbows, squeeze the glutes and quads hard and tuck the pelvis under; breathe in short breaths behind the brace.', c4: 'Release the tension but stay in the plank.', c5: 'Rest (drop the knees between efforts), then repeat.' },
  labels: { setup: 'Forearm plank', lift: 'Build tension', hold: 'Max tension: pull elbows to toes, squeeze, tuck the pelvis', lower: 'Release', reset: 'Plank, relaxed' },
  kinNorm: { 'Elbow position': 'Elbows in front of the shoulders, under the eyes; a longer lever and the full-body squeeze raise abdominal activity well above a standard plank (Schoenfeld 2014)', 'Hip flexion': 'Neutral to slightly flexed with the posterior pelvic tilt (clinical opinion)', Tempo: 'Short, maximal holds of about 10-20 s (Schoenfeld 2014); loop shows a 9 s hold' },
  mistakes: [{ id: 'm1', mistake: 'Hips sagging (low back arching)', fix: 'Tuck the pelvis under and squeeze the glutes.' }, { id: 'm2', mistake: 'Hips piked high', fix: 'Lower them to one line; the tuck is a tilt, not a pike.' }, { id: 'm3', mistake: 'Elbows under or behind the shoulders', fix: 'Set them a hand-width in front of the shoulders.' }, { id: 'm4', mistake: 'Relaxed legs', fix: 'Lock the knees and squeeze the quads and glutes as hard as you can.' }, { id: 'm5', mistake: 'Holding the breath the whole time', fix: 'Short, sharp breaths behind the brace.' }],
  safety: { cautions: ['Blood pressure concerns: the maximal brace raises blood pressure; keep the efforts short and do not hold the breath (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Elbows closer to the shoulders.', 'Shorter holds.'], regressions: ['Front plank.', 'Kneeling plank.'], progressions: ['Elbows further forward.', 'Longer sets of short maximal holds.'] },
  noteFor: (k) => (/glute|quads/.test(k) ? 'Squeezed hard as part of the full-body tension (Schoenfeld 2014).' : /lats/.test(k) ? 'Pull the elbows toward the toes (clinical opinion).' : 'Helps hold the plank (clinical opinion).'),
});
const r3 = (v) => Math.round(v * 1000) / 1000;
const ease = (u) => u * u * (3 - 2 * u);
const FWD = +(process.env.FWD || 12);   // elbows this far in front of the shoulders in the plank
const WRIST_Y = P.PALM;   // wrist joint height: flat palm on the mat
const HEAD = -12;         // neck long, eyes on the mat just ahead of the hands
const UA0 = P.UA, DROP = UA0 - Math.sqrt(UA0 * UA0 - FWD * FWD);   // upper arm leaning forward from the shoulder to the elbow
const TILT = 0;           // hand roll (deg): palms flat

// Precise solve (3 decimals): the elbow stays planted only if the shoulder stays on its sphere.
function solve(pose, paths, objs, contacts) {
  const set = (x) => { const q = clone(pose); paths.forEach((p, i) => L.setPathV(q, p, x[i])); return q; };
  const res = (x) => { const q = set(x), W = L.fk(q, contacts); return objs.flatMap((f) => f(W, q)); };
  const sol = R.solveLM(paths.map((p) => L.getPath(pose, p) ?? 0), res, { iters: 400 });
  return { pose: set(sol.x.map(r3)), cost: sol.cost };
}

/* ---------- Plank frame: shoulders one upper arm above the elbow points, toes on the mat, body straight ---------- */
const base = clone(L.POSES.plank().pose); delete base.ik;
Object.assign(base.ch, { knee_r: { flex: +(process.env.KN || 9) }, knee_l: { flex: +(process.env.KN || 9) }, sc_r: { protract: 6, elevate: 0 }, sc_l: { protract: 6, elevate: 0 } });
P.head(base, HEAD);
const plank0 = solve(base, ['root.pos.1', 'root.rot.pitch'], [L.obj.atY('shoulder_r', P.ELBOW_Y + P.UA - DROP, 3), (W) => [P.bottomOf(W, 'foot_r') * 3]]).pose;   // on the balls of the feet: foot shape on the mat
const W0 = L.fk(plank0);
const BACK = -FWD;
const E = { r: [r3(W0.shoulder_r.p[0] - BACK), P.ELBOW_Y, r3(W0.shoulder_r.p[2])], l: [r3(W0.shoulder_l.p[0] - BACK), P.ELBOW_Y, r3(W0.shoulder_l.p[2])] };
const WT = {}; for (const s of ['r', 'l']) { const dy = WRIST_Y - P.ELBOW_Y; WT[s] = [r3(E[s][0] + Math.sqrt(P.FA ** 2 - dy * dy)), WRIST_Y, E[s][2]]; }
const AT = { r: W0.ankle_r.p.map(r3), l: W0.ankle_l.p.map(r3) };
const handQ = (s) => { const q = Q.mul(Q.axis([1, 0, 0], TILT), L.handRotR); return P.qArr(s === 'r' ? q : Q.mirrorZ(q)); };
const contacts = [
  Object.assign(L.handContact('r'), { label: 'Right forearm', pole: [-0.5, -1, 0], handRot: handQ('r') }),
  Object.assign(L.handContact('l'), { label: 'Left forearm', pole: [-0.5, -1, 0], handRot: handQ('l') }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: P.qArr(W0.ankle_r.q) }),   // prone: knees toward the mat
  Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: P.qArr(W0.ankle_l.q) }),
];
plank0.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };

// The planted elbows must stay on their mat points: residual on the IK elbows themselves.
const sphere = (W) => ['r', 'l'].flatMap((s) => V.sub(W[`elbow_${s}`].p, E[s]).map((v) => v * 6));
const shoulderX = (dx) => (W) => [(W.shoulder_r.p[0] - E.r[0] - dx) * 2];
const finish = (p) => P.fitAll(p, contacts);

// Hold variants: pelvis dy (cm) with a matching small spine change; shoulders stay over the elbows.
const PELVIS_Y = W0.pelvis.p[1];
function breath(dy, spineFlex) {
  const p = clone(plank0);
  p.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r3(spineFlex * 0.5) }; p.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r3(spineFlex * 0.5) };
  return finish(solve(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [sphere, shoulderX(BACK), (W) => [(W.pelvis.p[1] - PELVIS_Y - dy) * 3]], contacts).pose);
}
const TILT_F = +(process.env.TF || 2), DY = +(process.env.DY || -1.5);
const poses = { plank: finish(plank0), tense: breath(DY, TILT_F), tenseA: breath(DY - 0.2, TILT_F - 0.8), tenseB: breath(DY + 0.2, TILT_F + 0.6) };
const keyframes = [
  { t: 0, pose: 'plank' }, { t: 1.0, pose: 'plank' }, { t: 2.0, pose: 'tense' },
  { t: 4.0, pose: 'tenseA' }, { t: 5.5, pose: 'tenseB' }, { t: 7.0, pose: 'tenseA' }, { t: 8.5, pose: 'tenseB' }, { t: 11.0, pose: 'tense' }, { t: 12.0, pose: 'plank' }, { t: 13.0, pose: 'plank' },
];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };

/* ---------- Measures, kinematics fill, checks ---------- */
const deg = (v) => `≈${Math.round(v)}°`;
const meas = (name) => {
  const W = L.fk(poses[name], contacts);
  const line = 180 - V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.ankle_r.p, W.hip_r.p));
  const trunk = V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [1, 0, 0]);
  return { line, trunk, elbow: P.elbowAngle(W, 'r'), knee: P.kneeAngle(W, 'r'), hip: poses[name].ch.hip_r.flex, elbowAhead: E.r[0] - W.shoulder_r.p[0], forearm: P.bottomOf(W, 'forearm_r'), hand: P.bottomOf(W, 'hand_r'), shank: P.bottomOf(W, 'shank_r'), min: L.shapeMinY(W) };
};
const mp = meas('plank'), mt = meas('tense');
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Body line', 'setup', `${deg(mp.line)} off straight (shoulder-hip-ankle joint centres)`); set('Body line', 'peak', `${deg(mt.line)} with the pelvis tucked under`);
set('Elbow position', 'setup', 'Elbows planted in front of the shoulders'); set('Elbow position', 'peak', `${Math.round(mp.elbowAhead)} cm in front of the shoulders, ${Math.round(2 * E.r[2])} cm apart (joint centres)`);
set('Elbow flexion', 'setup', deg(mp.elbow)); set('Elbow flexion', 'peak', deg(mt.elbow));
set('Hip flexion', 'setup', deg(mp.hip)); set('Hip flexion', 'peak', `${deg(mp.hip)} in the plank, ${deg(mt.hip)} with the pelvis tucked under (lumbar flexion ${deg(poses.tense.ch.spine_l5.flex)})`);
set('Knee flexion', 'setup', deg(mp.knee)); set('Knee flexion', 'peak', `${deg(mt.knee)} (knees locked)`);
set('Trunk angle', 'setup', deg(mp.trunk)); set('Trunk angle', 'peak', deg(mt.trunk));
set('Tempo', 'setup', '1 s plank'); set('Tempo', 'peak', '1 s to full tension, 9 s maximal hold with short breaths, 1 s release');

B.setMeasure(ex, 'trunkFlexion', 3);
console.log(`RKC Plank: wrote ${L.write(ex)}`);
for (const n of Object.keys(poses)) { const m = meas(n); console.log(`  ${n.padEnd(7)} line=${m.line.toFixed(1)} trunk=${m.trunk.toFixed(1)} elbow=${m.elbow.toFixed(1)} knee=${m.knee.toFixed(1)} hip=${m.hip} forearm=${m.forearm.toFixed(2)} hand=${m.hand.toFixed(2)} shank=${m.shank.toFixed(2)} min=${m.min.y.toFixed(2)}(${m.min.id})`); }
const fixed = ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s] }));
const sw = P.sweep(ex, fixed);
console.log('  sweep', JSON.stringify(sw));
if (sw.slide > 0.05 || sw.drift > 0.15) { console.error('FAIL: planted forearm or foot slides'); process.exitCode = 1; }
