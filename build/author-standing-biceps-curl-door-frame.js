// Standing Biceps Curl Door Frame: standing in a
// doorway with the feet between the jambs, each hand holding a jamb (neutral grip, palms toward the jambs, thumbs up),
// the body straight and leaning back from the heels on long arms; curl the body toward the frame by bending the elbows
// (upper arms pointing at the frame), lean back slowly. The hands stay fixed on the frame while the body turns about the
// heels (gear-g3-bars.js leanRow, style 'fixed', standing lean: body angle 60-75 degrees from the floor). Box props draw
// the two jambs and the head of the frame. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const X = require('./families/gear-g3-bars');
const B = require('./families/b7-34');
const meta = require('./meta/standing-biceps-curl-door-frame.json');
const ID = 'standing-biceps-curl-door-frame', ENV = (k, d) => +(process.env[k] ?? d);
const res = X.leanRow(meta, {
  style: 'fixed', body: { ankle: -ENV('ANK', 15) }, alphaT: ENV('AT', 75), reachFlex: ENV('RF', 8), FS: Array.from({ length: 21 }, (_, i) => +(i / 20).toFixed(3)),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', 4)), V.add(V.scale(n, ENV('HN', 22)), [0, 0, ENV('HZ', 12)]))),
  sc: (f) => ({ protract: r1(6 - 4 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: ub, palm: [0, 0, 1], elbow: V.add(S, V.add(V.scale(V.norm(V.sub(nb, V.scale(ub, 0.3))), L.UA), [0, 0, 6])), wElbow: ENV('WE', 0.5) }),
});
const { ex, lp, alphaB, alphaT, contacts, poses, N, timing, Ht, Ws } = res;
const fails = res.fails.filter((f) => !/hands slide/.test(f));
const JZ = r1(Ht[2] + 5.5), JX = r1(Ht[0]), HEAD = 205;
ex.props = [{ id: 'jamb_r', kind: 'box', center: [JX, 0, r1(JZ + 3)], size: [12, HEAD, 6] }, { id: 'jamb_l', kind: 'box', center: [JX, 0, r1(-JZ - 3)], size: [12, HEAD, 6] },
  { id: 'frame_head', kind: 'box', center: [JX, HEAD, 0], size: [12, 8, r1(2 * JZ + 12)] }];
let clr = { d: 1e9 };
for (const [i, W] of Ws.entries()) for (const b of ex.props) { const c = X.boxClear(W, b, /^(hand|thumb|forearm)_/, 10); if (c.d < clr.d) clr = { ...c, d: r1(c.d), box: b.id, t: r1((i / 120) * res.D) }; }
ex.props.push({ id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } });
if (clr.d < 0) fails.push(`body into the frame (${JSON.stringify(clr)})`);
const topY = r1(Ht[1]);
const sw = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { for (const s of ['r', 'l']) lp.hand2 = Math.max(lp.hand2 || 0, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]]))); } });
if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
if (lp.hand2 > 1.0) fails.push(`hands off the edge ${r1(lp.hand2)} cm`);
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const set = H.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor (leaning back), heels down, straight from heels to head`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the top; hands ${Math.round(topY)} cm high on the frame`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° at the top, upper arms pointing at the frame`);
set('Grip', 'setup', `Neutral grip on the door jambs, hands ${Math.round(2 * Ht[2])} cm apart (doorway ${Math.round(2 * JZ)} cm)`); set('Grip', 'peak', 'Hands fixed on the frame; the body turns about the heels');
set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
const pk = B.peak(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), topY, clr, hand2: r1(lp.hand2), sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump }, pk, worst: res.worst })}`);
if (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) fails.push(`measure ${pk.peak}`);
fails.push(...B.limits(ex));
X.report(ID, fails);
