// Weighted Plate Pinch Curl: standing tall, a
// small weight plate (28 cm) pinched by its rim between the fingers and the thumb of the right hand, arm at the side,
// neutral (thumb-forward) wrist; curl the plate up with the elbow by the side, squeeze, lower slowly. The left arm hangs
// relaxed. Authored on the right side (the player mirrors it). Family b3-curls.js (standing curl poses) with the plate
// held item (src/gear/bars.js, one hand: pinched at the rim) and gear-bars.js plateClear.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/b3-curls');
const GB = require('./families/gear-bars');
const B = require('./families/b7-34');
const meta = require('./meta/weighted-plate-pinch-curl.json');
const ID = 'weighted-plate-pinch-curl', D = 28, PRON = +(process.env.PRON || 88);
const BOT = { plane: 20, elev: 12, flex: 8, pron: PRON, wflex: 0 };
const TOP = { plane: 85, elev: 20, flex: +(process.env.TF || 112), pron: PRON, wflex: +(process.env.WF || -30) };
const SQZ = Object.assign({}, TOP, { flex: TOP.flex + 2, elev: 21 });
const REST = { plane: 10, elev: 8, flex: 10, pron: 70 };
const at = (f) => C.mixArm(BOT, TOP, f);
const one = (a) => ({ r: a, l: REST });
const { contacts, poses } = C.standing({ bottom: one(BOT), up50: one(at(0.5)), top: one(TOP), squeeze: one(SQZ), down66: one(at(0.66)), down33: one(at(0.33)) });
const ph = (id) => C.phase(meta, id);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph('lift').start, pose: 'bottom' }, { t: 1.2, pose: 'up50' }, { t: ph('top').start, pose: 'top' }, { t: ph('top').end, pose: 'squeeze' },
  { t: 2.9, pose: 'down66' }, { t: 3.7, pose: 'down33' }, { t: ph('lower').end, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const props = [GB.plateProp({ two: false, D, side: 'r', thick: 3, id: 'plate' })];
const ex = C.assemble(meta, { contacts, poses, keyframes, props });
// whole loop: plate clear of the body (the pinching hand and forearm skipped) and of the floor
const tl = L.R.buildTimeline(ex);
let clr = { d: 1e9 }, low = 1e9;
for (let i = 0; i <= 200; i++) {
  const t = (i / 200) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), contacts);
  const c = GB.plateClear(W, { two: false, side: 'r', D, thick: 3 }, /^(hand_r|thumb_r|forearm_r)$/); if (c.d < clr.d) clr = { ...c, d: r1(c.d), t: r1(t) };
  const pd = GB.plateAt(W, { two: false, side: 'r', D, thick: 3 }); low = Math.min(low, pd.c[1] - pd.r);
}
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.squeeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.bottom, poses.squeeze, 'r', ['Arm straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom']);
const pk = B.peak(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ clr, plateLow: r1(low), pk })}`);
B.fail(ID, [clr.d < 0 && `plate into the body ${JSON.stringify(clr)}`, low < 0 && 'plate below the floor', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, ...B.limits(ex)]);
