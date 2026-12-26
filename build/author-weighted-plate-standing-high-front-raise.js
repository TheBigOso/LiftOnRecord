// Weighted Plate Standing High Front Raise: standing tall, feet
// hip width (planted), knees soft, one weight plate held by the rim at 3 and 9 o'clock in front of the thighs. Long arms
// raise it forward past shoulder height to above the head (the plate tilting back with the arms so the wrists stay near
// neutral), short hold, slow lowering. Bilateral. Both hands are solved onto the rim with b7-31 twoGrip (as
// author-weighted-plate-front-rotation-raise.js); gear: two-hand plate (src/gear/bars.js, gear-bars plateProp / plateAt).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('weighted-plate-standing-high-front-raise');
const P8 = require('./families/b8-23');
const ID = meta.exercise.id;

const D = 40, E1 = +(process.env.E1 || 150), N = 8;
const base = B.F.standing({ stance: 12, knee: 6 });
const R = P8.raiseRig(base, { D });
const key = (e, prev, f) => R.key(e, prev, f, { tilt: Math.max(0, e - 95) * 0.9 });
const E0 = R.startE(key);
const poses = {}, err = {}, order = [];
let prev = null;
B.fsOf(N).forEach((f, i) => { const q = key(E0 + (E1 - E0) * f, prev, f); err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q; order.push(`k${i}`); });
B.unwrapKeys(poses, order);
const kf = B.raiseFrames(meta, N);
const ex = B.H.module_(meta, base.contacts, poses, kf);
ex.props = [B.GB.plateProp(R.opt)];
const W0 = L.fk(poses.k0, base.contacts), Wt = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (plate in front of the thighs)`, `${B.deg(B.humElev(Wt))} (plate above the head)`],
  Grip: [`Rim at 3 and 9 o'clock, ${r1(R.GW)} cm between the grip points (${D} cm plate)`, 'Unchanged'],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the thighs', '2.0 s up, 0.4 s hold, 2.2 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, R.opt)] }), skip: /^(hand|thumb)_/, probe: B.armProbe(), log: { err, E0 } });
