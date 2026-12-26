// Plank Alternate Knee Tuck: high
// plank on the hands (push-up top position), body in one line. The right foot lifts and the knee is drawn straight
// forward under the body toward the chest (hip and knee flexion, the foot clearing the mat), short squeeze, back to the
// plank; then the left knee. A slow, controlled mountain climber. Hands and the standing foot planted; pelvis still.
// Built as b7-27 spiderPlank (family push.js makePush) with the knee drawn under the body instead of out to the elbow,
// both sides in one loop (the left side is the mirror image).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const F7 = require('./families/b7-22');
const F27 = require('./families/b7-27');
const F39 = require('./families/b7-39');
const K = require('./families/b8-52');
const ID = 'plank-alternate-knee-tuck';
const meta = F7.meta({
  id: ID, name: 'Plank Alternate Knee Tuck', url: K.GV(18011, 'plank-alternate-knee-tuck-female'), refTitle: 'Plank Alternate Knee Tuck (female)',
  aliases: ['Plank alternating knee to chest', 'Slow mountain climber', 'High plank knee drive, alternating'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)', 'Shoulders (front)', 'Chest'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (plank hold with alternating hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 38, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } },
  muscles: { target: ['core', ...F7.both('hip_flexors')], synergist: F7.both('obliques', 'quads'), stabilizer: F7.both('ant_deltoid', 'pec', 'triceps', 'serratus', 'glute_max'), lengthened: [] },
  notes: { core: 'Rectus abdominis holds the plank and curls the pelvis slightly as the knee comes in (plank and mountain climber: Escamilla 2016).', hip_flexors_r: 'Drive the knee toward the chest (clinical opinion).', hip_flexors_l: 'Drive the knee toward the chest (clinical opinion).', serratus_r: 'Keep the shoulder blades wrapped on the hands (clinical opinion).', serratus_l: 'Keep the shoulder blades wrapped on the hands (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the knee comes in, in as the foot goes back.', cadence: 'About 1 s in, 1 s back per leg' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: '1-0-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Faster (mountain climber), then cross-body knee tucks' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.8, cue: 'Hands under the shoulders, arms straight, on the balls of the feet, body in one line.', w: 0.5 },
    { id: 'tuckR', label: 'Right knee in', end: 1.7, breath: 'exhale', cue: 'Lift the right foot and draw the knee in under the body toward the chest.', w: 1 },
    { id: 'holdR', label: 'Squeeze', end: 2.0, breath: 'hold', cue: 'Squeeze the abs; hips stay low, just above the shoulders.', w: 1 },
    { id: 'backR', label: 'Foot back', end: 2.9, breath: 'inhale', cue: 'Return the foot to the plank.', w: 0.5 },
    { id: 'tuckL', label: 'Left knee in', end: 3.8, breath: 'exhale', cue: 'Now the left knee in toward the chest.', w: 1 },
    { id: 'holdL', label: 'Squeeze', end: 4.1, breath: 'hold', cue: 'Squeeze the abs; hips level with the shoulders.', w: 1 },
    { id: 'backL', label: 'Foot back', end: 5.0, breath: 'inhale', cue: 'Foot back to the plank; keep alternating.', w: 0.5 },
  ],
  mistakes: [['Hips piking up high', 'Keep the hips level with the shoulders.'], ['Hips sagging', 'Brace the abs and squeeze the glutes.'], ['Shoulders drifting behind the hands', 'Keep the shoulders over the wrists.'], ['Rushing', 'Slow and controlled; pause with the knee in.']],
  kin: [['Hip flexion', 'Knee drawn in under the body to about 100-120 degrees of hip flexion (clinical opinion)', []], ['Knee', 'Folds to about 120-135 degrees so the foot clears the mat (clinical opinion)', []], ['Body line', 'Straight line from the head to the planted heel; the hips rise only slightly as the knee comes in (clinical opinion)', ['escamilla2016']], ['Support', 'Both hands and the other foot planted (clinical opinion)', []], ['Tempo', 'About 1 s in, a short squeeze, 1 s back per leg (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: plank on the fists or forearms.', 'Low-back pain: smaller knee drive and keep the core braced.'], modify: ['Hands on a bench (incline).'], regressions: ['Incline plank knee tuck on a bench.'], progressions: ['Mountain climber.', 'Cross-body knee tuck.'] },
  act: Object.assign({ core: [0.3, 0.55] }, F7.act2({ hip_flexors: [0.05, 0.45], obliques: [0.15, 0.3], quads: [0.05, 0.2], ant_deltoid: [0.25, 0.3], pec: [0.15, 0.2], triceps: [0.15, 0.2], serratus: [0.2, 0.25], glute_max: [0.1, 0.15] })),
  cite: ['escamilla2016'],
  props: [F27.MAT(10, 200)],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 1.7, label: 'Right knee drawn in toward the chest' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
});
const { makePush } = require('./families/push');
const FP = makePush({ handY: 0, handZ: 25, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const plank = FP.rep(46, { topElbow: 8, botChest: 11, T: { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 5.0 } }).poses.top;
const h0 = plank.ch.hip_r, k0 = plank.ch.knee_r.flex, a0 = plank.ch.ankle_r.dorsi;
const TOP = { flex: +(process.env.HF || 105), abd: 3, rot: 0, knee: +(process.env.KF || 140), dorsi: -25 };
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// hips rise a little as the knee comes in (as in a real knee tuck: the thigh must pass vertical under a 44 cm hip):
// root x / y / pitch and lumbar-thoracic flexion solved so both shoulders stay where they are (hands unchanged) and the
// hip joint rises by dy; the planted contacts are refitted (prone fitAll)
const P = require('./families/prone');
const W0p = L.fk(plank, FP.contacts), SH = { r: W0p.shoulder_r.p, l: W0p.shoulder_l.p }, HY = W0p.hip_r.p[1];
function lift(q0, dy) {
  if (dy < 0.05) return q0;
  const sol = L.solvePose(q0, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.spine_l5.flex', 'ch.spine_t12.flex'],
    [L.obj.at('shoulder_r', SH.r, 3), L.obj.at('shoulder_l', SH.l, 3), (W) => [(W.hip_r.p[1] - HY - dy) * 3], L.obj.reg('ch.spine_l5.flex', 0, 0.05), L.obj.reg('ch.spine_t12.flex', 0, 0.05)], { iters: 300 }).pose;
  for (const k of ['0', '1']) sol.root.pos[+k] = r1(sol.root.pos[+k]); sol.root.rot.pitch = r1(sol.root.rot.pitch);
  return P.fitAll(sol, FP.contacts);
}
const DY = +(process.env.DY || 10);
function draw(f) {
  const q0 = clone(plank), fk1 = sm(f / 0.55), ff = sm((f - 0.1) / 0.9);
  const q = lift(q0, DY * sm(f / 0.8));
  q.ch.hip_r = { flex: r1(h0.flex + (TOP.flex - h0.flex) * ff), abd: r1(h0.abd + (TOP.abd - h0.abd) * ff), rot: r1(h0.rot + (TOP.rot - h0.rot) * ff) };
  q.ch.knee_r = { flex: r1(k0 + (TOP.knee - k0) * fk1) }; q.ch.ankle_r = { dorsi: r1(a0 + (TOP.dorsi - a0) * fk1) };
  q.ik.leg_r.weight = f > 0 ? 0 : 1;
  return q;
}
const R = { peel: draw(0.05), d1: draw(0.25), d2: draw(0.5), d3: draw(0.75), top: draw(1), hold: draw(1.02), near: draw(0.03) };
const poses = { plank };
for (const [n, p] of Object.entries(R)) { poses[`${n}R`] = p; poses[`${n}L`] = F39.mirrorPose(p); }
const seq = (s, a, h, b) => [[`peel${s}`, a, 0.1], [`d1${s}`, a, 0.35], [`d2${s}`, a, 0.6], [`d3${s}`, a, 0.8], [`top${s}`, a, 1], [`hold${s}`, h, 0.5], [`top${s}`, h, 1], [`d3${s}`, b, 0.2], [`d2${s}`, b, 0.45], [`d1${s}`, b, 0.7], [`near${s}`, b, 0.92], ['plank', b, 1]];
const keyframes = F27.kf(meta, [['plank', 'setup', 0], ['plank', 'setup', 1], ...seq('R', 'tuckR', 'holdR', 'backR'), ...seq('L', 'tuckL', 'holdL', 'backL'), ['plank', 'end']]);
X.wrapPoses(poses);
const ex = H.module_(meta, FP.contacts, poses, keyframes); ex.props = [F27.MAT(10, 200)];
let legMin = 1e9;
const G20 = require('./families/b6-20');
const gap = G20.shapeGap(L.fk(poses.holdR, FP.contacts), ['thigh_r', 'quad_r', 'shank_r', 'calf_r', 'foot_r'], ['chest', 'ribcage', 'abdomen', 'forearm_r', 'upperarm_r', 'forearm_l', 'upperarm_l', 'shank_l', 'calf_l', 'thigh_l', 'quad_l', 'pecs_r']);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999 && pz.ch[`knee_${s}`].flex > k0 + 10) legMin = Math.min(legMin, ...[`foot_${s}`, `shank_${s}`, `calf_${s}`].map((x) => H.bottomOf(W, x))); } });
const W0 = L.fk(plank, FP.contacts), Wt = L.fk(poses.topR, FP.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `${F27.dg(h0.flex)} (plank)`); set('Hip flexion', 'peak', `${F27.dg(TOP.flex)}; knee ${r1(V.len(V.sub(Wt.knee_r.p, Wt.spine_t12.p)))} cm from the lower chest`);
set('Knee', 'setup', F27.dg(k0)); set('Knee', 'peak', `${F27.dg(TOP.knee)}, foot ${r1(H.bottomOf(Wt, 'foot_r'))} cm off the mat`);
set('Body line', 'setup', `${F27.dg(require('./families/b6-18').bodyLine(W0))} off straight`); set('Body line', 'peak', `Hips rise ${DY} cm as the knee comes in (shoulders stay over the hands)`);
set('Support', 'setup', 'Both hands and feet planted'); set('Support', 'peak', 'Hands and the other foot planted');
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '0.9 s in, 0.3 s squeeze, 0.9 s back per leg');
const m = X.fitMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} legMin ${r1(legMin)} gap ${JSON.stringify(gap)} m ${r1(m)}`);
F27.finish(ex, ID, rep, [[legMin > 0.5, `moving leg near the floor ${r1(legMin)}`], [gap.d > -1, `leg into the body ${JSON.stringify(gap)}`]]);
