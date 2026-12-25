// Dumbbell Lying Pronation on Floor:
// lying on the back on the mat, knees bent and feet flat (planted leg contacts). The right upper arm rests on the
// floor beside the trunk, a little out from the body, with the elbow bent so the forearm points straight up; a dumbbell in
// the hand (handle grip). From supinated (palm toward the head) the forearm turns about its own axis to pronated (palm
// toward the feet), pauses, and turns back; the elbow and upper arm stay still on the floor. Authored on the right (the
// player mirrors). Lying base from b4-floorpush lieFloor; the arm is solved once (b3-shoulders solveArm) and only the
// wrist pronation channel changes between keys.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const FP = require('./families/b4-floorpush');
const S3 = require('./families/b3-shoulders');
const meta = require('./meta/dumbbell-lying-pronation-on-floor.json');

const { base: b0, contacts } = FP.lieFloor();
const W0 = L.fk(b0, contacts), S = W0.shoulder_r.p;
const u = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), z = [0, 0, 1];
const ABD = +(process.env.ABD ?? 28) * Math.PI / 180;
const dUA = V.norm(V.add(V.scale(u, -Math.cos(ABD)), V.scale(z, Math.sin(ABD))));
const armLow = (W) => Math.min(...['upperarm_r', 'biceps_r', 'triceps_r', 'deltoid_r'].filter((id) => L.rig.shapes.some((s) => s.id === id)).map((id) => FP.bottomOf ? FP.bottomOf(W, id) : require('./families/prone').bottomOf(W, id)));
const solveAt = (ey, palm, guess) => {
  const E0 = V.add(S, V.scale(dUA, L.UA)); const E = [E0[0], ey, E0[2]];
  const Wt = V.add(E, [0, L.FA, 0]);
  return S3.solveArm(clone(b0), { wrist: Wt, elbow: E, wElbow: 2, palm, wPalm: 4, guess });
};
// elbow height so the back of the upper arm rests just on the floor
let ey = 8, q0 = null;
{ let lo = 2, hi = 16; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; const q = solveAt(m, u, { plane: 0, elev: 20, axial: 60, flex: 90, pron: 20 }); const lw = armLow(L.fk(q, contacts)); if (lw < 0.4) lo = m; else hi = m; } ey = r1(hi); }
const TH = [20, 60, 100, 140, 165];
const palmAt = (th) => { const a = th * Math.PI / 180; return V.norm(V.add(V.scale(u, Math.cos(a)), V.scale(z, -Math.sin(a)))); };
q0 = solveAt(ey, palmAt(TH[0]), { plane: 0, elev: 20, axial: 60, flex: 90, pron: 20 });
const err0 = q0.__err; delete q0.__err;
// keys: same shoulder / elbow channels, wrist pronation solved per key for the palm direction (b3-shoulders solveArm with the
// arm channels held)
const poses = {}; let g = S3.armGuess(q0);
TH.forEach((th, i) => {
  const q = S3.solveArm(clone(q0), { wrist: L.fk(q0, contacts).wrist_r.p, elbow: L.fk(q0, contacts).elbow_r.p, wElbow: 3, palm: palmAt(th), wPalm: 4, guess: g });
  delete q.__err; g = S3.armGuess(q);
  const k = clone(q0); k.ch.wrist_r = clone(q.ch.wrist_r); poses[`k${i}`] = k;
});
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration, N = TH.length - 1;
const kf = [{ t: 0, pose: 'k0' }, { t: ph.turn.start, pose: 'k0' }];
for (let i = 1; i <= N; i++) kf.push({ t: +(ph.turn.start + (ph.turn.end - ph.turn.start) * i / N).toFixed(3), pose: `k${i}` });
kf.push({ t: ph.hold.end, pose: `k${N}` });
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(ph.return.start + (ph.return.end - ph.return.start) * (N - i) / N).toFixed(3), pose: `k${i}` });
kf.push({ t: D, pose: 'k0' });
const ex = H.module_(meta, contacts, poses, kf);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0] + (W0.neck_c7.p[0] - W0.pelvis.p[0]) * 0.3), 0, 0], size: [190, 1, 70] }, { id: 'dbR', kind: 'dumbbell', size: [28, 11, 11], attach: { joint: 'wrist_r', grip: 'handle' } }];
const rep = require('./families/b4-shoulders2').scan(ex, { sides: ['r'] });
const set = H.setKin(ex), Wa = L.fk(poses.k0, contacts), Wb = L.fk(poses[`k${N}`], contacts);
const el = 180 - V.angle(V.sub(Wa.shoulder_r.p, Wa.elbow_r.p), V.sub(Wa.wrist_r.p, Wa.elbow_r.p));
set('Forearm rotation', 'setup', `Supinated: palm toward the head (pron ${poses.k0.ch.wrist_r.pron})`); set('Forearm rotation', 'peak', `Pronated: palm toward the feet (pron ${poses[`k${N}`].ch.wrist_r.pron}), ${r1(poses[`k${N}`].ch.wrist_r.pron - poses.k0.ch.wrist_r.pron)}° of turn`);
set('Forearm support', 'setup', `Upper arm on the floor ${Math.round(ABD * 180 / Math.PI)}° out from the trunk (arm ${r1(armLow(Wa))} cm off the floor)`); set('Forearm support', 'peak', 'Unchanged; forearm vertical');
set('Elbow', 'setup', `≈${Math.round(el)}° flexion`); set('Elbow', 'peak', 'Unchanged');
set('Tempo', 'setup', `Hold ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.turn.end - ph.turn.start)} s turn, ${r1(ph.hold.end - ph.hold.start)} s hold, ${r1(ph.return.end - ph.return.start)} s back`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err0)} ey ${ey} pron ${TH.map((t, i) => poses[`k${i}`].ch.wrist_r.pron)}\n  ${JSON.stringify(rep)}`);
S3.gate(meta.exercise.id, rep);
if ((err0 || 0) > 1.5) { console.error('FAIL: arm solve'); process.exitCode = 1; }
