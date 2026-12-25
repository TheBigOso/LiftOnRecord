// Ring Handstand to L Sit:
// gymnastic rings on a high frame (wrists 85 cm, straps from a 310 cm beam). From a handstand on straight arms, lower
// with the arms straight: the hips pike, the shoulders lean forward over the hands while the trunk turns down through
// horizontal (a piked lean with the legs hanging behind the hands) to upright, and the legs come forward to an L-sit
// (arms vertical by the sides, legs straight out at hip height). Hold, then press back up the same way to the handstand.
// Hands planted on the rings (arm contacts at the grips); each key sets the trunk pitch, hip pike, shoulder blades and
// head, and solves root x / y for straight arms with the shoulders a set distance ahead of the hands. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('ring-handstand-to-l-sit');

const ID = 'ring-handstand-to-l-sit', ENV = (k, d) => +(process.env[k] ?? d);
const S = K.support({ WR: [0, ENV('WY', 85), 21], pole: { r: [-0.6, 0.2, 0.6], l: [-0.6, 0.2, -0.6] } });
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { spine_t12: K.zs(), spine_t6: K.zs(), knee_r: { flex: 0 }, knee_l: { flex: 0 }, ankle_r: { dorsi: -36 }, ankle_l: { dorsi: -36 } });
const HIPMAX = ENV('HIPMAX', 108), HIPL = ENV('HIPL', 94), LEAN = ENV('LEAN', 14);
const hipAt = (u) => (u < 0.55 ? HIPMAX * K.ease(u / 0.55) : HIPMAX - (HIPMAX - HIPL) * K.ease((u - 0.55) / 0.45));
function body(u) {
  const p = clone(base), s = Math.sin(Math.PI * u);
  p.root = { pos: [0, 140, 0], rot: { pitch: r1(-178 + 180 * u) } };
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`] = { flex: r1(hipAt(u)), abd: 1, rot: 0 }; p.ch[`sc_${sd}`] = { protract: r1(4 + 10 * s), elevate: r1(16 * (1 - u)) }; }
  p.ch.spine_l5 = { rot: 0, flex: r1(2 + 8 * s), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-6 * (1 - u) + 3 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(-6 * (1 - u) + 3 * u) };
  return p;
}
const FS = Array.from({ length: 17 }, (_, i) => +(i / 16).toFixed(4)), poses = {}, costs = [];
let prev = null;
FS.forEach((u, i) => {
  const p = body(u); if (prev) p.root.pos = prev.root.pos.slice();
  const q = S.solveKey(p, [S.reachObj(ENV('EL', 7)), S.shoulderX(LEAN * Math.sin(Math.PI * u))], { paths: ['root.pos.0', 'root.pos.1'] });
  costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[`p${i}`] = q; prev = q;
});
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['lower', 'lsit', 'press']);
const ex = H.module_(meta, S.contacts, poses, kf.keyframes);
const rg = S.rings(ex, { barY: 310, out: 12 });
ex.props = rg.props;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const N = FS.length - 1, Wh = L.fk(poses.p0, S.contacts), Wl = L.fk(poses[`p${N}`], S.contacts), Wm = L.fk(poses[`p${Math.round(N / 2)}`], S.contacts);
const armTrunk = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const legH = (W) => r1((W.ankle_r.p[1] + W.knee_r.p[1]) / 2 - W.hip_r.p[1]);
const set = H.setKin(ex);
set('Shoulder flexion', 'setup', `Arms ${180 - armTrunk(Wh)}° from overhead in the handstand`); set('Shoulder flexion', 'peak', `${armTrunk(Wl)}° from the trunk line in the L-sit (arms by the sides); ${armTrunk(Wm)}° halfway`);
set('Hip flexion', 'setup', `${Math.round(poses.p0.ch.hip_r.flex)}° (straight handstand)`); set('Hip flexion', 'peak', `${Math.round(HIPMAX)}° pike on the way, ${Math.round(poses[`p${N}`].ch.hip_r.flex)}° in the L-sit (legs ${legH(Wl)} cm from hip height)`);
set('Body path', 'setup', `Shoulders over the hands, toes ${Math.round(Wh.toe_r.p[1])} cm up`); set('Body path', 'peak', `Shoulders up to ${LEAN} cm ahead of the hands halfway; lowest point ${r1(rep.floor)} cm above the floor`);
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the beam; at least ${rg.clear.d} cm off the body`);
set('Tempo', 'setup', `Handstand ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s down, ${r1(kf.t2 - kf.t1)} s L-sit, ${r1(kf.t3 - kf.t2)} s up`);
K.measureFit(ex, 'hipFlexion', 6);
const fails = [];
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < 2) fails.push(`near or below the floor ${JSON.stringify(rep.floorAt)}`);
if (rg.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(rg.clear)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`Ring Handstand to L Sit: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, tilt: rg.tilt, clear: rg.clear, rep, arm: [armTrunk(Wh), armTrunk(Wm), armTrunk(Wl)], legH: legH(Wl), measure: ex.checks.measure })}`);
K.report(ID, fails);
