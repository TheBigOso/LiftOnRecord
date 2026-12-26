// Side Bend Plank: forearm side
// plank hip dips, right side down (the player mirrors). From the hips resting on the mat the hips lift into one straight
// line; then the trunk bends sideways so the bottom hip dips toward the mat (without resting on it) and lifts back into
// line, twice, and the hips lower. Contacts: right forearm (wrist IK target, elbow kept on its mat point by the root solve)
// and both feet (stacked). Every key comes from the b7-38 side plank engine's setup-to-hold family (side bend, pelvis
// height, leg abduction and knee bend interpolated, the root solved), so the dip follows the same side-bending path.
const F = require('./families/b7-38');
const { L, V, r1 } = F;
const meta = require('./meta/side-bend-plank.json');

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const DIP = +(process.env.DIP || 0.3);   // dip depth on the setup-to-hold family (0 = hips resting, 1 = straight line)
const N = 12, fam = {};
const at = (u) => { const k = `u${Math.round(u * 1000)}`; if (!fam[k]) fam[k] = u >= 1 ? S.hold : S.between(u); return k; };
const list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
const seg = (t0, t1, u0, u1, n) => { for (let i = 1; i <= n; i++) { const f = F.ease(i / n), u = u0 + (u1 - u0) * f; list.push([t0 + (t1 - t0) * i / n, at(u)]); } };
seg(ph.setup, ph.lift, 0, 1, N);
seg(ph.lift, ph.dip, 1, DIP, 8); seg(ph.dip, ph.rise, DIP, 1, 8);
seg(ph.rise, ph.dip2, 1, DIP, 8); seg(ph.dip2, ph.rise2, DIP, 1, 8);
seg(ph.rise2, ph.lower, 1, 0, N);
list.push([ph.rest, at(0)]);
for (const e of list) if (!e[2] && fam[e[1]]) e[2] = fam[e[1]];
fam.u0 = S.setup;
for (const e of list) if (e[1] === 'u0') e[1] = 'setup';
const { poses, keyframes } = F.timeline(list.map(([t, n]) => [t, n, n === 'setup' ? S.setup : fam[n]]));
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const W = (n) => L.fk(poses[n], S.contacts);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, V.scale(V.add(Wx.ankle_r.p, Wx.ankle_l.p), 0.5))); };
const kDip = at(DIP), Wh = W(at(1)), Wd = W(kDip);
const set = F.H.setKin(ex);
set('Body line', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line', 'peak', `${F.deg(line(Wh))} off straight at the top; ${F.deg(line(Wd))} at the bottom of the dip`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Hip dip', 'setup', `Pelvis ${r1(S.lowHip(W('setup')))} cm (resting)`); set('Hip dip', 'peak', `Pelvis ${r1(S.lowHip(Wh))} cm off the mat at the top, ${r1(S.lowHip(Wd))} cm at the bottom of each dip`);
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', '1.2 s lift; two dips of 1 s down and 1 s up; 1 s lower, 0.6 s rest');
F.finish(ex, 'side-bend-plank', { measure: 'rootTravel', bad: [sw.drift > 0.3 && `elbow drifts ${sw.drift}`, S.lowHip(Wd) < 3 && 'dip touches the mat'].filter(Boolean) });
console.log(`  elbow drift ${sw.drift} dip pelvis ${S.lowHip(Wd).toFixed(1)} top ${S.lowHip(Wh).toFixed(1)}`);
