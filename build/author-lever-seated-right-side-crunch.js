// Machine Seated Right Side Crunch: the seated ab
// crunch machine (as lever-seated-full-crunch: pad on the upper chest, a handle each side, feet hooked under a fixed foot
// roller, planted leg contacts) used for an oblique crunch: from sitting tall the trunk curls forward while turning
// toward the right (spine flexion with about 12 degrees of rotation), so the left shoulder comes across toward the right
// knee, then uncurls under control. Authored to the right; the left side crunch is the
// player's mirror of this module. The chest pad stays on the sagittal lever, so it sits up to a few cm off the middle
// of the sternum at the bottom of the side crunch. Family build/families/b8-31.js seatedCrunch (rot / lat options).
const L = require('./lib');
const H = require('./families/hips');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'lever-seated-right-side-crunch';
const { CRUNCH } = K;
const meta = M.meta(CRUNCH({
  id: ID, name: 'Machine Seated Right Side Crunch', aliases: ['Machine oblique crunch', 'Seated ab machine side crunch', 'Lever seated oblique crunch (right)'],
  ref: ['', '', 'Machine Seated Right Side Crunch', false],
  plane: 'Multiplanar', laterality: 'Unilateral (one side per set)', side: 'right', mechanics: 'Isolation (trunk flexion with rotation)',
  bodyPart: 'Waist (obliques)', secondary: ['Waist (abdominals)'],
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: [], stabilizer: ['hip_flexors*', 'forearm_flexors*', 'quads*'] },
  notes: { obliques_r: 'The right internal oblique turns the trunk to the right and helps curl it forward.', core: 'Rectus abdominis curls the spine forward.', obliques_l: 'The left external oblique turns the trunk to the right.', hip_flexors: 'Hold the pelvis on the seat.', forearm_flexors: 'Hold the handles.', quads: 'Brace the shins against the foot roller.' },
  phases: M.PULL([
    'Sit tall on the machine, feet hooked under the roller, chest against the pad, hands on the handles.',
    'Breathe out and curl forward and down while turning the chest toward the right; the lever follows the chest.',
    'Squeeze the waist at the bottom of the turn.',
    'Breathe in and uncurl under control back to sitting tall and square.',
    'Pause tall, then crunch to the same side again; switch sides after the set.',
  ], { t: [0.5, 1.3, 0.5, 2.0, 0.5], labels: ['Sit tall', 'Side crunch', 'Squeeze', 'Uncurl', 'Pause'], effort: [0.25, 0.9, 1, 0.6, 0.25] }),
  mistakes: [['Twisting with the arms instead of the trunk', 'Hold the handles lightly; curl and turn with the waist.'], ['Hinging at the hips with a flat back', 'Curl the spine as you turn.'], ['Lifting the opposite hip off the seat', 'Keep both hips down and the feet hooked.'], ['Rushing the return', 'Uncurl slowly back to square.']],
  kin: [['Trunk flexion', 'Spine curls forward while bending to one side (clinical opinion); twisting crunches raise the oblique share (Escamilla 2006)', ['escamilla2006']], ['Rotation', 'A moderate turn toward the working side through the crunch (clinical opinion)'], ['Pelvis', 'On the seat, feet hooked (clinical opinion)'], ['Lever', 'Swings with the chest about a pivot near the low back (machine design)'], ['Tempo', 'About 1.3 s down, 2 s up (clinical opinion)']],
}));
const ROT = 12, LAT = 0;
const { ex, rep, Wf, Wc, A1, keys } = K.seatedCrunch(ID, meta, { rot: ROT, lat: LAT, maxOffArc: 3 });
const V = L.V, set = H.setKin(ex), d = K.d, tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const pk = keys[keys.length - 1], sum = (c) => ['spine_l5', 'spine_t12', 'spine_t6'].reduce((a, j) => a + (pk.ch[j][c] || 0), 0);
set('Trunk flexion', 'setup', `Sitting tall (${d(tf(Wf))} from vertical)`); set('Trunk flexion', 'peak', `Curled to ${d(tf(Wc))} from vertical`);
set('Rotation', 'setup', 'Square'); set('Rotation', 'peak', `${d(sum('rot'))} to the right (spine channels)`);
set('Pelvis', 'setup', 'On the seat, feet under the roller'); set('Pelvis', 'peak', 'Unchanged');
set('Lever', 'setup', 'Pad on the upper chest, hands on the handles'); set('Lever', 'peak', `Lever turns ${Math.abs(A1)}°; pad within ${rep.arms.arm.offArc} cm of the chest`);
set('Tempo', 'setup', 'Pause 0.5 s tall'); set('Tempo', 'peak', '1.3 s down, 0.5 s squeeze, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}`);
