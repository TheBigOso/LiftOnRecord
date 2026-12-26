// EZ Bar French Press on Exercise Ball:
// a lying EZ-bar triceps extension (French press / skull crusher) in a table-top bridge on a stability ball: the
// upper back and shoulders on the ball, hips lifted level with the shoulders (glutes holding the bridge), knees bent about
// 85 degrees, feet planted. Overhand grip on the inner cambers of an EZ curl bar (30 cm between the grip points). The upper
// arms stay still, tilted about 8 degrees back from vertical; only the elbows bend, until the bar is about 3 cm above the
// forehead (bisection on the head clearance), then straighten. The body is the flat-bench press base (b3-chest benchBase:
// trunk level at 45 cm) with the bench replaced by a ball under the upper back, sized so its top meets the back.
// Adapted from author-ez-bar-california-skullcrusher.js (EZ camber solve on b5-bbpress extDirs / extTarget).
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const F = require('./families/b5-bbpress');
const meta = require('./meta/ez-bar-french-press-on-exercise-ball.json');

const G = require('./families/gear-bars');
const GW = 30, CAMBER = G.EZ.camber, TILT = -8, TILT_TOP = -8, FLEX_TOP = 4, HEAD_CLEAR = 3;
const GA = require('./families/gear-attach');
const T = C.phaseT(meta), { B, base, contacts, foot } = C.benchBase(0);
const W0 = L.fk(base, contacts), Fr = C.trunkFrame(W0), S = W0.shoulder_r.p, dG = F.elbowToGrip(base);
let FLEX_BOT = 100;
const SEEDS = [[90, 90, -90, 10, -170], [90, 90, 0, 10, 90], [60, 80, -60, 30, 170], [100, 70, -80, 60, 170], [90, 80, 90, 40, 0]];
// f = 0 bottom ... 1 top (phase s = 1 - f: tilt and bend grow together, eased a little so the elbows lead)
// overhand on the cambers: the thumb-side axis turns from the bar axis (toward the midline, -Z) toward the palm normal
const ezAxes = (palm0) => { const c = Math.cos(CAMBER * L.R.DEG), sn = Math.sin(CAMBER * L.R.DEG), Z = [0, 0, -1], P = V.norm(palm0); return { thumb: V.add(V.scale(Z, c), V.scale(P, sn)), palm: V.sub(V.scale(P, c), V.scale(Z, sn)) }; };
function extKeyEZ(dirs, seeds) {
  const { E, g } = F.extTarget(S, dirs.ua, dirs.fa, dG, GW), ax = ezAxes(dirs.palm);
  const q = BB.armsOnBar(base, g, { palm: ax.palm, thumb: ax.thumb, ax: ax.thumb, dirW: 0.6, wristW: 0.01, guesses: seeds, elbow: E, elbowW: 2, extra: [F.wristAt(-6, 0.3)] });
  q.__err = V.len(V.sub(G.handFrame(L.fk(q, contacts), 'r', 'bar').p, g));
  return q;
}
const solve = (f, prev) => { const s = 1 - f, dirs = F.extDirs([0, 1, 0], [-1, 0, 0], TILT_TOP + (TILT - TILT_TOP) * s, FLEX_TOP + (FLEX_BOT - FLEX_TOP) * s); return F.strip(extKeyEZ(dirs, prev ? [F.seedOf(prev)] : SEEDS)); };
// bottom elbow bend: the bar HEAD_CLEAR cm above the head
{ let fa = 60, fb = 140; for (let i = 0; i < 16; i++) { FLEX_BOT = (fa + fb) / 2; const q = solve(0, null); if (F.clearHead(L.fk(q, contacts)).d > HEAD_CLEAR) fa = FLEX_BOT; else fb = FLEX_BOT; } FLEX_BOT = r1(fa); }
const path = F.refine(solve, 12, GW, contacts, { from: -1 });
const settle = solve(0.012, path[0].pose);
const { poses, keyframes } = F.repKeysF(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
const bar = G.ezProp({ width: GW, grip: 'inner', camber: CAMBER, plateD: 32 });
// the ball under the upper back (between the shoulder line and the lower ribs), top meeting the back
const UB = (W) => Math.min(H.bottomOf(W, 'chest'), H.bottomOf(W, 'traps_r'), H.bottomOf(W, 'traps_l'));
const SQ = 0.06, BX = r1(S[0] + 0.3 * (W0.pelvis.p[0] - S[0])), BALL_D = r1((UB(W0) + 0.4) / (1 - SQ));
const ball = GA.stabilityBall({ x: BX, d: BALL_D, squash: SQ, color: '#3d7fd6' });
ex.props = [ball.prop, bar];
let head = { d: 1e9 }, gripErr = 0, kink = 0;
for (const k of path) gripErr = Math.max(gripErr, F.widthErr(k.pose, contacts, GW));
// loop sweep: grip width, EZ bar vs body (incl. head) and floor, planted feet, camber match
const tl = L.R.buildTimeline(ex), sw = { width: [1e9, -1e9], barBody: 1e9, barBodyAt: null, barFloor: 1e9, slide: 0 };
for (let i = 0; i <= 400; i++) {
  const t = (i / 400) * ex.timeline.duration, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, contacts), ez = G.ezAt(W);
  sw.width = [Math.min(sw.width[0], ez.width), Math.max(sw.width[1], ez.width)]; kink = Math.max(kink, Math.abs(ez.camber - CAMBER));
  const c = G.ezClear(W, bar.params); if (c.d < sw.barBody) { sw.barBody = +c.d.toFixed(2); sw.barBodyAt = [c.id, +t.toFixed(2)]; }
  const h = F.clearHead(W); if (h.d < head.d) head = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) };
  for (const id of ['leg_r', 'leg_l']) { const k = pz.ik[id]; const cc = contacts.find((x) => x.id === id); sw.slide = Math.max(sw.slide, V.len(V.sub(W[cc.chain[2]].p, k.target))); }
}
sw.width = sw.width.map(r1); sw.widthRange = r1(sw.width[1] - sw.width[0]); sw.barFloor = 99; sw.kink = r1(kink);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, uaAng = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
const jaw = L.R.shapeWorld(Wb, L.rig.shapes.find((s) => s.id === 'jaw'));
set('Grip width', 'setup', `EZ bar inner cambers, ${GW} cm between the grip points (shoulder joints ${r1(2 * S[2])} cm apart), hands turned ${CAMBER}° toward neutral`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} (arms straight over the shoulders)`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} at the bottom`);
set('Upper arm angle', 'setup', `${d(uaAng(Wt))} from vertical`); set('Upper arm angle', 'peak', `${d(uaAng(Wb))} from vertical, tilted back toward the head (held)`);
set('Bar path', 'setup', `Over the shoulder joints, ${r1(bt.c[1] - S[1])} cm above them; table-top on a ${BALL_D} cm ball (hips ${r1(W0.hip_r.p[1])} cm, shoulders ${r1(S[1])} cm high)`); set('Bar path', 'peak', `Bottom: ${r1(bb.c[1] - S[1])} cm above the shoulder joints and ${r1(Math.abs(bb.c[0] - S[0]))} cm ${bb.c[0] < S[0] ? 'toward the head' : 'toward the feet'} from them, over the forehead; ${sw.barBody} cm from the body, ${head.d} cm from the head / neck at the closest`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`EZ Bar French Press on Exercise Ball: ball ${BALL_D} at ${BX}, flexB ${FLEX_BOT}; wrote ${L.write(ex)}\n  keys ${path.length} bar top ${bt.c.map(r1)} bottom ${bb.c.map(r1)} elbow ${r1(BB.elbowOf(Wt, 'r'))}/${r1(BB.elbowOf(Wb, 'r'))} ua ${r1(uaAng(Wb))} wrist ${poses.bottom.ch.wrist_r.flex}\n  sweep ${JSON.stringify(sw)} head ${JSON.stringify(head)} keyWidthErr ${gripErr.toFixed(2)}`);
if (sw.widthRange > 1.0 || gripErr > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barBody < 0.3 || head.d < 2) { console.error('FAIL: bar too close to the body or head'); process.exitCode = 1; }
if (sw.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
