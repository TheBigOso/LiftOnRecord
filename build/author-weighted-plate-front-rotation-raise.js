// Weighted Plate Front Rotation Raise: standing tall, feet hip
// width (planted), knees soft, a weight plate held by the rim at 3 and 9 o'clock in front of the thighs, plate upright
// facing forward. Straight arms raise it to shoulder height, then it turns like a steering wheel to the right (about 50
// degrees), through level to the left, back to level, and is lowered slowly. Bilateral. The plate centre travels on a
// circle about the shoulder line in the mid-sagittal plane, the plate staying in a frontal plane; both hands are solved
// onto the rim with B.twoGrip (grip points at +-GW/2 along the turned grip line, handle axes along the rim tangent, palms
// toward the plate centre). Gear: two-hand plate (src/gear/bars.js; helpers gear-bars plateProp / plateAt / plateClear).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('weighted-plate-front-rotation-raise');
const ID = meta.exercise.id;

const D = 45, TH = 4, GW = B.GB.plateGripWidth(D), HW = GW / 2, PSI = 50, N = 6, FLEX = 10;
const base = B.F.standing({ stance: 12, knee: 6 });
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 88, elev: 90, axial: 0 }; ref.ch.elbow_r = { flex: FLEX }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
const Wr = L.fk(ref, base.contacts), S0 = Wr.shoulder_r.p, REACH = V.len(V.sub(B.EQ.gripPoint(Wr, 'r').p, S0));
const plateOpt = { two: true, D, thick: TH };
function key(e, psi, prev, f) {
  const p = clone(base.pose); p.ch.sc_r = { protract: r1(2 + 6 * f), elevate: r1(6 * f * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  const S = L.fk(p, base.contacts).shoulder_r.p, Sm = [S[0], S[1], 0];
  // centre: the plate is GW wide, so the grip points sit HW off the midline (less when turned); radius from the arm reach
  const ps = psi * B.D2R, h = [0, -Math.sin(ps), Math.cos(ps)], ax = [0, Math.cos(ps), Math.sin(ps)];
  const RAD = Math.sqrt(Math.max(1, REACH * REACH - (HW * Math.sin(ps)) ** 2 - (HW * Math.cos(ps) - S[2]) ** 2)) - 1.2;
  const a = e * B.D2R, c = V.add(Sm, [RAD * Math.sin(a), -RAD * Math.cos(a), 0]);
  return B.twoGrip(p, { r: { g: V.add(c, V.scale(h, HW)), axis: ax, palm: V.scale(h, -1) }, l: { g: V.sub(c, V.scale(h, HW)), axis: ax, palm: h } }, { guess: prev, extra: ['r', 'l'].flatMap((sd) => [L.obj.reg(`ch.shoulder_${sd}.plane`, 80, 0.02), L.obj.reg(`ch.elbow_${sd}.flex`, FLEX, 0.03), L.obj.reg(`ch.wrist_${sd}.pron`, 60, 0.03), L.obj.reg(`ch.shoulder_${sd}.axial`, -65, 0.015)]), seeds: [[80, 20, -20, 10, 90], [70, 15, 0, 10, 60], [85, 25, 20, 10, 120]], contacts: base.contacts, wDir: 1 });
}
// start: the lowest arm angle with the plate about 2 cm in front of the thighs
const clrAt = (e) => B.GB.plateClear(L.fk(key(e, 0, null, 0), base.contacts), plateOpt).d;
let lo = 0, hi = 45; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (clrAt(m) < 2) lo = m; else hi = m; }
const E0 = r1(hi), E1 = 90;
const poses = {}, err = {}, order = [];
let prev = null;
const add = (nm, e, psi, f) => { const q = key(e, psi, prev, f); err[nm] = q.__err; delete q.__err; delete q.__cost; poses[nm] = q; prev = q; order.push(nm); };
B.fsOf(N).forEach((f, i) => add(`k${i}`, E0 + (E1 - E0) * f, 0, f));
const NT = 5, R1 = [...Array(NT).keys()].map((i) => `r${i + 1}`), L1 = [...Array(2 * NT).keys()].map((i) => `l${i + 1}`), C1 = [...Array(NT).keys()].map((i) => `c${i + 1}`);
R1.forEach((nm, i) => add(nm, E1, PSI * (i + 1) / NT, 1));
L1.forEach((nm, i) => add(nm, E1, PSI - (PSI * (i + 1)) / NT, 1));
C1.forEach((nm, i) => add(nm, E1, -PSI + (PSI * (i + 1)) / NT, 1));
B.unwrapKeys(poses, order);
// the lowering reuses the raise keys (k5..k0); the level key at the end of the turns replaces the top key
poses[`k${N}`] = clone(poses[`c${NT}`]);
const kf = B.seqFrames(meta, [['setup', []], ['raise', B.fsOf(N).slice(1).map((_, i) => `k${i + 1}`)], ['turnR', R1], ['turnL', L1], ['level', C1], ['lower', [...Array(N).keys()].reverse().map((i) => `k${i}`)], ['reset', []]], 'k0');
const ex = B.H.module_(meta, base.contacts, poses, kf);
ex.props = [B.GB.plateProp(plateOpt)];
const W0 = L.fk(poses.k0, base.contacts), Wt = L.fk(poses[`k${N}`], base.contacts);
const tilt = (W) => { const g = B.EQ.barAt(W, 'handle'); return Math.atan2(-g.ax[1], g.ax[2]) / B.D2R; };
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (plate in front of the thighs)`, `${B.deg(B.humElev(Wt))} (shoulder height)`],
  'Plate rotation': ['Level', `${B.deg(tilt(L.fk(poses[`r${NT}`], base.contacts)))} to the right, ${B.deg(-tilt(L.fk(poses[`l${2 * NT}`], base.contacts)))} to the left`],
  Grip: [`Rim at 3 and 9 o'clock, ${r1(GW)} cm between the grip points (${D} cm plate)`, 'Unchanged'],
  Trunk: ['Upright, knees soft', 'Unchanged (square, no twist)'],
  Tempo: ['Pause 0.6 s at the thighs', '1.6 s up, 1.0 s right, 1.4 s to the left, 0.7 s level, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, plateOpt)] }), skip: /^(hand|thumb)_/, log: { err, E0 } });
