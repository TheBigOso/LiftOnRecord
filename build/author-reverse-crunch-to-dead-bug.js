// Reverse Crunch to Dead Bug:
// supine on a mat in tabletop (hips and knees 90 degrees), arms straight up over the shoulders. Reverse crunch:
// the pelvis curls up off the mat, knees toward the chest, then rolls back down (root and lower spine solved so the T6
// segment keeps its place, as author-reverse-crunch.js). Dead bug: the right arm reaches overhead while the left leg
// straightens toward the floor, return; then the same with the other side after a second reverse crunch (dead bug keys as
// author-dead-bug.js, core-b). No planted contacts. Bilateral.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-b');
const meta = require('./families/b8-25').spec({
  id: 'reverse-crunch-to-dead-bug', name: 'Reverse Crunch to Dead Bug', url: '', bodyPart: 'Waist',
  aliases: ['Reverse crunch and dead bug combo', 'Tabletop reverse crunch to dead bug', 'Dead bug with reverse crunch'], secondary: ['Hips'], difficulty: 'Intermediate',
  mechanics: 'Compound (posterior pelvic tilt with hip flexion, then contralateral limb extension)',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors*'], stabilizer: ['ant_deltoid*', 'serratus*', 'quads*'] },
  notes: { core: 'Curls the pelvis up in the reverse crunch and keeps the low back flat in the dead bug (Escamilla et al. 2006).', obliques: 'Hold the trunk still as one arm and the opposite leg reach.', hip_flexors: 'Hold the tabletop and lower the leg under control.', ant_deltoid: 'Holds the arms up and reaches overhead.' },
  breathing: ['Breathe out as the knees curl in and as the arm and leg reach; breathe in on each return.', 'About 1 s curl, 1 s down, 1.2 s reach, 1.2 s back'],
  rx: ['2-3', '6-8 rounds', 'Controlled', '2-4 times a week', 'Slower reaches, then hold a light ball overhead'],
  phases: [
    ['setup', 'Tabletop', 0, 0.8, 'natural', 0.3, 'Lie on your back, arms straight up over the shoulders, hips and knees bent to 90 degrees, low back flat.'],
    ['crunchA', 'Reverse crunch', 0.8, 1.8, 'exhale', 0.9, 'Curl the hips off the mat, drawing the knees toward the chest.'],
    ['downA', 'Back to tabletop', 1.8, 2.8, 'inhale', 0.5, 'Roll the pelvis down slowly to tabletop.'],
    ['reachA', 'Dead bug', 2.8, 4.0, 'exhale', 0.8, 'Reach the right arm overhead and straighten the left leg toward the floor; the low back stays flat.'],
    ['returnA', 'Return', 4.0, 5.2, 'inhale', 0.4, 'Bring them back to tabletop.'],
    ['crunchB', 'Reverse crunch', 5.2, 6.2, 'exhale', 0.9, 'Curl the hips up again.'],
    ['downB', 'Back to tabletop', 6.2, 7.2, 'inhale', 0.5, 'Roll down slowly.'],
    ['reachB', 'Dead bug, other side', 7.2, 8.4, 'exhale', 0.8, 'Left arm overhead, right leg long.'],
    ['returnB', 'Return', 8.4, 9.6, 'inhale', 0.4, 'Back to tabletop.'],
    ['reset', 'Reset', 9.6, 10.0, 'natural', 0.3, 'Tabletop, low back flat.'],
  ],
  mistakes: [['Swinging the legs to lift the hips', 'Curl the pelvis with the abs; small range is fine.'], ['Low back arching in the dead bug', 'Only lower the leg as far as the back stays flat.'], ['Rushing', 'Pause briefly in each position.'], ['Shrugging the arms', 'Reach from the shoulder blades, neck relaxed.']],
  kin: [['Pelvic curl', 'Pelvis curls off the mat in the reverse crunch (clinical opinion)'], ['Tabletop hips and knees', 'Hips and knees about 90 degrees (clinical opinion)'], ['Lowered leg', 'Leg long, heel just above the mat (clinical opinion)'], ['Reaching arm', 'Arm overhead beside the ear (clinical opinion)'], ['Tempo', 'Controlled, about 10 s per round (Escamilla et al. 2006 for the abdominal loading)', ['escamilla2006']]],
  sources: ['escamilla2006', 'mcgill1998'],
  safety: { cautions: ['Low back pain: keep the reverse crunch small.'], modify: ['Heel taps instead of full leg reaches.'], regressions: ['Reverse crunch only.', 'Dead bug legs only.'], progressions: ['Slower tempo.', 'Hold a light medicine ball overhead.'] },
  planted: [], measure: 'hipFlexion', camera: 'side',
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
});


