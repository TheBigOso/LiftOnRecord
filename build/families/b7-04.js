// Batch 7 package b7-04 (cable pulldowns, rows, flys and band pulldowns). Shared helpers for the package's authors.
// Builds on g3-meta.js (meta from a compact spec), equip.js (EQ), eq-cable.js (C), b5-cablepull.js (B), b5-cablepush.js
// (P) and b6-08.js (X) without changing them.
//  - meta(spec): writes build/meta/<id>.json from a compact spec (g3-meta build) and returns it; the five standard phases
//    come from PULL(...) / FLY(...) when spec.phases is a function of nothing.
//  - lines(ex, list): least clearance of each cable / band line [anchor, side] from the body over the loop (only the hand
//    and forearm holding it are skipped).
//  - check(id, ex, opt): floor, planted contacts, channel jumps, joint limits, lines, optional extra probe; sets the
//    checks.measure range around the authored peak; fails the process on a problem.
//  - handlesFrom(anchor): two D-handles on one cable (a dual-handle attachment): one 'handle' prop per hand, same anchor.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { V, r1, clone } = L;
const G = require('./g3-meta');
const H = require('./hips');
const EQ = require('./equip');
const C = require('./eq-cable');
const X = require('./b6-08');

const gv = (n, slug, title) => [String(n), '', title, false];

// Standard pull loop: setup (start hold), pull, squeeze, return, reset. texts: [setup, pull, squeeze, return, reset]
const PULL = (texts, { t = [0.5, 1.3, 0.4, 2.0, 0.5], labels = ['Start position', 'Pull', 'Squeeze', 'Return under control', 'Stretch'], ids = ['setup', 'pull', 'squeeze', 'return', 'reset'], breath = ['natural', 'exhale', 'hold', 'inhale', 'natural'], effort = [0.3, 0.9, 1, 0.6, 0.3] } = {}) => {
  let s = 0; return ids.map((id, i) => { const a = +s.toFixed(2); s += t[i]; return [id, labels[i], a, +s.toFixed(2), breath[i], effort[i], texts[i]]; });
};

