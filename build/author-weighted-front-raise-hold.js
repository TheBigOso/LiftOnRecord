// Weighted Front Raise Hold: standing tall, feet hip width
// (planted), knees soft, one weight plate held by the rim at 3 and 9 o'clock in front of the thighs. Long arms raise it
// to shoulder height, it is held still for 6 s (isometric), then lowered slowly. Bilateral. Both hands are solved onto the
// rim with b7-31 twoGrip (family b8-23 raiseRig, as author-weighted-plate-front-rotation-raise.js); gear: two-hand plate.
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('weighted-front-raise-hold');
const P8 = require('./families/b8-23');
const ID = meta.exercise.id;

const D = 40, E1 = 90, N = 6;
const base = B.F.standing({ stance: 12, knee: 6 });
const R = P8.raiseRig(base, { D });
const E0 = R.startE(R.key);
const { poses, err } = P8.solveSeq([...B.fsOf(N).map((f, i) => [`k${i}`, (prev) => R.key(E0 + (E1 - E0) * f, prev, f)]), ['hold', (prev) => R.key(E1 - 1.5, prev, 1)]]);
const kf = B.raiseFrames(meta, N, { hold: 'hold' });
const ex = B.H.module_(meta, base.contacts, poses, kf);
ex.props = [B.GB.plateProp(R.opt)];
const W0 = L.fk(poses.k0, base.contacts), Wt = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (plate in front of the thighs)`, `${B.deg(B.humElev(Wt))} (shoulder height), held 6 s`],
  Grip: [`Rim at 3 and 9 o'clock, ${r1(R.GW)} cm between the grip points (${D} cm plate)`, 'Unchanged'],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the thighs', '1.5 s up, 6 s hold, 2 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, R.opt)] }), skip: /^(hand|thumb)_/, log: { err, E0 } });
