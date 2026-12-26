// Weighted Plate Lying Side Oblique Crunch:
// the oblique crunch with the knees dropped to the side, holding a plate. Supine on a mat, knees
// bent and both legs lowered to the left so they rest (the pelvis rolled about 70 degrees, upper back flat), a weight
// plate hugged to the chest with both hands at 3 and 9 o'clock. Curl the head and shoulders straight up toward the
// ceiling, squeeze, lower. Authored on this side (authoredSide right; the player mirrors). The pelvis roll is solved
// with the upper back locked (b7-37 makeTwist); the curl is added to the thoracic segments afterwards; the arms are
// solved once in the chest frame (g3-benches armsAt, plate mode) and carried, so the grip width never changes.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const CB = require('./families/core-b');
const K = require('./families/b7-37');
const G3 = require('./families/g3-benches');
const GB = require('./families/gear-benches');
const GBR = require('./families/gear-bars');
const meta = require('./meta/weighted-plate-lying-side-oblique-crunch.json');

let base = K.supine90(0);
const HIPF = +(process.env.HIPF || 50), KNF = +(process.env.KNF || 100);
base = K.legHK(K.legHK(base, 'r', HIPF, KNF, -20, -3), 'l', HIPF, KNF, -20, -3);
// plate hugged to the chest (as g3-benches plate mode)
const Wb = L.fk(base), Tx = (v) => G3.dirIn(Wb, 'spine_t6', v), T6 = (o) => G3.inFrame(Wb, 'spine_t6', o);
const chestF = -Math.min(...['pecs_r', 'pecs_l', 'chest', 'ribcage'].map((s) => GB.shapePlane(Wb, s, { o: Wb.spine_t6.p, n: Tx([-1, 0, 0]) })));
const Dp = 30, gw = GBR.plateGripWidth(Dp), c = T6([chestF + 6, 2, 0]), ax = Tx([0, 1, 0]);
const arms = G3.armsAt(base, { g: V.add(c, V.scale(Tx([0, 0, 1]), gw / 2)), palm: Tx([0, 0, -1]), axis: ax, elbow: T6([chestF + 1, -12, 26]), wElbow: 0.3 },
  { g: V.add(c, V.scale(Tx([0, 0, -1]), gw / 2)), palm: Tx([0, 0, 1]), axis: ax, elbow: T6([chestF + 1, -12, -26]), wElbow: 0.3 });
const armErr = arms.__err; base = arms; delete base.__err; delete base.__cost;
const twist = K.makeTwist(base, { low: ['buttock_r', 'buttock_l', 'pelvis', 'thigh_l', 'thigh_r'] });
// knees to the left until the lower leg rests on the mat
const legLow = (p) => L.fk(p).knee_l.p[1] - 9;
const TH = -46, rest0 = twist(TH, -0.4);
console.log('  spine', ['spine_l5','spine_t12','spine_t6'].map((j) => rest0.ch[j].flex), 'knee_l', legLow(rest0).toFixed(1), 'feet', C.minOf(L.fk(rest0), ['foot_r', 'foot_l', 'calf_l', 'shank_l']).toFixed(1));
function curl(k) { const p = clone(rest0); let left = k; for (const j of ['spine_t12', 'spine_t6', 'spine_l5']) { const lim = L.rig.byId[j].limits.flex[1] - 1, room = Math.max(0, lim - rest0.ch[j].flex), d = Math.min(room, j === 'spine_l5' ? left : Math.min(left, k * 0.6)); p.ch[j].flex = r1(rest0.ch[j].flex + d); left -= d; } CB.neck(p, r1((rest0.ch.neck_c7.flex + (rest0.ch.head_c1.flex || 0)) + k * 0.8)); for (const s of ['r', 'l']) G3.copyArm(p, base, s); return p; }
const poses = { rest: curl(0), up1: curl(14), top: curl(30), hold: curl(31.5), down1: curl(11) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = K.keysFrom([['rest', 0], ['rest', T.curl.start], ['up1', (T.curl.start + T.curl.end) / 2], ['top', T.curl.end], ['hold', T.squeeze.end], ['down1', (T.lower.start + T.lower.end) / 2], ['rest', T.lower.end], ['rest', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props.push(GBR.plateProp({ two: true, D: Dp, thick: 4 }));
let wMin = 1e9, wMax = -1e9, chest = 1e9;
K.finish('weighted-plate-lying-side-oblique-crunch', ex, { fns: { upper: (W) => C.upperFromFloor(W), tilt: K.hipTilt, legLow: (W) => C.minOf(W, ['thigh_l', 'shank_l', 'calf_l', 'foot_l']),
  plate: (W) => { const pa = GBR.plateAt(W, { D: Dp }); wMin = Math.min(wMin, pa.width); wMax = Math.max(wMax, pa.width); chest = Math.min(chest, GBR.plateClear(W, { D: Dp }, /^(hand|thumb|forearm)_/).d); return pa.c[1] - pa.r; } },
  extra: () => [wMax - wMin > 1 && 'plate grip drifts', chest < -1.5 && `plate into the chest ${chest.toFixed(1)}`, armErr > 1 && `grip miss ${armErr}`] });
{ const W = L.fk(base); console.log('  base traps', C.minOf(W, ['traps_l', 'traps_r']).toFixed(2), JSON.stringify(base.ch.sc_l), 'rest traps', C.minOf(L.fk(rest0), ['traps_l', 'traps_r']).toFixed(2)); }
console.log(`  twist ${TH} armErr ${armErr} grip ${wMin.toFixed(1)}-${wMax.toFixed(1)} chestGap ${chest.toFixed(1)}`);
if (process.env.DBG) for (const [n, p] of [['base', base], ['rest0', rest0], ['rest', poses.rest], ['top', poses.top]]) { const W = L.fk(p); console.log(n, JSON.stringify(L.shapeMinY(W)), W.spine_t6.p.map(r1), JSON.stringify(p.ch.shoulder_l), JSON.stringify(p.ch.sc_l), JSON.stringify(p.root)); }
