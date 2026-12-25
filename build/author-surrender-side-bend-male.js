// Surrender Side Bend (Male):
// standing tall, feet hip width (planted). The arms rise into a "surrender" goalpost (upper arms level with the shoulders,
// elbows bent about 90 degrees, forearms vertical, palms forward); keeping it, the trunk bends straight sideways to the
// right, back through the centre, to the left and back, and the arms come down. The bend is spine lateral flexion with a
// small pelvis shift away from the bend; the goalpost keeps its channels so it tilts with the trunk. Bilateral, alternating.
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const meta = require('./meta/surrender-side-bend-male.json');

const K = F.standKit();
const ph = F.phaseEnds(meta);
const LAT = 28, SHIFT = 2.5;
const up0 = K.key({});
const goal = clone(up0);
for (const s of ['r', 'l']) { goal.ch[`shoulder_${s}`] = { plane: 12, elev: 92, axial: -88 }; goal.ch[`elbow_${s}`] = { flex: 90 }; goal.ch[`wrist_${s}`] = { pron: 0, flex: -10, dev: 0 }; goal.ch[`sc_${s}`] = { protract: -4, elevate: 4 }; }
const mid = clone(up0);
for (const s of ['r', 'l']) { mid.ch[`shoulder_${s}`] = { plane: 8, elev: 55, axial: -45 }; mid.ch[`elbow_${s}`] = { flex: 60 }; mid.ch[`wrist_${s}`] = { pron: 0, flex: -5, dev: 0 }; }
const withArms = (p) => F.copyArms(p, goal);
const bend = (lat) => withArms(K.key({ lat, shift: -Math.sign(lat) * SHIFT * Math.abs(lat) / LAT }));
const P0 = { stand: up0, mid, top: withArms(K.key({})), hR: bend(LAT * 0.5), bR: bend(LAT), bR2: bend(LAT + 1.5), hL: bend(-LAT * 0.5), bL: bend(-LAT), bL2: bend(-LAT - 1.5) };
const list = [[0, 'stand', P0.stand], [ph.stand, 'stand'], [(ph.stand + ph.arms) / 2, 'mid', P0.mid], [ph.arms, 'top', P0.top],
  [ph.arms + (ph.bendR - ph.arms) * 0.5, 'hR', P0.hR], [ph.bendR - 0.25, 'bR', P0.bR], [ph.bendR, 'bR2', P0.bR2], [ph.bendR + (ph.upR - ph.bendR) * 0.5, 'hR'], [ph.upR, 'top'],
  [ph.upR + (ph.bendL - ph.upR) * 0.5, 'hL', P0.hL], [ph.bendL - 0.25, 'bL', P0.bL], [ph.bendL, 'bL2', P0.bL2], [ph.bendL + (ph.upL - ph.bendL) * 0.5, 'hL'], [ph.upL, 'top'],
  [(ph.upL + ph.down) / 2, 'mid'], [ph.down, 'stand'], [ph.rest, 'stand']];
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, K.contacts, poses, keyframes);
const lat = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
const W = (n) => L.fk(poses[n], K.contacts), Wt = W('top'), Wb = W('bR2');
const armAbd = V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]), fore = V.angle(V.sub(Wt.wrist_r.p, Wt.elbow_r.p), [0, 1, 0]);
const set = F.H.setKin(ex);
set('Trunk lateral flexion', 'setup', `Upright (${F.deg(lat(Wt))})`); set('Trunk lateral flexion', 'peak', `${F.deg(lat(Wb))} each way (pelvis to C7)`);
set('Arms', 'setup', 'By the sides'); set('Arms', 'peak', `Upper arm ${F.deg(armAbd)} from the side, elbow ${F.deg(F.P.elbowAngle(Wt, 'r'))}, forearm ${F.deg(fore)} from vertical`);
set('Pelvis', 'setup', 'Square, feet planted'); set('Pelvis', 'peak', `Shifts ${r1(Math.abs(Wb.pelvis.p[2] - Wt.pelvis.p[2]))} cm away from the bend`);
set('Tempo', 'setup', `${ph.stand} s standing, ${r1(ph.arms - ph.stand)} s arms up`); set('Tempo', 'peak', '1.1 s down to each side, 1 s back up');
F.finish(ex, 'surrender-side-bend-male', { measure: 'trunkFlexion', bad: [(fore > 25 || armAbd < 75) && `goalpost off: upper arm ${armAbd.toFixed(0)}, forearm ${fore.toFixed(0)}`].filter(Boolean) });
console.log(`  upper arm ${armAbd.toFixed(0)} forearm ${fore.toFixed(0)} wrist ${Wt.wrist_r.p.map(r1)} elbow ${Wt.elbow_r.p.map(r1)}`);
