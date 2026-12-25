// Superman Swing: prone on a mat,
// arms straight overhead, legs straight. Lift the arms, chest and legs into a superman, then rock forward and back on the
// belly while holding the arched shape (chest dips toward the mat as the legs rise, then the legs dip as the chest rises),
// two rocks, and lower. Symmetric. No planted contacts. Machinery copied from author-superman.js: the rocks are the held
// superman shape rolled (root pitch) and lifted so its lowest point rests on the mat, keyed every few degrees.
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const meta = require('./families/b8-28-meta').derive('superman', {
  id: 'superman-swing', name: 'Superman Swing', url: '',
  aliases: ['Superman rock', 'Rocking superman', 'Prone superman rock'],
  ex: { bodyPart: 'Hips (glutes) and lower back', secondaryBodyParts: ['Back (erector spinae)', 'Hamstrings', 'Shoulders (posterior deltoid)'], difficulty: 'Intermediate', mechanics: 'Isometric arched hold (trunk and hip extension) with a rocking motion',
    breathing: { pattern: 'Breathe steadily through the rocks; exhale as you lift into the superman.', cadence: 'About one breath per rock' },
    prescription: { sets: '2-3', reps: '6-10 rocks', tempo: 'About 0.7 s each way', frequency: '2-3 times a week', progression: 'More rocks per set, bigger rocks' } },
  phases: [['Prone, arms overhead', 1.0, 'natural', 'Lie face down, arms straight overhead, legs straight, forehead just off the mat.'],
    ['Lift into a superman', 1.0, 'exhale', 'Squeeze the glutes and lift the arms, chest and legs off the mat.'],
    ['Rock', 3.0, 'natural', 'Hold the arched shape and rock forward and back on the belly: chest down and legs up, then legs down and chest up.'],
    ['Lower to the mat', 1.0, 'inhale', 'Stop the rocking and lower slowly back to the mat.'],
    ['Relax', 0.8, 'natural', 'Relax for a moment, then repeat.']],
  mistakes: [['Losing the arch while rocking', 'Keep the glutes and back squeezed; the shape stays the same, the whole body rocks.'], ['Throwing the head back', 'Neck long, eyes on the mat.'], ['Rocking too far or too fast', 'Small, controlled rocks.']],
  kin: [['Chest lift', 'Chest lifts a few cm off the mat (clinical opinion)'], ['Hand and foot lift', 'Hands and feet off the mat, alternately higher as the body rocks (clinical opinion)'], ['Spine extension (sum of segments)', 'Moderate lumbar and thoracic extension held (clinical opinion)'], ['Hip extension', 'Hips extended, legs straight and lifted (clinical opinion)'], ['Rock', 'Body rolls on the belly about 8-10 degrees each way (clinical opinion)'], ['Tempo', 'About 0.7 s per rock (clinical opinion)']],
  mod: (m) => { m.checks.stillJoints = []; const mu = m.exercise.muscles; mu.target = ['spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l']; mu.synergist = ['hamstrings_r', 'hamstrings_l']; m.guides = [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: m.timeline.phases[1].end, to: m.timeline.phases[2].end, label: 'Feet rise and dip as the body rocks' }]; },
});

const r3 = (v) => Math.round(v * 1000) / 1000;
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const sym = (p, j, v) => { p.ch[`${j}_r`] = clone(v); p.ch[`${j}_l`] = clone(v); };
const lowest = (W, ids) => Math.min(...ids.map((id) => P.bottomOf(W, id)));
let ANKLE = -62;
const ARM = ['upperarm_r', 'forearm_r', 'hand_r', 'thumb_r'], LEG = ['foot_r', 'shank_r', 'calf_r'], CHEST = ['chest', 'pecs_r', 'ribcage'];

