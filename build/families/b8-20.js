// Batch 8 package b8-20 helpers (dumbbell curls, presses, raises and combos). Most modules here are derived from an
// authored module already in the library (its poses and props are loaded from src/exercises/<id>.json and changed:
// grip turned, arm mirrored, keys added), so the body placement, bench fit and contacts stay the tested ones.
// Meta comes from build/families/b7-15.js meta() (g3-meta builder). Shared files are imported, never edited.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./b7-15');
const C = require('./b3-curls');
const D = require('./dumbbell');

const base = (id) => clone(require(`../../src/exercises/${id}.json`));

// segment to segment distance (sampled)
function segDist(a0, a1, b0, b1, n = 12) {
  let best = 1e9;
  for (let i = 0; i <= n; i++) {
    const p = V.lerp(a0, a1, i / n);
    const ab = V.sub(b1, b0), t = Math.max(0, Math.min(1, V.dot(V.sub(p, b0), ab) / V.dot(ab, ab)));
    best = Math.min(best, V.len(V.sub(p, V.add(b0, V.scale(ab, t)))));
  }
  return best;
}
// loop scan of the two held dumbbells: min gap between them (cm, plates as radius r), optional wall plane x
function dbScan(ex, { size = D.DB, wallX = null, n = 400 } = {}) {
  const tl = R.buildTimeline(ex), out = { pair: 1e9, pairAt: null, wall: 1e9 };
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), ex.contacts);
    const a = D.dumbbellAt(W, 'r', 'handle', size), b = D.dumbbellAt(W, 'l', 'handle', size);
    const g = segDist(a.ends[0], a.ends[1], b.ends[0], b.ends[1]) - a.r - b.r;
    if (g < out.pair) { out.pair = +g.toFixed(1); out.pairAt = +t.toFixed(2); }
    if (wallX != null) for (const d of [a, b]) for (const e of d.ends) out.wall = Math.min(out.wall, +(e[0] - d.r - wallX).toFixed(1));
  }
  return out;
}
// one dumbbell vs everything else in the body (loop), for one side
function dbBody(ex, side = 'r', skip = [], n = 300) {
  const tl = R.buildTimeline(ex); let best = { d: 1e9 };
  for (let i = 0; i <= n; i++) { const t = (i / n) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), ex.contacts); const b = C.bodyClearance(W, side, 'handle', skip); if (b.d < best.d) best = Object.assign(b, { t: +t.toFixed(2) }); }
  return best;
}
const mirrorArm = (p, from = 'r') => { const to = from === 'r' ? 'l' : 'r'; for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) if (p.ch[`${j}_${from}`]) p.ch[`${j}_${to}`] = clone(p.ch[`${j}_${from}`]); return p; };
const addPron = (p, add, sides = ['r', 'l']) => { for (const s of sides) { const w = p.ch[`wrist_${s}`]; if (w) w.pron = r1(w.pron + add); } return p; };
const smooth = (f) => f * f * (3 - 2 * f);
const dg = (v) => `≈${Math.round(v)}°`;
// b7-15 meta() with animated-GIF URLs accepted too (product number from either URL form)
function meta(spec) {
  if (/videos\//.test(spec.url)) return H.meta(spec);
  const m = H.meta(Object.assign({}, spec, { url: spec.url.replace('/animated-gifs/', '/videos/') }));
  const r = m.exercise.reference; r.url = spec.url; r.listing = r.listing.replace(/^Video/, 'Animated GIF');
  
  return m;
}

module.exports = { meta, L, H, C, D, base, segDist, dbScan, dbBody, mirrorArm, addPron, smooth, dg };

/* ---------------- preacher curls (one dumbbell, right arm on the pad) ----------------
   kind: { stand: bool, zottman: bool }. Seated: g3-benches.preacher (the hammer preacher curl setup, palm up here).
   Standing: the b8-20-preacher copy with the standing base. Zottman: curl palm up, turn the palm down at the top, lower
   palm down, turn back palm up near the bottom (the seated Zottman curl's key plan). */
function preacherCurl(spec, { stand = false, zottman = false } = {}) {
  const GB = require('./gear-benches');
  const m = meta(spec);
  m.exercise.kinematics.find((k) => k.measure.startsWith('Upper arm from')).measure = 'Upper arm (sagittal, from the trunk line)';
  const ex = stand ? require('./b8-20-preacher').preacher(m, { item: 'dumbbell', grip: 'under', stand: true }) : require('./g3-benches').preacher(m, { item: 'dumbbell', grip: 'under' });
  const pb = ex.__pb || (() => { const pr = ex.props.find((x) => x.kind === 'preacher_bench'); return GB.make('preacher_bench', { x: pr.center[0], z: pr.center[2], params: pr.params }); })();
  delete ex.__pb;
  const keys = Object.keys(ex.poses).filter((k) => /^c\d+$/.test(k)).sort((a, b) => +a.slice(1) - +b.slice(1)), n = keys.length - 1;
  if (zottman) {
    const TURN = 165, ph = (id) => m.timeline.phases.find((p) => p.id === id);
    const pron = (p, add) => { const q = clone(p); const w = q.ch.wrist_r; w.pron = r1(w.pron + add); w.flex = r1(w.flex * 0.3); return q; };
    for (const k of keys.slice(1)) ex.poses[`${k}P`] = pron(ex.poses[k], TURN);
    // the turn is made just below the top (the key before the squeeze), where the dumbbell is clear of the face
    const kt = keys[n - 1]; ex.poses.squeezeP = pron(ex.poses[kt], TURN); ex.poses.turnMid = pron(ex.poses[kt], TURN / 2); ex.poses.turnTop = clone(ex.poses[kt]);
    const lift = ex.keyframes.filter((k) => k.t <= ph('lift').end + 1e-6);
    const top = ph('top'), low = ph('lower');
    const down = keys.slice(1, n - 1).reverse().map((k, i, a) => ({ t: +(low.start + (low.end - 0.35 - low.start) * ((i + 1) / (a.length + 1)) ** 0.9).toFixed(3), pose: `${k}P` }));
    ex.keyframes = [...lift, { t: +(top.start + 0.15).toFixed(3), pose: 'squeeze' }, { t: +(top.start + 0.3).toFixed(3), pose: 'turnTop' }, { t: +(top.start + 0.45).toFixed(3), pose: 'turnMid' }, { t: top.end, pose: 'squeezeP' },
      ...down, { t: +(low.end - 0.3).toFixed(3), pose: `${keys[1]}P` }, { t: low.end, pose: keys[1] }, { t: +(low.end + 0.3).toFixed(3), pose: keys[0] }, { t: m.timeline.duration, pose: keys[0] }];
  }
  // dumbbell vs the pad, and vs the body, over the loop (after any change)
  const DBS = { length: 30, diameter: 11 }, tl = R.buildTimeline(ex); let pad = 1e9, floor = 1e9;
  for (let i = 0; i <= 300; i++) { const W = R.evalPose(rig, tl.pose((i / 300) * ex.timeline.duration), ex.contacts); const d = D.dumbbellAt(W, 'r', 'handle', DBS); pad = Math.min(pad, GB.segClear(d.ends[1], d.ends[0], d.r, pb)); floor = Math.min(floor, D.dumbbellMinY(W, 'r', 'handle', DBS)); }
  const body = dbBody(ex, 'r', ['upperarm_r', 'biceps_r', 'triceps_r']);
  const Wb = L.fk(ex.poses[keys[0]], ex.contacts), Wt = L.fk(ex.poses.squeeze, ex.contacts);
  H.kin(ex, {
    'Elbow flexion': [`${dg(C.elbowFlex(Wb, 'r'))} (arm nearly straight on the pad)`, `${dg(C.elbowFlex(Wt, 'r'))} at the top`],
    'Forearm rotation': zottman ? [`${ex.poses[keys[0]].ch.wrist_r.pron}° (palm up) on the way up`, `${ex.poses.squeezeP.ch.wrist_r.pron}° (palm down) from the top all the way down`] : [`${ex.poses[keys[0]].ch.wrist_r.pron}° (palm up)`, `${ex.poses.squeeze.ch.wrist_r.pron}° (palm up) at the top`],
    'Upper arm (sagittal': [`${dg(C.upperArmFromTrunk(Wb, 'r'))} (on the pad${stand ? ', standing' : ', seated'})`, 'Unchanged (on the pad)'],
    Tempo: zottman ? ['Arm nearly straight 0.6 s', '1.2 s up palm up, 0.6 s turn, about 2 s down palm down, turn back at the bottom'] : ['Arm nearly straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
  });
  H.finish(ex, m, { pad: 2, extra: { pad: +pad.toFixed(2), floor: +floor.toFixed(1), body }, fails: pad < -0.5 || floor < 0 || body.d < -0.3 ? ['dumbbell clearance'] : [] });
  return ex;
}
module.exports.preacherCurl = preacherCurl;

// preacher meta spec pieces shared by the four preacher authors
function preacherSpec({ id, name, url, aliases, stand, zottman }) {
  const where = stand ? 'Stand behind the preacher pad, chest against its top edge, feet hip width' : 'Sit at the preacher bench';
  return {
    id, name, url, aliases,
    bodyPart: 'Upper arms (biceps, brachialis)', secondary: zottman ? ['Forearms (brachioradialis, wrist extensors)'] : ['Forearms'], equipment: ['Dumbbell (one)', stand ? 'Preacher pad (standing preacher station)' : 'Preacher bench'], difficulty: zottman ? 'Intermediate' : 'Beginner',
    mechanics: zottman ? 'Isolation (elbow flexion with forearm rotation)' : 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Unilateral (switch arms)', side: 'right',
    muscles: zottman ? { target: ['biceps_r', 'forearm_extensors_r'], synergist: ['forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'core', ...(stand ? ['glute_max*'] : [])] }
      : { target: ['biceps_r'], synergist: ['forearm_extensors_r'], stabilizer: ['forearm_flexors_r', 'ant_deltoid_r', 'core', ...(stand ? ['glute_max*'] : [])] },
    notes: Object.assign({ biceps_r: 'The pad fixes the upper arm in front of the trunk, so the biceps works hardest low in the curl (Oliveira 2009; Marcolin 2018).', forearm_extensors_r: zottman ? 'Brachioradialis and the wrist extensors carry the palm-down lowering (Marcolin 2018; Coratella 2023).' : 'Brachioradialis assists elbow flexion (Marcolin 2018).',
      ant_deltoid_r: 'Keeps the upper arm on the pad (clinical opinion).' }, stand ? { glute_max: 'Hold the standing hip hinge behind the pad (clinical opinion).' } : {}),
    breathing: ['Breathe out as you curl, in as you lower.', zottman ? 'About 1.2 s up, 0.6 s turn, 2 s down' : 'About 1.2 s up, 2.4 s down'],
    rx: ['3', '8-12 each arm', zottman ? '1-1-2-0' : '1-0-2-0', '2 times a week', zottman ? 'The palm-down lowering limits the load: progress the lowering time first.' : 'Add load in small steps; slower lowering.'],
    phases: zottman ? [['setup', 'Arm on the pad, palm up', 0, 0.6, 'natural', 0.15, `${where}; back of the right upper arm flat on the pad, dumbbell palm up, the other hand on the pad.`],
      ['lift', 'Curl palm up', 0.6, 1.8, 'exhale', 0.85, 'Curl the dumbbell up with the palm up, elbow on the pad.'],
      ['top', 'Turn the palm down', 1.8, 2.4, 'hold', 0.8, 'At the top, turn the palm down.'],
      ['lower', 'Lower palm down', 2.4, 4.5, 'inhale', 0.6, 'Lower slowly with the palm down and the wrist straight; turn back palm up at the bottom.'],
      ['reset', 'Reset', 4.5, 5.4, 'natural', 0.15, 'Arm nearly straight, palm up, upper arm still on the pad.']]
      : [['setup', 'Arm on the pad', 0, 0.6, 'natural', 0.15, `${where}; back of the right upper arm flat on the pad, dumbbell palm up, the other hand on the pad.`],
        ['lift', 'Curl', 0.6, 1.8, 'exhale', 0.85, 'Curl the dumbbell up, elbow on the pad.'],
        ['top', 'Squeeze', 1.8, 2.1, 'hold', 1, 'Squeeze with the forearm about vertical.'],
        ['lower', 'Lower', 2.1, 4.5, 'inhale', 0.55, 'Lower slowly until the arm is nearly straight.'],
        ['reset', 'Reset', 4.5, 5.4, 'natural', 0.15, 'Upper arm stays on the pad.']],
    mistakes: [['Elbow lifting off the pad', 'Keep the back of the upper arm on the pad.'], ['Dropping into a locked elbow', 'Stop just short of straight under control.'],
      zottman ? ['Turning the palm mid-curl', 'Turn only at the top and the bottom.'] : ['Shrugging the shoulder', 'Keep the shoulder down and the chest on the pad.'], stand ? ['Rocking the hips to start the curl', 'Hold the lean; only the forearm moves.'] : ['Lifting off the seat', 'Stay seated, chest on the pad.']],
    kin: [['Elbow flexion (forearm to upper arm)', 'Preacher range: from nearly straight to about 120 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', zottman ? 'Supinated up, pronated down (Coratella 2023)' : 'Supinated, palm up (Coratella 2023)', ['coratella2023']],
      ['Upper arm from the trunk line (sagittal)', 'Fixed on the pad (clinical opinion)', []], ['Upper arm on the pad', 'Back of the upper arm on the pad, armpit at the top edge (common coaching)', []], ['Tempo', 'About 1 s up, 2-3 s down (clinical opinion)', []]],
    sources: ['coratella2023', 'marcolin2018', 'oliveira2009'],
    safety: { cautions: ['Do not let the elbow snap straight at the bottom.'], regressions: [stand ? 'Seated dumbbell preacher curl.' : 'Dumbbell hammer preacher curl.'], progressions: ['Heavier dumbbell.', 'Pause at the top.'] },
    camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
    guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 130], label: 'Elbow about 120 at the top' }],
    planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
  };
}
module.exports.preacherSpec = preacherSpec;

/* ---------------- close-grip overhead press (two dumbbells pressed together, neutral grip) ----------------
   base: { pose, contacts, bench? } from b3-shoulders seated()/standing(). The dumbbell centres stay at z = +-HALF (plates
   touching) with the handles front-to-back; bottom: forearms vertical, dumbbells in front of the chin, elbows forward and
   down; top: arms nearly straight over the head. Wrist from the dumbbell centre: handle 7.2 cm along the fingers and 2.2
   cm off the palm (dumbbell.js GRIP.handle). Keys bottom, p25, p50, p75, top (b4-shoulders2 pressKeys plan). */
const HALF = 7.2;
// Right arm solved so the held dumbbell (D.dumbbellAt, handle grip) has its centre at c and its axis along ax (world),
// palm toward palm, elbow pulled toward the elbow hint point; wrist flex / deviation kept small. Returns the pose with
// __err (centre error, cm) and __axErr (axis error, degrees).
const ARM7 = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'];
function dbArm(pose, { c, ax, palm = null, elbow = null, wElbow = 0.4, guess, size = D.DB, cont = 0 }) {
  const lim = (q) => { const r = []; const w = q.ch.wrist_r; r.push(Math.max(0, Math.abs(w.flex) - 35) * 2, Math.max(0, -18 - w.dev) * 3, Math.max(0, w.dev - 30) * 3, w.flex * 0.03, w.dev * 0.03); const sh = q.ch.shoulder_r; r.push(Math.max(0, -60 - sh.plane) * 3, Math.max(0, sh.plane - 140) * 3, Math.max(0, -sh.elev) * 3, Math.max(0, q.ch.elbow_r.flex - 150) * 3, Math.max(0, -q.ch.elbow_r.flex) * 3); return r; };
  const objs = [(W) => V.sub(D.dumbbellAt(W, 'r', 'handle', size).c, c).map((v) => v * 3), (W, q) => lim(q)];
  if (ax) objs.push((W) => V.sub(D.dumbbellAt(W, 'r', 'handle', size).ax, V.norm(ax)).map((v) => v * 12));
  if (palm) objs.push((W) => V.sub(Q.rot(W.wrist_r.q, [1, 0, 0]), V.norm(palm)).map((v) => v * 3));
  if (elbow) objs.push((W) => V.sub(W.elbow_r.p, elbow).map((v) => v * wElbow));
  if (cont) objs.push((W, q) => [(q.ch.shoulder_r.axial - guess.axial) * cont, (q.ch.wrist_r.pron - guess.pron) * cont, (q.ch.shoulder_r.plane - guess.plane) * cont * 0.5]);
  let best = null;
  const seeds = [guess, Object.assign({}, guess, { axial: guess.axial - 40 }), Object.assign({}, guess, { axial: guess.axial + 40 })];
  for (const g of seeds) {
    const q0 = clone(pose); q0.ch.shoulder_r = { plane: g.plane, elev: g.elev, axial: g.axial }; q0.ch.elbow_r = { flex: g.flex }; q0.ch.wrist_r = { pron: g.pron, flex: g.wflex || 0, dev: g.wdev || 0 };
    const r = L.solvePose(q0, ARM7, objs, { iters: 300 });
    if (!best || r.cost < best.cost) best = r;
  }
  const W = L.fk(best.pose), d = D.dumbbellAt(W, 'r', 'handle', size);
  best.pose.__err = +V.len(V.sub(d.c, c)).toFixed(2); best.pose.__axErr = ax ? +V.angle(d.ax, V.norm(ax)).toFixed(1) : 0;
  return best.pose;
}
const guessOf = (q) => ({ plane: q.ch.shoulder_r.plane, elev: q.ch.shoulder_r.elev, axial: q.ch.shoulder_r.axial, flex: q.ch.elbow_r.flex, pron: q.ch.wrist_r.pron, wflex: q.ch.wrist_r.flex, wdev: q.ch.wrist_r.dev });
// centre path relative to the shoulder joint: x forward, y up. The handles run front to back, so the dumbbells start well
// out in front of the chin (rear plates clear of the face) and stay forward until they are above the head.
function closePressKeys(basePose, { x0 = 30, y0 = 8, x1 = 6, y1 = 53, half = HALF, guess = { plane: 85, elev: 70, axial: -20, flex: 100, pron: 90 } } = {}) {
  const poses = {}, err = {}; let g = guess;
  for (const [name, f] of Object.entries({ bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 })) {
    const p = clone(basePose);
    p.ch.sc_r = { protract: r1(6 - 2 * f), elevate: r1(12 * f * f) };
    const Sh = L.fk(p).shoulder_r.p;
    const c = [Sh[0] + x1 + (x0 - x1) * (1 - f ** 3), Sh[1] + y0 + (y1 - y0) * f, half];
    const elbow = V.add(Sh, V.scale(V.norm([0.75 - 0.6 * f, -0.65 + 1.0 * f, 0.25]), L.UA));
    const q = dbArm(p, { c, ax: [-1, 0, 0], palm: [0, 0, -1], elbow, guess: g });
    err[name] = { c: q.__err, ax: q.__axErr }; g = guessOf(q); delete q.__err; delete q.__axErr;
    for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
    poses[name] = q;
  }
  poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = poses.topHold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex + 2);
  return { poses, err };
}
const PRESS_KF = (ph, Dur) => [{ t: 0, pose: 'bottom' }, { t: ph.press.start, pose: 'bottom' }, { t: +(ph.press.start + 0.4).toFixed(2), pose: 'p25' }, { t: +(ph.press.start + 0.75).toFixed(2), pose: 'p50' }, { t: +(ph.press.start + 1.1).toFixed(2), pose: 'p75' }, { t: ph.top.start, pose: 'top' },
  { t: ph.top.end, pose: 'topHold' }, { t: +(ph.top.end + 0.55).toFixed(2), pose: 'p75' }, { t: +(ph.top.end + 1.05).toFixed(2), pose: 'p50' }, { t: +(ph.top.end + 1.5).toFixed(2), pose: 'p25' }, { t: ph.reset.start, pose: 'bottom' }, { t: Dur, pose: 'bottom' }];
