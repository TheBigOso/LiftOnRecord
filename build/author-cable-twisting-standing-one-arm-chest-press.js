// Cable Twisting Standing One Arm Chest Press:
// standing facing away from a cable tower, feet about hip width and
// planted, knees soft, slight forward lean; one D-handle in the right hand (pronated grip) on a cable from a pulley at about
// shoulder height behind on the right. At the start the handle is beside the chest with the upper trunk turned toward the
// cable (right shoulder back); the press drives the handle forward while the ribs and shoulders rotate the other way
// (right shoulder forward) through the thoracic and lumbar spine, the pelvis and feet staying still; then the handle
// returns and the trunk turns back. Left hand on the hip. Built from the two-arm standing cable chest press
// (author-cable-standing-chest-press.js: stance, lean, arm path and timing) with the left tower and handle removed, the left
// arm parked on the hip (channels of author-cable-one-arm-biceps-curl.js) and a spine rotation added in step with the
// press (up to about 30 degrees each way, split over the L5, T12 and T6 segments). Authored right. Family b8-29.js.
const L = require('./lib');
const { R, rig, r1 } = L;
const F = require('./families/b8-29');
const meta = F.meta('cable-standing-chest-press', {
  id: 'cable-twisting-standing-one-arm-chest-press', name: 'Cable Twisting Standing One Arm Chest Press', url: '',
  aliases: ['Cable rotational one-arm press', 'Standing cable press with a twist', 'One-arm cable punch with rotation'],
  oneSide: true, exercise: { laterality: 'Unilateral', authoredSide: 'right', plane: 'Multiplanar', equipment: ['Cable machine (one tower)', 'D-handle'] },
  cues: [
    'Stand facing away from the tower, the pulley at shoulder height behind you on the right; D-handle in the right hand, palm down, arm pressed out in front. Feet hip width, knees soft, left hand on the hip.',
    'Breathe in and let the handle come back to the side of the chest while the upper trunk turns toward the cable, right shoulder going back.',
    'Pause with the hand beside the chest and the trunk turned; hips and feet still facing forward.',
    'Breathe out and press the handle forward while turning the ribs and shoulders the other way, right shoulder driving forward.',
    'Finish with the arm long and the right shoulder forward, then repeat; switch arms after the set.',
  ],
  mistakes: [['Turning the hips and feet', 'Keep the pelvis and feet facing forward; the turn comes from the ribs.'], ['Leaning back into the cable', 'Keep the slight forward lean and a braced trunk.'], ['Pressing with the arm only', 'Let the trunk rotation start the press.'], ['Over-rotating at speed', 'Control the turn back; use a lighter weight.']],
});
const ms = meta.exercise.muscles;
ms.target = ['pec_r', 'obliques_l', 'obliques_r']; ms.synergist = ['ant_deltoid_r', 'triceps_r', 'serratus_r'];
ms.stabilizer = ['core', 'forearm_flexors_r', 'glute_med_r', 'glute_med_l']; ms.lengthened = ['pec_r'];
const act = meta.activation, pecC = act.pec_r;
act.obliques_r = pecC.map(([t, v]) => [t, +(v * 0.85).toFixed(2)]); act.obliques_l = act.obliques_r; act.glute_med_r = act.core; act.glute_med_l = act.core;
for (const k of Object.keys(act)) if (![...ms.target, ...ms.synergist, ...ms.stabilizer, ...ms.lengthened].includes(k)) delete act[k];
meta.exercise.muscleNotes = { pec_r: 'Presses the arm forward.', obliques_l: 'Turns the ribs toward the left as the right shoulder drives forward.', obliques_r: 'Works with the opposite external oblique in the turn and controls the return.', ant_deltoid_r: 'Raises the arm forward.', triceps_r: 'Straightens the elbow.', serratus_r: 'Reaches the shoulder blade forward at the end of the press.', core: 'Braces the trunk.', forearm_flexors_r: 'Grip the handle.', glute_med_r: 'Keeps the pelvis level and still.', glute_med_l: 'Keeps the pelvis level and still.' };
meta.exercise.kinematics.splice(4, 0, { measure: 'Trunk rotation', setup: '', peak: '', norm: 'The ribs and shoulders turn over still hips (thoracic spine rotation, clinical opinion)', sources: [] });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/cable-twisting-standing-one-arm-chest-press.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('cable-standing-chest-press', meta);
ex.props = ex.props.filter((p) => !/_l$/.test(p.id));
const curl = F.read('cable-one-arm-biceps-curl').poses.bottom.ch;
const ROT = +(process.env.ROT ?? 30), E0 = ex.poses.top.ch.elbow_r.flex, E1 = ex.poses.bottom.ch.elbow_r.flex;
for (const p of Object.values(ex.poses)) {
  for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) p.ch[j] = JSON.parse(JSON.stringify(curl[j]));
  const f = Math.max(0, Math.min(1, (p.ch.elbow_r.flex - E0) / (E1 - E0))), rot = r1(ROT * (1 - 2 * f));
  p.ch.spine_l5 = Object.assign({}, p.ch.spine_l5, { rot: r1(rot * 0.2) }); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: r1(rot * 0.35) }); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { rot: r1(rot * 0.45) });
  p.ch.neck_c7 = Object.assign({ flex: 0 }, p.ch.neck_c7, { rot: r1(-rot * 0.5) });
}
// which way is right shoulder forward: + or - rot (check in world, flip if needed)
const W = L.fk(ex.poses.top, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
const sx = (W) => W.shoulder_r.p[0] - W.shoulder_l.p[0];
if (sx(W) < sx(Wb)) for (const p of Object.values(ex.poses)) for (const j of ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7']) p.ch[j].rot = r1(-p.ch[j].rot);
const W2 = L.fk(ex.poses.top, ex.contacts), Wb2 = L.fk(ex.poses.bottom, ex.contacts);
const turn = (W) => Math.round(Math.atan2(W.shoulder_r.p[0] - W.shoulder_l.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI);
F.K9.setKin(ex, 'Trunk rotation', 'setup', `Shoulder line turned ${Math.abs(turn(Wb2))}° toward the cable with the handle at the chest`); F.K9.setKin(ex, 'Trunk rotation', 'peak', `${Math.abs(turn(W2))}° the other way with the arm long (pelvis still)`);
F.K9.setKin(ex, 'Grip', 'setup', 'Right palm down on the D-handle; left hand on the hip'); F.K9.setKin(ex, 'Grip', 'peak', 'Unchanged');
{ const tw = ex.props.find((p) => p.id === 'tower_r'); F.K9.setKin(ex, 'Cable', 'setup', `One pulley ${tw.anchor[1]} cm high, ${-tw.anchor[0]} cm behind the hips and ${tw.anchor[2]} cm to the right`); F.K9.setKin(ex, 'Cable', 'peak', `Cable clear of the body by at least ${F.cableProbe(ex, { skip: /^(hand|thumb|forearm)_r$/ }).d} cm (it leaves the fist along the forearm)`); }
F.finishVariant(ex, 'Cable Twisting Standing One Arm Chest Press', { cableSkip: /^(hand|thumb|forearm)_r$/ });
