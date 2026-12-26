// Kettlebell Sitting Tibialis Press:
// seated tall on a high box, the left foot flat on the floor, the right
// heel resting on the edge of a low step in front with the forefoot hanging past the edge. A kettlebell hangs from the right
// forefoot, its handle hooked over the top of the foot. Pull the toes up toward the shin (ankle dorsiflexion) lifting the
// bell, pause, then lower slowly into a little plantarflexion. The foot turns about the heel on the step; the pelvis and the
// left foot stay still. Right leg authored (the player mirrors). Seated set-up and hands-on-thighs as the dumbbell seated
// one-leg calf raise (b4-calvesglutes), heel pivot from b7-24 (as the standing tibialis raise) lifted onto the step; the
// bell is the free kettlebell of src/gear/b7-09-kbfree.js fixed in the right toe joint's frame (hold 'joint').
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const T24 = require('./families/b7-24');
const B = require('./families/b8-39');
const { D } = B;

const meta = D.mkMeta('standing-tibialis-raise-wall-supported', {
  id: 'kettlebell-sitting-tibialis-press', name: 'Kettlebell Sitting Tibialis Press', url: '',
  aliases: ['Seated kettlebell tibialis raise', 'Kettlebell seated toe raise (bell on the foot)', 'Seated kettlebell dorsiflexion'],
  oneSide: true,
  exercise: { equipment: ['Kettlebell', 'Box or high bench', 'Low step'], laterality: 'Unilateral (right leg authored; switch sides)', authoredSide: 'right', bodyPart: 'Calves (front of the shin: tibialis anterior)' },
});
B.timeline(meta, 4.6, [['setup', 'Seated, bell on the forefoot', 0, 0.6], ['up', 'Toes up', 0.6, 1.6, 'exhale'], ['hold', 'Hold', 1.6, 2.2, 'hold'], ['down', 'Lower slowly', 2.2, 3.8, 'inhale'], ['reset', 'Reset', 3.8, 4.6]], [
  'Sit tall on a high box, left foot flat. Rest the right heel on the edge of a low step, forefoot hanging past the edge, a kettlebell handle hooked over the top of the right foot.',
  'Pull the toes up toward the shin as far as you can, lifting the bell; the heel stays on the step.',
  'Hold the top for a moment, squeezing the front of the shin.',
  'Lower slowly, letting the toes point down a little past flat.',
  'Reset and repeat; switch legs after the set.',
]);
B.actPhases(meta, { setup: 0.15, up: 1, hold: 0.9, down: 0.6, reset: 0.15 });
meta.exercise.mistakes = [
  ['Lifting the knee instead of the toes', 'Keep the thigh still; only the ankle moves.'],
  ['Bell sliding toward the toes', 'Hook the handle well over the top of the foot (a towel helps).'],
  ['Heel slipping off the step', 'Set the heel firmly on the edge before each set.'],
  ['Dropping the bell on the way down', 'Lower over about 1.5 s.'],
  ['Using too heavy a bell', 'Start light; the tibialis is a small muscle.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { cautions: ['Use a light bell and check that the handle cannot slip off the foot; keep the other foot clear of the bell.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Bodyweight seated toe raises.', 'Standing tibialis raise against a wall.'], progressions: ['Heavier bell.', 'Slower lowering (3 s).'] });
meta.props = [];
meta.checks = { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'], floorTolerance: 0.5, measure: { name: 'rootTravel', min: 0, max: 0.5 } };

const TOE = 6, HALF = 15, SEAT_H = +(process.env.SH ?? 60), STEP = +(process.env.ST ?? 22), TOP = -26, LOW = 12, SEAT_OFF = -2.8;
const yawOf = (s) => (s === 'r' ? -TOE : TOE);
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)), pole: [1, 0.2, s === 'r' ? 0.35 : -0.35] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const seatY = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((id) => H.bottomOf(W, id)));
let p = clone(st); delete p.ik;
Object.assign(p.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: { rot: 0, flex: 2, latFlex: 0 },
  hip_r: { flex: 85, abd: 8, rot: -6 }, hip_l: { flex: 85, abd: 8, rot: -6 }, knee_r: { flex: 90 }, knee_l: { flex: 90 }, neck_c7: { rot: 0, flex: 10 }, head_c1: { rot: 0, flex: 10 } });
