// Ring Russian Dip: support on
// gymnastic rings (straps from a high beam), arms straight, knees bent with the feet behind. Lower into a dip (elbows to
// about 90 degrees, slight forward lean), then shift the shoulders back and lower the elbows until the forearms are about
// level with the hands (the Russian "forearm" position, hands still on the rings), pause, pull forward back into the
// bottom of the dip and press up to straight arms. Hands planted on the rings; each key solves root x / y for a
// shoulder-to-hand reach and a shoulder offset from the hands at a set trunk lean (b7-18.js support). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const B = require('./families/b8-22');
const ID = 'ring-russian-dip';
const meta = require('./families/b8-22-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const S = K.support({ WR: [0, ENV('WY', 110), 22], pole: { r: [-1, -0.5, 1.0], l: [-1, -0.5, -1.0] } });
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { spine_t12: K.zs(), spine_t6: K.zs(), knee_r: { flex: 85 }, knee_l: { flex: 85 }, ankle_r: { dorsi: -30 }, ankle_l: { dorsi: -30 } });
// key: elbow flex (reach), shoulder x offset from the hands (+ ahead), trunk lean (+ forward), shoulder blades
const KEYS = {
  top: { el: 4, sx: 0, lean: 2, sc: { protract: 2, elevate: -6 } },
  d1: { el: 35, sx: 3, lean: 8, sc: { protract: 4, elevate: 0 } },
  d2: { el: 65, sx: 6, lean: 14, sc: { protract: 6, elevate: 6 } },
  dip: { el: 92, sx: 8, lean: 18, sc: { protract: 8, elevate: 12 } },
  r1: { el: 95, sx: -2, lean: 14, sc: { protract: 4, elevate: 12 } },
  r2: { el: 95, sx: -10, lean: 10, sc: { protract: 0, elevate: 10 } },
  rus: { el: +ENV('RE', 106), sx: -ENV('RX', 22), lean: 6, sc: { protract: -4, elevate: 8 } },
};
function body(k) {
  const p = clone(base);
  p.root = { pos: [0, 120, 0], rot: { pitch: r1(-k.lean) } };
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`] = { flex: r1(10 + k.lean * 0.6), abd: 1, rot: 0 }; p.ch[`sc_${sd}`] = clone(k.sc); }
  p.ch.spine_l5 = { rot: 0, flex: 2, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-k.lean * 0.3) }; p.ch.head_c1 = { rot: 0, flex: r1(-k.lean * 0.3) };
  return p;
}
const poses = {}, costs = {};
let prev = null;
for (const [n, k] of Object.entries(KEYS)) {
  const p = body(k); if (prev) p.root.pos = prev.root.pos.slice();
  const q = S.solveKey(p, [S.reachObj(k.el), S.shoulderX(k.sx)], { paths: ['root.pos.0', 'root.pos.1'] });
  costs[n] = +q.__cost.toFixed(3); delete q.__cost; poses[n] = q; prev = q;
}
K.wrapAll(poses);
const P = B.ph(meta);
const sp = (a, b, names) => names.map((n, i) => ({ t: +(a + ((b - a) * (i + 1)) / names.length).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'top' }, { t: P.dip.start, pose: 'top' }, ...sp(P.dip.start, P.dip.end, ['d1', 'd2', 'dip']), ...sp(P.drop.start, P.drop.end, ['r1', 'r2', 'rus']), { t: P.hold.end, pose: 'rus' },
  ...sp(P.forward.start, P.forward.end, ['r2', 'r1', 'dip']), ...sp(P.press.start, P.press.end, ['d2', 'd1', 'top']), { t: P.reset.end, pose: 'top' }];
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rg = S.rings(ex, { barY: 300, out: +ENV('OUT', 14) });
ex.props = rg.props;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const W = (n) => L.fk(poses[n], S.contacts), elb = (w) => Math.round(180 - V.angle(V.sub(w.shoulder_r.p, w.elbow_r.p), V.sub(w.wrist_r.p, w.elbow_r.p)));
const Wd = W('dip'), Wr = W('rus'), faTilt = (w) => Math.round(Math.asin(Math.max(-1, Math.min(1, (w.wrist_r.p[1] - w.elbow_r.p[1]) / V.len(V.sub(w.wrist_r.p, w.elbow_r.p))))) * 180 / Math.PI);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elb(W('top'))}° in the support`); set('Elbow flexion', 'peak', `≈${elb(Wd)}° in the dip, ≈${elb(Wr)}° on the forearms`);
set('Forearms', 'setup', 'Vertical in the support'); set('Forearms', 'peak', `${faTilt(Wr)}° from level at the back position (hand above the elbow +)`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', `Shoulders ${KEYS.dip.sx} cm ahead of the hands in the dip, ${-KEYS.rus.sx} cm behind on the forearms`);
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm up, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps at least ${rg.clear.d} cm off the body`);
set('Tempo', 'setup', 'Support 0.6 s'); set('Tempo', 'peak', '1.2 s dip, 0.8 s back, 0.3 s pause, 0.8 s forward, 1.2 s press');
K.measureFit(ex, 'rootTravel', 4);
const fails = [];
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < 2) fails.push(`near or below the floor ${JSON.stringify(rep.floorAt)}`);
if (rg.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(rg.clear)}`);
if (Math.max(...Object.values(costs)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, clear: rg.clear, rep, elbows: [elb(Wd), elb(Wr)], fa: faTilt(Wr), elbowY: [r1(Wr.elbow_r.p[1]), r1(Wr.wrist_r.p[1])], measure: ex.checks.measure })}`);
K.report(ID, fails);
