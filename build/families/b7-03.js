// Batch 7 package b7-03 helpers: meta from a compact spec (wraps g3-meta.js, sources copied by id from the library),
// a hanging-lever solver (front lever family on a pull-up bar or rings: the body pitched to a target angle with the
// centre of mass under the hands) and small shared bits. Used by the b7-03 authors only.
const fs = require('fs');
const path = require('path');
const M = require('./g3-meta');

const SAFE = 'Stop if you feel sharp, radiating or nerve-type pain.';
// spec.ref = productRef: url / title come from the package list (id, name)
function meta(spec) {
  const url = spec.url, num = (url.match(/videos\/(\d+)-/) || [])[1];
  const s = Object.assign({}, spec, { ref: [num, url, spec.name, false] });
  s.safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, spec.safety || {});
  if (!s.safety.cautions.includes(SAFE)) s.safety.cautions.unshift(SAFE);
  const m = M.build(s);
  if (spec.extra) spec.extra(m);
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
const gv = (id, n) => '';

module.exports = { meta, gv };

/* ---------------- Seated cable row with a straight bar (after author-cable-seated-wide-grip-row.js) ---------------- */
// opt: { HALF (grip point z), BAR (bar length), under (palms up), lean: [reach, finish], G: [dx past the chest, dy below
// the shoulder] for the finish, D1: [plane, elev] of the upper arm at the finish, chest: shape the bar finishes at }
function seatedBarRow(meta, opt = {}) {
  const L = require('../lib'); const { V, r1, clone } = L;
  const H = require('./hips'), EQ = require('./equip'), C = require('./eq-cable'), B = require('./b5-cablepull'), X = require('./b6-08');
  const id = meta.exercise.id, HALF = opt.HALF ?? 22, BAR = opt.BAR ?? 120, [LEAN0, LEAN1] = opt.lean || [14, -2], REACH = L.reach(15) + 7;
  const base = B.seatedBox({ toeUp: 90, dorsi: 28, knee: 25 });
  const plate = base.plate, top = plate.size[1];
  const ANCHOR = [r1(plate.center[0] + plate.size[0] / 2 + 6), r1(top + 5), 0];
  const trunkAt = (f, k) => {
    const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean);
    p.ch.sc_r = { protract: r1(10 - 22 * k), elevate: r1(1 - 3 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
    p.ch.neck_c7 = { rot: 0, flex: r1(-0.6 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.3 * lean) };
    return p;
  };
  const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts);
  const S0 = W0.shoulder_r.p, toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
  const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
  const [gx, gy] = opt.G || [6, 24];
  const G1 = [r1(B.extreme(W1, opt.chest || 'abdomen', [1, 0, 0])[0] + gx), r1(W1.shoulder_r.p[1] - gy), HALF];
  const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(...(opt.D1 || [-45, 35]));
  const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
  const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; };
  const P = opt.under ? V.norm([-0.15, 1, 0]) : V.norm([0.2, -1, 0]);
  const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))); return V.norm(V.sub(P, V.scale(u, V.dot(u, P)))); };
  const { poses, err, names } = B.pullKeys({
    contacts: base.contacts, trunkAt, guess: opt.guess || (opt.under ? { plane: 85, elev: 80, axial: -60, pron: -10, flex: 15 } : { plane: 75, elev: 80, axial: -50, pron: 170, flex: 15 }),
    gripAt, elbowAt, wElbowAt: (k) => 0.3 + 0.8 * k, palmAt, axis: [0, 0, 1], wPalm: 2,
  });
  const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
  const ex = H.module_(meta, base.contacts, poses, keyframes);
  ex.props = [base.seat, plate, EQ.cableTower(ANCHOR, { offset: [6, -40] }), X.barProp(ANCHOR, BAR)];
  ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, LEAN0 - 6), max: LEAN0 + 11 };
  const ck = X.twoHandChecks(id, ex, { anchor: ANCHOR, barLen: BAR, seat: base.seat, plate, bodyIds: ['abdomen', 'pelvis', 'ribcage', 'thigh_r', 'thigh_l', 'quad_r', 'quad_l'] });
  const rep = ck.rep;
  const Wr = L.fk(poses.start, base.contacts), Wf = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = X.d;
  set('Trunk lean', 'setup', `${d(B.trunkDeg(Wr))} forward of upright at the reach`); set('Trunk lean', 'peak', `${d(B.trunkDeg(Wf))} (upright) at the finish`);
  set('Elbow flexion', 'setup', `${d(C.elbowAng(Wr))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wf))}`);
  set('Elbow path', 'setup', `Upper arm ${d(X.shExt(Wr))} from the trunk line, reaching forward`); set('Elbow path', 'peak', `Upper arm ${d(B.armTrunk(Wf))} from the trunk, elbows ${Math.round(Wf.shoulder_r.p[0] - Wf.elbow_r.p[0])} cm behind the shoulders`);
  set('Shoulder blades', 'setup', 'Protracted (reaching forward)'); set('Shoulder blades', 'peak', 'Retracted (drawn together)');
  set('Grip', 'setup', `${opt.under ? 'Underhand (palms up)' : 'Overhand'}, ${Math.round(EQ.barAt(Wr).width)} cm between the hands on a ${BAR} cm bar`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
  set('Tempo', 'setup', 'Stretch 0.5 s at full reach'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  anchor ${ANCHOR} G0 ${G0.map(r1)} G1 ${G1}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify({ bar: ck.barClr, seat: ck.seatLow, plate: ck.plateClr, hand: ck.hand, peak: ck.peak })}`);
  return { ex, poses };
}
module.exports.seatedBarRow = seatedBarRow;

// Shared meta pieces for seated cable rows to a low pulley (seat box, foot plate)
function rowSpec(s) {
  return Object.assign({
    bodyPart: 'Back (lats and mid-back)', secondary: ['Upper Arms (biceps)', 'Shoulders (rear)'], difficulty: 'Beginner',
    mechanics: 'Compound (shoulder extension, scapular retraction and elbow flexion)', laterality: 'Bilateral, symmetric',
    breathing: ['Breathe out as you row, in as the arms reach forward.', 'About 1.2 s pull, 2 s return'],
    rx: ['3-4', '8-12', '1.2 s pull, 0.4 s squeeze, 2 s return', '2 times a week', 'Add load; then a 1 s pause at the body'],
    mistakes: [['Leaning far back to finish the rep', 'Keep the trunk between slightly forward and upright; lighten the stack.'], ['Shrugging as the bar comes in', 'Draw the shoulder blades back and down.'], ['Bending the wrists', 'Keep the wrists straight.'], ['Rounding the back at the reach', 'Reach with the arms and shoulder blades, not the low back.']],
    kin: [['Trunk lean', 'From slightly forward at the reach to upright at the finish, neutral spine (Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (common coaching)'],
      ['Elbow path', 'Elbows travel back past the trunk (common coaching)'], ['Shoulder blades', 'Protracted at the reach, retracted at the finish (Oyama 2010)', ['oyama2010']],
      ['Grip', 'Grip width stays the same on the bar'], ['Tempo', 'About 1-1.5 s pull and 2 s return (clinical opinion)']],
    sources: ['lehman2004', 'fenwick2009', 'oyama2010'],
    safety: { cautions: ['The cable load is user-chosen: pick a weight you can move with the trunk still and the shoulders down.', 'At the end of the set, lean forward and let the bar back to the stack slowly.'], modify: ['Low-back discomfort: keep the trunk upright with no lean at the reach.'], regressions: ['Lighter load.', 'Band seated row.'], progressions: ['Slower 3 s return.', 'Pause 1 s at the body.'] },
    camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  }, s);
}
const rowPhases = (reach, pull, squeeze, ret, reset) => [['setup', 'Full reach', 0, 0.5, 'natural', 0.3, reach], ['pull', 'Row', 0.5, 1.7, 'exhale', 1, pull], ['squeeze', 'Squeeze', 1.7, 2.1, 'hold', 1, squeeze], ['return', 'Return under control', 2.1, 4.1, 'inhale', 0.6, ret], ['reset', 'Stretch', 4.1, 4.6, 'natural', 0.3, reset]];
module.exports.rowSpec = rowSpec; module.exports.rowPhases = rowPhases;

/* ---------------- Hanging levers on a pull-up bar or rings (front lever family, back lever) ---------------- */
// KEY entries: { pitch (root pitch, deg: 0 hang, 90 horizontal face up, 180 inverted, -90 horizontal face down), hip, knee,
// ankle, spine: [l5, t12, t6] flex, neck: [c7, c1], sc: { protract, elevate }, flex (elbow), abd (hip) }.
// seq: [[key, t], ...]; between two different keys `steps` in-between keys are interpolated and solved. Each key solves
// root x / y so the shoulders sit an arm's length from the hands and the centre of mass is under the hands (a static
// hold; slow raises are close to static too). Arms: H.fitArm onto the fixed overhand grip, seeded from the previous key.
// opt.rings: { Ls (strap length), half (grip z) } draws a ring per hand on a vertical strap from a bar above.
function leverHang({ keys, seq, meta, barH = 232, gz = 25, rings = null, steps = 3, comW = 2 }) {
  const L = require('../lib'); const { R, V, rig, r1, clone } = L;
  const H = require('./hips'), EQ = require('./equip'), HB = require('./b5-barkb'), GB = require('./gear-bars');
  const grip0 = rings ? barH : barH; // the hands' grip height (rings: the ring bottoms)
  const PB = EQ.pullupBar({ height: rings ? grip0 + rings.Ls + 1.6 : barH, width: 120 });
  const bar = PB.bar;
  const G = HB.overhandGrip({ bar: { c: [0, grip0, 0], r: bar.r }, barH: grip0, gz: rings ? rings.half : gz, tilt: rings ? 0 : 5 });
  const { WT, contacts } = G;
  const st = L.POSES.standing();
  function bodyPose(k, root) {
    const p = clone(st.pose); delete p.ik;
    p.root.pos = root.slice(); p.root.rot = { pitch: k.pitch, yaw: 0, roll: 0 };
    ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine[i] }; });
    p.ch.neck_c7 = { rot: 0, flex: k.neck[0] }; p.ch.head_c1 = { rot: 0, flex: k.neck[1] };
    p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: k.hip, abd: k.abd ?? 1, rot: 0 }; p.ch[`knee_${s}`] = { flex: k.knee }; p.ch[`ankle_${s}`] = { dorsi: k.ankle }; }
    return p;
  }
  const armGuess = (elev, plane, flex) => ['r', 'l'].reduce((o, s) => Object.assign(o, { [`shoulder_${s}`]: { plane, elev, axial: 0 }, [`elbow_${s}`]: { flex } }), {});
  let prevArms = null;
  function solveKey(k) {
    const want = L.reach(k.flex) - (k.slack ?? 1);
    const res = (x) => { const W = L.fk(bodyPose(k, [x[0], x[1], 0])); return [(V.len(V.sub(W.shoulder_r.p, WT.r)) - want) * 3, (HB.comX(W) - WT.r[0] - (k.comDX || 0)) * comW, Math.max(0, W.shoulder_r.p[1] - WT.r[1] + 25) * 5]; };
    let best = null;
    for (const s0 of [[0, 110], [-40, 150], [40, 150], [0, 190], [-60, 120], [60, 120]]) { const sol = R.solveLM(s0, res, { iters: 300 }); if (!best || sol.cost < best.cost) best = sol; }
    let p = bodyPose(k, [r1(best.x[0]), r1(best.x[1]), 0]);
    // arm seeds: the previous key's arms, then elevation from the shoulder-to-hand direction against the trunk
    const W = L.fk(p), up = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), aDir = V.norm(V.sub(WT.r, W.shoulder_r.p));
    const e = V.angle(aDir, V.scale(up, -1));
    const seeds = [armGuess(e, 20, k.flex), armGuess(e, 85, k.flex), armGuess(e, 30, k.flex), armGuess(e, -50, k.flex), armGuess(Math.max(5, e), 140, k.flex)];
    p.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 } };
    for (const s of ['r', 'l']) {
      const c = contacts.find((cc) => cc.id === `arm_${s}`);
      const g = (prevArms ? [prevArms] : []).concat(seeds).map((o) => ({ [`shoulder_${s}`]: clone(o[`shoulder_${s}`]), [`elbow_${s}`]: clone(o[`elbow_${s}`]), ...(o[`wrist_${s}`] ? { [`wrist_${s}`]: clone(o[`wrist_${s}`]) } : {}) }));
      p = H.fitArm(p, s, c, WT[s], g); delete p.__cost;
    }
    prevArms = {}; for (const j of ['shoulder', 'elbow', 'wrist']) for (const s of ['r', 'l']) prevArms[`${j}_${s}`] = clone(p.ch[`${j}_${s}`]);
    return { pose: p, cost: best.cost };
  }
  const lerp = (a, b, f) => a + (b - a) * f;
  function lerpKey(a, b, f) {
    const o = { spine: a.spine.map((v, i) => lerp(v, b.spine[i], f)), neck: a.neck.map((v, i) => lerp(v, b.neck[i], f)), sc: { protract: lerp(a.sc.protract, b.sc.protract, f), elevate: lerp(a.sc.elevate, b.sc.elevate, f) } };
    for (const c of ['pitch', 'hip', 'knee', 'ankle', 'flex']) o[c] = lerp(a[c], b[c], f);
    o.abd = lerp(a.abd ?? 1, b.abd ?? 1, f); o.comDX = lerp(a.comDX || 0, b.comDX || 0, f);
    return o;
  }
  const poses = {}, place = {}, keyframes = [];
  const put = (n, k) => { if (poses[n]) return; const s = solveKey(k); poses[n] = s.pose; place[n] = +s.cost.toFixed(4); };
  const ease = (x) => x * x * (3 - 2 * x);
  seq.forEach(([n, t], i) => {
    if (i > 0 && seq[i - 1][0] !== n) {
      const [pn, pt] = seq[i - 1];
      for (let j = 1; j <= steps; j++) {
        const f = j / (steps + 1), nm = `${pn}_${n}_${j}`; put(nm, lerpKey(keys[pn], keys[n], ease(f)));
        keyframes.push({ t: +(pt + (t - pt) * f).toFixed(3), pose: nm });
      }
    }
    put(n, keys[n]);
    keyframes.push({ t, pose: n });
  });
  const ex = H.module_(meta, contacts, poses, keyframes);
  for (const p of Object.values(ex.poses)) p.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 } };
  // props: bar, or bar + rings on vertical straps (ring tilt fitted so the ring points up its strap)
  let anchors = null, ringFit = null;
  if (rings) {
    const W0 = L.fk(poses[seq[0][0]], contacts);
    anchors = {}; for (const s of ['r', 'l']) { const g = EQ.gripPoint(W0, s, 'handle').p; anchors[s] = [r1(g[0]), r1(g[1] + rings.Ls), r1(g[2])]; }
    const Ws = Object.values(poses).map((p) => L.fk(p, contacts));
    ringFit = { r: GB.ringTiltFit(Ws, 'r', anchors.r), l: GB.ringTiltFit(Ws, 'l', anchors.l) };
    ex.props = [EQ.pullupBar({ height: anchors.r[1] + 1.6, width: 120 }).prop, ...GB.ringProps({ anchors, tilt: { r: ringFit.r.tilt, l: ringFit.l.tilt } })];
  } else ex.props = [PB.prop];
  // loop self-check: hands planted, floor, body clear of the bar (or the straps), legs apart, limits
  const barA = V.sub(bar.c, [0, 0, 60]), barB = V.add(bar.c, [0, 0, 60]);
  const tl = R.buildTimeline(ex), Dur = ex.timeline.duration;
  const rep = { slide: 0, floor: 1e9, floorAt: null, bar: 1e9, barAt: null, comX: 0, strap: 1e9 };
  for (let i = 0; i <= 720; i++) {
    const t = (i / 720) * Dur, W = R.evalPose(rig, tl.pose(t), ex.contacts);
    for (const s of ['r', 'l']) { const sl = V.len(V.sub(W[`wrist_${s}`].p, WT[s])); if (sl > rep.slide) rep.slide = sl; }
    const f = L.shapeMinY(W); if (f.y < rep.floor) { rep.floor = f.y; rep.floorAt = [f.id, +t.toFixed(2)]; }
    if (!rings) { const c = EQ.segmentClear(W, barA, barB, bar.r, { skip: /^(hand|thumb)_/, n: 24 }); if (c.d < rep.bar) { rep.bar = c.d; rep.barAt = [c.id, +t.toFixed(2)]; } }
    else for (const s of ['r', 'l']) { const c = GB.strapClear(W, s, anchors[s], { skip: /^(hand|thumb|forearm)_/ }); if (c.d < rep.strap) { rep.strap = c.d; rep.strapAt = [c.id, s, +t.toFixed(2)]; } }
    rep.comX = Math.max(rep.comX, Math.abs(HB.comX(W) - WT.r[0]));
    rep.slideAt = rep.slideAt || null; if (V.len(V.sub(W.wrist_r.p, WT.r)) >= rep.slide && rep.slide > 0.05) rep.slideAt = +t.toFixed(2);
  }
  for (const k of ['slide', 'floor', 'bar', 'comX', 'strap']) rep[k] = +rep[k].toFixed(2);
  const viol = HB.limitViolations(ex), fail = [];
  if (rep.slide > 0.05) fail.push('hands slide');
  if (rep.floor < 0.5) fail.push(`body near the floor ${JSON.stringify(rep.floorAt)}`);
  if (!rings && rep.bar < 0.5) fail.push(`body through the bar ${JSON.stringify(rep.barAt)}`);
  if (rings && rep.strap < 0) fail.push(`strap through the body ${JSON.stringify(rep.strapAt)}`);
  if (ringFit && (ringFit.r.residual > 25)) fail.push(`ring tilt residual ${ringFit.r.residual}`);
  if (Math.max(...Object.values(place)) > 0.5) fail.push(`placement ${JSON.stringify(place)}`);
  if (viol.length) fail.push(`joint limits ${viol.join(', ')}`);
  return { ex, poses, place, rep, fail, WT, anchors, ringFit, contacts };
}
// whole-body angle from horizontal (deg): shoulder-to-ankle line; trunk and thigh angles from horizontal
function leverAngles(W) {
  const L = require('../lib'); const { V } = L;
  const ang = (a, b) => { const d = V.sub(b, a); return Math.atan2(d[1], Math.hypot(d[0], d[2])) / (Math.PI / 180); };
  return { body: ang(W.shoulder_r.p, W.ankle_r.p), trunk: ang(W.neck_c7.p, W.pelvis.p), thigh: ang(W.hip_r.p, W.knee_r.p), armTrunk: V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)) };
}
module.exports.leverHang = leverHang; module.exports.leverAngles = leverAngles;

// Meta defaults for the lever holds and raises (front lever family on a bar or rings, back lever)
function leverSpec(s) {
  const back = !!s.back;
  return Object.assign({
    bodyPart: 'Waist (abdominals) and back (lats)', secondary: back ? ['Chest', 'Shoulders (front)', 'Upper Arms (biceps)'] : ['Back (lats)', 'Shoulders (rear)', 'Upper Arms (triceps)'],
    difficulty: 'Advanced', mechanics: back ? 'Isometric (straight-arm shoulder flexor hold, whole-body brace)' : 'Isometric and straight-arm shoulder extension (whole-body brace)', laterality: 'Bilateral, symmetric',
    muscles: back ? { target: ['pec*', 'ant_deltoid*', 'biceps*'], synergist: ['core', 'spinal_extensors*', 'glute_max*'], stabilizer: ['forearm_flexors*', 'rhomboids_midtrap*', 'hamstrings*', 'lats*'], lengthened: ['pec*', 'ant_deltoid*', 'biceps*'] }
      : { target: ['lats*', 'core'], synergist: ['post_deltoid*', 'triceps*', 'rhomboids_midtrap*', 'obliques*'], stabilizer: ['forearm_flexors*', 'hip_flexors*', 'glute_max*', 'serratus*'] },
    notes: back ? { pec: 'Holds the straight arms from being pulled behind the body.', ant_deltoid: 'Holds the shoulders against extension.', biceps: 'The long head guards the front of the shoulder with the elbows straight.', core: 'Keeps the body in one line.', spinal_extensors: 'Keep the back flat face down.', glute_max: 'Keep the hips extended.', forearm_flexors: 'Grip.', rhomboids_midtrap: 'Steady the shoulder blades.', hamstrings: 'Keep the legs in line.', lats: 'Steadies the shoulder.' }
      : { lats: 'Pull the straight arms down toward the hips to hold the body up.', core: 'Rectus abdominis keeps the pelvis in line with the trunk.', post_deltoid: 'Helps extend the shoulders.', triceps: 'The long head helps extend the shoulders and keeps the elbows straight.', rhomboids_midtrap: 'Hold the shoulder blades set.', obliques: 'Brace the trunk.', forearm_flexors: 'Grip.', hip_flexors: 'Hold the legs up in line.', glute_max: 'Keep the hips extended.', serratus: 'Steadies the shoulder blades.' },
    breathing: ['Breathe out as you move into position, then keep short breaths behind a braced trunk during the hold.', 'Short, controlled breaths; never a long breath-hold'],
    rx: ['3-5', s.reps || '5-10 s holds', s.tempo || 'Slow and controlled, no swinging', '2-3 times a week', s.progression || 'Longer holds, then the next lever progression'],
    mistakes: back ? [['Bending the elbows', 'Keep the arms straight; regress to a tuck.'], ['Hips piking or sagging', 'Squeeze the glutes and brace.'], ['Dropping the head back', 'Keep the neck long.'], ['Rushing into the position', 'Lower slowly from the inverted hang.']]
      : [['Bending the elbows', 'Keep the arms straight; regress if needed.'], ['Hips sagging below the shoulders', 'Brace the abs and squeeze the glutes.'], ['Shrugging into the ears', 'Pull the shoulder blades down.'], ['Swinging into the position', 'Move slowly from a still hang.']],
    kin: [['Body angle', back ? 'Horizontal and face down at the hold (common coaching)' : 'Body horizontal at the hold; tuck levels shorten the lever (common coaching)'], ['Hip angle', 'Hips extended in line, or flexed in the tuck variations (common coaching)'],
      ['Shoulder angle', back ? 'Arms extended behind the body, close to the trunk (common coaching)' : 'Arms about 40-60 degrees from the trunk with the body horizontal (common coaching)'], ['Arms', 'Elbows straight throughout (common coaching)'],
      ['Muscles', back ? 'Shoulder flexors and the biceps take the load with straight arms (clinical opinion)' : 'Latissimus dorsi is strongly active in hanging pulls (Youdas et al. 2010); the abdominals hold the pelvis in line (Escamilla et al. 2006)', back ? [] : ['youdas2010', 'escamilla2006']], ['Tempo', s.tempoNorm || 'Slow entry, steady hold (clinical opinion)']],
    sources: ['youdas2010', 'escamilla2006'],
    safety: { cautions: ['Advanced: build up with tuck progressions first.', 'Check the bar or rings are secure and can take your weight.', back ? 'Back levers load the front of the shoulder and the biceps tendon hard: progress slowly.' : 'Elbow or shoulder pain: regress to a shorter lever.'], modify: ['Shorter holds.', 'Tuck the knees to shorten the lever.'], regressions: back ? ['Tuck back lever.', 'German hang.'] : ['Hanging tucked front lever hold.', 'Hanging knee raise.'], progressions: back ? ['Longer holds.', 'Back lever pull-outs.'] : ['Front lever raises.', 'Front lever rows.'] },
    camera: 'side', planted: ['arm_r', 'arm_l'], measure: 'trunkFlexion', cameraOver: { side: { yaw: 0, pitch: 4, label: 'Side' } },
  }, s);
}
// lever author: meta from leverSpec, motion from leverHang, kinematics rows, measure; writes the module
function leverAuthor(spec, motion) {
  const L = require('../lib'); const { r1 } = L; const H = require('./hips'), X = require('./b6-08');
  const meta = module.exports.meta(leverSpec(spec));
  const r = leverHang(Object.assign({ meta }, motion));
  const { ex, poses, contacts } = r;
  const a = (n) => leverAngles(L.fk(poses[n], contacts)), A = a(motion.holdKey), S = a(motion.seq[0][0]), d = (v) => `≈${Math.round(v)}°`;
  const set = H.setKin(ex);
  set('Body angle', 'setup', `${motion.startLabel}: trunk ${d(Math.abs(S.trunk))} from horizontal`); set('Body angle', 'peak', `${motion.holdLabel}: trunk ${d(Math.abs(A.trunk))} from horizontal, shoulder-to-ankle line ${d(Math.abs(A.body))}`);
  set('Hip angle', 'setup', `Hip flexion ${d(poses[motion.seq[0][0]].ch.hip_r.flex)}`); set('Hip angle', 'peak', `Hip flexion ${d(poses[motion.holdKey].ch.hip_r.flex)}, knees ${d(poses[motion.holdKey].ch.knee_r.flex)}`);
  set('Shoulder angle', 'setup', `Upper arm ${d(S.armTrunk)} from the trunk line`); set('Shoulder angle', 'peak', `Upper arm ${d(A.armTrunk)} from the trunk line`);
  set('Arms', 'setup', `Elbows ${d(poses[motion.seq[0][0]].ch.elbow_r.flex)} bent (straight)`); set('Arms', 'peak', `Elbows ${d(poses[motion.holdKey].ch.elbow_r.flex)} bent; hands planted ${motion.rings ? 'in the rings' : 'on the bar'}`);
  set('Muscles', 'setup', 'Grip set, shoulder blades down'); set('Muscles', 'peak', spec.back ? 'Front of the shoulders, chest and biceps hold the straight arms' : 'Lats pull the arms down; abs and glutes keep the body in line');
  set('Tempo', 'setup', motion.tempo[0]); set('Tempo', 'peak', motion.tempo[1]);
  const pk = X.measurePeak(ex); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 6) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  hold ${JSON.stringify(Object.fromEntries(Object.entries(A).map(([k, v]) => [k, r1(v)])))} start ${JSON.stringify(Object.fromEntries(Object.entries(S).map(([k, v]) => [k, r1(v)])))}\n  ${JSON.stringify(r.rep)} ring ${JSON.stringify(r.ringFit)} peak ${pk}`);
  if (r.fail.length) { console.error(`FAIL ${spec.id}: ${r.fail.join('; ')}`); process.exitCode = 1; }
  return r;
}
module.exports.leverSpec = leverSpec; module.exports.leverAuthor = leverAuthor;

