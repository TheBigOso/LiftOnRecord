// Side Plank Leg Lift: forearm side
// plank on the right side (the player mirrors), right elbow under the shoulder, legs straight. From the hips resting on the
// mat, the hips lift into one straight line; holding that line, the top (left) leg lifts straight up (hip abduction, toes
// forward) and lowers twice, then the hips lower. Contacts: right forearm (wrist IK target, elbow kept on its mat point by
// the root solve) and both feet; the top foot's contact is released (weight 0, channels fitted) while the leg lifts. Built on the b7-38 side plank engine.
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const meta = require('./meta/side-plank-leg-lift.json');

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const ABD_TOP = +(process.env.ABD || 38);
// top leg: hip abduction from the stacked hold (feet together) to ABD_TOP, knee straight, ankle relaxed (toes forward)
const legUp = (p, f) => { const q = clone(p), h = q.ch.hip_l; q.ch.hip_l = { flex: r1(h.flex + 2 * f), abd: r1(h.abd + (ABD_TOP - h.abd) * f), rot: r1(h.rot) }; q.ch.knee_l = { flex: r1(q.ch.knee_l.flex * (1 - 0.6 * f)) }; q.ch.ankle_l = { dorsi: r1(q.ch.ankle_l.dorsi - 8 * f) }; q.ik.leg_l = Object.assign({}, q.ik.leg_l, { weight: f > 0 ? 0 : 1 }); return q; };
const hold = S.hold;
const N = 12, lift = [];
for (let i = 1; i < N; i++) lift.push(S.between(F.ease(i / N)));
const list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
lift.forEach((p, i) => list.push([ph.setup + (ph.lift - ph.setup) * (i + 1) / N, `lift${i + 1}`, p]));
list.push([ph.lift, 'hold', hold]);
const up = [0.3, 0.7, 1].map((f) => legUp(hold, F.ease(f)));
for (const [a, b, c] of [[ph.lift, ph.raise, ph.lower], [ph.lower, ph.raise2, ph.lower2]]) {
  list.push([a + (b - a) * 0.35, 'up1', up[0]], [a + (b - a) * 0.7, 'up2', up[1]], [b, 'top', up[2]], [b + (c - b) * 0.3, 'up2'], [b + (c - b) * 0.65, 'up1'], [c, 'hold']);
}
for (let i = N - 1; i >= 1; i--) list.push([ph.lower2 + (ph.down - ph.lower2) * (N - i) / N, `lift${i}`]);
list.push([ph.down, 'setup'], [ph.rest, 'setup']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const W = (n) => L.fk(poses[n], S.contacts);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p)); };
const set = F.H.setKin(ex), Wh = W('hold'), Wt = W('top');
const legAng = (Wx) => V.angle(V.sub(Wx.ankle_l.p, Wx.hip_l.p), V.sub(Wx.ankle_r.p, Wx.hip_r.p));
set('Body line', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line', 'peak', `${F.deg(line(Wh))} off straight (shoulders-pelvis vs pelvis-ankle) in the hold`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Top leg', 'setup', 'Stacked on the bottom leg'); set('Top leg', 'peak', `Hip abduction ${F.deg(poses.top.ch.hip_l.abd)} (legs ${F.deg(legAng(Wt))} apart), ankle ${r1(Wt.ankle_l.p[1] - Wh.ankle_l.p[1])} cm higher`);
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', '1.2 s lift; two leg lifts of 0.9 s up and 0.9 s down; 1 s lower, 0.6 s rest');
F.finish(ex, 'side-plank-leg-lift', { measure: 'rootTravel', bad: [sw.drift > 0.3 && `elbow drifts ${sw.drift}`].filter(Boolean) });
