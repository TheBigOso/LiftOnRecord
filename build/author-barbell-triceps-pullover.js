// Barbell Triceps Pullover:
// a bent-arm barbell pullover with a close overhand grip, lying along a flat bench
// with the head near its end, feet planted. From straight arms over the chest the elbows bend (the bar comes down over the
// face, triceps lengthening), then with the elbows held bent the upper arms swing back past the head until they are well
// overhead and the bar is behind the head, a short stretch; the arms pull the bar back over the face and the elbows
// straighten to finish over the chest. Bilateral. Built on the b3-chest lying base (head near the end of the pad, as the EZ
// pullover) and the b5-bbpress extension geometry (extDirs / extTarget / armKey: the upper arm at a tilt, the forearm folded
// by the elbow angle, the hands solved onto the bar at a constant grip width, the left arm mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const F = require('./families/b5-bbpress');
const G = require('./families/b8-42');

const meta = G.mkMeta('ez-bar-lying-straight-arms-pullover', {
  id: 'barbell-triceps-pullover', name: 'Barbell Triceps Pullover', url: '',
  aliases: ['Barbell bent-arm pullover', 'Close-grip barbell pullover', 'Barbell pullover and triceps extension'],
  exercise: { equipment: ['Barbell', 'Flat bench'], bodyPart: 'Back', secondaryBodyParts: ['Upper arms', 'Chest'], mechanics: 'Compound (shoulder extension + elbow extension)',
    muscles: { target: ['lats_r', 'lats_l', 'triceps_r', 'triceps_l'], synergist: ['pec_r', 'pec_l', 'serratus_r', 'serratus_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core', 'obliques_r', 'obliques_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'] } },
  labels: ['Bar over the chest, close grip', 'Bend the elbows, arms back behind the head', 'Stretch, bar behind the head', 'Pull over, straighten the elbows', 'Reset over the chest'],
  guideLabels: ['Bar comes over the face and behind the head', 'Elbows bent through the pullover'],
  cues: [
    'Lie along a flat bench, head near its end, feet planted; hold the bar over the chest with a close overhand grip (hands about shoulder width or a little narrower), arms straight.',
    'Breathe in, bend the elbows to bring the bar over the face, then keep them bent and let the upper arms travel back past the head.',
    'Pause with the bar behind the head and the upper arms overhead; ribs down, lower back on the bench.',
    'Breathe out and pull the bar back over the face with the elbows still bent, then straighten them to finish over the chest.',
    'Arms straight over the chest; repeat.',
  ],
  mistakes: [
    ['Elbows flaring wide', 'Keep the elbows pointing back past the head, about shoulder width apart.'],
    ['Arching the lower back in the stretch', 'Keep the ribs down; stop where the back starts to arch.'],
    ['Opening and closing the elbows during the pullover', 'Hold the elbow bend while the upper arms move; straighten only at the end.'],
    ['Dropping the bar too low behind the head', 'Stop when the upper arms are overhead; the bar must clear the bench.'],
    ['Hips lifting off the bench', 'Keep the glutes down and the feet planted.'],
  ],
  safety: { cautions: ['Use a light bar, and have a spotter hand it over and take it back.', 'The bar passes close to the face: move slowly and keep the grip firm.', 'Shoulder pain overhead: shorten the range behind the head (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], regressions: ['Dumbbell bent-arm pullover.', 'EZ bar skull crusher.'], progressions: ['Heavier bar in small steps.', 'Pause longer in the stretch.', 'Decline barbell pullover.'] },
  kinematics: [
    { measure: 'Grip', setup: '', peak: '', norm: 'Close overhand grip, about shoulder width (common coaching)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Bent about 70-90 degrees through the pullover (common coaching)', sources: [] },
    { measure: 'Shoulder flexion', setup: '', peak: '', norm: 'Upper arms travel back past the head (common coaching)', sources: [] },
    { measure: 'Bar clearance', setup: '', peak: '', norm: 'Bar clears the face, the head and the bench (safety)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 2 s down and 1.5 s up (clinical opinion)', sources: [] },
  ],
});
const GW = 36, FLEX_TOP = 5, FLEX_BENT = +(process.env.FB ?? 75);
const { B, base, contacts, foot } = C.benchBase(0, { hipX: 2 });
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, dG = F.elbowToGrip(base);
const SEEDS = [[90, 90, -90, 10, -170], [90, 90, 0, 10, 90], [60, 80, -60, 30, 170], [100, 70, -80, 60, 170], [90, 80, 90, 40, 0]];
const PAD_END = B.prop.center[0] - B.prop.size[0] / 2 - B.prop.backLength, PAD_TOP = B.top;
function key(tilt, flex, prev) {
  const dirs = F.extDirs([0, 1, 0], [-1, 0, 0], tilt, flex), { E, g } = F.extTarget(S, dirs.ua, dirs.fa, dG, GW);
  return F.armKey(base, contacts, g, { palm: dirs.palm, thumb: [0, 0, -1], E, elbowW: 3, wrist: -4, wristW: 0.3, dirW: 0.6, seeds: prev ? [F.seedOf(prev)] : SEEDS, extra: [(W, qq) => [(qq.ch.elbow_r.flex - flex) * 0.15]] });
}
// bar vs head and bench: clearance of the shaft (inside the hands) from the head shapes, and height above the pad top where
// the bar is over the pad
const benchGap = (W) => { const b = EQ.barAt(W, BB.GRIP), x = b.c[0], y = b.c[1]; if (x >= PAD_END) return y - EQ.BAR.shaftR - PAD_TOP; return Math.hypot(PAD_END - x, Math.max(0, y - PAD_TOP)) - EQ.BAR.shaftR; };
// deepest tilt behind the head with the bar 3 cm clear of the head and the pad
let ta = -8, tb = -100, ref = key(-8, FLEX_BENT, null);
for (let i = 0; i < 16; i++) { const m = (ta + tb) / 2, q = key(m, FLEX_BENT, ref), W = L.fk(q, contacts); if (F.clearHead(W).d > 3 && benchGap(W) > 3) { ta = m; ref = q; } else tb = m; }
const TILT_MAX = r1(ta);
// path, f = 0 (bottom: bar behind the head) ... 1 (top: arms straight over the chest): first the upper arms come back to
// vertical with the elbows bent (f 0..0.6), then the elbows straighten (f 0.6..1)
const TI = -6;
const at = (f) => (f <= 0.6 ? { tilt: TILT_MAX + (TI - TILT_MAX) * (f / 0.6), flex: FLEX_BENT } : { tilt: TI, flex: FLEX_BENT + (FLEX_TOP - FLEX_BENT) * ((f - 0.6) / 0.4) });
const N = 16, path = []; let prev = null;
for (let i = N; i >= 0; i--) { const f = i / N, a = at(f), q = F.strip(key(a.tilt, a.flex, prev)); path.unshift({ f, pose: F.unwrapTo(q, prev) }); prev = q; }
const settle = F.unwrapTo(F.strip(key(TILT_MAX + 1.5, FLEX_BENT, path[0].pose)), path[0].pose);
const { poses, keyframes } = C.repKeys(path, C.phaseT(meta), settle);
const ex = H.module_(meta, contacts, poses, keyframes);
const bench = clone(B.prop);
ex.props = [bench, BB.barbellProp()];

let head = { d: 1e9 }, bg = 1e9, gripErr = 0;
for (const k of path) gripErr = Math.max(gripErr, F.widthErr(k.pose, contacts, GW));
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const t = (i / 400) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), contacts), h = F.clearHead(W); if (h.d < head.d) head = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) }; bg = Math.min(bg, benchGap(W)); } }
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex);
const ua = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Grip', 'setup', `Overhand, ${GW} cm between the handle centres`); set('Grip', 'peak', 'Constant');
set('Elbow flexion', 'setup', `${G.deg(BB.elbowOf(Wt, 'r'))} (arms straight over the chest)`); set('Elbow flexion', 'peak', `${G.deg(BB.elbowOf(Wb, 'r'))}, held through the pullover`);
set('Shoulder flexion', 'setup', `Upper arms ${G.deg(ua(Wt))} from vertical`); set('Shoulder flexion', 'peak', `${G.deg(ua(Wb))} from vertical, back past the head`);
set('Bar clearance', 'setup', 'Over the chest'); set('Bar clearance', 'peak', `At least ${head.d} cm from the head and ${r1(bg)} cm above the pad (rig shapes)`);
const Tt = C.phaseT(meta); set('Tempo', 'setup', `Top ${Tt.h} s`); set('Tempo', 'peak', `${r1(Tt.b - Tt.h)} s down, ${r1(Tt.p - Tt.b)} s stretch, ${r1(Tt.r - Tt.p)} s up, ${r1(Tt.D - Tt.r)} s over the chest`);
G.measureRange(ex, meta, { name: 'trunkFlexion', pad: 3 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
G.barGate(ex, rep);
Object.assign(rep, { tiltMax: TILT_MAX, head, benchGap: r1(bg), keyWidthErr: +gripErr.toFixed(2) });
if (gripErr > 0.5) rep.bad.push('hands off the bar');
if (head.d < 2) rep.bad.push('bar too close to the head');
if (bg < 1) rep.bad.push('bar into the bench');
G.finish(ex, rep, 'Barbell Triceps Pullover');