/* ---------- Lying prone: head toward +X, face down, arms overhead, tops of the feet on the mat ---------- */
function prone({ spine = [0, 0, 0], hipExt = 0, neck = -12, armUp = 0, sc = [0, 6] } = {}) {
  const p = { root: { pos: [0, 12, 0], rot: { pitch: -90 } }, ch: {
    spine_l5: { ...z0(), flex: spine[0] }, spine_t12: { ...z0(), flex: spine[1] }, spine_t6: { ...z0(), flex: spine[2] },
    neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 } } };
  sym(p, 'hip', { flex: -hipExt, abd: 3, rot: 0 }); sym(p, 'knee', { flex: 2 }); sym(p, 'ankle', { dorsi: ANKLE });
  sym(p, 'sc', { protract: sc[0], elevate: sc[1] }); sym(p, 'elbow', { flex: 6 });
  P.head(p, neck);
  return p;
}
// Shoulder elevation (arms overhead in the flexion plane, slightly wide) so the hands hang `armUp` cm above the mat;
// palms face down. The root is set first so the pelvis / lower abdomen touch the mat.
// Rest: root height and pitch plus hip angle so the chest, the front of the thighs and the tops of the feet all rest on
// the mat (nothing below it).
const BODY = ['chest', 'pecs_r', 'ribcage', 'abdomen', 'pelvis'], THIGH = ['thigh_r', 'quad_r', 'shank_r'];
// The arms are placed afterwards (finishPose), so they do not hold the body off the mat here.
const NOT_ARMS = L.rig.shapes.map((x) => x.id).filter((id) => !/^(deltoid|upperarm|biceps|forearm|hand|thumb)_/.test(id));
function lie(p) {
  // the knees may soften a little so the plantarflexed feet (ankle range ends at -75) let the chest and pelvis reach the mat
  const s = L.solvePose(p, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.ankle_r.dorsi', 'ch.knee_r.flex'], [
    (W) => [lowest(W, BODY) * 3, lowest(W, THIGH) * 2, lowest(W, ['foot_r']) * 1, Math.min(0, lowest(W, ['foot_r']) + 0.1) * 8, Math.min(0, lowest(W, NOT_ARMS)) * 6],
    (W, q) => [Math.min(0, q.ch.ankle_r.dorsi + 73) * 5, (q.ch.knee_r.flex - 2) * 0.05, Math.min(0, q.ch.knee_r.flex) * 5, Math.max(0, q.ch.hip_r.flex - 3) * 5],
  ]);
  sym(s.pose, 'hip', s.pose.ch.hip_r); sym(s.pose, 'ankle', s.pose.ch.ankle_r); sym(s.pose, 'knee', s.pose.ch.knee_r);
  return s.pose;
}
function finishPose(p, { handsY = 0, ground = true }) {
  if (ground) { const W = L.fk(p); p.root.pos[1] = r3(p.root.pos[1] - Math.min(lowest(W, BODY), lowest(W, THIGH))); }
  const s = L.solvePose(p, ['ch.shoulder_r.elev', 'ch.wrist_r.pron'], [
    (W) => [(P.bottomOf(W, 'hand_r') - handsY) * 3],
    // palm faces the floor: hand-local +X (palm side) points down
    (W) => [(Q.rot(W.wrist_r.q, [1, 0, 0])[1] + 1) * 6],
  ]);
  const q = s.pose; q.ch.shoulder_r = { plane: 80, elev: q.ch.shoulder_r.elev, axial: 0 }; q.ch.wrist_r = { pron: q.ch.wrist_r.pron, flex: 0, dev: 0 };
  sym(q, 'shoulder', q.ch.shoulder_r); sym(q, 'wrist', q.ch.wrist_r);
  return q;
}
const seed = (p) => { p.ch.shoulder_r = { plane: 80, elev: 165, axial: 0 }; p.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; return p; };
const lying = lie(seed(prone({ neck: -10 })));
const PITCH = lying.root.rot.pitch, HIP0 = -lying.ch.hip_r.flex; ANKLE = lying.ch.ankle_r.dorsi;
const rest = finishPose(lying, { handsY: 0, ground: false });
// Lift: thoracic and lumbar extension raise the chest, hip extension raises the straight legs, the arms lift with the
// chest plus a little more shoulder elevation; the neck stays long (eyes on the mat).
function lifted(f, extra = 0) {
  const p = seed(prone({ spine: [-8 * f - extra, -7 * f - extra, -5 * f], hipExt: HIP0 + 15 * f + extra, neck: -10 + 4 * f, sc: [-4 * f, 6] }));
  p.root = clone(rest.root);   // the pelvis is the pivot: it stays exactly where it rests on the mat
  return finishPose(p, { handsY: 13 * f + extra, ground: false });
}
const peak0 = lifted(1);
// rock: the held shape rolled by a degrees (root pitch, + tips the head down) and lifted onto the mat
const ROCK = +(process.env.ROCK || 9);
function rock(a) { const p = clone(peak0); p.root.rot = { pitch: r3(peak0.root.rot.pitch + a) }; const W = L.fk(p); p.root.pos[1] = r3(p.root.pos[1] - L.shapeMinY(W).y + 0.05); return p; }
const poses = { rest, up50: lifted(0.5), peak: rock(0) };
const RA = [-1, -0.66, -0.33, 0.33, 0.66, 1];
for (const f of RA) poses[`r${Math.round(f * 100)}`] = rock(ROCK * f * (f < 0 ? 0.62 : 1));   // forward rock smaller: the raised hands would reach the mat
const ph = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'rest' }, { t: ph.setup.end, pose: 'rest' }, { t: +((ph.setup.end + ph.lift.end) / 2).toFixed(3), pose: 'up50' }, { t: ph.lift.end, pose: 'peak' }];
// two rocks: peak -> forward -> back -> forward -> back -> peak (sinusoidal), keyed at the RA levels
{ const a = ph.lift.end, d = ph.hold.end - a, n = 48, used = [];
  for (let i = 1; i < n; i++) { const t = a + d * i / n, s = Math.sin(2 * Math.PI * 2 * i / n), lv = RA.concat([0]).reduce((b, v) => (Math.abs(v - s) < Math.abs(b - s) ? v : b), 0); const nm = lv === 0 ? 'peak' : `r${Math.round(lv * 100)}`; if (used.length && used[used.length - 1].pose === nm) continue; used.push({ t: +t.toFixed(3), pose: nm }); }
  keyframes.push(...used, { t: ph.hold.end, pose: 'peak' }); }
