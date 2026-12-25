// Cable Twisting Pull.
// Standing with feet about hip width and knees soft (planted leg contacts), a
// D-handle on a pulley at chest height to the athlete's left. The right hand reaches across the body to the handle with
// the ribs turned left; the arm, elbow slightly bent, then pulls the handle across the front of the chest and out to the
// right side at shoulder height while the ribs and shoulders turn to the right, shoulder blade squeezing, then returns
// across the body under control. The left hand rests on the hip. Authored on the right arm (the player mirrors).
// Family build/families/b8-34.js twistRow.
const X = require('./families/b8-34');
const { L, V, r1, K } = X;

const ID = 'cable-twisting-pull';
const meta = K.writeMeta({
  id: ID, name: 'Cable Twisting Pull', url: '',
  aliases: ['Cross-body cable pull with rotation', 'Standing one-arm rotational reverse fly', 'Single-arm twisting cable pull'],
  bodyPart: 'Back (mid-back)', secondary: ['Shoulders (posterior deltoid)', 'Waist (obliques)'], equipment: ['Cable machine (pulley at chest height)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (horizontal abduction with trunk rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['obliques*', 'infraspinatus*', 'lat_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'glute_med*', 'spinal_extensors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction across the body against the cable (Schoenfeld 2013 on posterior shoulder exercises).', rhomboids_midtrap: 'Retract the shoulder blade at the end.', obliques: 'Turn the ribs toward the pulling side.', infraspinatus: 'Helps the posterior deltoid.', lat_deltoid: 'Holds the arm at shoulder height.', forearm_flexors: 'Grip the handle.', core: 'Controls the turn.', glute_max: 'Steadies the hips.', glute_med: 'Keeps the pelvis level as it turns.', spinal_extensors: 'Keep the trunk tall.' },
  breathing: ['Breathe out as you pull and turn, breathe in as you return.', 'About 1.2 s pull, short squeeze, 2 s return'],
  rx: ['2-3 per side', '10-12', '1.2-0.4-2-0.5 (pull-squeeze-return-pause, seconds)', '2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Reach across', 0.5, 'Stand with a pulley at chest height to your left. Reach across the body with the right hand to the handle, ribs turned left; left hand on the hip.'],
    ['pull', 'Pull across and turn', 1.2, 'Breathe out and pull the handle across the chest and out to the right side at shoulder height, elbow soft, turning the ribs to the right.'],
    ['squeeze', 'Squeeze', 0.4, 'Squeeze the shoulder blade back and hold briefly.'],
    ['return', 'Return across', 2.0, 'Let the arm travel back across the body as the shoulders turn back slowly.'],
    ['reset', 'Reach', 0.5, 'Short pause at full reach, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Spinning the hips and feet', 'Keep the feet planted; turn mostly through the ribs.'], ['Shrugging', 'Keep the shoulder down.'], ['Bending the elbow to row', 'Keep a soft, fixed elbow; sweep the arm.'], ['Letting the stack pull the arm back fast', 'Return slowly.']],
  kin: [['Trunk rotation', 'From turned toward the pulley to turned away, about 25 degrees each way (clinical opinion)'], ['Horizontal abduction', 'From the hand across the body to the arm out to the side at shoulder height (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Soft, about 15-25 degrees (clinical opinion)'], ['Stance', 'Feet hip width, knees soft (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['schoenfeld2013'],
  safety: { cautions: ['Low back pain with rotation: reduce the turn.'], modify: ['Staggered stance (left foot forward).'], regressions: ['One-arm cable reverse fly without the turn.', 'Lighter stack.'], progressions: ['Pause in the squeeze.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } },
});
const r = X.twistRow(meta, {
  rot0: -28, rot1: 22, lean: 4, anchor: (S0) => [S0[0] + 50, S0[1] - 8, -115], flex0: 20, scUp: 0,
  g1: (W) => V.add(W.shoulder_r.p, V.scale(X.armDir(20, 84), L.reach(20) + 6)),
  elbow1: X.armDir(20, 86), palm0: [0.3, 0, 1], palm1: [0.2, -1, 0.2], guess: { plane: 120, elev: 85, axial: -20, pron: 60, flex: 20 },
});
const { ex, rep, Wa, Wb, anchor } = r, rot = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot - (p.root.rot.yaw || 0);
const shE = (W) => 180 - V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
K.fill(ex, {
  'Trunk rotation': [`${X.deg(-rot(r.keys[0]))} toward the pulley (right shoulder forward)`, `${X.deg(rot(r.keys[r.keys.length - 1]))} away (right shoulder back)`], 'Horizontal abduction': [`Hand across the body toward the pulley ${-anchor[2]} cm to the left`, `Arm out to the right, hand ${Math.round(X.grip(Wb)[1] - Wb.shoulder_r.p[1])} cm vs shoulder height`],
  'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))], Stance: ['Feet hip width, knees soft', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', r.worst);
