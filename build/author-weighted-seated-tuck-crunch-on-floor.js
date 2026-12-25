// Weighted Seated Tuck Crunch on Floor: seated on a mat,
// balancing on the seat (no hands on the floor) with a weight plate hugged to the chest in both hands at 3 and 9 o'clock.
// From leaning back with the legs long and hovering (knees almost straight, heels a few cm off the floor), draw the knees
// in toward the chest while the trunk curls forward to meet them, squeeze, push the legs back out. The lowest point of the
// buttocks stays on the floor (seat pivot, as author-weighted-leg-extension-crunch.js); the arms are solved once in the
// chest frame (family b8-23 hugPlate) and carried, so the grip width never changes. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('weighted-seated-tuck-crunch-on-floor');
const ID = meta.exercise.id;

const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const seatPt = (W) => H.lowPoint(W, 'buttock_r');
function body(lean, curl, hip, knee) {
  const p = { root: { pos: [0, 15, 0], rot: { pitch: r1(lean) } }, ch: { spine_l5: { ...z0(), flex: r1(curl * 0.4) }, spine_t12: { ...z0(), flex: r1(curl * 0.35) }, spine_t6: { ...z0(), flex: r1(curl * 0.25) },
    neck_c7: { rot: 0, flex: r1(10 + curl * 0.2) }, head_c1: { rot: 0, flex: r1(6 + curl * 0.15) } } };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hip), abd: -2, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: 5 }; p.ch[`sc_${s}`] = { protract: 4, elevate: 0 }; }
  return L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => { const s = seatPt(W); return [s[0] * 3, s[1] * 3]; }]).pose;
}
const lerp = (a, b, f) => a + (b - a) * f;
const LEAN0 = +(process.env.LEAN0 || 44), HIP0 = +(process.env.HIP0 || 50);
const LT = +(process.env.LT || 40), HT = +(process.env.HT || 112), KT = +(process.env.KT || 105), CT = +(process.env.CT || 18);
const at = (f) => body(lerp(LEAN0, LT, f), lerp(0, CT, f), lerp(HIP0, HT, f), lerp(8, KT, f));
const hug = P8.hugPlate(at(0), { Dp: 30, up: +(process.env.UP || 4), fwd: +(process.env.FWD || 5) });
const poseAt = (f) => P8.copyArms(at(f), hug.pose);
const { poses, keyframes } = G.rep(poseAt);
const ex = B.H.module_(meta, [], poses, keyframes);
const opt = { two: true, D: hug.Dp, thick: 4 };
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }, B.GB.plateProp(opt)];
let footLow = 1e9, seat = [1e9, -1e9];
const W0 = L.fk(poses.rest), Wt = L.fk(poses.top);
B.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.rest.ch.hip_r.flex)}° (legs out)`, `≈${Math.round(poses.top.ch.hip_r.flex)}° (knees in)`],
  'Knee flexion': [`≈${Math.round(H.kneeOf(W0, 'r'))}°`, `≈${Math.round(H.kneeOf(Wt, 'r'))}°`],
  Trunk: [`Leaned back ≈${Math.round(G.trunkLean(W0))}° from vertical`, `≈${Math.round(G.trunkLean(Wt))}°, spine curled`],
  Plate: [`${hug.Dp} cm plate hugged to the chest, rim at 3 and 9 o'clock`, 'Rides with the chest'],
  Tempo: ['Hover 0.8 s', '1.2 s in, 0.5 s hold, 1.8 s out'],
});
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(poses.top.ch.hip_r.flex - 4), max: Math.ceil(poses.hold.ch.hip_r.flex + 4) };
B.finish2(ID, ex, { planted: [], geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, opt)] }), skip: /^(hand|thumb|forearm)_/, minClear: -1.5,
  probe: (W) => { footLow = Math.min(footLow, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'calf_r')); const s = seatPt(W); seat = [Math.min(seat[0], s[1]), Math.max(seat[1], s[1])]; },
  extra: [hug.err > 1 && `grip miss ${hug.err}`], log: { armErr: hug.err } });
console.log('  footLow', footLow.toFixed(1), 'seat', seat.map((v) => v.toFixed(2)));