/* ---------------- Lying base: flat low back, head on the mat ---------------- */
let base = C.lie({ kneeFlex: 90, spine: { l5: 3, t12: 2, t6: 4 }, pitch: 93 });
base = C.headDown(base, 0.2);
const P = base.root.rot.pitch;

// Arms straight up: wrist directly above the shoulder (world vertical), palms facing each other.
function armUp(pose, s, elbow = 4) {
  const p = clone(pose);
  p.ch[`elbow_${s}`] = { flex: elbow }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
  p.ch[`shoulder_${s}`] = { plane: 90, elev: 90, axial: 0 };
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(W[`wrist_${s}`].p[0] - W[`shoulder_${s}`].p[0]) * 2]]).pose;
}
// Arm overhead, beside the ear, the hand hovering `hover` cm above the mat.
function armOver(pose, s, hover = 4) {
  const p = clone(pose);
  p.ch[`elbow_${s}`] = { flex: 6 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
  p.ch[`shoulder_${s}`] = { plane: 90, elev: 160, axial: 0 };
  const ids = (s === 'r' ? C.ARM_R : C.ARM_L);
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
// Tabletop leg: thigh vertical, shin level.
function legTable(pose, s) {
  const p = clone(pose);
  p.ch[`hip_${s}`] = { flex: 90, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 90 }; p.ch[`ankle_${s}`] = { dorsi: -12 };
  return L.solvePose(p, [`ch.hip_${s}.flex`, `ch.knee_${s}.flex`], [(W) => [(W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) * 2, (W[`ankle_${s}`].p[1] - W[`knee_${s}`].p[1]) * 2]]).pose;
}
// Lowered leg: knee almost straight, heel hovering `hover` cm above the mat.
function legLow(pose, s, hover = 9, knee = 6) {
  const p = clone(pose);
  p.ch[`hip_${s}`] = { flex: 20, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi: -18 };
  const ids = (s === 'r' ? C.LEG_R : C.LEG_L).filter((id) => !/thigh|quad/.test(id));
  return L.solvePose(p, [`ch.hip_${s}.flex`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
let top = armUp(armUp(legTable(legTable(base, 'r'), 'l'), 'r'), 'l');
// Reach A: right arm overhead, left leg long. Hold: a touch further (exhale).
const reachA = armOver(legLow(top, 'l', 9), 'r', 4);
const holdA = armOver(legLow(top, 'l', 7.5, 4), 'r', 3);
// reverse crunch: posterior pelvic curl c with T6 fixed (position and orientation); thighs drawn in by dh, knees a bit more bent
const W00 = L.fk(top), T6 = W00.spine_t6.p, T6F = Q.rot(W00.spine_t6.q, [0, 1, 0]);
function curl(c, dh, dk) {
  const p = clone(top); p.root.rot = Object.assign({}, p.root.rot, { pitch: r1(P + c) });
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.spine_l5.flex', 'ch.spine_t12.flex'], [
    (W) => V.sub(W.spine_t6.p, T6).map((v) => v * 4), (W) => V.sub(Q.rot(W.spine_t6.q, [0, 1, 0]), T6F).map((v) => v * 40),
    (W, q) => [((q.ch.spine_l5.flex - top.ch.spine_l5.flex) - 2 * (q.ch.spine_t12.flex - top.ch.spine_t12.flex)) * 0.05]], { iters: 400 });
  const q = s.pose;
  for (const sd of ['r', 'l']) { q.ch[`hip_${sd}`] = { flex: r1(top.ch[`hip_${sd}`].flex + dh), abd: 0, rot: 0 }; q.ch[`knee_${sd}`] = { flex: r1(top.ch[`knee_${sd}`].flex + dk) }; }
  return q;
}
const CURL = +(process.env.CURL ?? 30);
const poses = { top, c1: curl(CURL * 0.45, 18, 4), crunch: curl(CURL, 38, 8), crunchHold: curl(CURL + 1, 39, 8), d1: curl(CURL * 0.5, 20, 4), d2: curl(CURL * 0.15, 6, 1), reachA, holdA, reachB: C.mirror(reachA), holdB: C.mirror(holdA) };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), at = (id, f) => +(ph[id].start + (ph[id].end - ph[id].start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'top' }];
for (const s of ['A', 'B']) keyframes.push({ t: at(`crunch${s}`, 0), pose: 'top' }, { t: at(`crunch${s}`, 0.45), pose: 'c1' }, { t: at(`crunch${s}`, 0.85), pose: 'crunch' }, { t: at(`downA`, 0) - ph.downA.start + ph[`down${s}`].start + 0.0, pose: 'crunchHold' },
  { t: at(`down${s}`, 0.4), pose: 'd1' }, { t: at(`down${s}`, 0.8), pose: 'd2' }, { t: at(`down${s}`, 1), pose: 'top' }, { t: at(`reach${s}`, 0.75), pose: `reach${s}` }, { t: at(`reach${s}`, 1), pose: `hold${s}` }, { t: at(`return${s}`, 1), pose: 'top' });
keyframes.push({ t: meta.timeline.duration, pose: 'top' });
const ex = C.moduleOf(meta, poses, keyframes, []);
ex.props = clone(meta.props);
require('./families/b6-14').fitMeasure(ex, 'hipFlexion', 3);

const rep = C.scan(ex, {});
const Wt = L.fk(top), Wh = L.fk(holdA), Wr = L.fk(reachA), Wc = L.fk(poses.crunch);
const lift = (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'), C.bottomOf(W, 'pelvis'));
const heel = (W, s) => Math.min(C.bottomOf(W, `foot_${s}`), C.bottomOf(W, `calf_${s}`), C.bottomOf(W, `shank_${s}`));
const hand = (W, s) => Math.min(...(s === 'r' ? C.ARM_R : C.ARM_L).map((id) => C.bottomOf(W, id)));
Object.assign(rep, { pitch: P, spine: [base.ch.spine_l5.flex, base.ch.spine_t12.flex, base.ch.spine_t6.flex], tabletop: { hip: top.ch.hip_r.flex, knee: r1(C.kneeOf(Wt, 'r')), shoulder: top.ch.shoulder_r.elev },
  reach: { hip: reachA.ch.hip_l.flex, knee: r1(C.kneeOf(Wr, 'l')), heel: r1(heel(Wr, 'l')), shoulder: reachA.ch.shoulder_r.elev, hand: r1(hand(Wr, 'r')) },
  hold: { hip: holdA.ch.hip_l.flex, heel: r1(heel(Wh, 'l')), shoulder: holdA.ch.shoulder_r.elev, hand: r1(hand(Wh, 'r')) }, measure: ex.checks.measure });
const thighW = (W, s) => Math.atan2(W[`knee_${s}`].p[1] - W[`hip_${s}`].p[1], W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) / R.DEG;
C.setKin(ex, 'Tabletop', `Hip ${C.deg(top.ch.hip_r.flex)} (thigh ${C.deg(thighW(Wt, 'r'))} from the floor), knee ${C.deg(C.kneeOf(Wt, 'r'))}`, 'The other leg stays in tabletop');
C.setKin(ex, 'Lowered leg', 'Tabletop', `Hip ${C.deg(holdA.ch.hip_l.flex)}, knee ${C.deg(C.kneeOf(Wh, 'l'))}, heel ${Math.round(heel(Wh, 'l'))} cm above the mat`);
C.setKin(ex, 'Reaching arm', `Shoulder flexion ${C.deg(top.ch.shoulder_r.elev)} (arm vertical)`, `${C.deg(holdA.ch.shoulder_r.elev)} overhead, hand ${Math.round(hand(Wh, 'r'))} cm above the mat`);
C.setKin(ex, 'Pelvic curl', `Pelvis on the mat (${r1(lift(Wt))} cm)`, `${CURL}° curl, buttocks ${r1(lift(Wc))} cm off the mat, hips ${C.deg(poses.crunch.ch.hip_r.flex)}`);
C.setKin(ex, 'Tempo', 'Tabletop 0.8 s', '1 s curl, 1 s down, 1.2 s reach, 1.2 s back, per side; 10 s loop');
C.finish(ex, rep, 'Reverse Crunch to Dead Bug');
if (lift(Wc) < 2) { console.error('FAIL: pelvis barely leaves the mat'); process.exitCode = 1; }