const elbowAng = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const humElev = (W, s = 'r') => V.angle(V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p), V.sub(W.pelvis.p, W.neck_c7.p));
function closePressSpec({ id, name, url, aliases, seated }) {
  return {
    id, name, url, aliases,
    bodyPart: 'Shoulders (front deltoids)', secondary: ['Upper arms (triceps)', 'Upper chest'], equipment: seated ? ['Dumbbell (two)', 'Adjustable bench (back upright)'] : ['Dumbbell (two)'], difficulty: 'Intermediate',
    mechanics: 'Compound (shoulder flexion and elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
    muscles: { target: ['ant_deltoid*', 'triceps*'], synergist: ['lat_deltoid*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'forearm_flexors*', ...(seated ? [] : ['glute_max*'])] },
    notes: { ant_deltoid: 'With the elbows forward and the hands together the press is mostly shoulder flexion, front-deltoid work (Campos 2020; Saeterbakken 2013 on pressing positions).', triceps: 'Straightens the elbows; a close neutral grip keeps the triceps busy (Boehler 2011).',
      lat_deltoid: 'Assists less than in a wide press (Campos 2020).', serratus: 'Rotates the shoulder blades up overhead (Ludewig 2004).', core: seated ? 'Keeps the ribs down against the back pad (clinical opinion).' : 'Keeps the ribs down and stops a lean back (Saeterbakken 2013).' },
    breathing: ['Breathe out as you press, in as you lower.', 'About 1.5 s up, 2 s down'],
    rx: ['3', '8-12', '2-0-1-1', '2 times a week', 'Add load in small steps; keep the dumbbells touching.'],
    phases: [['setup', 'Dumbbells together at the chin', 0, 0.8, 'natural', 0.2, `${seated ? 'Sit tall against the upright back pad, feet flat' : 'Stand tall, feet hip width, knees soft'}; dumbbells together in front of the chin, palms facing each other, elbows forward.`],
      ['press', 'Press up together', 0.8, 2.3, 'exhale', 0.9, 'Press both dumbbells straight up, keeping them pressed together.'],
      ['top', 'Arms straight', 2.3, 2.7, 'hold', 0.75, 'Arms nearly straight overhead, dumbbells still touching.'],
      ['lower', 'Lower', 2.7, 4.7, 'inhale', 0.55, 'Lower slowly back to the chin, elbows forward.'],
      ['reset', 'Reset', 4.7, 5.5, 'natural', 0.2, 'Dumbbells together at the chin; ribs down.']],
    mistakes: [['Letting the dumbbells drift apart', 'Squeeze them together the whole way.'], ['Elbows flaring out', 'Keep the elbows forward under the hands.'], ['Leaning back', 'Ribs down; press over the head, not in front of it.'], ['Bouncing at the bottom', 'Pause at the chin before pressing.']],
    kin: [['Shoulder elevation (upper arm vs trunk)', 'From about 70-90 degrees to about 160-170 overhead (Campos 2020)', ['campos2020']], ['Elbow flexion', 'From about 120 degrees at the chin to nearly straight (clinical opinion)', []],
      ['Grip', 'Neutral, dumbbells touching (common coaching)', []], ['Trunk', seated ? 'Back on the pad (Saeterbakken 2013)' : 'Upright, no lean back (Saeterbakken 2013)', ['saeterbakken2013']], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)', []]],
    sources: ['campos2020', 'saeterbakken2013', 'boehler2011', 'ludewig2004'],
    safety: { cautions: ['Shoulder pain overhead: shorten the range or press on an incline instead.'], regressions: [seated ? 'Lighter dumbbells; press one dumbbell held in both hands.' : 'Seated close-grip press.'], progressions: [seated ? 'Standing close-grip press.' : 'Heavier dumbbells.', 'Slower lowering.'] },
    camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 42, pitch: 12, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
    guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 20], label: 'Arms nearly straight at the top' }],
    planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
  };
}
function closePress(spec, { seated }) {
  const F = require('./b3-shoulders'), S2 = require('./b4-shoulders2');
  const m = meta(spec);
  const base = seated ? F.seated({ angle: 85 }) : F.standing({ stance: 12, knee: 6 });
  if (!seated) base.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
  const { poses, err } = closePressKeys(base.pose, seated ? {} : {});
  const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, p]));
  const props = [...(seated ? [base.bench.prop] : []), ...clone(F.DUMBBELLS)];
  const ex = H.assemble(m, { contacts: base.contacts, poses, keyframes: PRESS_KF(ph, m.timeline.duration), props });
  const rep = S2.scan(ex, seated ? { pad: base.bench, box: { center: base.bench.prop.center, size: base.bench.prop.size } } : {}), ds = dbScan(ex);
  const Wb = L.fk(poses.bottom, base.contacts), Wt = L.fk(poses.top, base.contacts);
  H.kin(ex, {
    'Shoulder elevation': [`${dg(humElev(Wb))} at the chin`, `${dg(humElev(Wt))} overhead`],
    'Elbow flexion': [`${dg(elbowAng(Wb))} (forearms vertical)`, `${dg(elbowAng(Wt))} (nearly straight)`],
    Grip: [`Neutral, plates touching (closest gap ${ds.pair} cm)`, 'Unchanged'],
    Trunk: [seated ? 'Back on the 85° pad' : 'Upright, knees soft', 'Unchanged'],
    Tempo: ['Pause 0.8 s at the chin', '1.5 s up, 0.4 s at the top, 2 s down'],
  });
  H.finish(ex, m, { pad: 3, extra: { err, clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, pair: ds.pair }, fails: [rep.clear.d < -0.6 && rep.clear.what !== 'dbR-dbL' ? `clear ${JSON.stringify(rep.clear)}` : null, ds.pair < -0.8 ? 'dumbbells overlap' : null, Math.max(...Object.values(err).map((e) => e.c)) > 1.5 || Math.max(...Object.values(err).map((e) => e.ax)) > 15 ? 'arm solve' : null].filter(Boolean) });
  return ex;
}
Object.assign(module.exports, { dbArm, guessOf, ARM7, HALF, closePressKeys, closePressSpec, closePress, PRESS_KF, elbowAng, humElev });

