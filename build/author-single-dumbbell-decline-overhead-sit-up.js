// Single Dumbbell Decline Overhead Sit-up: lying on a 25-degree
// decline bench (gear pack decline_bench), feet hooked under the roller (planted contacts), knees bent. One dumbbell held by
// its ends in both hands (palms on the plates) on straight arms overhead, in line with the trunk and a little above the
// board. Curl up and sit all the way up with the arms locked beside the ears, pause, roll back down slowly. Trunk keys and
// board from g3-benches declineSitup (as author-band-decline-sit-up.js); the arms are fixed to the thorax (same channels at
// every key, solved once with b7-14 wheelKey in the T6 frame). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/g3-benches');
const B = require('./families/b7-14');
const meta = require('./meta/single-dumbbell-decline-overhead-sit-up.json');
const ID = meta.exercise.id;

const LEN = 28, GAP = 23, LIFT = +(process.env.LIFT || 12), REACH = +(process.env.REACH || 56);
const quiet = console.log, qe = console.error; console.log = () => {}; console.error = () => {};
const ex = G.declineSitup(meta, { arms: 'none' });
console.log = quiet; console.error = qe; process.exitCode = 0;
const SU = G.declineSetup({ angle: 25, ankX: -26, headRest: 'hands' });
const first = ex.poses.lie, W = L.fk(first, ex.contacts), Tx = (v) => G.dirIn(W, 'spine_t6', v);
first.ch.sc_r = first.ch.sc_l = { protract: 4, elevate: 14 };
const W1 = L.fk(first, ex.contacts), mid = V.scale(V.add(W1.shoulder_r.p, W1.shoulder_l.p), 0.5);
const a = LIFT * B.D2R, dir = V.norm(V.add(V.scale(Tx([0, 1, 0]), Math.cos(a)), V.scale(Tx([1, 0, 0]), Math.sin(a))));
const armed = B.wheelKey(first, V.add(mid, V.scale(dir, REACH)), Tx([0, 0, 1]), B.perp(Tx([1, 0, 0]), dir), null, { gap: GAP, flex: 8 });
for (const p of Object.values(ex.poses)) for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) p.ch[`${j}_${s}`] = clone(armed.ch[`${j}_${s}`]);
ex.props.push({ id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } });
const chk = G.boardChecks(ex, SU.db);
// dumbbell clear of the body and of the board surface (plane through the pad)
const pad = SU.pad; let clr = { d: 1e9 }, board = { d: 1e9 };
{ const tl = L.R.buildTimeline(ex); for (let t = 0; t <= tl.duration; t += 0.04) { const Wx = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const c = B.wheelClear(Wx, LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) };
  const ctr = V.scale(V.add(Wx.wrist_r.p, Wx.wrist_l.p), 0.5), ax = V.norm(V.sub(Wx.wrist_r.p, Wx.wrist_l.p)); for (const e of [-14, 14]) { const d = V.dot(V.sub(V.add(ctr, V.scale(ax, e)), pad.o), pad.n) - 5.5; if (d < board.d) board = { d: +d.toFixed(2), t: +t.toFixed(2) }; } } }
const set = require('./families/hips').setKin(ex);
const Wl = L.fk(ex.poses.lie, ex.contacts), Wt = L.fk(ex.poses.topHold, ex.contacts);
set('Arms', 'setup', `Straight overhead (elbow ${B.deg(B.elbowAng(Wl))}), ${LIFT}° above the trunk line, dumbbell held by its ends`); set('Arms', 'peak', 'Unchanged: locked beside the ears to the top');
G.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: chk.rep.slide, sink: chk.pr.sink, parts: chk.pr.parts, floor: r1(chk.pr.floor), armErr: armed.__err, clr, board, measure: ex.checks.measure })}`);
G.fail(ID, chk.fails.concat([[armed.__err < 1, 'hands off the dumbbell'], [clr.d > -0.3, `dumbbell into the body ${JSON.stringify(clr)}`], [board.d > 0, `dumbbell into the board ${JSON.stringify(board)}`]]));
