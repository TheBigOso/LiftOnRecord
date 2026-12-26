// Good Morning Squat: a barbell on
// the upper back (high bar, hands just outside the shoulders), feet about shoulder width (ankle centres 30 cm apart), toes
// out 15 degrees, planted. From standing, a good morning: knees soft, the hips push back and the trunk hinges forward with a
// flat back to about 60 degrees from vertical; from the bottom of the hinge the knees bend and the hips sink straight down
// into a squat (the trunk rising as the hips drop) to about parallel; then stand straight up out of the squat. Bodies from
// b4-power.js (body: trunk pitch, knee angle and root x on planted feet), balanced each key so the centre of mass (body +
// bar) sits over mid-foot; the bar rides in the upper-back frame (b5-bbsquat.js backBar: one arm solve serves every pose,
// so the grip width cannot drift). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const S5 = require('./families/b5-bbsquat');
const P8 = require('./families/b8-16');
const meta = require('./meta/good-morning-squat.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const F = P.makeFamily({ toe: 15, half: 15 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const MID = 5, BAR_KG = 40;
const arms = S5.backBar(Object.assign({}, S5.HIGH_BAR, { gw: ENV('GW', 70) }));
const SKIP = /^(hand|thumb|forearm)_|^deltoid_|^traps_|^neck$/;
// key: { knee, pitch, spine (l5,t12,t6), neck } -> balanced pose (root x so body + bar centre of mass is over mid-foot)
function at(k) {
  let x = k.x0 ?? 0, p = null;
  for (let i = 0; i < 10; i++) {
    p = P.body(F, { feet: flat, knee: k.knee, pitch: k.pitch, x, spine: k.spine, neck: k.neck }); delete p.__spec;
    p = arms.armsFn(p);
    const W = L.fk(p, F.contacts), c = B.comX(W, [{ c: EQ.barAt(W, BB.GRIP).c, kg: BAR_KG }]);
    const e = c[0] - MID; if (Math.abs(e) < 0.1) break; x = r1(x - e * 1.1);
  }
  return p;
}
const lerp = (a, b, f) => a + (b - a) * f;
const sp = (g) => ({ l5: r1(-2 * g), t12: r1(1 * g), t6: r1(1 * g) });
const STAND = { knee: 4, pitch: 0, spine: sp(0), neck: [0, 0] };
const GM = { knee: ENV('GK', 16), pitch: ENV('GP', -62), spine: sp(1), neck: [-14, -16] };
const SQ = { knee: ENV('SK', 112), pitch: ENV('SP', -38), spine: sp(0.6), neck: [-8, -9] };
const mix = (A, Bk, f) => ({ knee: lerp(A.knee, Bk.knee, f), pitch: lerp(A.pitch, Bk.pitch, f), spine: { l5: lerp(A.spine.l5, Bk.spine.l5, f), t12: lerp(A.spine.t12, Bk.spine.t12, f), t6: lerp(A.spine.t6, Bk.spine.t6, f) }, neck: [lerp(A.neck[0], Bk.neck[0], f), lerp(A.neck[1], Bk.neck[1], f)] });
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const poses = { stand: at(STAND) }, kl = [[0, 'stand'], [T.setup[1], 'stand']];
const ease = (u) => u * u * (3 - 2 * u);
function seg(A, Bk, name, t0, t1, n) {
  for (let i = 1; i <= n; i++) { const f = i / n, nm = i === n ? name : `${name}_${i}`; if (!poses[nm]) poses[nm] = at(mix(A, Bk, f)); kl.push([t0 + (t1 - t0) * ease(f), nm]); }
}
seg(STAND, GM, 'gm', T.hinge[0], T.hinge[1], 6);
kl.push([T.hold[1], 'gm']);
seg(GM, SQ, 'sq', T.squat[0], T.squat[1], 6);
kl.push([T.bottom[1], 'sq']);
seg(SQ, STAND, 'up', T.stand[0], T.stand[1], 6);
kl.push([D, 'stand']);
for (const p of Object.values(poses)) B.wrapPose(p);
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, P8.kf(kl)));
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(null, ex, 'good-morning-squat', { skip: SKIP, widthMax: 1.0, bodyMin: -1.5 });
const pk = P8.fitMeasure(ex, 'trunkFlexion', 3);
const Wn = (n) => L.fk(poses[n], F.contacts), Ws = Wn('stand'), Wg = Wn('gm'), Wq = Wn('sq');
const hk = (W) => { const v = r1(W.knee_r.p[1] - W.hip_r.p[1]); return v >= 0 ? `${v} cm below` : `${-v} cm above`; };
const d = (v) => `≈${Math.round(v)}°`, set = H.setKin(ex);
set('Good morning', 'setup', `Standing, knees ${d(B.kneeOf(Ws, 'r'))}`); set('Good morning', 'peak', `Trunk ${d(B.trunkLean(Wg))} from vertical, knees ${d(B.kneeOf(Wg, 'r'))}, hip channel ${d(poses.gm.ch.hip_r.flex)}`);
set('Squat', 'setup', `From the hinge, hips drop and the trunk rises`); set('Squat', 'peak', `Knees ${d(B.kneeOf(Wq, 'r'))}, trunk ${d(B.trunkLean(Wq))}, hip joints ${hk(Wq)} the knee joints`);
set('Bar position', 'setup', `High bar on the upper back, ${ENV('GW', 70)} cm between the handle points; bar + body balanced over mid-foot`); set('Bar position', 'peak', `Rides with the upper back (grip ${sw.width[0]}-${sw.width[1]} cm)`);
set('Tempo', 'setup', `Stand ${T.setup[1]} s, hinge ${r1(T.hinge[1] - T.hinge[0])} s`); set('Tempo', 'peak', `Squat down ${r1(T.squat[1] - T.squat[0])} s, stand up ${r1(T.stand[1] - T.stand[0])} s`);
console.log(`Good Morning Squat: wrote ${L.write(ex)}\n  grip ${arms.st.worst.toFixed(2)} sweep ${JSON.stringify(sw)} measure ${pk} hip ${poses.gm.ch.hip_r.flex}/${poses.sq.ch.hip_r.flex}`);
if (arms.st.worst > 0.5) { console.error('FAIL good-morning-squat: hands off the bar'); process.exitCode = 1; }
