// Muscle-up (On Vertical Bar):
// the bar muscle-up on a free-standing pull-up bar (the bar between two vertical posts).
// From a dead hang with an overhand grip a little wider than the shoulders, pull hard with the body leaning back until the
// bar reaches the lower chest, then turn the wrists over the bar and drive the chest forward over it (transition), press
// out of the bottom of the dip to straight arms in front support with the bar at the hips; lower back through the dip and
// the transition to the hang. Bilateral. Original construction: each key sets the shoulder point relative to the bar, the
// whole-body lean, spine and legs; each arm is then solved (shoulder, elbow and wrist channels) so the hand's grip point
// stays on the bar line and the hand turns about the bar with the forearm (hand axis along the bar, wrist kept near
// neutral). No arm contacts (the hand rotates about the bar), so the keys are dense and the loop is checked for the grip
// staying on the bar. The pull-up bar prop closes the hands.
const K = require('./families/b8-24');
const { L, R, V, Q, rig, r1, clone, both } = K;
const EQ = require('./families/equip');
const X14 = require('./families/b6-14');
const ID = 'muscle-up-on-vertical-bar';
const meta = K.meta({
  id: ID, name: 'Muscle-up (On Vertical Bar)', url: '', refTitle: 'Muscle-up (On Vertical Bar)',
  aliases: ['Bar muscle-up', 'Strict bar muscle-up', 'Pull-up to straight bar dip'], bodyPart: 'Back (lats)', secondary: ['Upper arms (triceps, biceps)', 'Chest', 'Shoulders'], equipment: ['Pull-up bar'],
  mechanics: 'Compound (explosive vertical pull, transition and dip)', difficulty: 'Advanced', side: 'bilateral', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: -45, pitch: 10, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } },
  muscles: { target: both('lats', 'triceps'), synergist: both('biceps', 'pec', 'ant_deltoid', 'rhomboids_midtrap', 'forearm_flexors'), stabilizer: ['core', ...both('serratus', 'post_deltoid', 'infraspinatus', 'hip_flexors')] },
  act: { lats: [0.15, 0.95], triceps: [0.1, 0.9], biceps: [0.1, 0.8], pec: [0.08, 0.7], ant_deltoid: [0.08, 0.6], rhomboids_midtrap: [0.1, 0.6], forearm_flexors: [0.3, 0.8], core: [0.15, 0.6], serratus: [0.1, 0.5], post_deltoid: [0.08, 0.45], infraspinatus: [0.08, 0.35], hip_flexors: [0.05, 0.4] },
  notes: { lats: 'Drive the high pull from the hang (Youdas 2010 for pull-ups).', triceps: 'Press out of the dip to straight arms.', biceps: 'Help the pull and the transition.', pec: 'Help the dip and the press.', ant_deltoid: 'Bring the chest forward over the bar and press.', rhomboids_midtrap: 'Pull the shoulder blades back and down in the pull.', forearm_flexors: 'Grip the bar and turn the wrists over it.', core: 'Holds the hollow body and the hip drive.', serratus: 'Steadies the shoulder blades in the support.', post_deltoid: 'Helps pull the arms back.', infraspinatus: 'Steadies the shoulders through the turn.', hip_flexors: 'Bring the legs forward for the pull.' },
  breathing: { pattern: 'Breathe in at the hang, breathe out sharply through the pull and the press; breathe in as you lower.', cadence: 'About 1.5 s up, 0.5 s support, 2.4 s down' },
  rx: { sets: '3-5', reps: '1-5', tempo: 'Explosive up, controlled down', rest: '2-3 min', progression: 'Chest-to-bar pull-ups and straight bar dips, then band-assisted or jumping muscle-ups, then strict muscle-ups' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.7, cue: 'Hang with an overhand grip a little wider than the shoulders, body tight.', w: 0.25 },
    { id: 'pull', label: 'High pull', end: 1.7, breath: 'exhale', cue: 'Pull hard with the body leaning back until the bar reaches the lower chest.', w: 1 },
    { id: 'transition', label: 'Transition', end: 2.15, breath: 'exhale', cue: 'Turn the wrists over the bar and drive the chest forward over it.', w: 1 },
    { id: 'press', label: 'Press out', end: 2.8, breath: 'exhale', cue: 'Press from the bottom of the dip to straight arms.', w: 0.9 },
    { id: 'support', label: 'Front support', end: 3.3, cue: 'Arms straight, bar at the hips, shoulders down.', w: 0.5 },
    { id: 'lower', label: 'Lower', end: 5.7, breath: 'inhale', cue: 'Lower through the dip, lean back under the bar and down to straight arms.', w: 0.6 },
    { id: 'reset', label: 'Hang', end: 6.3, cue: 'Settle in the hang; repeat.', w: 0.25 },
  ],
  mistakes: [['Pulling to the chin only', 'Pull the bar to the lower chest before turning over.'], ['Chicken-winging one arm over first', 'Turn both wrists over together.'], ['Hips swinging forward under the bar', 'Keep the body leaning back and tight in the pull.'], ['Soft lockout', 'Finish the press with straight arms and shoulders down.']],
  kin: [['Elbow flexion', 'Straight in the hang, deeply bent at the transition, straight in the support (standard technique)', ['youdas2010']], ['Bar contact height', 'Bar to the lower chest at the end of the pull (standard coaching)'], ['Hand turn', 'Hands roll over the bar through the transition (standard coaching)'], ['Body travel', 'From hanging to front support with the bar at the hips (standard technique)'], ['Tempo', 'Explosive up, controlled down (clinical opinion)']],
  sources: ['youdas2010', 'mckenzie2022'],
  safety: { cautions: ['Shoulder or elbow pain in the transition: build up with chest-to-bar pull-ups and straight bar dips first.', 'Use chalk; a slipping grip in the transition is a common cause of falls.'], modify: ['Band-assisted muscle-up.', 'Jumping muscle-up from a box.'], regressions: ['Chest-to-bar pull-up.', 'Straight bar dip.'], progressions: ['Slower negatives.', 'Weighted muscle-up.'] },
  checks: {},
});
const BAR_H = 225, GZ = 25;
const PB = EQ.pullupBar({ height: BAR_H, width: 130 }), bar = PB.bar;
const grip = { r: [0, BAR_H, GZ], l: [0, BAR_H, -GZ] };
const GPH = [2.2, -7.2, 0], GPB = [2.6, -4.2, 0]; // hanging grip (bar in the fingers) and support grip (bar in the heel of the palm)
const gpOf = (f) => V.add(V.scale(GPH, 1 - f), V.scale(GPB, f));
const st = L.POSES.standing();
// key: shoulder point (sx, sy relative to the bar centre), lean (root pitch, + = top back), spine flex, legs, scapulae
function bodyPose(k) {
  const p = clone(st.pose); delete p.ik;
  p.root.rot = { yaw: 0, pitch: k.lean, roll: 0 };
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine[i] }; });
  p.ch.neck_c7 = { rot: 0, flex: k.neck }; p.ch.head_c1 = { rot: 0, flex: k.neck };
  p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: k.hip, abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: k.knee }; p.ch[`ankle_${s}`] = { dorsi: -25 }; }
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => [(W.shoulder_r.p[0] - k.sx) * 3, (W.shoulder_r.p[1] - (BAR_H + k.sy)) * 3]], { iters: 300 });
  return s.pose;
}
const ARMP = (s) => [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`, `ch.wrist_${s}.pron`, `ch.wrist_${s}.flex`, `ch.wrist_${s}.dev`];
function armOn(p, s, seed, down = false, gp = 0) {
  const GP = gpOf(gp);
  const objs = [
    (W) => [down ? Math.max(0, W[`elbow_${s}`].p[1] - W[`shoulder_${s}`].p[1] + 6) * 2 : 0],
    (W) => V.sub(V.add(W[`wrist_${s}`].p, Q.rot(W[`wrist_${s}`].q, GP)), grip[s]).map((v) => v * 4),
    (W) => V.cross(Q.rot(W[`wrist_${s}`].q, [0, 0, 1]), [0, 0, 1]).map((v) => v * 3),
    (W, q) => [q.ch[`wrist_${s}`].flex * 0.03, q.ch[`wrist_${s}`].dev * 0.05],
    K.F38.CA.limitPen(ARMP(s).filter((x) => !/pron|axial/.test(x)), 4),
  ];
  let best = null;
  for (const g of seed) {
    const q = clone(p); Object.assign(q.ch, clone(g));
    const r = L.solvePose(q, ARMP(s), objs, { iters: 400 });
    if (!best || r.cost < best.cost) best = r;
  }
  best.pose.__cost = best.cost;
  return best.pose;
}
const armCh = (p, s) => Object.fromEntries(['shoulder', 'elbow', 'wrist'].map((j) => [`${j}_${s}`, clone(p.ch[`${j}_${s}`])]));
const KEYS = [
  ['hang', { sx: -6, sy: -55, lean: 0, spine: [0, 0, 0], neck: 0, hip: 4, knee: 12, sc: { protract: 4, elevate: 24 } }],
  ['p1', { sx: -12, sy: -50, lean: 8, spine: [-2, -2, -2], neck: -2, hip: 18, knee: 16, sc: { protract: 0, elevate: 10 } }],
  ['p2', { sx: -17, sy: -36, lean: 16, spine: [-3, -4, -4], neck: -4, hip: 24, knee: 18, sc: { protract: -8, elevate: 2 } }],
  ['p3', { sx: -19, sy: -20, lean: 24, spine: [-3, -5, -5], neck: -6, hip: 26, knee: 18, sc: { protract: -14, elevate: -4 } }],
  ['high', { sx: -17, sy: -6, lean: 30, spine: [-4, -6, -6], neck: -6, hip: 24, knee: 16, sc: { protract: -16, elevate: -8 } }],
  ['t1', { sx: -16, sy: 6, lean: 16, spine: [2, 4, 4], neck: 6, hip: 30, knee: 20, sc: { protract: -6, elevate: -6 }, gp: 0.5 }],
  ['t2', { sx: +(process.env.T2X || -6), sy: +(process.env.T2Y || 22), lean: -6, spine: [6, 10, 8], neck: 10, hip: 34, knee: 24, sc: { protract: 4, elevate: -2 }, gp: 1 }],
  ['dip', { sx: +(process.env.DX || 4), sy: +(process.env.DY || 28), lean: -22, spine: [6, 10, 8], neck: 8, hip: 30, knee: 24, sc: { protract: 8, elevate: 4 }, gp: 1 }],
  ['pr1', { sx: 9, sy: 34, lean: -24, spine: [4, 6, 4], neck: 4, hip: 22, knee: 18, sc: { protract: 6, elevate: 0 }, gp: 1 }],
  ['pr2', { sx: 6, sy: 44, lean: -22, spine: [2, 3, 2], neck: 2, hip: 14, knee: 14, sc: { protract: 4, elevate: -4 }, gp: 1 }],
  ['top', { sx: 5, sy: +(process.env.TY || 54), lean: -20, spine: [0, 0, 0], neck: 0, hip: 8, knee: 10, sc: { protract: 2, elevate: -8 }, gp: 1 }],
];
// dense keys: each segment between named keys split in NS steps; each arm solve seeded from the previous key (continuity),
// with generic seeds only when the continuous solve misses the bar
const lerpK = (a, b, f) => ({ gp: (a.gp || 0) + ((b.gp || 0) - (a.gp || 0)) * f, sx: a.sx + (b.sx - a.sx) * f, sy: a.sy + (b.sy - a.sy) * f, lean: a.lean + (b.lean - a.lean) * f, spine: a.spine.map((v, i) => v + (b.spine[i] - v) * f), neck: a.neck + (b.neck - a.neck) * f, hip: a.hip + (b.hip - a.hip) * f, knee: a.knee + (b.knee - a.knee) * f, sc: { protract: a.sc.protract + (b.sc.protract - a.sc.protract) * f, elevate: a.sc.elevate + (b.sc.elevate - a.sc.elevate) * f } });
const GEN = [];
for (const pl of [-55, -20, 20, 60]) for (const el of [30, 60, 100]) for (const ax of [-60, 0, 60]) GEN.push({ shoulder_r: { plane: pl, elev: el, axial: ax }, elbow_r: { flex: 90 }, wrist_r: { pron: -170, flex: 0, dev: 0 } });
const NS = +(process.env.NS || 3);
const poses = {}, resid = {}, seq = [];
let seedR = [{ shoulder_r: { plane: 30, elev: 170, axial: 0 }, elbow_r: { flex: 5 }, wrist_r: { pron: 90, flex: 0, dev: 0 } }, { shoulder_r: { plane: 30, elev: 170, axial: 0 }, elbow_r: { flex: 5 }, wrist_r: { pron: -90, flex: 0, dev: 0 } }];
for (let i = 0; i < KEYS.length; i++) {
  const steps = i === 0 ? [[KEYS[0][0], KEYS[0][1]]] : Array.from({ length: NS }, (_, j) => [j === NS - 1 ? KEYS[i][0] : `${KEYS[i][0]}_${j}`, lerpK(KEYS[i - 1][1], KEYS[i][1], (j + 1) / NS)]);
  for (const [n, k] of steps) {
    const body = bodyPose(k);
    let p = armOn(body, 'r', seedR, k.sy > -25, k.gp || 0);
    if (p.__cost > +(process.env.GT || 50)) { const q = armOn(body, 'r', [...seedR, ...GEN], k.sy > -25, k.gp || 0); if (q.__cost < p.__cost - 0.5) p = q; }
    resid[n] = +p.__cost.toFixed(2); delete p.__cost;
    const prev = seq.length ? poses[seq[seq.length - 1]] : null;
    if (prev) for (const [j, c] of [['wrist_r', 'pron'], ['shoulder_r', 'axial']]) { const a0 = prev.ch[j][c]; let v = p.ch[j][c]; while (v - a0 > 180) v -= 360; while (v - a0 < -180) v += 360; p.ch[j][c] = r1(v); }
    for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]);
    poses[n] = p; seq.push(n); seedR = [armCh(p, 'r')];
  }
}
const names = seq;
// keep the unwrapped angles inside the schema range (shift every key by the same whole turn)
for (const [j, c] of [['shoulder', 'axial'], ['wrist', 'pron']]) { const vals = names.map((n) => poses[n].ch[`${j}_r`][c]), mid = (Math.max(...vals) + Math.min(...vals)) / 2, sh = 360 * Math.round(mid / 360); for (const n of names) for (const sd of ['r', 'l']) poses[n].ch[`${j}_${sd}`][c] = r1(poses[n].ch[`${j}_${sd}`][c] - sh); }
const T_UP = { hang: 0.7, p1: 0.95, p2: 1.2, p3: 1.45, high: 1.7, t1: 1.85, t2: 2.0, dip: 2.15, pr1: 2.4, pr2: 2.62, top: 2.8 };
const T_DN = { top: 3.3, pr2: 3.6, pr1: 3.9, dip: 4.2, t2: 4.45, t1: 4.7, high: 4.95, p3: 5.15, p2: 5.35, p1: 5.55, hang: 5.7 };
const kfl = [['hang', 0]];
const KN = KEYS.map(([n]) => n);
for (let i = 0; i < KN.length; i++) {
  if (i === 0) { kfl.push(['hang', T_UP.hang]); continue; }
  const t0 = T_UP[KN[i - 1]], t1 = T_UP[KN[i]];
  for (let j = 0; j < NS; j++) kfl.push([j === NS - 1 ? KN[i] : `${KN[i]}_${j}`, +(t0 + (t1 - t0) * (j + 1) / NS).toFixed(3)]);
}
kfl.push(['top', T_DN.top]);
for (let i = KN.length - 1; i > 0; i--) {
  const t0 = T_DN[KN[i]], t1 = T_DN[KN[i - 1]];
  for (let j = NS - 2; j >= 0; j--) kfl.push([`${KN[i]}_${j}`, +(t0 + (t1 - t0) * (NS - 1 - j) / NS).toFixed(3)]);
  kfl.push([KN[i - 1], t1]);
}
kfl.push(['hang', 6.3]);
const keyframes = kfl.map(([pose, t]) => ({ t, pose }));
const ex = K.H.module_(meta, [], poses, keyframes);
ex.props = [PB.prop];
// loop scan: grip point on the bar, body clear of the bar (the hips and thighs may rest on it in the support)
const barA = V.sub(bar.c, [0, 0, 70]), barB = V.add(bar.c, [0, 0, 70]);
const tl = R.buildTimeline(ex), out = { grip: 0, gripAt: null, bar: { d: 1e9 }, hipBar: { d: 1e9 } };
for (let i = 0; i <= 900; i++) {
  const t = (i / 900) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), []);
  for (const s of ['r', 'l']) { const d = Math.min(...[0, 0.5, 1].map((f) => { const g = V.add(W[`wrist_${s}`].p, Q.rot(W[`wrist_${s}`].q, gpOf(f))); return Math.hypot(g[0] - grip[s][0], g[1] - grip[s][1]) + Math.max(0, Math.abs(g[2] - grip[s][2]) - 3); })); if (d > out.grip) { out.grip = +d.toFixed(2); out.gripAt = [s, +t.toFixed(2)]; } }
  const c = EQ.segmentClear(W, barA, barB, bar.r, { skip: /^(hand|thumb|forearm|pelvis|buttock|thigh|quad|abdomen)_?/, n: 28 }); if (c.d < out.bar.d) out.bar = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  const h = EQ.segmentClear(W, barA, barB, bar.r, { skip: /^(hand|thumb|forearm|deltoid|upperarm|biceps|chest|pecs|ribcage|traps|neck|head|jaw|nose|ear|eye|brow|hair)/, n: 28 }); if (h.d < out.hipBar.d) out.hipBar = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) };
}
const Wh = L.fk(poses.hang), Wd = L.fk(poses.t2), Wt = L.fk(poses.top), Whi = L.fk(poses.high);
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(K.elbowOf(Wh))} in the hang`, `${K.deg(K.elbowOf(Wd))} at the transition, ${K.deg(K.elbowOf(Wt))} in the support`);
set('Bar contact height', 'Hanging, bar above the head', `Bar ${Math.round(Whi.neck_c7.p[1] - BAR_H)} cm below C7 at the end of the pull`);
const fwd = (W) => Math.atan2(W.elbow_r.p[1] - W.wrist_r.p[1], W.elbow_r.p[0] - W.wrist_r.p[0]) * 180 / Math.PI;
set('Hand turn', `Forearm ${K.deg(fwd(Wh))} from the forward horizontal (below the bar)`, `Forearm ${K.deg(fwd(Wt))} in the support (the hand rolls over the bar)`);
set('Body travel', `Pelvis ${Math.round(BAR_H - Wh.pelvis.p[1])} cm below the bar`, `Pelvis ${Math.round(Wt.pelvis.p[1] - BAR_H)} cm from the bar height in the support; travel ${Math.round(V.len(V.sub(Wt.pelvis.p, Wh.pelvis.p)))} cm`);
set('Tempo', 'Hang 0.7 s', 'About 1 s pull, 0.45 s transition, 0.65 s press, 0.5 s support, 2.4 s down');
K.done(ex, ID, { measure: 'rootTravel', bad: [out.grip > 2 && `grip leaves the bar ${JSON.stringify(out)}`, out.bar.d < -1 && `upper body through the bar ${JSON.stringify(out.bar)}`, out.hipBar.d < -1.5 && `hips through the bar ${JSON.stringify(out.hipBar)}`].filter(Boolean) });
console.log('  resid', JSON.stringify(resid), '\n  ', JSON.stringify(out));
for (const n of names) console.log('  ', n.padEnd(7), 'res', resid[n], 'clr', EQ.segmentClear(L.fk(poses[n]), V.sub(bar.c, [0, 0, 70]), V.add(bar.c, [0, 0, 70]), bar.r, { skip: /^(hand|thumb|forearm)_/, n: 28 }).d.toFixed(1), EQ.segmentClear(L.fk(poses[n]), V.sub(bar.c, [0, 0, 70]), V.add(bar.c, [0, 0, 70]), bar.r, { skip: /^(hand|thumb|forearm)_/, n: 28 }).id, 'elbow', Math.round(K.elbowOf(L.fk(poses[n]))), JSON.stringify(poses[n].ch.shoulder_r), JSON.stringify(poses[n].ch.wrist_r));