keyframes.push({ t: +((ph.hold.end + ph.lower.end) / 2).toFixed(3), pose: 'up50' }, { t: ph.lower.end, pose: 'rest' }, { t: D, pose: 'rest' });
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: [],
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

/* ---------- Measures, kinematics fill ---------- */
const meas = (n) => {
  const p = poses[n], W = L.fk(p);
  return { chest: lowest(W, CHEST), hands: lowest(W, ['hand_r']), feet: lowest(W, LEG), knee: lowest(W, ['thigh_r', 'quad_r']), head: lowest(W, ['head', 'nose', 'jaw']),
    spine: p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex, hip: -p.ch.hip_r.flex, elev: p.ch.shoulder_r.elev, min: L.shapeMinY(W) };
};
const m0 = meas('rest'), m1 = meas('peak'), mf = meas('r100'), mb = meas('r-100');
const cm = (v) => `${Math.round(v)} cm`, deg = (v) => `≈${Math.round(v)}°`;
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Chest lift', 'setup', `Chest on the mat (${cm(m0.chest)})`); set('Chest lift', 'peak', `${cm(m1.chest)} off the mat`);
set('Hand and foot lift', 'setup', 'Hands and feet resting on the mat'); set('Hand and foot lift', 'peak', `Hands ${cm(m1.hands)}, feet ${cm(m1.feet)}, knees ${cm(m1.knee)} off the mat`);
set('Spine extension', 'setup', '0°'); set('Spine extension', 'peak', `${deg(-m1.spine)} (lumbar ${Math.round(-poses.peak.ch.spine_l5.flex)}°, thoracic ${Math.round(-poses.peak.ch.spine_t12.flex - poses.peak.ch.spine_t6.flex)}°)`);
set('Hip extension', 'setup', `${deg(m0.hip)}`); set('Hip extension', 'peak', `${deg(m1.hip)}`);
set('Shoulder flexion', 'setup', `${deg(m0.elev)} (arms overhead, hands on the mat)`); set('Shoulder flexion', 'peak', `${deg(m1.elev)}`);
set('Rock', 'setup', 'Held superman'); set('Rock', 'peak', `Rolls ${Math.round(ROCK * 6.2) / 10}° head-down and ${ROCK}° head-up: chest ${cm(mf.chest)} / feet ${cm(mf.feet)} off the mat rocked one way, chest ${cm(mb.chest)} / feet ${cm(mb.feet)} the other`);
set('Tempo', 'setup', '1 s relaxed'); set('Tempo', 'peak', '1 s up, two rocks in 3 s, 1 s down, 0.8 s rest');

ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.min(...Object.values(poses).map((p) => p.ch.hip_r.flex)) - 3), max: Math.ceil(Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex)) + 3) };
console.log(`Superman Swing: wrote ${L.write(ex)}`);
for (const n of Object.keys(poses)) { const m = meas(n); console.log(`  ${n.padEnd(6)} chest=${m.chest.toFixed(1)} hands=${m.hands.toFixed(1)} feet=${m.feet.toFixed(1)} knee=${m.knee.toFixed(1)} head=${m.head.toFixed(1)} spine=${m.spine.toFixed(1)} hip=${m.hip} elev=${m.elev} pron=${poses[n].ch.wrist_r.pron} min=${m.min.y.toFixed(2)}(${m.min.id}) rootY=${poses[n].root.pos[1]}`); }
const sw = P.sweep(ex, []);
console.log('  sweep', JSON.stringify(sw));
if (sw.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
