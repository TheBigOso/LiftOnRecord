// Trap Bar Standing Shrug: standing
// tall inside a hex (trap) bar, feet hip width, neutral grip on the side handles, arms long. The shoulder girdles elevate
// straight up (sc elevate about 20 degrees from the relaxed hang), hold, then lower slowly to a slight stretch. The arms re-solve to the handles
// at each key (seeded from the previous key) so the bar rises with the shoulders. Body, bar and arm solve copied from author-trap-bar-deadlift.js (b3-back
// hinge balanced over mid-foot, gear-bars armTo). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const C = require('./families/b3-curls');
const H = require('./families/hips');
const G = require('./families/gear-bars');
const T = require('./families/b7-10');
const meta = require('./meta/trap-bar-standing-shrug.json');

const F = makeFamily({ toe: 8, half: 11 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const bar = G.trapProp({ width: G.TRAP.width, plates: 1, plateD: 45 });
// the handle sits in the hollow of the closed fist (fingers round it), not across the heel of the palm (GYM-242 review)
bar.attach = { ...bar.attach, offset: [10, 3, 0] };
const HW = bar.params.width / 2, KG = 35;                 // 70 kg on the bar (35 kg per hand for balance)
const KNEE_TOP = 4, KNEE_B = +(process.env.KB ?? 98), FLOOR = 0.3;
// straight-arm reach from the shoulder to the handle point (neutral grip, elbow 4 degrees)
const reach = (() => { const q = clone(F.pose({ root: [0, 95, 0], pitch: 0, feet })); C.setArm(q, 'r', { plane: 0, elev: 0.01, axial: 0, flex: 4, pron: 90 }); const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r').p, W.shoulder_r.p)) - 0.3; })();
let gripWorst = 0, guess = null;
// arms straight down to the handles: handle under the shoulder (x), at z = +-HW, at the height a straight arm reaches
const arms = (p) => {
  const S = L.fk(p, F.contacts).shoulder_r.p, dz = HW - S[2], y = S[1] - Math.sqrt(reach * reach - dz * dz), g = [S[0], y, HW];
  const q = G.armTo(p, g, { grip: 'handle', axis: [1, 0, 0], thumb: [1, 0, 0], palm: [0, 0, -1], wDir: 1, guesses: guess ? [guess] : [[10, 15, 0, 5, 90], [60, 30, 0, 5, 90], [80, 60, 0, 5, 90]], extra: [(W, qq) => [(qq.ch.elbow_r.flex - 4) * 0.3, L.wrap(qq.ch.shoulder_r.plane) * 0.03, L.wrap(qq.ch.wrist_r.pron) * 0.02]], mirror: true });
  gripWorst = Math.max(gripWorst, q.__err); if (process.env.DBG) console.log('err', q.__err, JSON.stringify(q.ch.shoulder_r), JSON.stringify(q.ch.elbow_r), JSON.stringify(q.ch.sc_r)); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  return q;
};
function hinge(pitch, knee, g, elev = -2) {
  return B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }, sc: { protract: r1(6 * g), elevate: r1(elev - 4 * g) }, kg: KG, midfoot: 5, arms });
}
const E = { stand: -6, s25: -1, s50: 4, s75: 9, top: +(process.env.TOP ?? 14), topHold: +(process.env.TOP ?? 14) + 1 };
const poses = {}; for (const [k, e] of Object.entries(E)) poses[k] = hinge(0, KNEE_TOP, 0, e).pose;
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.raise.start, pose: 'stand' }, ...[['s25', 0.25], ['s50', 0.5], ['s75', 0.75]].map(([n, f]) => ({ t: +(ph.raise.start + (ph.raise.end - ph.raise.start) * f).toFixed(3), pose: n })), { t: ph.raise.end, pose: 'top' },
  { t: ph.hold.end - 0.3, pose: 'topHold' }, { t: ph.hold.end, pose: 'top' }, ...[['s75', 0.25], ['s50', 0.5], ['s25', 0.75]].map(([n, f]) => ({ t: +(ph.lower.start + (ph.lower.end - ph.lower.start) * f).toFixed(3), pose: n })), { t: ph.lower.end, pose: 'stand' }, { t: meta.timeline.duration, pose: 'stand' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [bar]));
const tl = L.R.buildTimeline(ex), D = meta.timeline.duration;
const tb = { width: [1e9, -1e9], clear: { d: 1e9 }, floor: 1e9 };
for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * D), ex.contacts), f = G.trapAt(W); tb.width = [Math.min(tb.width[0], f.width), Math.max(tb.width[1], f.width)]; const c = G.trapClear(W, bar.params); if (c.d < tb.clear.d) tb.clear = { ...c, d: r1(c.d) }; tb.floor = Math.min(tb.floor, G.trapMinY(W, bar.params)); }
const sc = T.holdScan(ex, []);
const Wt = F.fk(poses.top), Ws = F.fk(poses.stand), set = T.setKin(ex);
set('Shoulder girdle', 'setup', `Relaxed (sc elevate ${poses.stand.ch.sc_r.elevate}°)`); set('Shoulder girdle', 'peak', `sc elevate ${poses.top.ch.sc_r.elevate}°: shoulders rise ${r1(Wt.shoulder_r.p[1] - Ws.shoulder_r.p[1])} cm, bar ${r1(G.trapAt(Wt).c[1] - G.trapAt(Ws).c[1])} cm`);
set('Arm position', 'setup', `Arms long to the side handles (${bar.params.width} cm apart), neutral grip`); set('Arm position', 'peak', 'Unchanged; elbows straight');
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.raise.end - ph.raise.start)} s up, ${r1(ph.hold.end - ph.hold.start)} s hold, ${r1(ph.lower.end - ph.lower.start)} s down`);
const tf = Math.max(B.trunkLean(Ws), B.trunkLean(Wt)); ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(tf + 5) };
console.log(`Trap Bar Standing Shrug: wrote ${L.write(ex)} gripErr ${gripWorst.toFixed(2)}\n  ${JSON.stringify(tb)}\n  ${JSON.stringify(sc)}`);
T.gate('trap-bar-standing-shrug', sc, { extra: [tb.width[1] - tb.width[0] > 1 && 'grip width varies', gripWorst > 0.6 && 'hands off the handles', tb.clear.d < 0 && `bar into the body ${JSON.stringify(tb.clear)}`, tb.floor < 0 && 'bar through the floor'] });
