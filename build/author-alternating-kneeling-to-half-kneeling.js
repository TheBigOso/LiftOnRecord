// Alternating Kneeling to Half Kneeling:
// tall kneeling on a mat (knees hip width, toes tucked: 'tuck' contacts, foot pitched 88 degrees about the toes),
// hands on the hips. The right foot lifts off its toes, swings forward and lands flat into half-kneeling (front shin about
// vertical, hips tall over the left knee), a short pause, and the same path back to tall kneeling; then the left foot.
// Keys from author-dumbbell-kneeling-hold-to-stand.js (lunge family: flat / rolled feet, leg fits), hands on hips; the left
// half is the right half mirrored. Bilateral, alternating.
const L = require('./lib');
const { Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const S4 = require('./families/b4-shoulders3');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('alternating-kneeling-to-half-kneeling');
const ENV = (k, d) => +(process.env[k] ?? d);
const TOE = 6, HALF = 9, F = makeFamily({ toe: TOE, half: HALF });
const TUCK = 88, BX = -40, XF = ENV('XF', 30);
const footQ = (pitch, yaw) => Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch));
const tuckC = (s) => Object.assign(L.legContact(s), { id: `tuck_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} foot (toes tucked)`, handRot: footQ(TUCK, s === 'r' ? -TOE : TOE).map((v) => +v.toFixed(6)) });
const contacts = [...F.contacts, tuckC('r'), tuckC('l')];
const tuckT = { r: F.rollTarget('r', TUCK, BX, HALF), l: F.rollTarget('l', TUCK, BX, -HALF) };
tuckT.l = [tuckT.r[0], tuckT.r[1], -tuckT.r[2]]; // exactly symmetric, so the mirrored half keeps the same planted targets
const roll = (s, pitch) => ({ c: 'roll', pitch, ballX: BX, z: s === 'r' ? HALF : -HALF });
const flat = (x, z, extra = {}) => Object.assign({ c: 'flat', x, z }, extra);
const arms = (p) => { const q = F.handsOnHips(p); delete q.__armCost; return q; };
function P(spec, tucked) {
  const p = F.pose(Object.assign(clone(spec), { arms }));
  delete p.__armCost;
  for (const s of ['r', 'l']) p.ik[`tuck_${s}`] = { target: tuckT[s].slice(), weight: tucked.includes(s) ? 1 : 0 };
  return p;
}
function kneelY(spec, sides) {
  let a = 25, b = 80;
  for (let i = 0; i < 22; i++) { const y = (a + b) / 2, s2 = clone(spec); s2.root[1] = y; const W = L.fk(F.pose(s2), F.contacts); if (Math.min(...sides.map((s) => S4.kneeLow(W, s))) > 0.3) b = y; else a = y; }
  const s2 = clone(spec); s2.root[1] = r1((a + b) / 2); return s2;
}
const sp = (root, feet, pitch = 0, spine = { l5: 0, t12: 0, t6: 0 }) => ({ root, pitch, spine, feet });
const kneel = kneelY(sp([0, 45, 0], { r: roll('r', TUCK), l: roll('l', TUCK) }), ['r', 'l']);
const Y = kneel.root[1];
const r1lift = sp([0, Y, -1.5], { r: flat(BX + 12, HALF, { lift: 16, w: 0, pitch: 80 }), l: roll('l', TUCK) }, -2);
const r15 = sp([0, Y, -1.5], { r: flat(-12, HALF, { lift: 15, w: 0, pitch: 80 }), l: roll('l', TUCK) }, -2);
const r2swing = sp([0, Y, -1.5], { r: flat(10, HALF, { lift: 14, w: 0, pitch: 35 }), l: roll('l', TUCK) }, -3);
const r3pre = sp([0, Y, -1], { r: flat(XF, HALF, { lift: 1, w: 0 }), l: roll('l', TUCK) }, -2);
const half = kneelY(sp([1, Y, -0.5], { r: flat(XF, HALF), l: roll('l', TUCK) }, -2), ['l']);
const poses = { kneel: P(kneel, ['r', 'l']), rA: P(r1lift, ['l']), rB: P(r15, ['l']), rC: P(r2swing, ['l']), rD: P(r3pre, ['l']), rHalf: P(half, ['l']) };
for (const n of ['rA', 'rB', 'rC', 'rD', 'rHalf']) poses[n.replace('r', 'l')] = K.mirrorPose(poses[n]);
K.wrapAll(poses);
const go = (ph, s) => [[ph, 0.2, `${s}A`], [ph, 0.37, `${s}B`], [ph, 0.55, `${s}C`], [ph, 0.8, `${s}D`], [ph, 1, `${s}Half`]];
const back = (ph, s) => [[ph, 0.2, `${s}D`], [ph, 0.45, `${s}C`], [ph, 0.63, `${s}B`], [ph, 0.8, `${s}A`], [ph, 1, 'kneel']];
const keyframes = K.kfAt(meta, [['setup', 0, 'kneel'], ['setup', 1, 'kneel'], ...go('stepR', 'r'), ['holdR', 1, 'rHalf'], ...back('backR', 'r'), ...go('stepL', 'l'), ['holdL', 1, 'lHalf'], ...back('backL', 'l'), ['reset', 1, 'kneel']]);
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 0.6, 62] }], contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };

