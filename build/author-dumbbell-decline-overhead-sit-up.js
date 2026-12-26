// Dumbbell Decline Overhead Sit-up:
// lying on a 25-degree decline bench (gear pack decline_bench), feet hooked under the roller (planted contacts). One
// dumbbell held by its ends in both hands with the arms straight overhead, angled about 35 degrees up from the trunk line
// (past the face). Curl and sit up toward the thighs with the arms fixed relative to the chest, pause, roll down slowly.
// Trunk keys from g3-benches declineSitup (arms free); the overhead arms are solved once in the chest frame (b6-07 bestArm,
// both grips on the dumbbell ends 30 cm apart) and copied to every key, so they ride with the trunk.
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/g3-benches');
const F = require('./families/b7-40');
const A = require('./families/b6-07');
const M = require('./families/b5-misc');
const meta = require('./meta/dumbbell-decline-overhead-sit-up.json');

const FWD = +(process.env.FWD ?? 35), GZ = 15;
const quiet = console.log, qe = console.error; console.log = () => {}; console.error = () => {};
const ex = G.declineSitup(meta, { arms: 'none' });
console.log = quiet; console.error = qe; process.exitCode = 0;
const first = ex.poses.lie, W = L.fk(first), T6 = (o) => G.inFrame(W, 'spine_t6', o), Tx = (v) => G.dirIn(W, 'spine_t6', v);
const mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), up = Tx([0, 1, 0]), fw = Tx([1, 0, 0]), z = Tx([0, 0, 1]);
const d = V.norm(V.add(V.scale(up, Math.cos(FWD * L.R.DEG)), V.scale(fw, Math.sin(FWD * L.R.DEG))));
const shZ = V.dot(V.sub(W.shoulder_r.p, mid), z), reach = L.reach(6);
const along = Math.sqrt(reach * reach - (shZ - GZ) ** 2 - 4) + +(process.env.EXT ?? 7);   // grip line distance from the mid-shoulder point
const c = V.add(mid, V.scale(d, along));
const thumb = V.norm(V.cross(z, d));
const SEEDS = [{ plane: 90, elev: 150, axial: 0, pron: 90, flex: 6 }, { plane: 90, elev: 130, axial: 0, pron: 90, flex: 6 }, { plane: 60, elev: 160, axial: 20, pron: 90, flex: 6 }];
let q = A.bestArm(first, [], 'r', { grip: V.add(c, V.scale(z, GZ)), palm: V.scale(z, -1), wPalm: 5, axis: thumb, wGrip: 4 }, SEEDS[0], SEEDS); const eR = q.__err; delete q.__err;
q = A.bestArm(q, [], 'l', { grip: V.sub(c, V.scale(z, GZ)), palm: z, wPalm: 5, axis: thumb, wGrip: 4 }, SEEDS[0], SEEDS); const eL = q.__err; delete q.__err;
for (const p of Object.values(ex.poses)) for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) if (q.ch[`${j}_${s}`]) p.ch[`${j}_${s}`] = clone(q.ch[`${j}_${s}`]);
ex.props.push({ id: 'db', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } });
const SU = G.declineSetup({ angle: 25, ankX: -26, headRest: 'hands' });
const chk = G.boardChecks(ex, SU.db, { skipSink: /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/ });
G.setMeasure(ex, 'hipFlexion');
let clr = { d: 1e9 }, low = 1e9, gap = [1e9, -1e9];
const tl = L.R.buildTimeline(ex);
for (let t = 0; t <= tl.duration; t += 0.05) { const Wx = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const cc = M.twoHandDbClear(Wx); if (cc.d < clr.d) clr = { d: cc.d, what: cc.what, t: +t.toFixed(2) }; low = Math.min(low, cc.minY); const gg = M.twoHandDb(Wx).gripGap; gap = [Math.min(gap[0], gg), Math.max(gap[1], gg)]; }
const pk = ex.poses.topHold, lie = ex.poses.lie, set = F.setKin(ex), dd = F.deg;
set('Trunk', 'Lying on the 25° decline, dumbbell held overhead in both hands', 'Sits up toward the thighs with the arms fixed overhead');
set('Lumbar flexion', dd(lie.ch.spine_l5.flex) + ' (slight lordosis)', `${dd(pk.ch.spine_l5.flex)} (L5-T12 segment)`);
set('Thoracic flexion', dd(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex), `${dd(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex)} at the top`);
set('Hip flexion', dd(lie.ch.hip_r.flex), dd(pk.ch.hip_r.flex));
const rep = require('./families/core-a').scan(ex);
console.log(`Dumbbell Decline Overhead Sit-up: wrote ${L.write(ex)}\n  ${JSON.stringify({ grip: [eR.grip, eL.grip].map(r1), slide: chk.rep.slide, sink: chk.pr.sink, parts: chk.pr.parts, floor: r1(chk.pr.floor), db: clr, low: r1(low), gap: gap.map(r1), limits: rep.limits, measure: ex.checks.measure })}`);
G.fail(meta.exercise.id, chk.fails.concat([[Math.max(eR.grip, eL.grip) < 1.5, 'grips off the dumbbell'], [!rep.limits.length, 'joint limits ' + rep.limits.slice(0, 3)], [clr.d > -0.3, `dumbbell into the body ${JSON.stringify(clr)}`], [low > 0.5, 'dumbbell at the floor'], [gap[1] - gap[0] < 1.5, 'grip gap changes']]));