/* ---------------- chest-supported raises (prone on the 40-degree bench of the chest-supported dumbbell row) ----------------
   mode 'lateral': from hanging, both arms sweep out to the sides in the world frontal plane to about shoulder height,
   elbows soft, palms turning down. mode 'skier': from hanging, both arms swing back along the body toward the hips to a
   little past the trunk line, palms facing in, elbows nearly straight. Body, bench, contacts: the row module's r0 pose. */
function proneRaise(spec, { mode }) {
  const m = meta(spec), b = base('chest-supported-dumbbell-row'), b0 = b.poses.r0;
  const W0 = L.fk(b0, b.contacts), S = W0.shoulder_r.p, c0 = D.dumbbellAt(W0, 'r').c, Rr = V.len(V.sub(c0, S));
  const dir0 = V.norm(V.sub(c0, S));
  const toHip = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p));
  const end = mode === 'lateral' ? V.norm([0.14, -0.08, 1]) : V.norm(V.add(V.add(V.scale(toHip, 0.93), [0, 0.3, 0]), [0, 0, 0.32]));
  const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, err = {};
  let g = { plane: b0.ch.shoulder_r.plane, elev: b0.ch.shoulder_r.elev, axial: b0.ch.shoulder_r.axial, flex: b0.ch.elbow_r.flex, pron: b0.ch.wrist_r.pron, wflex: b0.ch.wrist_r.flex, wdev: b0.ch.wrist_r.dev };
  FS.forEach((f, i) => {
    const p = clone(b0);
    p.ch.sc_r = mode === 'lateral' ? { protract: r1(8 - 14 * f), elevate: r1(4 * f) } : { protract: r1(8 - 12 * f), elevate: 0 };
    const k = smooth(f), d = V.norm(V.add(V.scale(dir0, 1 - k), V.scale(end, k)));
    const c = V.add(S, V.scale(d, Rr - (mode === 'lateral' ? 3 * Math.sin(Math.PI * f) : 0)));
    const palm = mode === 'lateral' ? V.norm(V.add(V.scale([0, 0, -1], 1 - k), V.scale([0.2, -1, 0], k))) : [0, 0, -1];
    const q = i === 0 ? clone(b0) : dbArm(p, { c, ax: mode === 'lateral' ? [1, 0, 0] : null, palm, guess: g, cont: 0.01 });
    if (i) { err[`k${i}`] = q.__err; delete q.__err; delete q.__axErr; g = guessOf(q); }
    for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
    poses[`k${i}`] = q;
  });
  const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, p])), n = FS.length - 1;
  const up = ph.raise, top = ph.top, low = ph.lower;
  const keyframes = [{ t: 0, pose: 'k0' }, { t: up.start, pose: 'k0' }];
  for (let i = 1; i <= n; i++) keyframes.push({ t: +(up.start + (up.end - up.start) * i / n).toFixed(3), pose: `k${i}` });
  keyframes.push({ t: top.end, pose: `k${n}` });
  for (let i = n - 1; i >= 1; i--) keyframes.push({ t: +(low.start + (low.end - low.start) * (n - i) / n).toFixed(3), pose: `k${i}` });
  keyframes.push({ t: low.end, pose: 'k0' }, { t: m.timeline.duration, pose: 'k0' });
  const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes, props: clone(b.props) });
  // dumbbells vs the body, each other, the floor; vs the bench pad width (the pad is 28 cm wide)
  const bench = b.props.find((x) => x.kind === 'bench'), BB = D.bench({ x: bench.center[0], seat: bench.size[0], height: bench.size[1], width: bench.size[2], angle: bench.backAngle, back: bench.backLength, side: bench.backSide });
  const tl = R.buildTimeline(ex); let pad = 1e9, floor = 1e9;
  for (let i = 0; i <= 300; i++) {
    const W = R.evalPose(rig, tl.pose((i / 300) * ex.timeline.duration), ex.contacts);
    for (const s of ['r', 'l']) {
      const d = D.dumbbellAt(W, s); floor = Math.min(floor, D.dumbbellMinY(W, s));
      for (const e of d.ends) { const side = Math.abs(e[2]) - d.r - bench.size[2] / 2; const along = V.dot(V.sub(e, BB.hinge), BB.padDir), off = V.dot(V.sub(e, BB.hinge), V.norm([-BB.padDir[1], BB.padDir[0], 0])); if (along > -2 && along < bench.backLength + 2) pad = Math.min(pad, Math.max(side, Math.abs(off) - d.r)); }
    }
  }
  const body = dbBody(ex, 'r', mode === 'skier' ? [] : []), ds = dbScan(ex);
  const Wt = L.fk(poses[`k${n}`], ex.contacts);
  const uaTrunk = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
  const fromDown = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]);
  H.kin(ex, {
    'Arm angle': [`Hanging straight down (${dg(uaTrunk(W0))} from the trunk line)`, mode === 'lateral' ? `${dg(fromDown(Wt))} from hanging, out to the sides at about shoulder height` : `${dg(fromDown(Wt))} from hanging, back along the body (${dg(uaTrunk(Wt))} from the trunk line)`],
    'Elbow flexion': [`${dg(C.elbowFlex(W0, 'r'))}`, `${dg(C.elbowFlex(Wt, 'r'))}`],
    'Chest on the pad': ['Chest on the 40° pad, chin over the top, balls of the feet on the floor', 'Unchanged'],
    Tempo: ['Hang 0.8 s', mode === 'lateral' ? '1.2 s up, 0.4 s hold, 2 s down' : '1.2 s back, 0.4 s hold, 2 s down'],
  });
  H.finish(ex, m, { pad: 3, extra: { err, pad: +pad.toFixed(1), floor: +floor.toFixed(1), body, pair: ds.pair }, fails: [pad < -0.3 ? 'dumbbell into the bench pad' : null, floor < 0 ? 'dumbbell floor' : null, body.d < -0.3 ? `dumbbell into the body ${JSON.stringify(body)}` : null, Math.max(...Object.values(err)) > 1.5 ? 'arm solve' : null].filter(Boolean) });
  return ex;
}
module.exports.proneRaise = proneRaise;

