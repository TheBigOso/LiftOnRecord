// Medicine Ball Kneeling Throw:
// tall kneeling on a mat with the toes tucked (both knees and feet planted), a 24 cm medicine ball
// held in both hands at the chest. Take the ball up and back behind the head with a slight arch through the trunk, then
// crunch the trunk forward and whip the ball over the head to a release in front at about head height (the release point
// is drawn; the ball stays between the hands), follow through, and bring it back to the chest. Bilateral. Tall-kneeling
// body from build/families/b7-16.js kneelBase (knees fixed, thighs, hips and spine keyed); arms solved onto the ball
// (b7-16 armsBall, swingC); gear: medicine ball (gear-g3attach medBall), mat.
const L = require('./lib');
const { V, r1, clone } = L;
const B7 = require('./families/b7-16');
const { H, G } = B7;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('medicine-ball-kneeling-throw');
const ID = meta.exercise.id, BALL = 24, WIDTH = BALL + 3;

const KB = B7.kneelBase();
const K = {
  chest: { a: 0, hf: 0, sf: 0, neck: 0, ang: 70, reach: 30, prot: 2, elev: 2 },
  up: { a: 0, hf: -2, sf: -4, neck: -4, ang: 165, reach: 50, prot: 6, elev: 14 },
  load: { a: -2, hf: -4, sf: -10, neck: -6, ang: +(process.env.LA || 196), reach: 44, prot: 2, elev: 16 },
  release: { a: 6, hf: 14, sf: 12, neck: 6, ang: 108, reach: 56, prot: 10, elev: 8 },
  follow: { a: 6, hf: 18, sf: 14, neck: 8, ang: 96, reach: 56, prot: 10, elev: 6 },
};
let g = { plane: 60, elev: 40, axial: 0, elbow: 110, pron: 0, flex: 0, dev: 0 };
function poseFn(o) {
  const b = KB.body(o.a, o.hf, o.sf); b.ch.sc_r = { protract: r1(o.prot), elevate: r1(o.elev) }; b.ch.sc_l = clone(b.ch.sc_r);
  b.ch.neck_c7 = { rot: 0, flex: r1(o.neck * 0.5) }; b.ch.head_c1 = { rot: 0, flex: r1(o.neck * 0.5) };
  const a = B7.armsBall(b, B7.swingC(b, o.ang, o.reach), WIDTH, { side: [0, 0, 1], gR: g }); g = B7.gOf(a, 'r'); return a;
}
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const plan = [['chest', 'up', P.load.start, P.load.start + 0.5, 5], ['up', 'load', P.load.start + 0.5, P.load.end, 4], ['load', 'release', P.throw.start, P.throw.end, 9], ['release', 'follow', P.finish.start, P.finish.end, 2], ['follow', 'chest', P.reset.start, P.reset.end - 0.2, 7]];
const { poses, keyframes, err } = B7.seq(B7.samples(K, 'chest', P.setup.end, plan, meta.timeline.duration), poseFn);
B7.wrapAll(poses);
const ex = H.module_(meta, KB.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [140, 0.6, 80] }, ball];
const bp = B7.ballProbe(ball, BALL);
const rep = H.loopReport(ex, { planted: KB.planted, probe: (W) => bp.probe(W) });
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const Wl = L.fk(poses.load, KB.contacts), Wr = L.fk(poses.release, KB.contacts), lean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
B.kin(ex, {
  'Shoulder flexion': [`≈${Math.round(humElev(Wl))}° with the ball behind the head`, `≈${Math.round(humElev(Wr))}° at release (ball centre ${Math.round(G.medBallAt(Wr, ball).c[1])} cm high)`],
  Trunk: [`Slight arch at the load (spine ${poses.load.ch.spine_t12.flex}° at T12)`, `≈${Math.round(lean(Wr))}° forward at release`],
  Hips: ['Over the knees, toes tucked', `Hips ≈${Math.round(poses.release.ch.hip_r.flex)}° at release`],
  Tempo: ['0.6 s set', '0.9 s load, 0.4 s throw, 0.5 s follow-through'],
});
B.fitMeasure(ex);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
if (bp.clr < -0.5) { console.error('FAIL: ball into the body'); process.exitCode = 1; }
const lim = B.G.limits(ex.poses); if (lim.length) { console.error('FAIL: ' + lim.join('; ')); process.exitCode = 1; }
