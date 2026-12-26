// Seated Side Bend with a Towel on a Padded Stool:
// seated tall on a padded stool (a box prop), thighs level, feet flat a little wider than the hips
// (planted). A towel is held taut overhead between the hands (straight arms, hands wider than the shoulders); the trunk
// bends straight sideways to the right, back up, to the left and back, and the towel comes down. The pelvis stays still on
// the seat; the bend is lumbar and thoracic lateral flexion, and the arms keep their channels so they stay in line with the
// trunk. The towel is drawn as a band between the hands. Seated base: b4-shoulders2 benchEnd (as the dumbbell seated side
// bend).
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const S2 = require('./families/b4-shoulders2');
const meta = require('./meta/seated-side-bend-with-a-towel-on-a-padded-stool.json');

const base = S2.benchEnd({ footAhead: -8 });
const ph = F.phaseEnds(meta);
const LAT = 30, HZ = 26;
const sit = clone(base.pose);
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) sit.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, sit.ch[j]);
sit.ch.neck_c7 = { rot: 0, flex: 0 }; sit.ch.head_c1 = { rot: 0, flex: 0 };
const W0 = L.fk(sit, base.contacts);
// towel overhead: wrists HZ cm either side of the midline at straight-arm reach, palms forward
let over = clone(sit);
for (const s of ['r', 'l']) {
  const sg = s === 'r' ? 1 : -1, Wq = L.fk(Object.assign(clone(over), { ch: Object.assign(clone(over.ch), { [`sc_${s}`]: { protract: 0, elevate: 10 } }) }), base.contacts), Sh = Wq[`shoulder_${s}`].p;
  const dz = sg * HZ - Sh[2], dx = 4; const tgt = [Sh[0] + dx, Sh[1] + Math.sqrt(L.reach(6) ** 2 - dz * dz - dx * dx), sg * HZ];
  over = F.armTo(over, s, tgt, { elbow: 6, elbowW: 0.1, sc: { protract: 0, elevate: 10 }, ref: { plane: 10, elev: 160, axial: 0 }, refW: 0.03, guess: [{ plane: 10, elev: 160, axial: 0, elbow: 6 }] }); delete over.__cost;
}
// towel at chest height in front (start / end), arms halfway
let low = clone(sit);
for (const s of ['r', 'l']) { const sg = s === 'r' ? 1 : -1, Sh = W0[`shoulder_${s}`].p; low = F.armTo(low, s, [Sh[0] + 30, Sh[1] - 22, sg * HZ * 0.9], { elbow: 30, guess: [{ plane: 80, elev: 50, axial: 0, elbow: 30 }] }); delete low.__cost; }
let mid = clone(sit);
for (const s of ['r', 'l']) { const sg = s === 'r' ? 1 : -1, Sh = W0[`shoulder_${s}`].p; mid = F.armTo(mid, s, [Sh[0] + 30, Sh[1] + 22, sg * HZ], { elbow: 15, ref: F.armOf(over, s), refW: 0.005, guess: [{ plane: 60, elev: 110, axial: 0, elbow: 15 }] }); delete mid.__cost; }
const bend = (lat) => F.copyArms(F.spineAdd(clone(sit), sit, { lat }), over);
const P0 = { low, mid, top: bend(0), hR: bend(LAT * 0.5), bR: bend(LAT), bR2: bend(LAT + 1.5), hL: bend(-LAT * 0.5), bL: bend(-LAT), bL2: bend(-LAT - 1.5) };
const list = [[0, 'low', P0.low], [ph.sit, 'low'], [(ph.sit + ph.raise) / 2, 'mid', P0.mid], [ph.raise, 'top', P0.top],
  [ph.raise + (ph.bendR - ph.raise) * 0.5, 'hR', P0.hR], [ph.bendR - 0.25, 'bR', P0.bR], [ph.bendR, 'bR2', P0.bR2], [ph.bendR + (ph.upR - ph.bendR) * 0.5, 'hR'], [ph.upR, 'top'],
  [ph.upR + (ph.bendL - ph.upR) * 0.5, 'hL', P0.hL], [ph.bendL - 0.25, 'bL', P0.bL], [ph.bendL, 'bL2', P0.bL2], [ph.bendL + (ph.upL - ph.bendL) * 0.5, 'hL'], [ph.upL, 'top'],
  [(ph.upL + ph.lower) / 2, 'mid'], [ph.lower, 'low'], [ph.rest, 'low']];
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, base.contacts, poses, keyframes);
// padded stool: a box under the thighs (its centre y is its bottom), top at the bench seat height
const SEAT_H = 45;
ex.props = [{ id: 'stool', kind: 'box', center: [r1(base.hipX + 2), 0, 0], size: [34, SEAT_H, 36], color: '#5b5f66' }, { id: 'towel', kind: 'band', color: '#e9e4d6', attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const lat = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
const W = (n) => L.fk(poses[n], base.contacts), Wt = W('top'), Wb = W('bR2');
const seatGap = Math.min(...['buttock_r', 'buttock_l', 'thigh_r', 'thigh_l'].map((id) => F.H.bottomOf(W0, id))) - SEAT_H;
const set = F.H.setKin(ex);
set('Trunk lateral flexion', 'setup', `Upright (${F.deg(lat(Wt))})`); set('Trunk lateral flexion', 'peak', `${F.deg(lat(Wb))} each way (pelvis to C7); spine segments ${F.deg(LAT + 1.5)}`);
set('Arms', 'setup', 'Towel at chest height'); set('Arms', 'peak', `Overhead, hands ${r1(V.len(V.sub(Wt.wrist_r.p, Wt.wrist_l.p)))} cm apart (wrists), elbows ${F.deg(F.P.elbowAngle(Wt, 'r'))}`);
set('Pelvis', 'setup', 'Seated, feet planted'); set('Pelvis', 'peak', 'Unchanged: the pelvis stays on the stool');
set('Tempo', 'setup', `${ph.sit} s seated, ${r1(ph.raise - ph.sit)} s towel up`); set('Tempo', 'peak', '1.2 s down to each side, 1 s back up');
F.finish(ex, 'seated-side-bend-with-a-towel-on-a-padded-stool', { measure: 'trunkFlexion', bad: [Math.abs(seatGap) > 2 && `seat gap ${seatGap.toFixed(1)}`].filter(Boolean) });
console.log('  seatGap', seatGap.toFixed(2), 'bench', JSON.stringify(base.bench.prop || base.bench).slice(0, 200));
