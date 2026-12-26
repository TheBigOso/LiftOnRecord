// Hip Roll Plank: a
// forearm plank (elbows under the shoulders, forearms parallel, on the balls of the feet, body in one line). Keeping the
// shoulders square over the forearms, roll the hips to the right so the right hip drops toward the mat, back through the
// middle, then to the left; the feet pivot with the hips. Bilateral, alternating. Forearm plank frame from b6-18
// forearmPlank (forearm and foot contacts, planted); the roll turns the pelvis (root) about the body's long axis and turns
// the spine back the other way so the chest stays square, then refits the planted limbs.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const H = require('./families/hips');
const X = require('./families/b6-14');
const F8 = require('./families/b8-63');

const ID = 'hip-roll-plank';
const meta = F8.spec({
  id: ID, name: 'Hip Roll Plank', url: '', camera: 'threeQuarter',
  aliases: ['Plank hip dips', 'Forearm plank hip twists', 'Plank hip rotations'], bodyPart: 'Waist (obliques)', secondary: ['Waist (abdominals)', 'Shoulders'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Compound (forearm plank with hip rotation)', plane: 'Transverse', laterality: 'Bilateral, alternating',
  muscles: { target: ['obliques*', 'core'], synergist: ['glute_med*', 'ant_deltoid*', 'serratus*'], stabilizer: ['glute_max*', 'quads*', 'pec*', 'spinal_extensors*'] },
  level: { obliques: 0.75, core: 0.65 },
  notes: { obliques: 'Turn the pelvis under the square chest and bring it back (McGill 1998 for the obliques in bracing).', core: 'Holds the plank line through the roll.', glute_med: 'Controls the hips as they drop to each side.', ant_deltoid: 'Hold the shoulders over the elbows.', serratus: 'Holds the shoulder blades on the ribs.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.', pec: 'Steadies the shoulders.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as the hips roll to each side, in as they come back to the middle.', 'About 1.2 s per side'],
  rx: ['2-3', '8-12 each side', 'Controlled', '2-4 times a week', 'Pause 1 s at each side'],
  phases: [
    ['setup', 'Forearm plank', 0, 0.6, 'natural', 0.5, 'Elbows under the shoulders, forearms parallel, on the balls of the feet, body in one line.'],
    ['right', 'Roll right', 0.6, 1.8, 'exhale', 0.9, 'Keep the shoulders square and roll the hips to the right, the right hip dropping toward the mat.'],
    ['mid', 'Back to the middle', 1.8, 2.8, 'inhale', 0.6, 'Roll back to a straight plank.'],
    ['left', 'Roll left', 2.8, 4.0, 'exhale', 0.9, 'Roll the hips to the left, the left hip dropping toward the mat.'],
    ['back', 'Back to the middle', 4.0, 5.0, 'inhale', 0.6, 'Back to the straight plank; repeat.'],
  ],
  kin: [['Pelvis rotation', 'Hips turn about 30-45 degrees each way (clinical opinion)'], ['Chest', 'Stays square over the forearms (clinical opinion)'], ['Body line', 'Straight in the middle (clinical opinion)'], ['Tempo', 'About 1.2 s per side (clinical opinion)']],
  mistakes: [['Shoulders turning with the hips', 'Keep the chest square; only the hips roll.'], ['Hips piking up', 'Keep the hips level with the shoulders.'], ['Elbows sliding', 'Press the forearms into the mat.'], ['Dropping into the low back', 'Brace before each roll.']],
  sources: ['mcgill1998'], planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'rootTravel',
  safety: { cautions: ['Low back pain: make the roll smaller or hold the plank instead.', 'Shoulder pain: knees down.'], regressions: ['Kneeling hip roll plank.', 'Forearm plank hold.'], progressions: ['Slower rolls with a pause.', 'High plank hip rolls.'] },
});
const FP = B.forearmPlank();
const { contacts } = FP, base = FP.plank0;
const rootQ = (r) => Q.mul(Q.mul(Q.axis([0, 1, 0], r.yaw || 0), Q.axis([0, 0, 1], r.pitch || 0)), Q.axis([1, 0, 0], r.roll || 0));
function euler(q) {
  const ex = Q.rot(q, [1, 0, 0]), b = Math.asin(Math.max(-1, Math.min(1, ex[1]))), a = Math.atan2(-ex[2], ex[0]);
  const qi = Q.conj(Q.mul(Q.axis([0, 1, 0], a / R.DEG), Q.axis([0, 0, 1], b / R.DEG))), ey = Q.rot(Q.mul(qi, q), [0, 1, 0]);
  return { yaw: r1(a / R.DEG), pitch: r1(b / R.DEG), roll: r1(Math.atan2(ey[2], ey[1]) / R.DEG) };
}
// sanity: the Euler order reproduces the drawn pelvis orientation
{ const W = L.fk(base), q = rootQ(base.root.rot); const e = V.len(V.sub(Q.rot(q, [0, 1, 0]), Q.rot(W.pelvis.q, [0, 1, 0]))); if (e > 0.02) throw new Error('root Euler order mismatch ' + e); }
const AX = V.norm(V.sub(L.fk(base).neck_c7.p, L.fk(base).pelvis.p));
const W00 = L.fk(base, contacts), L0 = { r: V.len(V.sub(W00.hip_r.p, FP.AT.r)), l: V.len(V.sub(W00.hip_l.p, FP.AT.l)) };
const SPL = { spine_l5: 6 / 56, spine_t12: 25 / 56, spine_t6: 25 / 56 };
function roll(a) { // a > 0: hips roll so the right hip drops
  const p = clone(base), q = Q.mul(Q.axis(AX, -a), rootQ(base.root.rot));
  p.root.rot = euler(q);
  for (const [j, f] of Object.entries(SPL)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(a * f * -1) });
  const legD = (W, sd) => V.len(V.sub(W[`hip_${sd}`].p, FP.AT[sd]));
  const q2 = B.solve(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'ch.spine_t12.flex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.spine_l5.flex'], [FP.sphere, (W) => ['r', 'l'].flatMap((sd) => [(legD(W, sd) - L0[sd]) * 2, Math.max(0, legD(W, sd) - L0[sd] + 0.3) * 10]), (W, q) => ['spine_t12', 'spine_t6', 'spine_l5'].flatMap((j) => [(q.ch[j].flex || 0) * 0.05, (q.ch[j].latFlex || 0) * 0.05])], contacts, 400).pose;
  return FP.finish(q2);
}
const A = +(process.env.A || 36);
const poses = { mid: roll(0), R: roll(-A), RH: roll(-A * 0.98), Lf: roll(A), LH: roll(A * 0.98) };
const NS = 16; for (let i = 1; i < NS; i++) { poses[`r${i}`] = roll(-A * i / NS); poses[`l${i}`] = roll(A * i / NS); }
for (const p of Object.values(poses)) p.root.rot = Object.assign({ yaw: 0, pitch: 0, roll: 0 }, p.root.rot);
const ez = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ez(m) < y) a = m; else b = m; } return (a + b) / 2; };
const go = (t0, t1, s, back) => { const out = []; for (let i = 1; i < NS; i++) { const f = i / NS; out.push([back ? `${s}${NS - i}` : `${s}${i}`, t0 + (t1 - t0) * inv(f)]); } return out; };
const keyframes = [['mid', 0], ['mid', 0.6], ...go(0.6, 1.5, 'r'), ['R', 1.5], ['RH', 1.8], ...go(1.8, 2.8, 'r', true), ['mid', 2.8], ...go(2.8, 3.7, 'l'), ['Lf', 3.7], ['LH', 4.0], ...go(4.0, 5.0, 'l', true), ['mid', 5.0]].map(([pose, t]) => ({ t: +t.toFixed(3), pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
X.wrapPoses(ex.poses);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: FP.E.r }, { joint: 'elbow_l', p: FP.E.l }]);
const Wm = L.fk(poses.mid, contacts), Wr = L.fk(poses.R, contacts);
const hipTilt = (W) => Math.asin((W.hip_l.p[1] - W.hip_r.p[1]) / V.len(V.sub(W.hip_l.p, W.hip_r.p))) / R.DEG;
const shTilt = (W) => Math.asin((W.shoulder_l.p[1] - W.shoulder_r.p[1]) / V.len(V.sub(W.shoulder_l.p, W.shoulder_r.p))) / R.DEG;
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
set('Pelvis rotation', 'setup', `Hips level (${d(hipTilt(Wm))})`); set('Pelvis rotation', 'peak', `Hip line tilted ${d(hipTilt(Wr))} with the right hip ${r1(Wm.hip_r.p[1] - Wr.hip_r.p[1])} cm lower`);
set('Chest', 'setup', `Shoulder line ${d(shTilt(Wm))}`); set('Chest', 'peak', `Shoulder line ${d(shTilt(Wr))} (stays square)`);
set('Body line', 'setup', `${d(B.bodyLine(Wm))} off straight`); set('Body line', 'peak', '–');
set('Tempo', 'setup', '0.6 s plank'); set('Tempo', 'peak', '0.9 s to each side, 0.3 s pause, 1 s back');
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'rootTravel');
console.log(`Hip Roll Plank: wrote ${L.write(ex)}\n  hipTilt ${hipTilt(Wr).toFixed(1)} shTilt ${shTilt(Wr).toFixed(1)} rot ${JSON.stringify(poses.R.root.rot)} rep ${JSON.stringify(rep)} elbowDrift ${sw.drift} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: Math.max(rep.slide, sw.drift > 0.5 ? sw.drift : 0), floor: rep.floor });
