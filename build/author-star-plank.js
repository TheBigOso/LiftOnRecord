// Star Plank: side star plank on
// the right hand (the player mirrors). Straight-arm side plank, hand under the shoulder, feet stacked, top hand on the hip;
// the top arm rises to point at the ceiling and the top leg lifts (hip abduction) into a star, held with steady breathing,
// then both come back down. Contacts: right hand (wrist IK target; the root solve keeps the shoulder straight above it) and
// both feet; the top foot's contact is released (weight 0, channels fitted) while the leg is up.
const F = require('./families/b7-38');
const { L, V, Q, r1, clone } = F;
const meta = require('./meta/star-plank.json');

const S = F.sidePlank({ support: 'hand', feet: 'stack', elbow: 6 });
const ph = F.phaseEnds(meta);
const ABD = 34;
const base = S.hold;
const Wb = L.fk(base, S.contacts);
function star(f, dy = 0) {
  let p = clone(base);
  if (dy) p = S.key(Object.assign({}, S.holdK, { hip: S.holdK.hip + dy }), base);
  const h = p.ch.hip_l; p.ch.hip_l = { flex: r1(h.flex + 2 * f), abd: r1(h.abd + (ABD - h.abd) * f), rot: r1(h.rot) };
  p.ch.knee_l = { flex: r1(p.ch.knee_l.flex * (1 - 0.6 * f)) }; p.ch.ankle_l = { dorsi: r1(p.ch.ankle_l.dorsi - 10 * f) };
  p.ik.leg_l = Object.assign({}, p.ik.leg_l, { weight: f > 0 ? 0 : 1 });
  if (f > 0) {
    const W = L.fk(p, S.contacts), S0 = W.shoulder_l.p, w0 = Wb.wrist_l.p;
    // the hand leaves the hip and swings up and out to vertical over the shoulder
    const up = V.add(S0, [0, L.reach(6), 0]), d0 = V.sub(w0, S0), d1 = V.sub(up, S0);
    const a = V.norm(V.add(V.scale(V.norm(d0), 1 - f), V.scale(V.norm(d1), f))), len = V.len(d0) * (1 - f) + V.len(d1) * f;
    const tgt = V.add(V.add(S0, V.scale(a, len)), [0, 0, 6 * Math.sin(Math.PI * f)]);
    p = F.armTo(p, 'l', tgt, { elbow: 8, palm: f > 0.6 ? [0, 0, 1] : null, guess: [{ plane: 0, elev: 30 + 70 * f, axial: 0, elbow: 10 }, F.armOf(base, 'l')] });
    delete p.__cost;
  }
  return p;
}
const list = [[0, 'plank', base], [ph.plank, 'plank']];
const fs = [0.25, 0.5, 0.75, 1], sk = fs.map((f) => star(f));
fs.forEach((f, i) => list.push([ph.plank + (ph.star - ph.plank) * F.ease(f), `s${i + 1}`, sk[i]]));
// hold: two small breathing settles (hips dip 0.5 cm)
const b1 = star(1, -0.5);
list.push([ph.star + 0.75, 'b1', b1], [ph.star + 1.5, 's4'], [ph.star + 2.25, 'b1'], [ph.hold, 's4']);
[0.75, 0.5, 0.25].forEach((f, i) => list.push([ph.hold + (ph.return - ph.hold) * F.ease(1 - f), `s${fs.indexOf(f) + 1}`]));
list.push([ph.return, 'plank'], [ph.reset, 'plank']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'shoulder_r', p: S.SHT, when: () => true }]);
const W = (n) => L.fk(poses[n], S.contacts), Wp = W('plank'), Ws = W('s4');
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p)); };
const set = F.H.setKin(ex);
set('Body line', 'setup', `${F.deg(line(Wp))} off straight`); set('Body line', 'peak', `${F.deg(line(Ws))} off straight in the star`);
set('Support', 'setup', `Hand under the shoulder, arm ${F.deg(V.angle(V.sub(Wp.shoulder_r.p, Wp.wrist_r.p), [0, 1, 0]))} from vertical, elbow ${F.deg(F.P.elbowAngle(Wp, 'r'))}`); set('Support', 'peak', `Unchanged (shoulder drift ${sw.drift} cm)`);
set('Top arm and leg', 'setup', 'Hand on the hip, feet stacked'); set('Top arm and leg', 'peak', `Arm ${F.deg(V.angle(V.sub(Ws.wrist_l.p, Ws.shoulder_l.p), [0, 1, 0]))} from vertical; hip abduction ${F.deg(poses.s4.ch.hip_l.abd)}, top ankle ${r1(Ws.ankle_l.p[1] - Wp.ankle_l.p[1])} cm up`);
set('Tempo', 'setup', `${ph.plank} s side plank`); set('Tempo', 'peak', '1.2 s into the star, 3 s hold with breathing settles, 1.2 s down');
F.finish(ex, 'star-plank', { measure: 'trunkFlexion', bad: [sw.drift > 0.4 && `shoulder drifts ${sw.drift}`].filter(Boolean) });
console.log('  drift', sw.drift, 'line', line(Wp).toFixed(1), line(Ws).toFixed(1), 'pelvisY', S.lowHip(Wp).toFixed(1));