const rep = F.report(ex);
let tuckSlide = 0, kneeFloorMin = 99;
{ const tl = L.R.buildTimeline(ex); let prev = null; for (let i = 0; i <= 800; i++) { const t = (i / 800) * ex.timeline.duration, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, contacts);
  for (const s of ['r', 'l']) { const k = pz.ik[`tuck_${s}`]; if (k.weight >= 0.999) tuckSlide = Math.max(tuckSlide, L.V.len(L.V.sub(W[`ankle_${s}`].p, k.target))); kneeFloorMin = Math.min(kneeFloorMin, S4.kneeLow(W, s)); }
  for (const id of ['leg_r', 'leg_l']) { const k = pz.ik[id]; if (k && k.weight >= 0.999 && prev && prev[id] && prev[id].weight >= 0.999) tuckSlide = Math.max(tuckSlide, L.V.len(L.V.sub(k.target, prev[id].target))); }
  prev = clone(pz.ik); } }
const Wk = L.fk(poses.kneel, contacts), Wh = L.fk(poses.rHalf, contacts);
K.kinFill(ex, {
  'Kneeling positions': [`Tall kneeling: knees ${2 * HALF} cm apart, hips ${Math.round(poses.kneel.ch.hip_r.flex)}°, toes tucked`, `Half-kneeling: front foot ${r1(XF - BX)} cm ahead of the back toes`],
  'Front knee': ['Kneeling', `≈${Math.round(F.kneeOf(Wh, 'r'))}° in half-kneeling (rear knee ≈${Math.round(F.kneeOf(Wh, 'l'))}°)`],
  Trunk: [`≈${Math.round(F.trunkLean(Wk))}° from vertical`, `≈${Math.round(F.trunkLean(Wh))}° in half-kneeling`], Tempo: ['Kneel 0.8 s', '1.05 s step, 0.45 s pause, 1 s back, each side'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = [];
if (rep.slide > 0.05 || tuckSlide > 0.05) fails.push(`planted foot slides ${rep.slide} ${tuckSlide.toFixed(3)}`);
if (rep.floor < -0.5 || kneeFloorMin < -0.5) fails.push(`below the floor ${rep.floor} ${kneeFloorMin}`);
console.log(`Alternating Kneeling to Half Kneeling: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} tuckSlide ${tuckSlide.toFixed(3)} kneeFloorMin ${kneeFloorMin.toFixed(2)} measure ${JSON.stringify(ex.checks.measure)}`);
K.report(meta.exercise.id, fails);
