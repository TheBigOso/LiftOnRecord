// Batch 7 package b7-30 helpers (mostly bodyweight hip, neck and shoulder drills). A compact meta writer on top of
// g3-meta.js (reference block, sources from the repo, activation curves), plus small pose helpers shared by the authors.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const GM = require('./g3-meta');
const H = require('./hips');

const REF = {
  'clamshell-sit-agains-wall': ['20151', 'Clamshell Sit agains Wall (male)'],
  'deep-sumo-squat-pulse': ['23988', 'Deep Sumo Squat Pulse (male)'],
  'frog-reverse-hyperextension-tap-on-floor': ['13587', 'Frog Reverse Hyperextension Tap on Floor (male)'],
  'gates-close': ['22998', 'Gates Close (male)'],
  'glute-bridge-abduction-against-wall': ['17934', 'Glute Bridge Abduction against Wall (male)'],
  'bodyweight-good-morning-row': ['14621', 'Bodyweight Good Morning Row (male)'],
  'front-plank-with-arm-and-leg-lift-push-up-position': ['9097', 'Front Plank with Arm and Leg Lift (push-up position) (male)'],
  'front-plank-to-toe-tap': ['9324', 'Front Plank to Toe Tap (male)'],
  'chin-tuck-against-the-wall': ['15972', 'Chin Tuck against the Wall (male)'],
  '5-sec-fist-against-chin': ['16021', '5 Sec Fist Against Chin (male)'],
  'side-lying-external-rotation': ['23850', 'Side Lying External Rotation (male)'],
  'handstand-hold-on-wall': ['16370', 'Handstand Hold on Wall (male)'],
  'elbow-touch-and-lift': ['17065', 'Elbow Touch and Lift (male)'],
  'weighted-full-can-exercise': ['14659', 'Weighted Full Can Exercise (male)'],
  'lying-arms-slide': ['20218', 'Lying Arms Slide (male)'],
};
const urlOf = (id) => '';
const NOTE = H.NOTE;

// Write build/meta/<id>.json from a compact spec (see g3-meta.build); returns the meta object.
function meta(spec) {
  const [ref, title] = REF[spec.id];
  const m = GM.build(Object.assign({ ref: [ref, urlOf(spec.id), title, false] }, spec));


  if (spec.props) m.props = spec.props;
  if (spec.prescriptionExtra) Object.assign(m.exercise.prescription, spec.prescriptionExtra);
  if (!m.exercise.safety.cautions.some((c) => /sharp pain/.test(c))) m.exercise.safety.cautions.unshift('Stop if sharp pain, numbness or tingling occurs.');
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// Joint-limit violations in a set of poses (as verify checks them)
function limits(poses) {
  const out = [];
  for (const [n, p] of Object.entries(poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) out.push(`${n}.${j}.${c}=${p.ch[j][c]}`); }
  return out;
}
// Peak of a verify measure over the loop, then set the range around it
function measurePeak(ex, name) {
  const tl = R.buildTimeline(ex), W0 = R.evalPose(rig, tl.pose(0), ex.contacts); let pk = -1e9;
  for (let i = 0; i <= 800; i++) {
    const pose = tl.pose((i / 800) * tl.duration), W = R.evalPose(rig, pose, ex.contacts); let v;
    if (name === 'trunkFlexion') v = V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
    else if (name === 'hipFlexion') v = Math.max(pose.ch.hip_r?.flex ?? 0, pose.ch.hip_l?.flex ?? 0);
    else if (name === 'rootTravel') v = V.len(V.sub(W.pelvis.p, W0.pelvis.p));
    else if (name === 'kneeFlexion') v = Math.max(R.measures(W).knee, 180 - V.angle(V.sub(W.hip_l.p, W.knee_l.p), V.sub(W.ankle_l.p, W.knee_l.p)));
    else if (name === 'shoulderLineIncl') v = R.measures(W).shoulderLineIncl;
    pk = Math.max(pk, v);
  }
  return pk;
}
function setMeasure(ex, name, pad = 3) { const pk = measurePeak(ex, name); ex.checks.measure = { name, min: Math.max(0, Math.floor(pk - pad)), max: Math.ceil(pk + pad) }; return pk; }
function fail(id, list) { const bad = list.filter(Boolean); if (bad.length) { console.error(`FAIL ${id}: ${bad.join('; ')}`); process.exitCode = 1; } }
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, f) => a + (b - a) * f;
const deg = (v) => `≈${Math.round(v)}°`;
// copy right-arm channels to the left (mirror is symmetric in channel space for this rig)
function mirrorArm(p, from = 'r') { const to = from === 'r' ? 'l' : 'r'; for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) if (p.ch[`${j}_${from}`]) p.ch[`${j}_${to}`] = clone(p.ch[`${j}_${from}`]); return p; }
// set arm channels quickly
function arm(p, s, sh, el, wr, sc) { p.ch[`shoulder_${s}`] = { plane: r1(sh[0]), elev: r1(sh[1]), axial: r1(sh[2] || 0) }; p.ch[`elbow_${s}`] = { flex: r1(el) }; if (wr) p.ch[`wrist_${s}`] = { pron: r1(wr[0]), flex: r1(wr[1] || 0), dev: r1(wr[2] || 0) }; if (sc) p.ch[`sc_${s}`] = { protract: r1(sc[0]), elevate: r1(sc[1]) }; return p; }
// lowest / backmost points of rig shapes
const shapeOf = (id) => rig.shapes.find((x) => x.id === id);
function backOf(W, id) { const g = R.shapeWorld(W, shapeOf(id)); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); }
const backMost = (W, re = /./) => Math.min(...rig.shapes.filter((s) => re.test(s.id)).map((s) => backOf(W, s.id)));
// channel jump scan (deg between samples)
function jumps(ex, n = 1200) {
  const tl = R.buildTimeline(ex); let prev = null, worst = { v: 0 };
  for (let i = 0; i <= n; i++) { const t = (i / n) * tl.duration, pz = tl.pose(t); const c = {}; for (const j in pz.ch) for (const k in pz.ch[j]) c[`${j}.${k}`] = pz.ch[j][k]; if (prev) for (const k in c) { const d = Math.abs(c[k] - (prev[k] ?? c[k])); if (d > worst.v) worst = { v: +d.toFixed(2), k, t: +t.toFixed(2) }; } prev = c; }
  return worst;
}

module.exports = { REF, urlOf, NOTE, meta, limits, measurePeak, setMeasure, fail, ease, lerp, deg, mirrorArm, arm, shapeOf, backOf, backMost, jumps };
