// Superman Floor Touch: prone on
// a mat, arms straight overhead, legs straight. Lift the arms, chest and legs into the superman (spine and hip extension,
// neck long); holding the chest and legs up, lower the straight arms until the hands touch the mat in front, lift them
// back level with the head, touch again, then lower everything. Built from author-superman.js (same prone solve, root
// fixed with the pelvis on the mat); the floor touch is the same lifted body with the shoulder elevation solved so the
// hands reach the mat.
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const M = require('./families/b8-26');
const meta = M.metaFrom('superman', {
  id: 'superman-floor-touch', name: 'Superman Floor Touch', url: '',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.8, to: 2.4, label: 'Hands touch the mat' }],
  breathing: { pattern: 'Exhale as you lift, breathe lightly while the hands touch down and lift, inhale as you lower.', cadence: 'About 1 s up, two 1.2 s floor touches, 0.8 s down' },
  rx: { reps: '6-10', tempo: '1 s up, 2 touches, 1 s down', progression: 'More touches per lift, then light plates in the hands' },
  mechanics: 'Trunk and hip extension hold with shoulder flexion-extension',
  aliases: ['Superman with floor taps', 'Superman hand taps', 'Prone superman reach and tap'],
  bodyPart: 'Back (erector spinae)', secondary: ['Hips (glutes)', 'Shoulders (rear deltoids)', 'Neck (extensors, held long)'],
  muscles: { target: ['spinal_extensors_r', 'spinal_extensors_l'], synergist: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'infraspinatus_r', 'infraspinatus_l', 'lats_r', 'lats_l', 'core'] },
  phases: [
    { id: 'setup', label: 'Lie face down', end: 0.8, w: 0.05, cue: 'Lie face down, arms straight overhead, legs long, forehead just off the mat.' },
    { id: 'lift', label: 'Superman', end: 1.8, breath: 'exhale', w: 0.8, cue: 'Breathe out and lift the arms, chest and legs a few centimetres off the mat; neck long.' },
    { id: 'touch1', label: 'Hands touch the mat', end: 3.0, breath: 'natural', w: 0.9, cue: 'Keep the chest and legs up; lower the straight arms to touch the mat, then lift them back.' },
    { id: 'touch2', label: 'Touch again', end: 4.2, breath: 'natural', w: 0.9, cue: 'Touch the mat again with control; the chest stays lifted.' },
    { id: 'lower', label: 'Lower', end: 5.0, breath: 'inhale', w: 0.3, cue: 'Lower the arms, chest and legs back to the mat.' },
    { id: 'reset', label: 'Relax', end: 5.6, w: 0.05, cue: 'Relax briefly, then repeat.' },
  ],
  mistakes: [['Dropping the chest when the hands touch', 'Only the arms move; hold the chest and legs up.'], ['Cranking the head up', 'Keep the eyes on the mat and the neck long.'], ['Bending the knees', 'Lift from the hips with straight legs.'], ['Slapping the floor', 'Touch the mat lightly and lift back up.']],
  safety: { modify: ['Low back discomfort: lift less, or keep the legs on the mat.'], regressions: ['Superman hold.', 'Arms only (Prone Y Raise).'], progressions: ['Longer holds between touches.', 'Light plates in the hands.'] },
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
// floor touch: the lifted body (f = 1) with the hands lowered to the mat
function touch(h) {
  const p = seed(prone({ spine: [-8, -7, -5], hipExt: HIP0 + 15, neck: -6, sc: [-4, 6] }));
  p.root = clone(rest.root);
  return finishPose(p, { handsY: h, ground: false });
}
const poses = { rest, up50: lifted(0.5), peak: lifted(1), half: touch(6), touch: touch(0.3) };
const keyframes = [
  { t: 0, pose: 'rest' }, { t: 0.8, pose: 'rest' }, { t: 1.3, pose: 'up50' }, { t: 1.8, pose: 'peak' },
  { t: 2.1, pose: 'half' }, { t: 2.4, pose: 'touch' }, { t: 2.7, pose: 'half' }, { t: 3.0, pose: 'peak' },
  { t: 3.3, pose: 'half' }, { t: 3.6, pose: 'touch' }, { t: 3.9, pose: 'half' }, { t: 4.2, pose: 'peak' },
  { t: 4.6, pose: 'up50' }, { t: 5.0, pose: 'rest' }, { t: 5.6, pose: 'rest' },
];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: [],
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

/* ---------- Measures, kinematics fill ---------- */
const meas = (n) => {
  const p = poses[n], W = L.fk(p);
  return { chest: lowest(W, CHEST), hands: lowest(W, ['hand_r']), feet: lowest(W, LEG), knee: lowest(W, ['thigh_r', 'quad_r']), head: lowest(W, ['head', 'nose', 'jaw']),
    spine: p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex, hip: -p.ch.hip_r.flex, elev: p.ch.shoulder_r.elev, min: L.shapeMinY(W) };
};
const m0 = meas('rest'), m1 = meas('peak');
const cm = (v) => `${Math.round(v)} cm`, deg = (v) => `≈${Math.round(v)}°`;
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Chest lift', 'setup', `Chest on the mat (${cm(m0.chest)})`); set('Chest lift', 'peak', `${cm(m1.chest)} off the mat`);
set('Hand and foot lift', 'setup', 'Hands and feet resting on the mat'); set('Hand and foot lift', 'peak', `Hands ${cm(m1.hands)}, feet ${cm(m1.feet)}, knees ${cm(m1.knee)} off the mat`);
set('Spine extension', 'setup', '0°'); set('Spine extension', 'peak', `${deg(-m1.spine)} (lumbar ${Math.round(-poses.peak.ch.spine_l5.flex)}°, thoracic ${Math.round(-poses.peak.ch.spine_t12.flex - poses.peak.ch.spine_t6.flex)}°)`);
set('Hip extension', 'setup', `${deg(m0.hip)}`); set('Hip extension', 'peak', `${deg(m1.hip)}`);
set('Shoulder flexion', 'setup', `${deg(m0.elev)} (arms overhead, hands on the mat)`); set('Shoulder flexion', 'peak', `${deg(m1.elev)} lifted; ${deg(poses.touch.ch.shoulder_r.elev)} with the hands touching the mat`);
set('Tempo', 'setup', '1 s relaxed'); set('Tempo', 'peak', '1 s up, two 1.2 s floor touches, 0.8 s down');

require('./families/b6-14').fitMeasure(ex, 'hipFlexion', 3);
console.log(`Superman Floor Touch: wrote ${L.write(ex)}`);
for (const n of Object.keys(poses)) { const m = meas(n); console.log(`  ${n.padEnd(6)} chest=${m.chest.toFixed(1)} hands=${m.hands.toFixed(1)} feet=${m.feet.toFixed(1)} knee=${m.knee.toFixed(1)} head=${m.head.toFixed(1)} spine=${m.spine.toFixed(1)} hip=${m.hip} elev=${m.elev} pron=${poses[n].ch.wrist_r.pron} min=${m.min.y.toFixed(2)}(${m.min.id}) rootY=${poses[n].root.pos[1]}`); }
const sw = P.sweep(ex, [{ joint: 'pelvis', p: L.fk(rest).pelvis.p }]);
console.log('  sweep', JSON.stringify(sw));
if (sw.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
