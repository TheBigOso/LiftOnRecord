// Assisted Commando Pull up: the commando
// pull-up (author-commando-pull-up.js: the bar turned to run front to back over the head, neutral close staggered grip,
// pull up with the head passing the right side of the bar, lower, then the left side) performed kneeling on the
// counterweighted knee pad of an assisted pull-up machine. The upper body is the commando module's motion unchanged
// (hands planted on the bar); the legs are set to the kneeling position (knees bent about 92 degrees, shins level), and a
// lever knee pad (prop kind 'lever_machine', leg_press preset re-fitted as in gear-g3m.js assisted(): a counterweighted
// arm from a pivot behind, wide pad under the shins just below the knees) follows the shins up and down. Both sides in
// one loop (alternating). Family gear-g3m.js assisted() pad fit, gear-lever.js track.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const K = require('./families/b7-06');
const GLW = require('./families/gear-g3lower');

const ID = 'assisted-commando-pull-up';
const base = clone(require('../src/exercises/commando-pull-up.json'));
const ph = base.timeline.phases;
const cues = ['Kneel on the assist pad, hands close and staggered on the front-to-back bar (palms facing), arms long.', 'Set the shoulders down and back without bending the elbows.', 'Breathe out and pull up, bringing the head past the right side of the bar.', 'Chin above the bar on the right; brief hold.', 'Lower under control to the centre hang.', 'Pause in the hang with the shoulders set.', 'Pull up again, the head passing the left side of the bar.', 'Chin above the bar on the left; brief hold.', 'Lower under control.', 'Hang, then repeat.'];
const meta = K.writeMeta({
  id: ID, name: 'Assisted Commando Pull up', url: '', noCable: true,
  aliases: ['Machine-assisted commando pull-up', 'Kneeling assisted commando chin-up', 'Counterweight commando pull-up'],
  bodyPart: 'Back (lats)', secondary: ['Biceps', 'Waist (obliques)', 'Forearms'], equipment: ['Assisted pull-up machine (knee pad)', 'Pull-up bar (front to back)'],
  difficulty: 'Intermediate', mechanics: 'Compound', plane: 'Multiplanar', camera: 'threeQuarter',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*', 'obliques*'], stabilizer: ['core', 'infraspinatus*', 'serratus*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the body up to the bar (Youdas et al. 2010).', biceps: 'Bend the elbows; the neutral close grip loads them well (Youdas et al. 2010).', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps take the arms back.', forearm_flexors: 'Grip the bar.', obliques: 'Turn and steady the trunk as the head passes each side of the bar.', core: 'Keeps the body steady on the pad.', infraspinatus: 'Steadies the shoulders.', serratus: 'Controls the shoulder blades in the hang.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.3 s up, short hold, 1.8 s down each side'],
  rx: ['3', '4-8 per side', '1.3-0.4-1.8-0.5 (up-hold-down-pause, seconds)', '2 times a week', 'Less counterweight, then more reps'],
  phases: ph.map((p, i) => [p.id, p.label, +(p.end - p.start).toFixed(2), cues[i]]),
  breaths: ph.map((p) => p.breath), efforts: [0.2, 0.4, 0.9, 1, 0.6, 0.3, 0.9, 1, 0.6, 0.2],
  mistakes: [['Kicking or lifting off the pad', 'Keep the shins on the pad; let it follow you.'], ['Swinging the head around the bar', 'Pull, then lean the head past the bar under control.'], ['Half reps', 'Go from long arms to the chin over the bar each rep.'], ['Shrugging at the top', 'Keep the shoulders down.']],
  kin: [['Elbow flexion', 'From nearly straight to well bent at the top (clinical opinion)', ['youdas2010']], ['Grip', 'Neutral close grip, hands staggered on a front-to-back bar'], ['Body shift', 'Head passes alternately to each side of the bar (clinical opinion)'], ['Chin height', 'Chin over the bar at the top (clinical opinion)'], ['Knee pad', 'Counterweighted pad under the shins (machine design)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['youdas2010', 'lehman2004'],
  safety: { cautions: ['Set the counterweight before kneeling on the pad; step off only from the hang.', 'Shoulder pain at the top: shorten the range.'], modify: ['More counterweight.'], regressions: ['More counterweight.', 'Assisted neutral-grip chin-up.'], progressions: ['Less counterweight.', 'Unassisted commando pull-up.'] },
  measure: ['rootTravel', 30, 75], planted: ['arm_r', 'arm_l'],
});
const ex = GLW.attachMeta(clone(base), meta);
ex.exercise.kinematics.forEach((k) => { const b = base.exercise.kinematics.find((x) => x.measure === k.measure); if (b) { k.setup = b.setup; k.peak = b.peak; } });
// kneeling legs in every key
for (const p of Object.values(ex.poses)) for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 4, abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: 92 }; p.ch[`ankle_${s}`] = { dorsi: -30 }; }
const contacts = ex.contacts;
// with the shins on a pad the pelvis cannot turn with the chest: keep a quarter of the commando module's root yaw at the
// pelvis and move the rest into the thoracic spine (T12 and T6 share it), so the chest keeps its turn toward the bar
// (hands stay on their planted IK targets)
const fwd = (W) => L.Q.rot(W.spine_t6.q, [1, 0, 0]);
for (const p of Object.values(ex.poses)) {
  const Y = p.root.rot.yaw || 0; if (!Y) continue;
  const f0 = fwd(L.fk(p, contacts)); let best = null;
  for (const sg of [1, -1]) {
    const q = clone(p); q.root.rot.yaw = r1(Y * 0.25);
    const sr = r1(Math.max(-25, Math.min(25, sg * Y * 0.375)));
    q.ch.spine_t12 = Object.assign({}, q.ch.spine_t12, { rot: sr }); q.ch.spine_t6 = Object.assign({}, q.ch.spine_t6, { rot: sr });
    const e = V.len(V.sub(fwd(L.fk(q, contacts)), f0)); if (!best || e < best.e) best = { e, q };
  }
  Object.assign(p, best.q);
}
// and the hips cannot slide far sideways on the pad: half of the module's sideways root shift stays at the pelvis, the
// rest of the head's offset from the bar comes from side-bending the thoracic spine (T12 and T6 share it)
for (const p of Object.values(ex.poses)) {
  const z = p.root.pos[2]; if (Math.abs(z) < 0.5) continue;
  const h0 = L.fk(p, contacts).head_c1.p[2]; p.root.pos[2] = r1(z * 0.5); p.root.pos[0] = 0; // pelvis kept over the pad's line
  const s = L.solvePose(p, ['ch.spine_t12.latFlex'], [(W) => [(W.head_c1.p[2] - h0) * 2], (W, q) => [Math.max(0, Math.abs(q.ch.spine_t12.latFlex) - 15) * 5]], { iters: 200, contacts });
  const lf = r1(s.pose.ch.spine_t12.latFlex);
  p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { latFlex: r1(Math.max(-15, Math.min(15, lf * 0.55))) }); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { latFlex: r1(Math.max(-12, Math.min(12, lf * 0.45))) });
  p.__head = r1(L.fk(p, contacts).head_c1.p[2] - h0);
}
const headErr = Math.max(...Object.values(ex.poses).map((p) => Math.abs(p.__head || 0))); Object.values(ex.poses).forEach((p) => delete p.__head);
// bar clearance (the head must still pass beside the bar) and hands on their targets
const PBc = base.props[0]; let barMin = 1e9, slide = 0;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const pz = tl.pose((i / 600) * ex.timeline.duration), W = L.R.evalPose(L.rig, pz, contacts); for (const sd of ['r', 'l']) slide = Math.max(slide, V.len(V.sub(W[`wrist_${sd}`].p, pz.ik[`arm_${sd}`].target))); const c = EQ.segmentClear(W, [-60, 212, 0], [60, 212, 0], 1.6, { skip: /^(hand|thumb|forearm)_/, n: 30 }); barMin = Math.min(barMin, c.d); } }
console.log('  head z err', headErr, 'bar clear', r1(barMin), 'hand slide', r1(slide));
if (barMin < 0.5 || slide > 0.3) { console.error(`FAIL ${ID}: body into the bar (${r1(barMin)}) or hands off (${r1(slide)})`); process.exitCode = 1; }
// knee pad lever (gear-g3m assisted): pad under the shins just below the knees; pivot on the circle through the pad points
const Wh = L.fk(ex.poses.hang, contacts), Wtop = L.fk(ex.poses.rt, contacts), Wm = L.fk(ex.poses.r2, contacts), T = 0.15;
const sp = (W) => V.add(W.knee_r.p, V.scale(V.sub(W.ankle_r.p, W.knee_r.p), T));
const shin = 20 - EQ.pointShape(Wh, V.add(sp(Wh), [0, -20, 0]), 'shank_r'), off = r1(shin + 3 + 0.3);
const padAt = (W) => { const a = W.knee_r.p, b = W.ankle_r.p, d = V.norm([b[0] - a[0], b[1] - a[1], 0]); return V.add(sp(W), [-d[1] * off, d[0] * off, 0]); };
const P0 = padAt(Wh), P1 = padAt(Wtop), Pm = padAt(Wm);
const c3 = G3.circle3(P0, Pm, P1);
const pv = c3 && c3[2] > 50 && c3[2] < 220 && c3[0] < P0[0] ? { pivot: [r1(c3[0]), r1(c3[1]), 0] } : GL.pivotThrough(GL.machine('leg_press', {}), P0, P1, 140, (P1[1] - P0[1]) > 0 ? 1 : -1);
const follow = { joints: ['knee_r', 'ankle_r'], t: T, off };
const mk = (range) => GL.machine('leg_press', { pivot: pv.pivot, end: [r1(P0[0]), r1(P0[1]), 0], armZ: 34, endKind: 'pad', endSize: [24, 6, 64], endRot: [0, 0, 0], follow, range, seat: null, back: null, load: 'stack', stack: { x: r1(pv.pivot[0] - 18), z: 0, h: 130 }, pads: [], columns: [[r1(pv.pivot[0] - 4), 38]] });
const A1 = r1(GL.angleOf(mk([-179, 179]), Wtop, 'arm'));
const M = mk(G3.rangeOf(0, A1, 4));
ex.props = [base.props[0], M.prop];
const rep = GL.track(ex, M, { skip: /^(hand|thumb|foot|toe)_/ });
// the gear-lever off-arc distance includes the knees' sideways offset on the wide pad (the hips shift as the head passes
// the bar), so the gate gets a loose limit and the in-plane (x-y) distance to the arc is checked here
GL.gate(ID, rep, { maxOffArc: 16, minClear: -1.5 });
let offXY = 0; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 400) * ex.timeline.duration), contacts), t = GL.targetOf(M, W, 'arm'), e = GL.endAt(M, 'arm', GL.angleOf(M, W, 'arm')); offXY = Math.max(offXY, Math.hypot(t[0] - e[0], t[1] - e[1])); } }
if (offXY > 4) { console.error(`FAIL ${ID}: knee pad ${r1(offXY)} cm off the shins`); process.exitCode = 1; }
// knees over the pad width (the body shifts sideways as the head passes the bar)
let kz = 0, low = 1e9; H.loopReport(ex, { probe: (W) => { kz = Math.max(kz, Math.abs(W.knee_r.p[2]), Math.abs(W.knee_l.p[2])); low = Math.min(low, L.shapeMinY(W).y); } });
if (kz > 32 - 4) { console.error(`FAIL ${ID}: knees past the pad edge (${r1(kz)})`); process.exitCode = 1; }
if (low < 3) { console.error(`FAIL ${ID}: body near the floor (${r1(low)})`); process.exitCode = 1; }
const set = H.setKin(ex);
set('Body shift', 'peak', `Head beside the bar (${r1(barMin)} cm clear); hips shift half as far as in the free version, the thoracic spine side-bends and turns the chest toward the bar`);
set('Knee pad', 'setup', `Shins on the pad ${r1(P0[1])} cm high (knees bent ≈92°)`); set('Knee pad', 'peak', `Pad rises ${r1(P1[1] - P0[1])} cm with the shins; lever swings ${Math.abs(A1)}°; knees within ${r1(kz)} cm of the midline`);
console.log(`${ID}: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} A1 ${A1} offXY ${r1(offXY)} ${JSON.stringify({ arms: rep.arms, clear: rep.clear, floor: rep.floor })} knees z ${r1(kz)} low ${r1(low)}`);