/* ---------------- One-arm cable row from a stance base (after author-band-standing-single-arm-row.js) ---------------- */
// opt: { base (pose), contacts, AX (pulley ahead of the right shoulder), AD (pulley below the shoulder), U1 (upper-arm
// direction at the finish), rot (trunk rotation toward the pulley at the reach, deg), stanceRow: [setup, peak] }.
// The right hand holds a D-handle on a cable from the pulley; the forearm stays in line with the cable (b5-bandpull
// armFrom). Phases: setup, lift, hold, lower, reset (b6-10 repKeys).
function oneArmCableRow(meta, opt) {
  const L = require('../lib'); const { V, r1, clone } = L;
  const H = require('./hips'), EQ = require('./equip'), C = require('./eq-cable'), F = require('./b3-shoulders'), S2 = require('./b4-shoulders2'), BP = require('./b5-bandpull'), G = require('./b6-10');
  const id = meta.exercise.id, contacts = opt.contacts;
  let base = clone(opt.base);
  base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
  base = S2.leftOnHip(base);
  const S0 = L.fk(base, contacts).shoulder_r.p;
  const ANCHOR = [r1(S0[0] + (opt.AX ?? 104)), r1(S0[1] - (opt.AD ?? 18)), r1(S0[2])];
  const U0 = V.norm(V.add(V.norm(V.sub(ANCHOR, S0)), [0, -0.12, 0])), U1 = V.norm(opt.U1 || [-0.42, -0.86, 0.3]);
  const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], keys = [], err = [];
  let g = { plane: 80, elev: 80, axial: 0, flex: 10, pron: 90 };
  for (const f of FS) {
    const e = G.ease(f), p = clone(base);
    p.ch.sc_r = { protract: r1(10 - 24 * e), elevate: 0 };
    const rot = (opt.rot || 0) * (1 - e); // trunk turned toward the pulley at the reach, square at the finish
    if (rot) { p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: r1((p.ch.spine_t12.rot || 0) + rot * 0.5) }); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { rot: r1((p.ch.spine_t6.rot || 0) + rot * 0.5) }); }
    const q = BP.armFrom(p, contacts, { u: BP.slerp(U0, U1, e), fTo: ANCHOR, palm: [0, 0, -1], guess: g });
    q.ch.sc_l = clone(base.ch.sc_l); q.ch.sc_r = clone(p.ch.sc_r);
    const r = BP.armFrom(Object.assign(clone(p), { ch: Object.assign(clone(p.ch), { sc_r: p.ch.sc_r }) }), contacts, { u: BP.slerp(U0, U1, e), fTo: ANCHOR, palm: [0, 0, -1], guess: F.armGuess(q) });
    r.ch.sc_l = clone(base.ch.sc_l); r.ch.sc_r = clone(p.ch.sc_r);
    err.push(r.__err); g = F.armGuess(r); delete r.__err; keys.push(r);
  }
  const { poses, keyframes } = G.repKeys(meta, keys, FS);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [...(opt.props || []), EQ.cableTower(ANCHOR, { offset: [8, 0] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR.slice(), attach: { joint: 'wrist_r' } }];
  const rep = C.scan(ex, { planted: opt.planted || ['leg_r', 'leg_l'], line: (W) => [ANCHOR, EQ.gripPoint(W, 'r').p], lineSkip: /^(hand|thumb|forearm)_r/ });
  C.gate(id, rep, { minLine: 0.5, checkWidth: false });
  C.limits(ex.poses);
  const N = FS.length - 1, Wb = L.fk(poses.k0, contacts), Wt = L.fk(poses[`k${N}`], contacts), set = H.setKin(ex), d = G.d0;
  const behind = (W) => r1(W.shoulder_r.p[0] - W.elbow_r.p[0]);
  set('Elbow path', 'setup', `Arm reaching toward the pulley (${d(G.humElev(Wb))} from the trunk)`); set('Elbow path', 'peak', `Elbow ${behind(Wt)} cm behind the shoulder, close to the side`);
  set('Elbow flexion', 'setup', d(G.elbowAng(Wb))); set('Elbow flexion', 'peak', d(G.elbowAng(Wt)));
  set('Shoulder blade', 'setup', 'Protracted (reaching)'); set('Shoulder blade', 'peak', `Retracted (clavicle ${keys[N].ch.sc_r.protract}°)`);
  set('Stance', 'setup', opt.stanceRow[0]); set('Stance', 'peak', opt.stanceRow[1]);
  set('Cable', 'setup', `Pulley ${ANCHOR[1]} cm up, ${r1(ANCHOR[0] - S0[0])} cm in front of the right shoulder; cable clear of the body by ${rep.line.d} cm or more`); set('Cable', 'peak', 'Forearm in line with the cable');
  set('Tempo', 'setup', 'Pause 0.6 s with the arm long'); set('Tempo', 'peak', '1.1 s row, 0.4 s squeeze, 1.8 s back, 0.4 s pause');
  const pk = require('./b6-08').measurePeak(ex); if (ex.checks.measure && ex.checks.measure.name !== 'rootTravel') ex.checks.measure = { name: ex.checks.measure.name, min: Math.floor(pk - 6), max: Math.ceil(pk + 6) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  anchor ${ANCHOR} err ${JSON.stringify(err.map((e) => +(+e).toFixed(2)))} peak ${pk}\n  ${JSON.stringify(rep)}`);
  return { ex, poses, rep };
}
function oneArmRowSpec(s) {
  return Object.assign({
    bodyPart: 'Back (lats and mid-back)', secondary: ['Upper Arms (biceps)', 'Shoulders (rear)', 'Waist (anti-rotation)'], difficulty: 'Beginner',
    mechanics: 'Compound (one-arm shoulder extension, scapular retraction and elbow flexion)', laterality: 'Unilateral (right authored; mirrored for the left)', side: 'right',
    muscles: { target: ['lats_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'biceps_r', 'infraspinatus_r'], stabilizer: ['forearm_flexors_r', 'upper_traps_r', 'core', 'obliques*', 'glute_med*'] },
    notes: { lats_r: 'Drives the elbow back to the side.', rhomboids_midtrap_r: 'Draws the shoulder blade back at the finish.', post_deltoid_r: 'Helps take the arm back.', biceps_r: 'Bends the elbow.', infraspinatus_r: 'Steadies the shoulder.', forearm_flexors_r: 'Hold the handle.', upper_traps_r: 'Stay quiet: no shrug.', core: 'Resists the cable turning the trunk.', obliques: 'Resist rotation toward the pulley.', glute_med: 'Keep the pelvis level and square.' },
    breathing: ['Breathe out as you row, in as the arm reaches forward.', 'About 1.1 s row, 1.8 s return'],
    rx: ['3', '10-12 each side', '1 s row, brief squeeze, 2 s return', '2 times a week', 'More load; then a 1 s pause at the ribs'],
    mistakes: [['Twisting the trunk to finish the rep', 'Keep the hips and shoulders square; lighten the load.'], ['Shrugging the shoulder up', 'Draw the shoulder blade back and down.'], ['Elbow flaring out wide', 'Keep the elbow close to the side.'], ['Letting the weight snap the arm forward', 'Return over about 2 s.']],
    kin: [['Elbow path', 'Elbow travels back close to the side (common coaching)'], ['Elbow flexion', 'From nearly straight to about 90-100 degrees (common coaching)'], ['Shoulder blade', 'Protracted at the reach, retracted at the finish (common coaching)'],
      ['Stance', 'One-arm cable rows load the trunk against rotation (Fenwick 2009; Saeterbakken 2012)', ['fenwick2009', 'saeterbakken2012']], ['Cable', 'The cable line stays clear of the body'], ['Tempo', 'About 1 s pull and 2 s return (clinical opinion)']],
    sources: ['fenwick2009', 'saeterbakken2012', 'andersen2010'],
    safety: { cautions: ['Pick a load you can row without twisting.'], modify: ['Lighter load.', 'Shorter range.'], regressions: ['Band standing single arm row.', 'Seated cable row.'], progressions: ['Slower return.', 'Pause at the ribs.'] },
    camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  }, s);
}
const oneArmPhases = (a, b, c, d, e) => [['setup', 'Arm reaching forward', 0, 0.6, 'inhale', 0.3, a], ['lift', 'Row', 0.6, 1.7, 'exhale', 1, b], ['hold', 'Squeeze', 1.7, 2.1, 'hold', 1, c], ['lower', 'Return slowly', 2.1, 3.9, 'inhale', 0.6, d], ['reset', 'Pause', 3.9, 4.3, 'natural', 0.3, e]];
module.exports.oneArmCableRow = oneArmCableRow; module.exports.oneArmRowSpec = oneArmRowSpec; module.exports.oneArmPhases = oneArmPhases;

/* ---------------- Lying leg raise on a lever machine (roller over the shins, pivot on the hip axis) ---------------- */
// Supine on a long bench pad, arms along the body on the pad; the legs (knees soft, fixed) lift from the pad to about
// vertical. A lever arm pivots on the hip axis beside the bench and its roller rides on the front of the lower shins
// (prop kind 'lever_machine', leg_extension preset re-fitted). opt.band: band strands from floor anchors beyond the feet
// to the ankles (extra resistance near the top).
function leverLegRaise(meta, opt = {}) {
  const L = require('../lib'); const { V, r1, clone } = L;
  const H = require('./hips'), C = require('./eq-cable'), CA = require('./core-a'), CH = require('./b3-chest'), GL = require('./gear-lever'), G3 = require('./gear-g3m');
  const id = meta.exercise.id, BENCH = opt.benchH ?? 44, KNEE = opt.knee ?? 12, TOP = opt.top ?? 88, N = 8;
  const B = CA.lie({ kneeFlex: 0 }), base = clone(B.pose);
  base.root.pos[1] = r1(base.root.pos[1] + BENCH);
  for (const s of ['r', 'l']) { base.ch[`shoulder_${s}`] = { plane: 0, elev: 4, axial: 0 }; base.ch[`elbow_${s}`] = { flex: 6 }; }
  const legs = (p, hip) => { const q = clone(p); for (const s of ['r', 'l']) { q.ch[`hip_${s}`] = { flex: r1(hip), abd: 3, rot: 0 }; q.ch[`knee_${s}`] = { flex: KNEE }; q.ch[`ankle_${s}`] = { dorsi: -25 }; } return q; };
  // start: lowest point of the legs just above the pad (heels resting)
  let lo = -10, hi = 20; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, W = L.fk(legs(base, m)); const y = Math.min(...['calf_r', 'shank_r', 'foot_r'].map((s) => H.bottomOf(W, s))); if (y < BENCH + 0.3) lo = m; else hi = m; }
  const H0 = r1(hi), W0 = L.fk(legs(base, H0));
  const at = (f) => { const e = f * f * (3 - 2 * f), p = legs(base, H0 + (TOP - H0) * e); p.ch.spine_l5 = Object.assign({}, p.ch.spine_l5, { flex: r1((p.ch.spine_l5.flex || 0) + 6 * Math.max(0, e - 0.6) / 0.4) }); return p; };
  const hipX = W0.hip_r.p[0], hipY = W0.hip_r.p[1], headX = W0.head_c1.p[0];
  const benchD = r1(W0.ankle_r.p[0] + 12 - (headX - 14)), benchX = r1((W0.ankle_r.p[0] + 12 + headX - 14) / 2);
  const follow = { joints: ['knee_r', 'ankle_r'], t: 0.86, off: 9 };
  const mk = (range, end) => GL.machine('leg_extension', { arms: 'single', pivot: [r1(hipX), r1(hipY), 0], end: end || [r1(W0.ankle_r.p[0]), r1(hipY + 12), 0], armZ: 31, endKind: 'roller', endSize: [36, 5], follow, range,
    seat: { x: benchX, y: BENCH, d: benchD, w: 50, t: 8 }, back: null, pads: [], load: 'stack', stack: { x: r1(hipX - 30), z: 40, h: 100 }, columns: [[r1(hipX), 36], [r1(hipX), -36]] });
  const M0 = mk([-179, 179]), T0 = GL.targetOf(M0, W0, 'arm');
  const Mr = mk([-179, 179], [r1(T0[0]), r1(T0[1]), 0]);
  const A1 = r1(GL.angleOf(Mr, L.fk(at(1)), 'arm'));
  const M = mk(G3.rangeOf(0, A1, 4), [r1(T0[0]), r1(T0[1]), 0]);
  const path = []; for (let i = 0; i <= N; i++) path.push({ f: i / N, pose: at(1 - i / N) });
  const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
  const ex = H.module_(meta, [], poses, keyframes);
  ex.props = [M.prop];
  let bandInfo = null;
  if (opt.band) {
    const ax = r1(W0.ankle_r.p[0] + 45);
    ex.props.push(...['r', 'l'].map((s) => ({ id: `band_${s}`, kind: 'band', color: '#d9534f', anchor: [ax, 6, s === 'r' ? 12 : -12], attach: { joint: `ankle_${s}`, offset: [0, 4, 0] } })));
    ex.props.push({ id: 'bandPost', kind: 'box', center: [ax, 0, 0], size: [8, 8, 34] });
    bandInfo = { ax };
  }
  const rep = GL.track(ex, M, { partSkip: { seat: /^(glute|buttock|pelvis|thigh|hamstring|calf|shank|foot|heel|back|spine|scap|lat|trap|head|hair|neck|upperarm|triceps|forearm|hand|thumb|elbow|deltoid|ribcage|chest)/ } });
  GL.gate(id, rep, { maxOffArc: 0.8 });
  C.limits(ex.poses);
  const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
  ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 6) };
  const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  set('Hip flexion', 'setup', `${d(H0)} (legs resting on the pad)`); set('Hip flexion', 'peak', `${d(pk)} (legs about vertical)`);
  set('Knees', 'setup', `Soft, ${d(KNEE)}`); set('Knees', 'peak', 'Unchanged');
  set('Pelvis and low back', 'setup', 'Flat on the pad'); set('Pelvis and low back', 'peak', 'Small curl of the pelvis at the top (about 6° of low-back flexion)');
  set('Lever', 'setup', `Pivot on the hip axis, roller on the front of the lower shins`); set('Lever', 'peak', `Arm swings ${Math.abs(A1)}°; roller within ${rep.arms.arm.offArc} cm of the shins`);
  if (opt.band) { set('Band', 'setup', `Strands from a floor post ${r1(bandInfo.ax - W0.ankle_r.p[0])} cm beyond the feet to the ankles`); set('Band', 'peak', 'Stretches as the legs rise'); }
  set('Tempo', 'setup', `Pause ${meta.timeline.phases[0].end} s`); set('Tempo', 'peak', `${r1(meta.timeline.phases[1].end - meta.timeline.phases[0].end)} s up, ${r1(meta.timeline.phases[2].end - meta.timeline.phases[1].end)} s hold, ${r1(meta.timeline.phases[3].end - meta.timeline.phases[2].end)} s down`);
  require('./gear-g3m').fillDash(ex);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  H0 ${H0} A1 ${A1} pivot ${M.P.pivot} end ${M.P.end}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
  return { ex, poses };
}
function legRaiseSpec(s) {
  return Object.assign({
    bodyPart: 'Waist (abdominals, hip flexors)', secondary: ['Thighs (hip flexors)'], difficulty: 'Intermediate', mechanics: 'Compound (hip flexion with posterior pelvic tilt, lying)', laterality: 'Bilateral, symmetric',
    muscles: { target: ['hip_flexors*', 'core'], synergist: ['obliques*', 'quads*'], stabilizer: ['lats*', 'forearm_flexors*'] },
    notes: { hip_flexors: 'Iliopsoas and rectus femoris lift the legs against the lever.', core: 'Rectus abdominis holds the pelvis down and curls it at the top.', obliques: 'Brace the trunk.', quads: 'Rectus femoris helps lift; the knees stay soft.', lats: 'Hold the trunk still on the pad.', forearm_flexors: 'Hold the bench.' },
    breathing: ['Breathe out as the legs rise, in as they lower.', 'About 1.5 s up, 2 s down'],
    rx: ['3', '10-15', '1.5 s up, brief hold, 2 s down', '2 times a week', 'More load; then slower lowering'],
    mistakes: [['Arching the low back as the legs lower', 'Keep the low back flat on the pad; stop higher.'], ['Swinging the legs up', 'Lift smoothly.'], ['Dropping the legs', 'Lower over about 2 s.'], ['Locking the knees hard', 'Keep a soft bend.']],
    kin: [['Hip flexion', 'From the legs resting to about vertical (common coaching)'], ['Knees', 'Soft and fixed (common coaching)'], ['Pelvis and low back', 'A small posterior pelvic tilt at the top raises the abdominal demand (Axler and McGill 1997)', ['axler1997']],
      ['Lever', 'The roller swings about the hip axis (machine design)'], ...(s.band ? [['Band', 'The band adds resistance as it stretches near the top (common coaching)']] : []), ['Tempo', 'About 1.5 s up and 2 s down (clinical opinion)']],
    sources: ['axler1997', 'andersson1997'],
    safety: { cautions: ['Low back pain: keep the range small and the back flat.'], modify: ['Lighter load.', 'Bend the knees more.'], regressions: ['Lying knee raise.', 'Reverse crunch.'], progressions: ['Hanging straight leg raise.', 'Leg raise dragon flag.'] },
    camera: 'side', measure: 'hipFlexion',
  }, s);
}
const legRaisePhases = (a, b, c, d, e) => [['setup', 'Legs down', 0, 0.6, 'inhale', 0.3, a], ['raise', 'Raise', 0.6, 2.1, 'exhale', 1, b], ['top', 'Top', 2.1, 2.5, 'hold', 1, c], ['lower', 'Lower', 2.5, 4.5, 'inhale', 0.6, d], ['reset', 'Reset', 4.5, 5.0, 'natural', 0.3, e]];
module.exports.leverLegRaise = leverLegRaise; module.exports.legRaiseSpec = legRaiseSpec; module.exports.legRaisePhases = legRaisePhases;

/* ---------------- Ab coaster / ab swing: upper trunk fixed on arm pads, a carriage on a lever arc follows the legs ---------------- */
// The upper trunk (T6 frame) stays fixed in the world (forearms on pads, hands on handles), so the arm channels are
// constant; each key solves the root (x, y, pitch) for that, while the hips, knees and lower spine curl the pelvis and
// knees up toward the chest. The moving carriage (lever_machine pad on an arm swinging about a pivot, fitted to the
// followed point's path) carries the knees / shins (coaster) or the seat (swing).
// opt: { start: { hip, knee, ankle, spine:[3], pitch }, end: { ... }, follow: { joints, t, off }, pad: [sx, sy, sz], fitX, fitY,
//   grip: [dx, dy] from the shoulder, padRows, N }
function trunkFixedCrunch(meta, opt) {
  const L = require('../lib'); const { R, V, r1, clone } = L;
  const H = require('./hips'), C = require('./eq-cable'), CH = require('./b3-chest'), GL = require('./gear-lever'), G3 = require('./gear-g3m');
  const id = meta.exercise.id, N = opt.N || 8;
  const body = (k) => {
    const p = clone(L.POSES.standing({ stance: 12, toeOut: 0 }).pose); delete p.ik;
    p.root.pos = [0, 100, 0]; p.root.rot = { pitch: k.pitch, yaw: 0, roll: 0 };
    ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: r1(k.spine[i]) }; });
    p.ch.neck_c7 = { rot: 0, flex: r1(k.neck ?? -10) }; p.ch.head_c1 = { rot: 0, flex: r1(k.head ?? -6) };
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(k.hip), abd: 4, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(k.knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(k.ankle) }; }
    p.ch.sc_r = { protract: 6, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
    return p;
  };
  const k0 = opt.start, P0 = body(k0); P0.root.pos = [0, opt.rootY ?? 100, 0];
  const W0 = L.fk(P0), T6 = W0.spine_t6.p, U6 = V.norm(V.sub(W0.neck_c7.p, W0.spine_t6.p));
  // arms: elbows under the shoulders on the pads, hands on the handles
  const S0 = W0.shoulder_r.p, [gx, gy] = opt.grip || [24, -26], GR = [r1(S0[0] + gx), r1(S0[1] + gy), r1(S0[2] + 2)];
  const q = C.armR(P0, [], { grip: GR, axis: [0, 1, 0], palm: [0, 0, -1], wPalm: 1, elbow: [S0[0] + 2, S0[1] - 24, S0[2] + 2], wElbow: 1, guess: { plane: 80, elev: 20, axial: 0, pron: 90, flex: 90 } });
  const armCh = {}; for (const j of ['shoulder', 'elbow', 'wrist']) { armCh[`${j}_r`] = clone(q.ch[`${j}_r`]); armCh[`${j}_l`] = clone(q.ch[`${j}_r`]); }
  const lerp = (a, b, f) => a + (b - a) * f;
  const keyAt = (f) => { const e = f * f * (3 - 2 * f), A = opt.start, B = opt.end; return { hip: lerp(A.hip, B.hip, e), knee: lerp(A.knee, B.knee, e), ankle: lerp(A.ankle, B.ankle, e), spine: A.spine.map((v, i) => lerp(v, B.spine[i], e)), neck: lerp(A.neck ?? -10, B.neck ?? -10, e), head: lerp(A.head ?? -6, B.head ?? -6, e), pitch: A.pitch }; };
  const solve = (k) => {
    const mk = (x) => { const p = body(Object.assign({}, k, { pitch: x[2] })); p.root.pos = [x[0], x[1], 0]; Object.assign(p.ch, clone(armCh)); return p; };
    const res = (x) => { const W = L.fk(mk(x)), u = V.norm(V.sub(W.neck_c7.p, W.spine_t6.p)); return [...V.sub(W.spine_t6.p, T6).slice(0, 2), (u[0] - U6[0]) * 50, (u[1] - U6[1]) * 50]; };
    const s = R.solveLM([0, opt.rootY ?? 100, k.pitch], res, { iters: 300 });
    const p = mk(s.x.map(r1)); return { pose: p, cost: s.cost };
  };
  const path = [], costs = [];
  for (let i = 0; i <= N; i++) { const s = solve(keyAt(1 - i / N)); path.push({ f: i / N, pose: s.pose }); costs.push(+s.cost.toFixed(4)); }
  const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
  // the carriage: fit a pivot to the followed point's path (sagittal arc)
  const follow = opt.follow;
  const fpt = (W, sd) => { const j = (n) => W[n.replace(/_r$/, `_${sd}`)].p, a = j(follow.joints[0]), b = follow.joints[1] ? j(follow.joints[1]) : a, d = V.sub(b, a), n = V.norm([-d[1], d[0], 0]); return V.add(V.add(a, V.scale(d, follow.t)), V.scale(n, follow.off || 0)); };
  const pts = path.map((pp) => { const W = L.fk(pp.pose); return V.scale(V.add(fpt(W, 'r'), fpt(W, 'l')), 0.5); });
  let best = null; const Pt0 = pts[pts.length - 1];
  for (let x = opt.fitX[0]; x <= opt.fitX[1]; x += 2) for (let y = opt.fitY[0]; y <= opt.fitY[1]; y += 2) {
    const c = [Pt0[0] + x, Pt0[1] + y], R0 = Math.hypot(Pt0[0] - c[0], Pt0[1] - c[1]); let w = 0; for (const pt of pts) w = Math.max(w, Math.abs(Math.hypot(pt[0] - c[0], pt[1] - c[1]) - R0));
    if (!best || w < best.w) best = { w, c };
  }
  const piv = [r1(best.c[0]), r1(best.c[1]), 0], end = [r1(Pt0[0]), r1(Pt0[1]), 0];
  const Wst = L.fk(path[path.length - 1].pose), Wpk = L.fk(path[0].pose);
  const handPads = [['r', 1], ['l', -1]].flatMap(([s, sg]) => { const Wd = Wst; const e = Wd[`elbow_${s}`].p, w = Wd[`wrist_${s}`].p, m = V.scale(V.add(e, w), 0.5); return [{ c: [r1(m[0]), r1(Math.min(e[1], w[1]) - 6), r1(m[2])], size: [32, 4, 12], kind: 'box', post: true }]; });
  const handles = [{ c: [GR[0], GR[1], 0], size: [2 * GR[2] + 14, 1.6], kind: 'bar', rot: [0, 0, 0], post: false }];
  const mk = (range) => GL.machine('leg_extension', { arms: 'single', pivot: piv, end, armZ: 0, endKind: 'pad', endSize: opt.pad || [26, 6, 34], endRot: [0, 0, opt.padRot || 0], follow, range, seat: null, back: null, pads: [...handPads, ...handles], load: 'plates', plateAt: 0.5, columns: opt.columns || [[piv[0], 30], [piv[0], -30]] });
  const A1 = r1(GL.angleOf(mk([-179, 179]), Wpk, 'arm'));
  const M = mk(G3.rangeOf(0, A1, 4));
  const ex = H.module_(meta, [], poses, keyframes);
  ex.props = [M.prop, ...GL.handProps()];
  const rep = GL.track(ex, M, { partSkip: opt.partSkip || { pad0: /^(hand|thumb|forearm|elbow|upperarm|triceps|biceps)/, pad1: /^(hand|thumb|forearm|elbow|upperarm|triceps|biceps)/, pad2: /^(hand|thumb|forearm)/ }, skip: opt.skip || /^(hand|thumb|forearm)_|^(shank|calf|knee|foot|heel|toe)/ });
  GL.gate(id, rep, { maxOffArc: 1.0, minClear: -1.5 });
  C.limits(ex.poses);
  const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
  ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 6) };
  return { ex, poses, rep, M, A1, piv, fitW: best.w, costs, Wst, Wpk, W0 };
}
module.exports.trunkFixedCrunch = trunkFixedCrunch;