function meta(spec) {
  const m = G.build(spec);
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// Line clearances: list of { anchor, side, id? } (side = the holding hand). Returns { min, per: [{ d, id, t }] }.
function lineScanAt(W, list) {
  return list.map((ln) => EQ.lineClear(W, typeof ln.anchor === 'function' ? ln.anchor(W) : ln.anchor, EQ.gripPoint(W, ln.side).p, 0.5, { skip: ln.skip || new RegExp(`^(hand|thumb|forearm)_${ln.side}$`) }));
}

// opt: { planted, lines: [{ anchor, side }], minLine, probe(W, pz, t), measure: name, pad, maxJump, still }
function check(id, ex, { planted = ['leg_r', 'leg_l'], lines = [], minLine = 1, probe = null, measure = 'rootTravel', pad = 3, maxJump = 4, checkWidth = false } = {}) {
  const rep = C.scan(ex, { planted });
  let lc = { d: 1e9 };
  H.loopReport(ex, { planted, probe: (W, pz, t) => {
    lineScanAt(W, lines).forEach((c, i) => { if (c.d < lc.d) lc = { d: +c.d.toFixed(2), id: c.id, side: lines[i].side, t: +t.toFixed(2) }; });
    if (probe) probe(W, pz, t);
  } });
  rep.line = lines.length ? lc : { d: 1e9 };
  C.gate(id, rep, { minLine: lines.length ? minLine : -1e9, maxJump, checkWidth });
  C.limits(ex.poses);
  const fail = (m) => { console.error(`FAIL ${id}: ${m}`); process.exitCode = 1; };
  if (rep.dorsiR && (rep.dorsiR[1] > 35 || rep.kneeR[1] > 150)) fail(`leg limits ${rep.dorsiR} ${rep.kneeR}`);
  ex.checks.measure = { name: measure, min: 0, max: 1e6 };
  const pk = X.measurePeak(ex);
  ex.checks.measure = { name: measure, min: Math.max(0, Math.floor(pk - pad)), max: Math.ceil(pk + pad) };
  rep.peak = pk;
  return { rep, fail };
}

const handlesFrom = (anchor) => [
  { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: anchor.slice(), attach: { joint: 'wrist_r' } },
  { id: 'handle_l', kind: 'cable', attachment: 'handle', anchor: anchor.slice(), attach: { joint: 'wrist_l' } },
];
const handle = (anchor, side = 'r', id = 'handle') => ({ id, kind: 'cable', attachment: 'handle', anchor: anchor.slice(), attach: { joint: `wrist_${side}` } });

// Copy the right arm channels of src into dst's left arm (mirror image)
const ARMJ = ['shoulder', 'elbow', 'wrist', 'sc'];
function leftFrom(dst, src) { const q = clone(dst); for (const j of ARMJ) if (src.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(src.ch[`${j}_r`]); return q; }
function rightFrom(dst, src) { const q = clone(dst); for (const j of ARMJ) if (src.ch[`${j}_r`]) q.ch[`${j}_r`] = clone(src.ch[`${j}_r`]); return q; }

// Grip point clearance from a list of body shapes (cm, minus 3 cm for the handle)
function gripClear(W, side, ids, r = 3) { let best = { d: 1e9 }; const gp = EQ.gripPoint(W, side).p; for (const id of ids) { const d = EQ.pointShape(W, gp, id) - r; if (d < best.d) best = { d: +d.toFixed(2), id }; } return best; }

const d = X.d;
module.exports = { gv, PULL, meta, check, lineScanAt, handlesFrom, handle, leftFrom, rightFrom, gripClear, d };

// Base spec for lat pulldown style metas (seated under a high pulley). o overrides.
const LAT_BASE = (o) => Object.assign({
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Back (mid-back)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder adduction and extension, scapular depression, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'upper_traps*', 'spinal_extensors*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the upper arm down to the side.', biceps: 'Bends the elbow.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arm down and back.', forearm_flexors: 'Grip the handle.', upper_traps: 'Steady the shoulder girdle; should not shrug.', spinal_extensors: 'Hold the chest up.', core: 'Braces the trunk.' },
  breathing: ['Breathe out as you pull down, breathe in as the arms rise.', 'About 1.3 s down, short pause, about 2 s up'],
  rx: ['3-4', '8-15', '1.3-0.4-2-0.5 (down-pause-up-stretch, seconds)', '1-3 times a week', 'Add reps, then one plate on the stack'],
  sources: ['lehman2004', 'lusk2010', 'signorile2002'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'The cable load is user-chosen: pick a weight you can move with the trunk still and the shoulders down.'], modify: ['Shoulder discomfort overhead: stop a little lower at the top.'], regressions: ['Lighter load.', 'Band pulldown.'], progressions: ['Slower 3 s up.', 'Pause 1 s at the bottom.', 'Pull-up or chin-up.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
}, o);
module.exports.LAT_BASE = LAT_BASE;

// Base spec for seated cable row metas (box seat, foot plate, low pulley). o overrides.
const ROW_BASE = (o) => Object.assign({
  bodyPart: 'Back (mid-back, lats)', secondary: ['Upper arms (biceps)', 'Shoulders (rear deltoid)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension, scapular retraction, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral',
  equipment: ['Cable machine (low pulley)', 'Two D-handles on one cable', 'Box seat and foot plate'],
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'core', 'hamstrings*'], lengthened: ['lats*', 'rhomboids_midtrap*'] },
  notes: { lats: 'Pull the upper arms back beside the trunk.', rhomboids_midtrap: 'Draw the shoulder blades together.', post_deltoid: 'Helps pull the arms back.', biceps: 'Bend the elbows.', forearm_flexors: 'Grip the handles.', spinal_extensors: 'Bring the trunk upright and hold it.', core: 'Braces the trunk.', hamstrings: 'Steady the hips on the seat.' },
  breathing: ['Breathe out as you row, breathe in as the arms reach forward.', 'About 1.2 s pull, short squeeze, about 2 s return'],
  rx: ['3-4', '8-15', '1.2-0.4-2-0.5 (pull-squeeze-return-stretch, seconds)', '1-3 times a week', 'Add reps, then one plate on the stack'],
  sources: ['fenwick2009', 'lehman2004'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Keep the back flat; do not round to reach the pulley.'], modify: ['Back discomfort: keep the trunk upright the whole time.'], regressions: ['Lighter load.', 'Band seated row.'], progressions: ['Pause 1 s in the squeeze.', 'Slower 3 s return.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
}, o);
module.exports.ROW_BASE = ROW_BASE;

// Alternating two-handle fly: right arm path from P.flyPath (f = 0 hands together ... 1 open). The right arm closes while
// the left stays open, then the left closes while the right stays open. Phase ids (meta): setup, rightIn, rightSqueeze,
// rightOut, leftIn, leftSqueeze, leftOut, reset. Returns { poses, keyframes, path }.
const ALT_IDS = ['setup', 'rightIn', 'rightSqueeze', 'rightOut', 'leftIn', 'leftSqueeze', 'leftOut', 'reset'];
function altFly(meta, base, path) {
  const P = require('./b5-cablepush');
  const N = path.length - 1, open = P.strip(path[N].pose), poses = {};
  for (let i = 0; i <= N; i++) {
    const arm = P.strip(path[N - i].pose);
    poses[`R${i}`] = leftFrom(rightFrom(base, arm), open);
    poses[`L${i}`] = leftFrom(rightFrom(base, open), arm);
  }
  poses.R0 = poses.L0; poses.hold = clone(poses.L0);
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
  const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const kf = [{ t: 0, pose: 'R0' }];
  for (const s of ['R', 'L']) {
    const pin = s === 'R' ? ph.rightIn : ph.leftIn, sq = s === 'R' ? ph.rightSqueeze : ph.leftSqueeze, pout = s === 'R' ? ph.rightOut : ph.leftOut;
    if (s === 'R') kf.push({ t: pin.start, pose: 'R0' });
    for (let i = 1; i <= N; i++) kf.push({ t: +(pin.start + (pin.end - pin.start) * inv(i / N)).toFixed(3), pose: `${s}${i}` });
    kf.push({ t: sq.end, pose: `${s}${N}h` }); poses[`${s}${N}h`] = clone(poses[`${s}${N}`]);
    for (let i = N - 1; i >= 1; i--) kf.push({ t: +(pout.start + (pout.end - pout.start) * inv(1 - i / N)).toFixed(3), pose: `${s}${i}` });
    kf.push({ t: pout.end, pose: s === 'R' ? 'L0' : 'hold' });
  }
  if (ph.reset.end > kf[kf.length - 1].t) kf.push({ t: D, pose: 'R0' });
  return { poses, keyframes: kf };
}
module.exports.altFly = altFly; module.exports.ALT_IDS = ALT_IDS;

// Alternating fly phases and fly muscles
const ALT_PH = (inTxt, sqTxt, outTxt, setup, reset) => PULL([setup, inTxt('right'), sqTxt('right'), outTxt('right'), inTxt('left'), sqTxt('left'), outTxt('left'), reset], {
  ids: ALT_IDS, t: [0.5, 1.2, 0.5, 1.8, 1.2, 0.5, 1.8, 0.5], labels: ['Both arms open', 'Right arm in', 'Right squeeze', 'Right arm opens', 'Left arm in', 'Left squeeze', 'Left arm opens', 'Stretch'],
  breath: ['natural', 'exhale', 'hold', 'inhale', 'exhale', 'hold', 'inhale', 'natural'], effort: [0.45, 0.9, 1, 0.6, 0.9, 1, 0.6, 0.45] });
const FLY_MUSCLES = { target: ['pec*'], synergist: ['ant_deltoid*', 'biceps*'], stabilizer: ['core', 'serratus*', 'forearm_flexors*', 'obliques*'], lengthened: ['pec*', 'ant_deltoid*'] };
const FLY_NOTES = { pec: 'Prime mover: hugs the arm in across the chest (horizontal adduction); the open arm holds the stretch under load.', ant_deltoid: 'Helps bring the arm forward and in.', biceps: 'Holds the soft elbow bend.', core: 'Stops the trunk turning toward the working arm.', obliques: 'Resist the trunk twisting as one arm works.', serratus: 'Steadies the shoulder blades.', forearm_flexors: 'Grip the handles.' };
module.exports.ALT_PH = ALT_PH; module.exports.FLY_MUSCLES = FLY_MUSCLES; module.exports.FLY_NOTES = FLY_NOTES;

// Bear position (quadruped on the hands and the balls of the feet, knees hovering a few cm off the floor, flat back),
// supported on the left hand (arm contact, palm planted under the left shoulder) and both feet (leg contacts on the balls
// of the feet, plank foot orientation from push.js makePush). The right arm is free (its channels are the caller's).
// opt: { handZ, ankleZ, tilt (pelvis minus C7 height, cm), sc }. Returns { pose, contacts, hand, AR, AL, info }.
function bearBase({ handZ = 20, ankleZ = 11, tilt = -2, kneeHover = null } = {}) {
  const PU = require('./push');
  const pu = PU.makePush({ handZ, ankleZ });
  const cArmL = pu.contacts.find((c) => c.id === 'arm_l'), cLegR = pu.contacts.find((c) => c.id === 'leg_r'), cLegL = pu.contacts.find((c) => c.id === 'leg_l');
  const HAND = [0, pu.PALM, -handZ];
  let p = clone(pu.base);
  p.ch.hip_r = { flex: 90, abd: 3, rot: 0 }; p.ch.hip_l = clone(p.ch.hip_r); p.ch.knee_r = { flex: 90 }; p.ch.knee_l = { flex: 90 };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: 6 }; p.ch.head_c1 = { rot: 0, flex: 8 };
  p.ch.sc_l = { protract: 6, elevate: 0 }; p.ch.sc_r = { protract: 6, elevate: 0 };
  delete p.ik;
  const reachL = L.reach(6);
  const objs = [(W) => [(W.shoulder_l.p[0] - HAND[0]) * 3, (V.len(V.sub(W.shoulder_l.p, HAND)) - reachL) * 3, (W.pelvis.p[1] - W.neck_c7.p[1] - tilt) * 1]];
  p = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 300 }).pose;
  p.root.pos = p.root.pos.map((v) => +v.toFixed(2)); p.root.rot.pitch = +p.root.rot.pitch.toFixed(2);
  const W = L.fk(p);
  // ankles: knee about under the hip (thigh vertical), shank back to the ball of the foot on the floor
  const ay = pu.AR[1], ky = W.hip_r.p[1] - 40.6;
  const AX = r1(W.hip_r.p[0] - 2 - Math.sqrt(Math.max(0, 42.9 * 42.9 - (ky - ay) ** 2)));
  const AR = [AX, ay, ankleZ], AL = [AX, ay, -ankleZ];
  p.ik = { arm_l: { target: HAND, weight: 1 }, leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 } };
  const contacts = [cArmL, cLegR, cLegL];
  p = H.fitLeg(p, 'r', cLegR, AR); p = H.fitLeg(p, 'l', cLegL, AL);
  p = H.fitArm(p, 'l', cArmL, HAND, [{ shoulder_l: { plane: 90, elev: 80, axial: 0 }, elbow_l: { flex: 6 } }, { shoulder_l: { plane: 70, elev: 75, axial: 20 }, elbow_l: { flex: 10 } }]);
  delete p.__cost;
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in p.ch[j]) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  const Wf = L.fk(p, contacts);
  return { pose: p, contacts, hand: HAND, AR, AL, info: { knee: r1(H.kneeOf(Wf, 'r')), kneeY: r1(Wf.knee_r.p[1]), hipY: r1(Wf.hip_r.p[1]), shY: r1(Wf.shoulder_r.p[1]), wrist: +V.len(V.sub(Wf.wrist_l.p, HAND)).toFixed(2) } };
}
module.exports.bearBase = bearBase;
