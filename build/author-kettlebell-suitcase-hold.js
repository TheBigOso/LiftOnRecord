// Kettlebell Suitcase Hold:
// an isometric carry hold without walking. Standing tall, feet hip width, one
// kettlebell held by the handle in the right hand at the side (neutral grip, arm long, b7-10 hangRight), the left arm
// hanging free. The trunk stays vertical and square against the one-sided pull (left obliques and quadratus lumborum,
// right grip and upper trapezius working), shoulders level, for the whole hold; the only motion is breathing (small rib
// and shoulder-girdle rise and fall). Both feet planted. Unilateral load, authored on the right (the player mirrors).
const L = require('./lib');
const { clone } = L;
const B = require('./families/b8-11');
const PH = [['setup', 'Pick up the bell, stand tall', 0, 1.0, 'inhale'], ['hold', 'Hold: tall and level', 1.0, 7.0, 'natural'], ['reset', 'Keep holding, breathe', 7.0, 8.0, 'natural']];
const DUR = 8.0;
const meta = B.meta('kettlebell-suitcase-deadlift', {
  id: 'kettlebell-suitcase-hold', name: 'Kettlebell Suitcase Hold', phases: PH, duration: DUR,
  aliases: ['Kettlebell suitcase isometric hold', 'Single-arm kettlebell farmer hold', 'Kettlebell offset hold'],
  exercise: { type: 'Strength (isometric anti-lateral-flexion hold)', difficulty: 'Beginner', bodyPart: 'Waist (obliques and core)', secondaryBodyParts: ['Forearms (grip)', 'Upper back (trapezius)', 'Hips (glute medius)'], mechanics: 'Isolation (isometric)', plane: 'Frontal' },
  cues: [
    'Bell in the right hand at your side, arm long, feet hip width; stand tall.',
    'Shoulders level, ribs down, no lean toward or away from the bell; squeeze the handle and breathe behind the brace.',
    'Keep the hold for the set time, then switch hands.',
  ],
  mistakes: [
    ['Leaning toward the bell', 'Brace the opposite side of the waist and stay vertical.'],
    ['Shrugging the loaded shoulder', 'Pull the shoulder down and back; let the arm hang long.'],
    ['Holding the breath', 'Breathe in short, quiet breaths behind the brace.'],
    ['Bell touching the leg', 'Hold it just beside the thigh, arm straight.'],
  ],
  safety: { cautions: ['Use a bell you can grip securely for the whole hold; set it down under control.', 'Stop if sharp back pain occurs.'], modify: ['Grip fatigue: shorter holds.'], regressions: ['Lighter bell, shorter holds.'], progressions: ['Heavier bell.', 'Kettlebell suitcase carry (walking).', 'Bottoms-up hold.'] },
  prescription: { sets: '3', reps: '20-45 s holds per side', tempo: 'Isometric', rest: '45-90 s', load: 'User-chosen kettlebell; heavy enough that holding the trunk level is a challenge', progression: 'Longer holds, then a heavier bell, then walking carries' },
  breathing: { pattern: 'Brace and keep breathing: short, quiet breaths behind the brace for the whole hold.', cadence: 'About one breath every 2-3 s' },
  kinematics: [['Trunk lateral lean', 'Close to zero: the trunk stays vertical against the one-sided load (clinical opinion)'], ['Shoulder level', 'Shoulders level, loaded shoulder not shrugged (clinical opinion)'], ['Hold time', '20-45 s per side (clinical opinion)']],
  muscles: { target: ['obliques_l', 'core'], synergist: ['forearm_flexors_r', 'upper_traps_r', 'glute_med_l'], stabilizer: ['spinal_extensors_l', 'spinal_extensors_r', 'lats_r', 'obliques_r', 'glute_med_r', 'rhomboids_midtrap_r'] },
  activation: B.act({ obliques_l: [0.25, 0.55, [[1, 7.8]]], core: [0.3, 0.5, [[1, 7.8]]], forearm_flexors_r: [0.4, 0.65, [[1, 7.8]]], upper_traps_r: [0.25, 0.45, [[1, 7.8]]], glute_med_l: [0.2, 0.35, [[1, 7.8]]],
    spinal_extensors_l: [0.2, 0.35, [[1, 7.8]]], spinal_extensors_r: [0.15, 0.25, [[1, 7.8]]], lats_r: [0.15, 0.3, [[1, 7.8]]], obliques_r: [0.15, 0.25, [[1, 7.8]]], glute_med_r: [0.15, 0.25, [[1, 7.8]]], rhomboids_midtrap_r: [0.15, 0.25, [[1, 7.8]]] }, DUR, 0.4),
  guides: [{ id: 'shoulderLine', kind: 'path', joint: 'neck_c7', from: 1, to: 7, label: 'Head and chest stay over the hips' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l', 'pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});
const st = L.POSES.standing({ stance: 10, toeOut: 6 });
const HR = B.T.hangRight(st.pose, { left: 'hang', out: 10, fwd: 1, elbow: 5 });
const hold = HR.apply(st.pose);
// breathing: ribs lift a little (thoracic extension) and the shoulder girdle rises and settles
const inhale = clone(hold); inhale.ch.spine_t6 = Object.assign({}, inhale.ch.spine_t6, { flex: -1.5 }); inhale.ch.spine_t12 = Object.assign({}, inhale.ch.spine_t12, { flex: -0.5 });
for (const s of ['r', 'l']) inhale.ch[`sc_${s}`] = { protract: (hold.ch[`sc_${s}`] || {}).protract ?? 0, elevate: ((hold.ch[`sc_${s}`] || {}).elevate ?? 0) + 1.5 };
const poses = { hold, inhale };
const keyframes = B.keysFrom([[0, 'hold'], [1.0, 'hold'], [2.0, 'inhale'], [3.2, 'hold'], [4.4, 'inhale'], [5.6, 'hold'], [6.8, 'inhale'], [8.0, 'hold']]);
const ex = B.T.finishRef(B.T.modOf(meta, st.contacts, poses, keyframes, [B.D.kb('r')]));
const W = L.fk(hold, st.contacts), set = B.T.setKin(ex);
const lat = (Wx) => L.r1(Math.atan2(Wx.neck_c7.p[2] - Wx.pelvis.p[2], Wx.neck_c7.p[1] - Wx.pelvis.p[1]) * 180 / Math.PI);
set('Trunk lateral lean', 'setup', `${lat(W)}° (vertical)`); set('Trunk lateral lean', 'peak', 'Unchanged through the hold');
set('Shoulder level', 'setup', `Shoulder heights within ${L.r1(Math.abs(W.shoulder_r.p[1] - W.shoulder_l.p[1]))} cm`); set('Shoulder level', 'peak', 'Unchanged');
set('Hold time', 'setup', 'Shown as an 8 s loop'); set('Hold time', 'peak', 'Hold 20-45 s in practice');
B.done(ex, 'Kettlebell Suitcase Hold', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }] }, { name: 'trunkFlexion', pad: 4 });