/* ---------------- standing two-dumbbell arm moves from arm channel keys ----------------
   base: b3-shoulders standing (feet hip width, planted, knees soft). arms: { name: armSpec } (b7-19 armSet: right-arm
   channels copied to the left), or full poses in extra; seq [[t, name]]. Checks: arms vs body (b7-19 armScan), each
   dumbbell vs the body, the two dumbbells vs each other, floor, limits. */
function standArms(spec, { arms = {}, extraPoses = {}, seq, kin, minPair = 0, gapMin = -50 }) {
  const F = require('./b3-shoulders'), Y = require('./b7-19');
  const m = meta(spec), b = F.standing({ stance: 12, knee: 6 });
  b.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
  const poses = {};
  for (const [k, a] of Object.entries(arms)) poses[k] = Y.armSet(b.pose, a);
  for (const [k, f] of Object.entries(extraPoses)) poses[k] = f(b.pose);
  const ex = H.assemble(m, { contacts: b.contacts, poses, keyframes: Y.keysFrom(seq), props: clone(F.DUMBBELLS) });
  const rep = Y.armScan(ex, { gap: false }), body = [dbBody(ex, 'r'), dbBody(ex, 'l')].sort((x, y) => x.d - y.d)[0], ds = dbScan(ex);
  if (kin) H.kin(ex, kin((n) => L.fk(poses[n], b.contacts), poses));
  H.finish(ex, m, { pad: 3, extra: { clear: rep.clear, jump: rep.jump, body, pair: ds.pair, pairAt: ds.pairAt }, fails: [rep.clear.d < -0.6 ? `arm into the body ${JSON.stringify(rep.clear)}` : null, body.d < -0.3 ? `dumbbell into the body ${JSON.stringify(body)}` : null, ds.pair < minPair ? `dumbbells ${ds.pair}` : null].filter(Boolean) });
  return { ex, poses, base: b };
}
module.exports.standArms = standArms;