p.root.pos = [0, 70, 0]; p.root.rot = { pitch: -4 };
p = L.solvePose(p, ['root.pos.1'], [(W) => [(seatY(W) - SEAT_H - SEAT_OFF) * 3]]).pose;
const W0 = L.fk(p);
// feet: the right heel on the step, the left foot flat, both shins about vertical
const kneeX = (s, y) => { let a = W0.hip_r.p[0] + 15, b = W0.hip_r.p[0] + 70; for (let i = 0; i < 40; i++) { const x = (a + b) / 2, q = clone(p); q.ik = { [`leg_${s}`]: { target: [x, y, s === 'r' ? HALF : -HALF], weight: 1 } }; const W = L.fk(q, contacts); if (W[`knee_${s}`].p[0] > x) a = x; else b = x; } return r1((a + b) / 2); };
const FXR = kneeX('r', STEP + L.ANKLE_H) + 4, FXL = kneeX('l', L.ANKLE_H);
const piv = T24.heelPivot([FXR, L.ANKLE_H, HALF], yawOf('r'));
const ankleR = (pitch) => { const a = piv.ankleFor(pitch); a[1] = r1(a[1] + STEP); return a; };
const LEFT = [FXL, L.ANKLE_H, -HALF];
const thighTop = (W, s, t) => { const pt = V.add(W[`hip_${s}`].p, V.scale(V.sub(W[`knee_${s}`].p, W[`hip_${s}`].p), t)); return [pt, F.surfaceBelow(W, [pt[0], pt[1] + 30, pt[2]], [`thigh_${s}`, `quad_${s}`])]; };
// hands resting on the thighs (as the seated calf raise's free hand), solved once on the flat-foot pose
function legs(pitch) {
  let q = clone(p);
  q.ik = { leg_r: { target: ankleR(pitch), weight: 1, handRot: piv.rotFor(pitch) }, leg_l: { target: LEFT, weight: 1 } };
  q = H.fitLeg(q, 'r', contacts[0], q.ik.leg_r.target, { handRot: q.ik.leg_r.handRot, rot: -6, abd: 8 });
  q = H.fitLeg(q, 'l', contacts[1], LEFT, { rot: -6, abd: 8 });
  delete q.__cost; return q;
}
const q0 = legs(0), Wq = L.fk(q0, contacts), arms = {};
for (const s of ['r', 'l']) {
  const mz = (v) => (s === 'l' ? [v[0], v[1], -v[2]] : v), [pt, top] = thighTop(Wq, s, 0.75), td = V.sub(Wq[`knee_${s}`].p, Wq[`hip_${s}`].p);
  const axis = s === 'r' ? V.norm([td[2], 0, -td[0]]) : V.norm([-td[2], 0, td[0]]);
  const r = F.holdDumbbell(q0, { center: mz([pt[0], top + 2.3, pt[2]]), axis: mz(axis), palm: [0, -1, 0], elbow: V.add(mz(Wq[`shoulder_${s}`].p), [2, -26, 10]), wElbow: 0.2 });
  arms[s] = { shoulder: r.ch.shoulder_r, elbow: r.ch.elbow_r, wrist: r.ch.wrist_r };
}
const withArms = (q) => { for (const s of ['r', 'l']) for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_${s}`] = clone(arms[s][j]); q.ch.sc_r = { protract: 6, elevate: 0 }; q.ch.sc_l = { protract: 6, elevate: 0 }; return q; };
// pitch curve: flat -> toes up (TOP) -> hold -> down to a little plantarflexion (LOW) -> flat
const PK = [[0, 0], [0.6, 0], [1.6, TOP], [2.2, TOP], [3.5, LOW], [3.8, LOW * 0.8], [4.6, 0]];
const poses = {}, keyframes = [], memo = {};
const pitchAt = (t) => { for (let i = 1; i < PK.length; i++) if (t <= PK[i][0] + 1e-9) { const [t0, a] = PK[i - 1], [t1, b] = PK[i], f = (t - t0) / Math.max(1e-9, t1 - t0), e = f * f * (3 - 2 * f); return r1(a + (b - a) * e); } return 0; };
for (let t = 0; t <= 4.6 + 1e-9; t += 0.2) { const tt = +t.toFixed(2), pi = pitchAt(tt), k = `p${String(pi).replace('-', 'm').replace('.', '_')}`; if (!poses[k]) poses[k] = withArms(legs(pi)); keyframes.push({ t: tt, pose: k }); }
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wf = L.fk(poses[keyframes[0].pose], contacts);
const box = { id: 'seat', kind: 'box', center: [r1(Wf.pelvis.p[0] - 6), 0, 0], size: [40, SEAT_H, 40] };
const toeX = Wf.toe_r.p[0], heelX = Wf.ankle_r.p[0] - 9;
const step = { id: 'step', kind: 'box', center: [r1((heelX - 6 + toeX - 15) / 2), 0, HALF], size: [r1(toeX - 15 - (heelX - 6)), STEP, 24] };
const KBP = D.kbFree('kb', { hold: 'joint', joint: 'toe_r', offset: [-3, 6.5, 0], hang: true, bell: 18 });
ex.props = [box, step, KBP];
const rep = D.check(ex, { planted: ['leg_l'], kbs: [{ free: KBP.params, skip: /^(foot|toe)_r$/ }], boxes: [step, box] });
const Wt = L.fk(poses[keyframes.find((k) => k.t === 1.8).pose], contacts);
const set = H.setKin(ex);
const kin = ex.exercise.kinematics; for (const k of kin) { if (/^Body/.test(k.measure)) { k.setup = `Seated on a ${SEAT_H} cm box, knees ≈${Math.round(H.kneeOf(Wf, 'r'))}°, right heel on a ${STEP} cm step`; k.peak = 'Unchanged; only the right ankle moves'; } }
set('Ankle dorsiflexion', 'setup', `≈${Math.round(H.dorsiOf(Wf, 'r'))}° (foot flat)`); set('Ankle dorsiflexion', 'peak', `≈${Math.round(H.dorsiOf(Wt, 'r'))}° (foot ${-TOP}° toes-up, heel on the step), lowering to ${LOW}° toes-down`);
set('Toe lift', 'setup', 'Forefoot over the step edge, bell hanging below it'); set('Toe lift', 'peak', `Toe joint ≈${r1(Wt.toe_r.p[1] - Wf.toe_r.p[1])} cm higher`);
set('Tempo', 'setup', 'Set 0.6 s'); set('Tempo', 'peak', '1 s up, 0.6 s hold, 1.6 s down, 0.8 s reset');
const extra = []; const dmax = Math.max(...Object.values(poses).map((q) => H.dorsiOf(L.fk(q, contacts), 'r'))); if (dmax > 34) extra.push(`ankle dorsiflexion ${r1(dmax)}`);
rep.bad.push(...extra);
console.log('bell', JSON.stringify(rep.bell), 'dorsi max', r1(dmax), 'step', JSON.stringify(step));
B.fixText(ex); B.fixMetaFile(ex);
D.finish(ex, rep, 'Kettlebell Sitting Tibialis Press');
