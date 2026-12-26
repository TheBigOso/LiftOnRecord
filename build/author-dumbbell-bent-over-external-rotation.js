// Dumbbell Bent Over External Rotation:
// feet hip width and planted, soft knees, hip hinge with a flat back
// until the trunk is nearly level (about 20 degrees above), left hand braced on the left thigh. The right upper arm is held
// straight out to the side at about 90 degrees from the trunk (elbow about level with the shoulder), elbow bent 90 degrees,
// the forearm hanging straight down with the dumbbell (overhand, palm toward the feet). Keeping the elbow still, the
// forearm turns about the upper arm (humeral external rotation) until it points forward toward the head, about level with
// the back (palm toward the floor); pause; lower slowly. Hinge from the b3 back family (B.hinge) with the left-hand thigh
// brace of author-barbell-one-arm-bent-over-row.js; the arm uses b3-shoulders solveArm on an arc about the upper arm, like
// author-dumbbell-standing-external-rotation.js. Authored right arm (b7-12).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const K = require('./families/b4-shoulders3');
const meta = require('./meta/dumbbell-bent-over-external-rotation.json');

const FAM = makeFamily({ toe: 8, half: 14 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = +(process.env.P ?? -72), KNEE = 22;
function braceLeft(p) {
  const W = L.fk(p, FAM.contacts), Hp = W.hip_l.p, Kn = W.knee_l.p, dir = V.norm(V.sub(Kn, Hp));
  const up = V.norm(V.sub([0, 1, 0], V.scale(dir, dir[1])));
  const spot = V.add(V.lerp(Hp, Kn, +(process.env.HK ?? 0.72)), V.scale(up, +(process.env.HU ?? 8.5)));
  const tgt = [spot[0], spot[1], -spot[2]], palm = V.scale([up[0], up[1], -up[2]], -1), thumb = V.norm(V.cross(palm, [dir[0], dir[1], -dir[2]]));
  const SCL = { protract: 8, elevate: 2 }, pm = clone(p); pm.ch.sc_r = clone(SCL);
  const q = B.holdArm(pm, tgt, { palm, axis: V.scale(thumb, -1), dirW: 0.6, minElev: 2, guesses: [[60, 50, 0, 15, 0], [80, 60, 20, 20, 30], [40, 40, -20, 10, -30], [0, 20, 0, 15, 90], [20, 25, 0, 20, 0], [-20, 20, 30, 30, 160], [10, 30, 60, 20, -90]] });
  const out = clone(p);
  for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  out.ch.sc_l = clone(SCL);
  out.__brace = +V.len(V.sub(L.fk(out, FAM.contacts).wrist_l.p, spot)).toFixed(2);
  return out;
}
let braceErr = 0;
const base = B.hinge(FAM, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -3, t12: 0, t6: 1 }, sc: { protract: 0, elevate: 0 }, kg: 4, midfoot: 5,
  arms: (p) => { const q = braceLeft(p); braceErr = q.__brace; delete q.__brace; return q; } }).pose;
delete base.__brace;
const P0 = clone(base);
P0.ch.sc_r = { protract: -4, elevate: 0 };
const D2R = Math.PI / 180;
const W0 = L.fk(P0, FAM.contacts), S = W0.shoulder_r.p;
const u = V.norm([0, -0.08, 1]);                                     // upper arm straight out to the side, a touch below level
const E = V.add(S, V.scale(u, L.UA - 0.05));
const upP = V.norm(V.sub([0, 1, 0], V.scale(u, u[1])));             // up, perpendicular to the upper arm
const h = V.norm(V.cross(upP, u));                                   // forward (toward the head), perpendicular to the upper arm
const ROT = [0, 22, 45, 68, +(process.env.ROT ?? 85)];
const poses = {}, err = {};
let g = { plane: 10, elev: 90, axial: -60, flex: 90, pron: 0 };
for (const guess of [g, { plane: 0, elev: 85, axial: -80, flex: 90, pron: 90 }, { plane: 20, elev: 95, axial: -40, flex: 90, pron: -60 }]) {
  const q = F.solveArm(P0, { wrist: V.add(E, V.scale(upP, -(L.FA - 0.3))), elbow: E, palm: V.scale(h, -1), wPalm: 5, guess });
  if (!err.best || q.__err.cost < err.best) { err.best = q.__err.cost; g = F.armGuess(q); }
}
delete err.best;
ROT.forEach((phi, i) => {
  const c = Math.cos(phi * D2R), s = Math.sin(phi * D2R);
  const d = V.add(V.scale(upP, -c), V.scale(h, s)), palm = V.add(V.scale(h, -c), V.scale(upP, -s));
  const Wt = V.add(E, V.scale(d, L.FA - 0.3));
  const q = F.solveArm(P0, { wrist: Wt, elbow: E, palm, wPalm: 5, guess: g });
  err[`r${i}`] = q.__err; delete q.__err; g = F.armGuess(q); poses[`r${i}`] = B.wrapPose(q);
});
const up = K.easeTimes([0.25, 0.5, 0.75, 1], 0.6, 2.4), down = K.easeTimes([0.25, 0.5, 0.75, 1], 2.9, 5.0);
const keyframes = [{ t: 0, pose: 'r0' }, { t: 0.6, pose: 'r0' }, ...up.map((t, i) => ({ t, pose: `r${i + 1}` })), { t: 2.9, pose: 'r4' }, ...down.map((t, i) => ({ t, pose: `r${3 - i}` })), { t: 5.6, pose: 'r0' }];
const ex = H.module_(meta, FAM.contacts, poses, keyframes);
ex.props = [B.heldProp('r', 'handle', [32, 12, 12])];
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 5), max: Math.ceil(tf + 5) };
const rep = K.scanHeld(ex, [{ side: 'r', grip: 'handle' }]);
F.gate('dumbbell-bent-over-external-rotation', rep);
const Wb = L.fk(poses.r0, FAM.contacts), Wt = L.fk(poses.r4, FAM.contacts);
const foreDeg = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, -1, 0]));
const set = H.setKin(ex);
set('Shoulder abduction', 'setup', `Upper arm ≈${Math.round(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), V.sub(Wb.pelvis.p, Wb.neck_c7.p)))}° from the trunk, out to the side (trunk ≈${Math.round(90 - tf)}° above level)`); set('Shoulder abduction', 'peak', 'Held');
set('External rotation', 'setup', `Forearm hanging straight down (${foreDeg(Wb)}° from vertical)`); set('External rotation', 'peak', `Forearm ${foreDeg(Wt)}° from vertical, pointing toward the head; elbow moves ${V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)).toFixed(1)} cm`);
set('Elbow flexion', 'setup', `≈${Math.round(K.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(K.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.6 s, forearm hanging'); set('Tempo', 'peak', '1.8 s up, 0.5 s at the top, 2.1 s down');
console.log(`Dumbbell Bent Over External Rotation: wrote ${L.write(ex)}\n  trunk ${r1(90 - tf)} above level, brace ${braceErr}\n  ${JSON.stringify({ err, ...rep })}`);
if (braceErr > 1.5) { console.error('FAIL: left hand off the thigh'); process.exitCode = 1; }
if (Object.values(err).some((e) => e.wrist > 1.5 || e.elbow > 1.5)) { console.error('FAIL: arm off its targets'); process.exitCode = 1; }
