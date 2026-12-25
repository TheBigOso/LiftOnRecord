// Deep Frog Squat: a wide stance
// (ankle centres 60 cm apart) with the toes turned out about 32 degrees, palms pressed together in front of the sternum
// (prayer hands; the arm solve puts the wrists a few cm either side of the midline in the upper-trunk frame, elbows down
// and out). Sit straight down between the heels into a deep squat (knee about 120 degrees) with a fairly upright trunk, the
// knees tracking out over the toes and the elbows ending inside the knees; pause, stand. Both feet planted. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const F = require('./families/squat');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('deep-frog-squat');
const ENV = (k, d) => +(process.env[k] ?? d);
const STANCE = ENV('ST', 27), TOE = ENV('TOE', 26);
// prayer hands: right wrist in front of the sternum (upper-trunk frame: x forward, y up), left mirrored
function prayer(p) {
  const W = L.fk(p), T = W.spine_t6;
  const tgt = V.add(T.p, Q.rot(T.q, [ENV('HX', 24), ENV('HY', 10), 4.5]));
  const q = L.armToTarget(p, tgt, { wrist: { pron: 10, flex: -55, dev: 0 }, axial: ENV('AX', -20), axialW: 0.02, guess: [ENV('G0', 40), ENV('G1', 35), ENV('AX', -20)] });
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  q.ch.sc_r = { protract: 6, elevate: 0 }; q.ch.sc_l = { protract: 6, elevate: 0 };
  return q;
}
const { ex, report: r, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: ENV('KB', 120), pitchBottom: ENV('PB', -22), backBottom: ENV('BB', -14), kneeOut: 3,
  spine: { l5: -3, t12: -1, t6: 0 }, armsFn: prayer, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: K.kfAt(meta, [['setup', 0, 'stand'], ['setup', 1, 'stand'], ['lower', 0.25, 'l25'], ['lower', 0.5, 'l50'], ['lower', 0.75, 'l75'], ['lower', 1, 'bottom'], ['bottom', 0.5, 'bottomSettle'], ['bottom', 1, 'bottom'], ['rise', 0.45, 'rise50'], ['rise', 1, 'stand']]),
}, meta);
K.wrapAll(poses);
const Wb = L.fk(poses.bottom, ex.contacts);
const elbowIn = r1(Wb.knee_r.p[2] - Wb.elbow_r.p[2]);
K.kinFill(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(r.Wt, 'r'))}°`, `≈${r.knee[1]}°`], 'Hip flexion': [`≈${Math.round(r.hipTop)}°`, `≈${Math.round(r.hipBottom)}° (joint channel), hips turned out`],
  'Trunk inclination': [`≈${Math.round(r.trunkTop)}°`, `≈${Math.round(r.trunkBottom)}° forward`], Stance: [`${2 * STANCE} cm between ankle centres, toes out ${TOE}°`, `Elbows ${elbowIn} cm inside the knees at the bottom`], Tempo: ['Stand 0.8 s', '2 s down, 0.5 s pause, 1.5 s up'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = [];
if (r.floor < -0.5) fails.push(`below the floor ${JSON.stringify(r.floorAt)}`);
if (r.hipBottom > 139.5) fails.push(`hip flexion ${r.hipBottom}`);
delete r.Wb; delete r.Wt;
console.log(`Deep Frog Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)} elbowInsideKnee ${elbowIn} arm ${JSON.stringify([poses.bottom.ch.shoulder_r, poses.bottom.ch.elbow_r])} wristGap ${r1(2 * Wb.wrist_r.p[2])}`);
K.report('deep-frog-squat', fails);
