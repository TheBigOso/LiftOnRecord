// Dumbbell Seated Reverse Arnold Press: seated on the adjustable
// bench (back pad 85 degrees, back on the pad, feet planted), as the Arnold press author. The Arnold rotation runs the other
// way: start with the dumbbells at shoulder height, elbows out to the sides under the wrists and the palms facing forward;
// press up while the elbows travel forward and the palms turn through facing each other to facing back toward you, and
// finish with the arms nearly straight overhead, slightly in front of the head; reverse it on the way down. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-seated-reverse-arnold-press.json');
const ID = meta.exercise.id;

const base = F.seated({ angle: 85 });
const ss = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const P0 = +(process.env.P0 || 22), P1 = +(process.env.P1 || 72), EL0 = 84, EL1 = 152;
function targets(f, Sh) {
  const plane = P0 + (P1 - P0) * ss(f / 0.85), elev = EL0 + (EL1 - EL0) * f;
  const dir = B.dirOf(plane, elev);
  const e = V.add(Sh, V.scale(dir, L.UA)), wLow = V.add(e, [0, L.FA, 0]);
  const reach = L.reach(14), wTop = V.add(Sh, [6, Math.sqrt(reach * reach - 36 - 4), -2]);
  const k = ss((f - 0.35) / 0.65), wrist = V.add(V.scale(wLow, 1 - k), V.scale(wTop, k));
  const th = Math.PI * ss(f / 0.9) * 0.92; // palm: forward (+X) -> facing in (-Z) -> back toward you (-X)
  return { wrist, hint: dir, palm: [Math.cos(th), 0, -Math.sin(th)] };
}
const N = 6, poses = {}, err = {};
let g = { plane: P0, elev: EL0, axial: -60, flex: 95, pron: 90 };
for (let i = 0; i <= N; i++) {
  const f = i / N, p = clone(base.pose);
  p.ch.sc_r = { protract: r1(2 + 6 * f), elevate: r1(12 * f * f) };
  const Sh = L.fk(p).shoulder_r.p, tg = targets(f, Sh), elbow = F.elbowFor(Sh, tg.wrist, tg.hint);
  const q = F.solveArm(p, { wrist: tg.wrist, elbow, palm: tg.palm, wPalm: 4, wristFlex: -5, guess: g });
  err[`k${i}`] = q.__err; g = F.armGuess(q); poses[`k${i}`] = F.mirrorArm(q);
}
const ex = H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
ex.props = [base.bench.prop, B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
const planeDeg = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / B.D2R; };
B.kin(ex, {
  'Forearm rotation': [`Palms forward (wrist pron ${poses.k0.ch.wrist_r.pron}°, shoulder axial ${poses.k0.ch.shoulder_r.axial}°)`, `Palms facing back toward you (pron ${poses[`k${N}`].ch.wrist_r.pron}°, axial ${poses[`k${N}`].ch.shoulder_r.axial}°)`],
  'Shoulder elevation': [`${B.deg(B.humElev(W0))} (elbows at shoulder height)`, B.deg(B.humElev(W1))],
  'Plane of elevation': [`Elbows ${B.deg(planeDeg(W0))} in front of the frontal plane (out to the sides)`, `${B.deg(planeDeg(W1))} (in front of the body)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Tempo: ['Pause 0.6 s at the shoulders', '1.8 s up with the turn, 0.4 s at the top, 2.4 s down'],
});
B.fitMeasure(ex);
const box = { center: base.bench.prop.center, size: base.bench.prop.size };
const rep = F.scan(ex, { pad: base.bench, box });
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], boxes: [box], extra: [rep.clear.d < -0.3 && `F.scan clearance ${JSON.stringify(rep.clear)}`], log: { err, backGap: rep.backGap } });
