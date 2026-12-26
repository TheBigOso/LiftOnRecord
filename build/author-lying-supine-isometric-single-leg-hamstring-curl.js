// Lying Supine Isometric Single Leg Hamstring Curl:
// lying on the back on a mat, arms by the sides, left leg straight on the mat, right knee bent to
// about 80 degrees with the right heel on the mat and the toes pulled up. Without moving, dig the right heel down into
// the mat and pull it toward the buttock as if curling the leg, hold the contraction, then relax. The right heel is a
// planted leg contact (foot pitched toes-up, heel on the floor); the hold adds only a small brace (hamstring tension is
// shown by activation). Authored on the right; the player mirrors it.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const F = require('./families/b7-17');
const ID = 'lying-supine-isometric-single-leg-hamstring-curl', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Lying Supine Isometric Single Leg Hamstring Curl', url: '', refTitle: 'Lying Supine Isometric Single Leg Hamstring Curl',
  aliases: ['Supine heel dig', 'Isometric heel dig hamstring hold', 'Lying hamstring set'], bodyPart: 'Thighs (hamstrings)', secondary: ['Calves'], equipment: ['Mat', 'Body weight'],
  mechanics: 'Isometric (knee flexion)', plane: 'Sagittal', side: 'right', laterality: 'Unilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['glute_max_r', 'core'] },
  notes: { hamstrings_r: 'Contract against the floor as if curling the heel in (isometric knee flexion; McAllister 2014 for hamstring work).', calves_r: 'Help bend the knee.', glute_max_r: 'Steadies the hip.', core: 'Keeps the pelvis still on the mat.' },
  act: { hamstrings_r: [0.05, 0.6], calves_r: [0.03, 0.2], glute_max_r: [0.03, 0.12], core: [0.05, 0.15] },
  breathing: ['Breathe out as you dig the heel in, then breathe steadily through the hold.', 'Hold about 5 s'],
  rx: { sets: '2-3', reps: '5-10 holds of 5-10 s per leg', tempo: 'hold', progression: 'Longer holds, then bridges' },
  phases: [
    { id: 'setup', label: 'Lie down', end: 0.8, cue: 'On your back, left leg straight, right knee bent, right heel on the mat, toes up.', w: 0.05 },
    { id: 'brace', label: 'Dig the heel in', end: 1.6, breath: 'exhale', cue: 'Press the right heel down and pull it toward you without moving.', w: 0.7 },
    { id: 'hold', label: 'Hold', end: 5.6, cue: 'Keep the pressure; breathe; the pelvis stays still.', w: 0.75 },
    { id: 'release', label: 'Relax', end: 6.4, breath: 'inhale', cue: 'Let the pressure go slowly.', w: 0.2 },
    { id: 'reset', label: 'Rest', end: 7.0, cue: 'Rest; repeat, then switch legs.', w: 0.05 },
  ],
  mistakes: [['Lifting the hips', 'Keep the pelvis on the mat; this is not a bridge.'], ['Holding the breath', 'Breathe steadily through the hold.'], ['Cramping from going too hard', 'Build up to a firm, not maximal, pressure.'], ['Heel sliding in', 'The heel presses and pulls but does not move.']],
  kin: [['Knee flexion', 'About 70-90 degrees, held still (clinical opinion)', []], ['Foot', 'Toes pulled up, heel on the mat (standard technique)', []], ['Tempo', 'Hold 4-10 s (clinical opinion)', []]],
  sources: ['mcallister2014'],
  safety: { cautions: ['Hamstring cramp: ease off and straighten the leg (clinical opinion).', 'After a hamstring injury, start gently and stay pain-free.'], modify: ['Less pressure, shorter holds.'], regressions: ['Heel slides.'], progressions: ['Bridges and leg curls.'] },
  props: [],
  checks: { plantedContacts: ['leg_r'], stillJoints: ['ankle_r', 'knee_r'] },
});
const base = H.lieBase(); delete base.ik; base.root.pos[1] = r1(base.root.pos[1] + ENV('UP', 0.8));
const KNEE = ENV('KNEE', 80), PITCH = ENV('PITCH', -25);
Object.assign(base.ch, { hip_l: { flex: 7, abd: 2, rot: 0 }, knee_l: { flex: 3 }, ankle_l: { dorsi: -18 } });
// right leg: knee KNEE, heel on the floor, foot pitched toes-up by PITCH (solve hip flex and ankle; root fixed)
const footPitch = (W) => { const f = V.sub(W.toe_r.p, W.ankle_r.p); return Math.atan2(f[1], Math.hypot(f[0], f[2])) * 180 / Math.PI; };
const s = L.solvePose(Object.assign(clone(base), { ch: Object.assign(clone(base.ch), { hip_r: { flex: 50, abd: 3, rot: 0 }, knee_r: { flex: KNEE }, ankle_r: { dorsi: 10 } }) }), ['ch.hip_r.flex', 'ch.ankle_r.dorsi'], [(W) => [H.bottomOf(W, 'foot_r') * 3], (W) => [(footPitch(W) + PITCH) * 0.2]], { iters: 400 });
const W0 = L.fk(s.pose);
const contacts = [Object.assign(L.legContact('r'), { label: 'Right heel', pole: [0.3, 1, 0.1], handRot: H.qArr(W0.ankle_r.q) })];
const target = W0.ankle_r.p.map((v) => +v.toFixed(2));
const mk = (f) => { const p = clone(s.pose); p.ch.neck_c7 = { rot: 0, flex: r1(p.ch.neck_c7.flex + 3 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(p.ch.head_c1.flex + 2 * f) }; p.ch.sc_r = { protract: 0, elevate: r1(-3 * f) }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.ankle_l = { dorsi: r1(-18 + 6 * f) }; p.ik = { leg_r: { target: target.slice(), weight: 1 } }; return H.fitLeg(p, 'r', contacts[0], target); };
const poses = { k0: mk(0), k1: mk(1), km: mk(0.85) };
for (const p of Object.values(poses)) delete p.__cost;
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'k0'], ['setup', 1, 'k0'], ['brace', 1, 'k1'], ['hold', 0.4, 'km'], ['hold', 0.75, 'k1'], ['hold', 1, 'k1'], ['release', 1, 'k0']]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0] - 10), 0, 0], size: [190, 1, 62] }];
const rep = H.loopReport(ex, { planted: ['leg_r'] });
const Wk = L.fk(poses.k1, contacts);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wk, 'r'))}°`); set('Knee flexion', 'peak', 'Unchanged in the hold');
set('Foot', 'setup', `Foot ${Math.round(-footPitch(Wk))}° toes-up, heel on the mat`); set('Foot', 'peak', 'Heel pressed down and back');
set('Tempo', 'setup', '0.8 s set-up, 0.8 s build the pressure'); set('Tempo', 'peak', '4 s hold, 0.8 s relax');
K.measureFit(ex, 'kneeFlexion', 4);
const fails = [];
if (rep.slide > 0.05) fails.push(`heel slides ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (s.cost > 0.5) fails.push(`leg solve ${s.cost}`);
console.log(`${ID}: wrote ${L.write(ex)} knee ${r1(H.kneeOf(Wk, 'r'))} pitch ${r1(footPitch(Wk))} heel ${JSON.stringify(target)} ${JSON.stringify({ floor: rep.floor, at: rep.floorAt, slide: rep.slide })}`);
K.report(ID, fails);
