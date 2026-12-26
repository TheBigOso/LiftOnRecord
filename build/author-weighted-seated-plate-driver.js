// Weighted Seated Plate Driver: seated tall on a flat bench, feet
// flat (planted), one weight plate held by the rim at 3 and 9 o'clock with long arms out in front at shoulder height. The
// plate turns like a steering wheel about 50 degrees to the right, back through level to the left, and back to level; the
// arms stay at shoulder height and the trunk stays square. Bilateral. Seated base: b4-shoulders3 seatedFlat (bench prop);
// both hands are solved onto the rim with b7-31 twoGrip (family b8-23 raiseRig); gear: two-hand plate.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b7-31');
const K3 = require('./families/b4-shoulders3');
const meta = require('./families/b8-23-meta').write('weighted-seated-plate-driver');
const P8 = require('./families/b8-23');
const ID = meta.exercise.id;

const D = 40, E1 = 88, PSI = 50, NT = 5;
const seat = K3.seatedFlat({ seatH: 45, stance: 16, hipFlex: 88, footAhead: 3 });
const base = { pose: seat.pose, contacts: seat.contacts };
const R = P8.raiseRig(base, { D });
const R1 = [...Array(NT).keys()].map((i) => [`r${i + 1}`, PSI * (i + 1) / NT]);
const L1 = [...Array(2 * NT).keys()].map((i) => [`l${i + 1}`, PSI - (PSI * (i + 1)) / NT]);
const C1 = [...Array(NT).keys()].map((i) => [`c${i + 1}`, -PSI + (PSI * (i + 1)) / NT]);
const { poses, err } = P8.solveSeq([['k0', (prev) => R.key(E1, prev, 1)], ...[...R1, ...L1, ...C1].map(([nm, psi]) => [nm, (prev) => R.key(E1, prev, 1, { psi })])]);
const kf = B.seqFrames(meta, [['setup', []], ['turnR', R1.map((x) => x[0])], ['turnL', L1.map((x) => x[0])], ['level', C1.map((x) => x[0])], ['reset', []]], 'k0');
const ex = B.H.module_(meta, base.contacts, poses, kf);
ex.props = [seat.bench.prop, B.GB.plateProp(R.opt)];
const W0 = L.fk(poses.k0, base.contacts);
const tilt = (W) => { const g = B.EQ.barAt(W, 'handle'); return Math.atan2(-g.ax[1], g.ax[2]) / B.D2R; };
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (shoulder height)`, 'Held through the turns'],
  'Plate rotation': ['Level', `${B.deg(tilt(L.fk(poses[`r${NT}`], base.contacts)))} to the right, ${B.deg(-tilt(L.fk(poses[`l${2 * NT}`], base.contacts)))} to the left`],
  Grip: [`Rim at 3 and 9 o'clock, ${r1(R.GW)} cm between the grip points (${D} cm plate)`, 'Unchanged'],
  Trunk: ['Seated tall on the bench, feet flat', 'Unchanged (square, no twist)'],
  Tempo: ['Pause 0.6 s level', '1.2 s right, 2.0 s to the left, 1.0 s level'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, R.opt)] }), skip: /^(hand|thumb)_/, log: { err } });
