// Twist Superman: prone on a mat,
// arms straight overhead, legs straight. Lift the arms, chest and legs off the mat (superman), then turn the chest and
// arms toward the right (thoracic rotation, right arm higher), back to the middle, toward the left, back to the middle,
// and lower. The pelvis stays on the mat. Bilateral (both sides in one loop). Prone pose and lift copied from
// author-superman.js (prone family), with spine rotation added.
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const F = require('./families/b7-29');
const meta = F.meta({
  id: 'twist-superman', name: 'Twist Superman', url: '',
  aliases: ['Superman with rotation', 'Rotating superman', 'Prone twisting back extension'],
  bodyPart: 'Hips (glutes)', secondary: ['Lower back (erector spinae)', 'Upper back', 'Core (obliques)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (spine and hip extension with rotation)', plane: 'Multiplanar', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['spinal_extensors*', 'glute_max*'], synergist: ['hamstrings*', 'obliques*', 'rhomboids_midtrap*', 'post_deltoid*'], stabilizer: ['core', 'upper_traps*'] },
  notes: { 'spinal_extensors*': 'Lift and hold the chest; prone extension work activates the lumbar paraspinals (Kim 2014).', 'glute_max*': 'Lift the straight legs (hip extension).', 'hamstrings*': 'Assist the leg lift.', 'obliques*': 'Turn the chest from side to side (clinical opinion).', 'rhomboids_midtrap*': 'Hold the shoulder blades set as the arms lift.', 'post_deltoid*': 'Help hold the arms up overhead.', core: 'Keeps the pelvis on the mat while the chest turns.', 'upper_traps*': 'Lift the arms overhead.' },
  breathing: ['Breathe out as you lift and turn; breathe steadily through the twists; breathe in as you lower.', 'About 1 s up, 1 s each turn, 1 s down'],
  rx: ['2-3', '6-10 (one turn each way per rep)', '1 s up, 1 s per turn, 1 s down', '2-3 times a week', 'Hold each turn 2 s, then add light hand weights'],
  phases: [['setup', 'Lie prone', 0, 0.8, 'natural', 0.15, 'Lie face down, arms straight overhead, legs long, forehead toward the mat.'],
    ['lift', 'Lift', 0.8, 1.8, 'exhale', 0.85, 'Lift the arms, chest and legs a few centimetres off the mat.'],
    ['twistR', 'Turn right', 1.8, 3.3, 'natural', 1, 'Turn the chest and arms toward the right, right arm higher; turn back to the middle.'],
    ['twistL', 'Turn left', 3.3, 4.8, 'natural', 1, 'Turn toward the left, left arm higher; back to the middle.'],
    ['lower', 'Lower', 4.8, 5.6, 'inhale', 0.3, 'Lower everything back to the mat.'],
    ['reset', 'Reset', 5.6, 6.4, 'natural', 0.15, 'Relax a moment and repeat.']],
  mistakes: [['Cranking the neck up', 'Keep the eyes on the mat and the neck long.'], ['Rolling the pelvis off the mat to turn', 'Turn from the upper back; the hips stay down.'], ['Lifting too high', 'A few centimetres is enough; keep the low back comfortable.']],
  kin: [['Spine extension', 'Small lift, chest a few cm off the mat (clinical opinion; prone extension, Kim 2014)', ['kim2014']], ['Trunk rotation', 'About 15-25 degrees each way from the upper back (clinical opinion)'], ['Hip extension', 'Legs a few cm off the mat (clinical opinion)'], ['Tempo', 'About 1 s per movement (clinical opinion)']],
  sources: ['kim2014'],
  safety: { cautions: ['Low back pain: lift less, or keep the legs down.'], modify: ['Legs stay on the mat (upper-body twist only).'], regressions: ['Superman without the twist.', 'Prone Y raise.'], progressions: ['Hold each turn 2 s.', 'Light hand weights.'] },
  camera: 'threeQuarter', still: ['pelvis'], props: [F.MAT(5, 210, 80)],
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
const TW = 11; // degrees per thoracic segment (T12 + T6: about 22 degrees of chest turn)
function twisted(f, side, g = 1) {
  const p = lifted(f);
  p.ch.spine_t12.rot = +(side * TW * g).toFixed(1); p.ch.spine_t6.rot = +(side * TW * g).toFixed(1); p.ch.neck_c7.rot = +(-side * 6 * g).toFixed(1);
  // the arm on the turning side lifts a little more, the other a little less (hands stay off the mat)
  const up = side > 0 ? 'r' : 'l', dn = side > 0 ? 'l' : 'r';
  p.ch[`shoulder_${up}`].elev = +(p.ch[`shoulder_${up}`].elev + 6 * g).toFixed(1);
  p.ch[`shoulder_${dn}`].elev = +(p.ch[`shoulder_${dn}`].elev - 2 * g).toFixed(1);
  return p;
}
const poses = { rest, up50: lifted(0.5), peak: lifted(1), r50: twisted(1, 1, 0.5), r: twisted(1, 1), rH: twisted(1, 1, 1.06), l50: twisted(1, -1, 0.5), l: twisted(1, -1), lH: twisted(1, -1, 1.06) };
const keyframes = F.keys([['rest', 0], ['rest', 0.8], ['up50', 1.3], ['peak', 1.8], ['r50', 2.1], ['r', 2.45], ['rH', 2.75], ['r50', 3.05], ['peak', 3.3], ['l50', 3.6], ['l', 3.95], ['lH', 4.25], ['l50', 4.55], ['peak', 4.8], ['up50', 5.2], ['rest', 5.6], ['rest', 6.4]]);
const ex = F.H.module_(meta, [], poses, keyframes);
const rep = F.CA.scan(ex, { hands: (W, q) => (q.ch.spine_t12.rot ? Math.min(P.bottomOf(W, 'hand_r'), P.bottomOf(W, 'hand_l')) : 99) });
const W1 = L.fk(poses.peak), Wr = L.fk(poses.r);
const turn = (W) => Math.round(Math.atan2(W.shoulder_r.p[1] - W.shoulder_l.p[1], Math.abs(W.shoulder_r.p[2] - W.shoulder_l.p[2])) / R.DEG);
const set = F.H.setKin(ex), cm = (v) => `${Math.round(v)} cm`;
set('Spine extension', 'setup', 'On the mat'); set('Spine extension', 'peak', `Chest ${cm(lowest(W1, CHEST))} off the mat; spine ${Math.round(-(poses.peak.ch.spine_l5.flex + poses.peak.ch.spine_t12.flex + poses.peak.ch.spine_t6.flex))}° extended`);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `${2 * TW}° each way (shoulder line tilts ${turn(Wr)}°)`);
set('Hip extension', 'setup', `${Math.round(-rest.ch.hip_r.flex)}°`); set('Hip extension', 'peak', `${Math.round(-poses.peak.ch.hip_r.flex)}°, feet ${cm(lowest(W1, LEG))} off the mat`);
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1 s up, 1.5 s per turn and back, 0.8 s down');
F.finish(ex, rep, { measure: 'trunkFlexion', extra: [rep.hands[0] < 0.3 && `hands touch the mat while lifted ${rep.hands[0]}`] });
