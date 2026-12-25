// Tilt and Extend: supine on the
// mat, knees bent about 90 degrees with the feet flat (planted), palms planted by the hips. The pelvis tilts back (posterior
// tilt: the low back flattens into the mat, buttocks down, as author-pelvic-tilt.js); holding the tilt, the right leg
// slides out and straightens until the heel hovers just above the mat, then returns; then the left leg; then the tilt is
// released. The extending leg's contact is released (weight 0, channels set); the other foot stays planted.
const F = require('./families/b6-20');
const B = require('./families/b7-38');
const { L, V, r1, clone, CA } = F;
const meta = require('./meta/tilt-and-extend.json');

const lie = CA.lie({ kneeFlex: 90 });
const FT = CA.plantFeet(lie.pose, 90);
const HC = CA.handContacts();
const contacts = [...FT.contacts, ...HC];
const HT = CA.handTargets(FT.pose, { abd: 12 });
const neutral = CA.plantHands(FT.pose, HT, HC);
const W0 = L.fk(neutral, contacts);
const butt = (W) => Math.min(F.bottomOf(W, 'buttock_r'), F.bottomOf(W, 'buttock_l'));
const back = (W) => Math.min(F.bottomOf(W, 'chest'), F.bottomOf(W, 'traps_r'), F.bottomOf(W, 'traps_l'));
const B0 = butt(W0), K0 = back(W0), T6 = W0.spine_t6.p.slice();
function tilt(d) {
  let p = clone(neutral);
  p.root.rot.pitch = r1(neutral.root.rot.pitch + d);
  p = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.spine_l5.flex', 'ch.spine_t12.flex', 'ch.spine_t6.flex'], [
    (W) => [(butt(W) - B0) * 2, (back(W) - K0) * 2, ...V.sub(W.spine_t6.p, T6).map((v) => v * 40), Math.min(0, F.bottomOf(W, 'thigh_r') - 0.1) * 8, Math.min(0, F.bottomOf(W, 'thigh_l') - 0.1) * 8],
    L.obj.reg('ch.spine_t6.flex', neutral.ch.spine_t6.flex, 0.3), L.obj.reg('ch.spine_t12.flex', neutral.ch.spine_t12.flex, 0.1),
  ]).pose;
  for (const s of ['r', 'l']) p = CA.fitLeg(p, s, FT.targets[s], FT.contacts);
  for (const s of ['r', 'l']) p = CA.fitArm(p, s, HT[s], HC);
  p.ik = clone(neutral.ik);
  return p;
}
const TILT = 9;
const tilted = tilt(TILT);
// leg extension (side s): f = 0 planted ... 1 straight with the heel HOVER cm above the mat; the heel stays low on the way
const HOVER = 4;
function extend(s, f) {
  if (f <= 0) return clone(tilted);
  const k0 = tilted.ch[`knee_${s}`].flex, knee = r1(k0 + (3 - k0) * f), h = tilted.ch[`hip_${s}`];
  let p = clone(tilted);
  p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi: r1(tilted.ch[`ankle_${s}`].dorsi + (-8 - tilted.ch[`ankle_${s}`].dorsi) * f) };
  // hip flexion that puts the lowest point of the foot / calf at the hover height (rising from 1 cm early in the slide)
  const want = 1 + (HOVER - 1) * f;
  let lo = -10, hi = h.flex + 5;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; p.ch[`hip_${s}`] = { flex: m, abd: r1(h.abd * (1 - f)), rot: r1(h.rot * (1 - f)) }; if (F.minOf(L.fk(p, contacts), [`foot_${s}`, `calf_${s}`, `shank_${s}`]) < want) lo = m; else hi = m; }
  p.ch[`hip_${s}`].flex = r1(hi);
  p.ik[`leg_${s}`] = Object.assign({}, p.ik[`leg_${s}`], { weight: 0 });
  return p;
}
const ph = B.phaseEnds(meta);
const list = [[0, 'neutral', neutral], [ph.setup, 'neutral'], [(ph.setup + ph.tilt) / 2, 'half', tilt(TILT / 2)], [ph.tilt, 'tilt', tilted]];
const legSeq = (t0, t1, t2, s) => { const S = s.toUpperCase(); list.push([t0 + (t1 - t0) * 0.15, `e0${S}`, extend(s, 0.08)], [t0 + (t1 - t0) * 0.45, `e1${S}`, extend(s, 0.4)], [t0 + (t1 - t0) * 0.75, `e2${S}`, extend(s, 0.75)], [t1, `e3${S}`, extend(s, 1)],
  [t1 + (t2 - t1) * 0.25, `e2${S}`], [t1 + (t2 - t1) * 0.55, `e1${S}`], [t1 + (t2 - t1) * 0.85, `e0${S}`], [t2, 'tilt']); };
legSeq(ph.tilt, ph.extR, ph.retR, 'r');
legSeq(ph.retR, ph.extL, ph.retL, 'l');
list.push([(ph.retL + ph.release) / 2, 'half'], [ph.release, 'neutral']);
const { poses, keyframes } = B.timeline(list);
const ex = CA.buildModule(meta, poses, keyframes, contacts);
const Wn = L.fk(neutral, contacts), Wt = L.fk(tilted, contacts), We = L.fk(poses.e3R, contacts);
F.setKin(ex, 'Pelvic tilt', `Neutral (lumbar segment ${F.deg(neutral.ch.spine_l5.flex)}; low back ${F.bottomOf(Wn, 'abdomen').toFixed(1)} cm off the mat)`, `Posterior tilt ${F.deg(TILT)} (lumbar segment ${F.deg(tilted.ch.spine_l5.flex)}; low back ${F.bottomOf(Wt, 'abdomen').toFixed(1)} cm off the mat), held while the legs move`);
F.setKin(ex, 'Leg extension', `Knee ${F.deg(CA.kneeOf(Wt, 'r'))}, foot flat`, `Knee ${F.deg(CA.kneeOf(We, 'r'))}, heel ${F.minOf(We, ['foot_r', 'calf_r', 'shank_r']).toFixed(1)} cm above the mat (hip ${F.deg(poses.e3R.ch.hip_r.flex)})`);
F.setKin(ex, 'Other leg', 'Foot planted', 'Foot planted, knee unchanged');
F.setKin(ex, 'Tempo', `${ph.setup} s neutral, ${r1(ph.tilt - ph.setup)} s tilt`, '1.2 s extend, 1.1 s return per leg; 0.6 s release');
B.finish(ex, 'tilt-and-extend', { measure: 'hipFlexion' });
