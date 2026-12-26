// Ring Straddle L Sit: support
// on gymnastic rings (straight arms by the sides, rings beside the hips, straps from a high beam), legs hanging. Lift the
// straight legs up and apart (hip flexion to about 92 degrees, abduction to about 35 degrees each side, toes pointed),
// hold the straddle L, then bring the legs together and down. The abduction grows with the flexion so the legs stay clear
// of the straps on the way up. Hands planted on the rings; each key solves root x / y for straight arms with the shoulders
// easing up to 8 cm ahead of the hands (b7-18.js support, as author-ring-handstand-to-l-sit.js). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const B = require('./families/b8-22');
const ID = 'ring-straddle-l-sit';
const meta = require('./families/b8-22-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const S = K.support({ WR: [0, ENV('WY', 95), ENV('WZ', 26)], pole: { r: [-0.6, 0.2, 0.6], l: [-0.6, 0.2, -0.6] } });
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { spine_t12: K.zs(), spine_t6: K.zs(), knee_r: { flex: 0 }, knee_l: { flex: 0 }, ankle_r: { dorsi: -36 }, ankle_l: { dorsi: -36 } });
const HIP0 = 8, HIP1 = ENV('HIP', 92), ABD1 = ENV('ABD', 35);
function body(f) {
  const p = clone(base), e = K.ease(f), hip = HIP0 + (HIP1 - HIP0) * e, abd = 1 + (ABD1 - 1) * Math.pow(Math.max(0, (hip - 30) / (HIP1 - 30)), 1.5);
  p.root = { pos: [0, 120, 0], rot: { pitch: r1(2 + 6 * e) } };
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`] = { flex: r1(hip), abd: r1(abd), rot: r1(-10 * e) }; p.ch[`sc_${sd}`] = { protract: r1(2 + 6 * e), elevate: -6 }; }
  p.ch.spine_l5 = { rot: 0, flex: r1(4 + 10 * e), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(4 * e), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(4 * e) }; p.ch.head_c1 = { rot: 0, flex: r1(4 * e) };
  return p;
}
const FS = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], poses = {}, costs = [];
let prev = null;
FS.forEach((f, i) => {
  const p = body(f); if (prev) p.root.pos = prev.root.pos.slice();
  const q = S.solveKey(p, [S.reachObj(ENV('EL', 6)), S.shoulderX(ENV('SX', 8) * f)], { paths: ['root.pos.0', 'root.pos.1'] });
  costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[`p${i}`] = q; prev = q;
});
const N = FS.length - 1;
poses.hold = clone(poses[`p${N}`]); for (const sd of ['r', 'l']) poses.hold.ch[`hip_${sd}`].flex = r1(poses.hold.ch[`hip_${sd}`].flex - 2);
K.wrapAll(poses);
const P = B.ph(meta);
const keyframes = [{ t: 0, pose: 'p0' }, { t: P.lift.start, pose: 'p0' }, ...FS.slice(1).map((f, i) => ({ t: +(P.lift.start + (P.lift.end - P.lift.start) * (i + 1) / N).toFixed(3), pose: `p${i + 1}` })),
  { t: 3.5, pose: 'hold' }, { t: P.hold.end, pose: `p${N}` }, ...FS.slice(0, -1).reverse().map((f, i) => ({ t: +(P.lower.start + (P.lower.end - P.lower.start) * (i + 1) / N).toFixed(3), pose: `p${N - 1 - i}` })), { t: P.reset.end, pose: 'p0' }];
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rg = S.rings(ex, { barY: 300, out: 12 });
ex.props = rg.props;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const W0 = L.fk(poses.p0, S.contacts), Wl = L.fk(poses[`p${N}`], S.contacts);
const legH = (W) => r1((W.ankle_r.p[1] + W.knee_r.p[1]) / 2 - W.hip_r.p[1]);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `${HIP0}° (legs hanging)`); set('Hip flexion', 'peak', `${poses[`p${N}`].ch.hip_r.flex}° (legs ${legH(Wl)} cm from hip height)`);
set('Hip abduction', 'setup', '≈1°'); set('Hip abduction', 'peak', `${poses[`p${N}`].ch.hip_r.abd}° each side, feet ${Math.round(Wl.ankle_r.p[2] - Wl.ankle_l.p[2])} cm apart`);
set('Arms', 'setup', 'Straight, rings beside the hips'); set('Arms', 'peak', 'Straight, unchanged');
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the beam; at least ${rg.clear.d} cm off the body`);
set('Tempo', 'setup', 'Support 0.8 s'); set('Tempo', 'peak', '1.2 s lift, 3 s hold, 1.2 s lower');
K.measureFit(ex, 'hipFlexion', 5);
const fails = [];
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < 2) fails.push(`near or below the floor ${JSON.stringify(rep.floorAt)}`);
if (rg.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(rg.clear)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, tilt: rg.tilt, clear: rg.clear, rep, legH: legH(Wl), measure: ex.checks.measure })}`);
K.report(ID, fails);
