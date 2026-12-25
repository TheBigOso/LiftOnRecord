// Side Bend Arms Above: standing
// tall, feet hip width (planted), knees soft. Both arms reach straight overhead with the hands together, then the trunk bends
// straight sideways to the right, back up through the centre, to the left and back; the arms come down. The bend is spine
// lateral flexion (lumbar and thoracic) with a small pelvis shift away from the bend; the arms keep their channels so they
// stay in line with the trunk. Bilateral, alternating sides. Built on the b7-38 standing kit.
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const meta = require('./meta/side-bend-arms-above.json');

const K = F.standKit();
const ph = F.phaseEnds(meta);
const LAT = 30, SHIFT = 2.5;
const up0 = K.key({});
const W0 = L.fk(up0, K.contacts);
// hands together overhead: wrists 7 cm either side of the midline (shoulder blades elevated), straight arms (elbow 5), palms facing in
let arms = clone(up0);
for (const s of ['r', 'l']) {
  const sg = s === 'r' ? 1 : -1, Wa = L.fk(Object.assign(clone(arms), { ch: Object.assign(clone(arms.ch), { [`sc_${s}`]: { protract: 0, elevate: 14 } }) }), K.contacts), S = Wa[`shoulder_${s}`].p, tgt = [S[0] + 3, 0, sg * 7];
  const dz = tgt[2] - S[2], dx = tgt[0] - S[0]; tgt[1] = S[1] + Math.sqrt(L.reach(5) ** 2 - dz * dz - dx * dx);
  arms = F.armTo(arms, s, tgt, { elbow: 5, elbowW: 0.1, sc: { protract: 0, elevate: 14 }, ref: { plane: 20, elev: 170, axial: 0 }, refW: 0.03, guess: [{ plane: 60, elev: 165, axial: 0, elbow: 5 }, { plane: 0, elev: 165, axial: 0, elbow: 5 }] });
  delete arms.__cost;
}
const withArms = (p) => { F.copyArms(p, arms); return p; };
const bend = (lat) => withArms(K.key({ lat, shift: -Math.sign(lat) * SHIFT * Math.abs(lat) / LAT }));
const half = (lat) => bend(lat * 0.5);
// arms rising: halfway key (out to the side), channels between down and overhead
const mid = clone(up0); for (const s of ['r', 'l']) { mid.ch[`shoulder_${s}`] = { plane: 20, elev: 95, axial: 0 }; mid.ch[`elbow_${s}`] = { flex: 8 }; mid.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; }
const P0 = { stand: up0, mid, top: withArms(K.key({})), hR: half(LAT), bR: bend(LAT), hL: half(-LAT), bL: bend(-LAT), bR2: bend(LAT + 1.5), bL2: bend(-LAT - 1.5) };
const list = [[0, 'stand', P0.stand], [ph.stand, 'stand'], [(ph.stand + ph.reach) / 2, 'mid', P0.mid], [ph.reach, 'top', P0.top],
  [ph.reach + (ph.bendR - ph.reach) * 0.5, 'hR', P0.hR], [ph.bendR - 0.25, 'bR', P0.bR], [ph.bendR, 'bR2', P0.bR2], [ph.bendR + (ph.upR - ph.bendR) * 0.5, 'hR'], [ph.upR, 'top'],
  [ph.upR + (ph.bendL - ph.upR) * 0.5, 'hL', P0.hL], [ph.bendL - 0.25, 'bL', P0.bL], [ph.bendL, 'bL2', P0.bL2], [ph.bendL + (ph.upL - ph.bendL) * 0.5, 'hL'], [ph.upL, 'top'],
  [(ph.upL + ph.down) / 2, 'mid'], [ph.down, 'stand'], [ph.rest, 'stand']];
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, K.contacts, poses, keyframes);
const lat = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
const W = (n) => L.fk(poses[n], K.contacts), Wt = W('top'), Wb = W('bR2');
const G = require('./families/b6-20');
const handGap = G.shapeGap(Wt, ['hand_r'], ['hand_l', 'head', 'hair']);
const set = F.H.setKin(ex);
set('Trunk lateral flexion', 'setup', `Upright (${F.deg(lat(Wt))})`); set('Trunk lateral flexion', 'peak', `${F.deg(lat(Wb))} each way (pelvis to C7); spine segments ${F.deg(LAT + 1.5)}`);
set('Arms', 'setup', 'By the sides'); set('Arms', 'peak', `Overhead, ${F.deg(V.angle(V.sub(Wt.wrist_r.p, Wt.shoulder_r.p), [0, 1, 0]))} from vertical, hands ${r1(V.len(V.sub(Wt.wrist_r.p, Wt.wrist_l.p)))} cm apart (wrists)`);
set('Pelvis', 'setup', 'Square, feet planted'); set('Pelvis', 'peak', `Shifts ${r1(Math.abs(Wb.pelvis.p[2] - Wt.pelvis.p[2]))} cm away from the bend`);
set('Tempo', 'setup', `${ph.stand} s standing, ${r1(ph.reach - ph.stand)} s arms up`); set('Tempo', 'peak', '1.2 s down to each side, 1 s back up');
F.finish(ex, 'side-bend-arms-above', { measure: 'trunkFlexion', bad: [handGap.d < -1 && `hands into each other or the head ${JSON.stringify(handGap)}`].filter(Boolean) });
console.log('  arms', JSON.stringify(arms.ch.shoulder_r), JSON.stringify(arms.ch.elbow_r), 'gap', JSON.stringify(handGap), 'lat', lat(Wb).toFixed(1));
