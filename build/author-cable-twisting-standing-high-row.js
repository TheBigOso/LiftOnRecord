// Cable Twisting Standing High Row: standing facing a cable
// tower, feet about hip width and knees soft (planted leg contacts), a D-handle on a high pulley above head height in the
// right hand. From the arm reaching up toward the pulley with the right shoulder turned forward, the athlete rows the
// handle down and back to beside the shoulder, elbow high and out, while the ribs and shoulders turn to the right (the
// pelvis follows a little, the feet stay planted), then reaches up and forward again under control. The left hand rests
// on the hip. Authored on the right arm (the player mirrors). Family build/families/b8-34.js twistRow.
const X = require('./families/b8-34');
const { L, V, r1, K } = X;

const ID = 'cable-twisting-standing-high-row';
const meta = K.writeMeta({
  id: ID, name: 'Cable Twisting Standing high Row', url: '',
  aliases: ['Standing one-arm high cable row with rotation', 'Rotational high-pulley row', 'Single-arm twisting high row'],
  bodyPart: 'Back (lats, mid-back)', secondary: ['Shoulders (posterior deltoid)', 'Waist (obliques)', 'Upper arms (biceps)'], equipment: ['Cable machine (high pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (row with trunk rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'post_deltoid*'], synergist: ['obliques*', 'biceps*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'glute_med*', 'spinal_extensors*'] },
  notes: { lats: 'Prime mover: pulls the elbow down and back from the high pulley (Fenwick 2009 on rowing exercises).', rhomboids_midtrap: 'Retract the shoulder blade at the end.', obliques: 'Turn the ribs toward the rowing side.', post_deltoid: 'Helps extend the shoulder.', biceps: 'Bend the elbow.', forearm_flexors: 'Grip the handle.', core: 'Controls the turn.', glute_max: 'Steadies the hips.', glute_med: 'Keeps the pelvis level as it turns.', spinal_extensors: 'Keep the trunk tall.' },
  breathing: ['Breathe out as you row and turn, breathe in as you reach.', 'About 1.2 s pull, short squeeze, 2 s return'],
  rx: ['2-3 per side', '10-12', '1.2-0.4-2-0.5 (pull-squeeze-return-pause, seconds)', '2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Reach to the pulley', 0.5, 'Stand facing a high pulley, the handle in the right hand, arm reaching up and forward, right shoulder turned forward; left hand on the hip.'],
    ['pull', 'Row and turn', 1.2, 'Breathe out and row the handle down and back to beside the shoulder, elbow high, while turning the ribs and shoulders to the right.'],
    ['squeeze', 'Squeeze', 0.4, 'Pull the shoulder blade back and hold briefly.'],
    ['return', 'Reach and turn back', 2.0, 'Let the arm reach up and forward as the shoulders turn back slowly.'],
    ['reset', 'Reach', 0.5, 'Short pause at full reach, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Spinning the hips and feet', 'Keep the feet planted; turn mostly through the ribs.'], ['Shrugging', 'Keep the shoulder down.'], ['Pulling only with the arm', 'Let the turn and the elbow drive together.'], ['Letting the stack yank the arm forward', 'Return slowly.']],
  kin: [['Trunk rotation', 'From turned toward the pulley to turned away, about 25 degrees each way (clinical opinion)'], ['Shoulder extension', 'Elbow driven down and back to about shoulder height (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 100 degrees (clinical opinion)'], ['Stance', 'Feet hip width, knees soft (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['fenwick2009'],
  safety: { cautions: ['Low back pain with rotation: reduce the turn.'], modify: ['Staggered stance (left foot forward).'], regressions: ['Standing one-arm high row without the turn.', 'Lighter stack.'], progressions: ['Pause in the squeeze.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } },
});
const r = X.twistRow(meta, {
  rot0: -22, rot1: 24, lean: 4, anchor: (S0) => [S0[0] + 80, 205, S0[2] - 4], flex0: 10,
  g1: (W) => [r1(W.shoulder_r.p[0] + 18), r1(W.shoulder_r.p[1] - 2), r1(W.shoulder_r.p[2] + 10)],
  elbow1: X.armDir(-35, 72), palm0: [0.4, 0, -1], palm1: [0, 0, -1], guess: { plane: 85, elev: 130, axial: -60, pron: 100, flex: 15 },
});
const { ex, rep, Wa, Wb, anchor } = r, rot = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot - (p.root.rot.yaw || 0);
const shE = (W) => 180 - V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
K.fill(ex, {
  'Trunk rotation': [`${X.deg(-rot(r.keys[0]))} toward the pulley (right shoulder forward)`, `${X.deg(rot(r.keys[r.keys.length - 1]))} away (right shoulder back)`], 'Shoulder extension': [`Arm reaching up to the pulley at ${anchor[1]} cm`, `Upper arm ${X.deg(180 - shE(Wb))} from hanging, elbow ${Math.round(Wb.elbow_r.p[1] - Wb.shoulder_r.p[1])} cm vs the shoulder`],
  'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))], Stance: ['Feet hip width, knees soft', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', r.worst);
