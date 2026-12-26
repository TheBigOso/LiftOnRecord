// Medicine Ball Single Leg Balance Throw: standing on the left
// leg (planted, soft knee) with the right knee lifted in front (hip and knee bent), a 24 cm medicine ball held in both hands
// at the chest, elbows down. Push the ball out explosively in a chest pass to arm's length (the release point is drawn; the
// ball stays between the hands), hold the follow-through, bring it back to the chest, keeping the balance on one leg.
// One-leg stance from build/families/b7-16.js standLegY (stance on the left leg; authoredSide right = the lifted leg); each
// arm solved onto the ball (b7-16 armsBall, swingC); gear: medicine ball (gear-g3attach medBall).
const L = require('./lib');
const { V, r1, clone } = L;
const B7 = require('./families/b7-16');
const { H, G } = B7;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('medicine-ball-single-leg-balance-throw');
const ID = meta.exercise.id, BALL = 24, WIDTH = BALL + 3;

const SL = (o) => B7.standLegY({ hinge: o.hinge, kneeL: o.kneeL, shiftZ: -4, leg: () => ({ hip: { flex: o.hipR, abd: 0, rot: 0 }, knee: o.kneeR, ankle: -15 }) });
const S0 = SL({ hinge: 2, kneeL: 8, hipR: 55, kneeR: 75 });
const K = {
  chest: { hinge: 2, kneeL: 8, hipR: 55, kneeR: 75, ang: 72, reach: 30, prot: 0, elev: 2 },
  load: { hinge: 3, kneeL: 11, hipR: 55, kneeR: 75, ang: 70, reach: 26, prot: -2, elev: 2 },
  release: { hinge: 6, kneeL: 9, hipR: 50, kneeR: 75, ang: 86, reach: 58, prot: 10, elev: 4 },
};
let g = { plane: 60, elev: 40, axial: 0, elbow: 110, pron: 0, flex: 0, dev: 0 };
function poseFn(o) {
  let b = SL(o).poseAt(0); b.ch.sc_r = { protract: r1(o.prot), elevate: r1(o.elev) }; b.ch.sc_l = clone(b.ch.sc_r);
  const C = B7.swingC(b, o.ang, o.reach);
  const a = B7.armsBall(b, C, WIDTH, { side: [0, 0, 1], gR: g }); g = B7.gOf(a, 'r'); return a;
}
const plan = [['chest', 'load', 0.4, 0.8, 2], ['load', 'release', 0.8, 1.3, 5], ['release', 'release', 1.3, 1.8, 0], ['release', 'chest', 1.8, 2.7, 5], ['chest', 'chest', 2.7, 3.5, 0]];
const { poses, keyframes, err } = B7.seq(B7.samples(K, 'chest', 0.4, plan, 3.5), poseFn);
B7.wrapAll(poses);
const ex = H.module_(meta, S0.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = [ball];
const bp = B7.ballProbe(ball, BALL);
const rep = H.loopReport(ex, { planted: S0.planted, probe: (W) => bp.probe(W) });
const Wc = L.fk(poses.chest, S0.contacts), Wr = L.fk(poses.release, S0.contacts);
B.kin(ex, {
  Stance: [`Left leg, knee ≈${Math.round(H.kneeOf(Wc, 'l'))}°; right hip ≈${Math.round(poses.chest.ch.hip_r.flex)}°, knee ≈${Math.round(poses.chest.ch.knee_r.flex)}°`, `Unchanged; right foot ${r1(H.bottomOf(Wr, 'foot_r'))} cm off the floor`],
  'Elbow extension': [`Elbows ≈${Math.round(B.elbowAng(Wc))}° at the chest`, `≈${Math.round(B.elbowAng(Wr))}° at release`],
  Ball: [`${BALL} cm ball between the hands at the chest`, `Released ${Math.round(G.medBallAt(Wr, ball).c[0] - G.medBallAt(Wc, ball).c[0])} cm further forward, ${bp.width[0].toFixed(0)} cm grip`],
  Tempo: ['0.4 s set', '0.5 s throw, 0.5 s follow-through, 0.9 s back'],
});
B.fitMeasure(ex);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
if (bp.clr < -0.5) { console.error('FAIL: ball into the body'); process.exitCode = 1; }
const lim = B.G.limits(ex.poses); if (lim.length) { console.error('FAIL: ' + lim.join('; ')); process.exitCode = 1; }