/* ---------------- sit-up with the close-grip press (and optional Russian twist) ----------------
   Body keys: the library sit-up (src/exercises/sit-up.json: anchored feet, pelvis roll, per-segment spine flexion). Arms:
   the close-grip press keys (closePressKeys on the upright standing base); shoulder / elbow / wrist / scapula channels are
   relative to the thorax, so the "dumbbells together in front of the chin" arm rides with the trunk through the sit-up.
   At the top the trunk straightens to sitting tall ('tall': spine flexion taken out, pelvis pitch solved for an upright
   trunk, feet still planted), presses, lowers, and rolls back down. twist: Russian twist turns at the top first. */
function situpPress(spec, { twist = false }) {
  const F = require('./b3-shoulders');
  const m = meta(spec), s = base('sit-up');
  const sb = F.standing({ stance: 12, knee: 6 }); sb.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
  const pk = closePressKeys(sb.pose).poses;
  const ARMJ = ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l', 'sc_r', 'sc_l'];
  const withArms = (body, arm) => { const p = clone(body); for (const j of ARMJ) p.ch[j] = clone(arm.ch[j]); return p; };
  // sitting tall: spine nearly straight, pelvis pitch solved so the trunk leans back about 8 degrees
  const tall0 = clone(s.poses.top); Object.assign(tall0.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 6 }, spine_t12: { rot: 0, latFlex: 0, flex: 4 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 }, neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 0 } });
  const trunkLean = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(-d[0], d[1]) / R.DEG; }; // + = leaning back (toward -X, the head side when lying)
  const tall = L.solvePose(tall0, ['root.rot.pitch'], [(W) => [(trunkLean(W) - 8) * 2]], { contacts: s.contacts }).pose;
  const poses = {};
  // carried through the sit-up a little higher than the press start (the first press key), so the dumbbells pass over
  // the thighs at the top of the sit-up; tall + 'bottom' is the press start
  const CARRY = pk[process.env.CARRY || 'p25'];
  for (const k of ['lie', 'curl', 'rise', 'top', 'lower', 'lowBack', 'touch']) poses[k] = withArms(s.poses[k], CARRY);
  poses.tall = withArms(tall, pk.bottom);
  for (const k of ['p25', 'p50', 'p75', 'top', 'topHold']) poses[`press_${k}`] = withArms(tall, pk[k]);
  const seq = [[0, 'lie'], [0.8, 'lie'], [1.5, 'curl'], [1.95, 'rise'], [2.4, 'top']];
  let t = 2.4;
  if (twist) {
    const rot = (p, sgn, f = 1) => { const q = clone(p); const R0 = { spine_l5: 4.4, spine_t12: 19.8, spine_t6: 19.8 }; for (const j in R0) { q.ch[j].rot = r1(-sgn * R0[j] * f); q.ch[j].latFlex = r1(-sgn * (j === 'spine_l5' ? 1.2 : 2.4) * f); } q.ch.neck_c7.rot = r1(-sgn * 6 * f); return q; };
    poses.twR = rot(poses.top, 1); poses.twL = rot(poses.top, -1);
    seq.push([t + 0.8, 'twR'], [t + 1.05, 'twR'], [t + 2.0, 'twL'], [t + 2.25, 'twL'], [t + 3.0, 'top']); t += 3.0;
  }
  seq.push([t + 0.4, 'tall'], [t + 0.75, 'press_p25'], [t + 1.05, 'press_p50'], [t + 1.35, 'press_p75'], [t + 1.7, 'press_top'], [t + 2.05, 'press_topHold'], [t + 2.5, 'press_p75'], [t + 2.85, 'press_p50'], [t + 3.2, 'press_p25'], [t + 3.6, 'tall'],
    [t + 4.6, 'lower'], [t + 5.3, 'lowBack'], [t + 5.7, 'touch'], [t + 6.2, 'lie'], [t + 6.8, 'lie']);
  const Y = require('./b7-19');
  if (Math.abs(seq[seq.length - 1][0] - m.timeline.duration) > 1e-6) throw new Error(`duration ${seq[seq.length - 1][0]} vs meta ${m.timeline.duration}`);
  const ex = H.assemble(m, { contacts: clone(s.contacts), poses, keyframes: Y.keysFrom(seq), props: [...clone(s.props), ...clone(F.DUMBBELLS)] });
  const body = [dbBody(ex, 'r', ['forearm_l', 'hand_l', 'thumb_l']), dbBody(ex, 'l', ['forearm_r', 'hand_r', 'thumb_r'])].sort((a, b) => a.d - b.d)[0], ds = dbScan(ex);
  const tl = R.buildTimeline(ex); let dbFloor = 1e9;
  for (let i = 0; i <= 300; i++) { const W = R.evalPose(rig, tl.pose((i / 300) * ex.timeline.duration), ex.contacts); dbFloor = Math.min(dbFloor, D.dumbbellMinY(W, 'r'), D.dumbbellMinY(W, 'l')); }
  const Wl = L.fk(poses.lie, ex.contacts), Wt = L.fk(poses.tall, ex.contacts), Wp = L.fk(poses.press_top, ex.contacts);
  H.kin(ex, {
    'Trunk': [`Lying (trunk ${dg(Math.abs(trunkLean(Wl)))} from vertical)`, `Sitting tall, ${dg(trunkLean(Wt))} back from vertical${twist ? '; Russian twist turns about 20 degrees each way at the sit-up top' : ''}`],
    'Shoulder elevation': [`${dg(humElev(Wt))} with the dumbbells at the chin`, `${dg(humElev(Wp))} overhead`],
    'Elbow flexion': [`${dg(elbowAng(Wt))} at the chin`, `${dg(elbowAng(Wp))} overhead`],
    Tempo: ['Lie 0.8 s', twist ? '1.6 s up, 3 s twists, 1.7 s press, 1.9 s down, 2.6 s roll down' : '1.6 s up, 1.7 s press, 1.9 s down, 2.6 s roll down'],
  });
  H.finish(ex, m, { pad: 3, extra: { body, pair: ds.pair, dbFloor: r1(dbFloor), tallPitch: tall.root.rot.pitch }, fails: [body.d < -0.5 ? `dumbbell into the body ${JSON.stringify(body)}` : null, ds.pair < -0.8 ? 'dumbbells overlap' : null, dbFloor < 0.5 ? 'dumbbell at the floor' : null].filter(Boolean) });
  return ex;
}
module.exports.situpPress = situpPress;
