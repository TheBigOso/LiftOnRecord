// Biceps Curl under Table: lying on the back with
// the hands holding a sturdy table's edge above the head end of the body (underhand grip, about shoulder width), heels
// on the floor, body straight. The body is lifted by bending only the elbows: the upper arms stay pointing up at the
// table (about square to the trunk) while the forearms fold, so the hands end near the forehead; lower to long arms.
// The hands stay fixed on the edge while the body turns about the heels (gear-g3-bars.js leanRow, style 'fixed', with
// an elbow wish that keeps the upper arm square to the trunk). The table runs from the gripped edge away from the body
// (box props). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const X = require('./families/gear-g3-bars');
const B = require('./families/b7-34');
const meta = require('./meta/biceps-curl-under-table.json');
const ID = 'biceps-curl-under-table', ENV = (k, d) => +(process.env[k] ?? d);
const res = X.leanRow(meta, {
  style: 'fixed', alphaT: ENV('AT', 22), reachFlex: ENV('RF', 8), FS: Array.from({ length: 21 }, (_, i) => +(i / 20).toFixed(3)),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', 32)), V.add(V.scale(n, ENV('HN', 10)), [0, 0, ENV('HZ', 3)]))),
  sc: (f) => ({ protract: r1(6 - 4 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, 1], palm: ub, elbow: V.add(S, V.add(V.scale(nb, L.UA), [0, 0, 2])), wElbow: ENV('WE', 0.6) }),
});
const { ex, lp, alphaB, alphaT, contacts, poses, N, timing, Ht, Ws } = res;
const fails = res.fails.filter((f) => !/hands slide/.test(f));
const topY = r1(Ht[1] + 2.2), edgeX = r1(Ht[0] - 1.5);
ex.props = B.tableProps({ edgeX: r1(Ht[0] + 1.5), topY, dir: -1 });
let clr = { d: 1e9 };
for (const [i, W] of Ws.entries()) for (const b of ex.props) { const c = X.boxClear(W, b, /^(hand|thumb|forearm)_/, 10); if (c.d < clr.d) clr = { ...c, d: r1(c.d), box: b.id, t: r1((i / 120) * res.D) }; }
ex.props.push({ id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } });
if (clr.d < 0) fails.push(`body into the table (${JSON.stringify(clr)})`);
const sw = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { for (const s of ['r', 'l']) lp.hand2 = Math.max(lp.hand2 || 0, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]]))); } });
if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
if (lp.hand2 > 1.0) fails.push(`hands off the edge ${r1(lp.hand2)} cm`);
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const set = H.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor, heels down, straight from heels to head`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the top; table top ${Math.round(topY)} cm high`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the hands by the forehead (upper arms square to the trunk)`);
set('Grip', 'setup', `Underhand grip on the table edge, hands ${Math.round(2 * Ht[2])} cm apart`); set('Grip', 'peak', 'Hands fixed on the edge; the body turns about the heels');
set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
const pk = B.peak(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), topY, clr, hand2: r1(lp.hand2), sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump }, pk, worst: res.worst })}`);
if (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) fails.push(`measure ${pk.peak}`);
fails.push(...B.limits(ex));
X.report(ID, fails);
