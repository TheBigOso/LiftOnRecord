// Straight Arm Side Plank:
// side plank on the right hand (the player mirrors). Hand under the shoulder, arm straight, feet
// stacked, top hand on the hip. From hips low (sagging toward the mat), lift the hips until the body is one straight line,
// hold with steady breathing, then lower the hips again. Contacts: right hand (the root solve keeps the shoulder straight
// above it) and both feet. Built from author-star-plank.js (b7-38 sidePlank, hand support).
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const F = K.F38;
const ID = 'straight-arm-side-plank';
const meta = K.meta({
  id: ID, name: 'Straight Arm Side Plank', url: '',
  aliases: ['High side plank', 'Side plank on the hand', 'Extended-arm side bridge'], bodyPart: 'Waist (obliques)', secondary: ['Shoulders (delts, serratus)', 'Hips (glute medius)'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Compound (isometric lateral trunk hold)', plane: 'Frontal', side: 'right', laterality: 'Unilateral (on the right hand; switch sides)', cam: 'front', camPresets: { front: { yaw: 70, pitch: 14, label: 'Front' } },
  muscles: { target: both('obliques'), synergist: ['core', 'glute_med_r', 'glute_med_l'], stabilizer: ['serratus_r', 'lat_deltoid_r', 'triceps_r', 'adductors_l', 'spinal_extensors_r'] },
  act: { obliques: [0.1, 0.55], core: [0.1, 0.45], glute_med: [0.1, 0.5], serratus_r: [0.1, 0.45], lat_deltoid_r: [0.1, 0.4], triceps_r: [0.1, 0.35], adductors_l: [0.05, 0.2], spinal_extensors_r: [0.05, 0.3] },
  notes: { obliques: 'Hold the trunk straight against gravity sideways; the side plank is a top oblique and quadratus lumborum exercise (McGill 1998; Escamilla 2016).', core: 'Braces the trunk.', glute_med: 'Hold the hips up and level (side plank abduction demand).', serratus_r: 'Holds the shoulder blade on the ribs over the hand.', lat_deltoid_r: 'Holds the shoulder over the hand.', triceps_r: 'Keeps the support arm straight.', adductors_l: 'The top leg presses onto the bottom foot.', spinal_extensors_r: 'Keep the trunk long.' },
  breathing: { pattern: 'Breathe steadily through the hold; breathe out as you lift the hips.', cadence: '1 s up, about 3 s hold, 1 s down' },
  rx: { sets: '2-4 per side', reps: '3-6 lifts with a 3-10 s hold, or one 15-45 s hold', tempo: 'Slow lift, steady hold', progression: 'Longer holds, then star plank' },
  phases: [
    { id: 'set', label: 'Hips low', end: 0.8, cue: 'Side plank position on the right hand, hand under the shoulder, arm straight, feet stacked, hips low.', w: 0.3 },
    { id: 'lift', label: 'Lift the hips', end: 1.8, breath: 'exhale', cue: 'Press the hand into the mat and lift the hips until the body is one straight line.', w: 0.9 },
    { id: 'hold', label: 'Hold', end: 4.8, cue: 'Hips high and square, shoulder away from the ear; breathe steadily.', w: 1 },
    { id: 'lower', label: 'Lower', end: 5.8, breath: 'inhale', cue: 'Lower the hips under control.', w: 0.4 },
    { id: 'rest', label: 'Reset', end: 6.4, cue: 'Reset; repeat, then switch sides.', w: 0.3 },
  ],
  mistakes: [['Hips sagging', 'Lift the hips into one line from the head to the feet.'], ['Hips rolling forward or back', 'Stack the hips over each other.'], ['Shoulder sinking toward the ear', 'Push the floor away; shoulder blade down.'], ['Hand too far from the shoulder', 'Hand right under the shoulder, arm vertical.']],
  kin: [['Body line', 'Straight line from the head to the feet at the top (clinical opinion)', ['mcgill1998']], ['Support', 'Hand under the shoulder, arm straight and vertical (clinical opinion)'], ['Hips', 'From sagging to level with the line (clinical opinion)'], ['Tempo', '1 s lift, about 3 s hold, 1 s lower (clinical opinion)']],
  sources: ['mcgill1998', 'escamilla2016', 'mcgill1996ql'],
  safety: { cautions: ['Shoulder or wrist pain on the support side: use the forearm side plank instead.'], modify: ['Bottom knee down (half side plank).', 'Feet staggered for balance.'], regressions: ['Forearm side plank.', 'Kneeling side plank.'], progressions: ['Longer holds.', 'Star plank.'] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 70] }],
  checks: { plantedContacts: ['arm_r', 'leg_r', 'leg_l'] },
});
const S = F.sidePlank({ support: 'hand', feet: 'stack', elbow: 6 });
const hold = S.hold, H0 = S.holdK;
const low = (u) => S.key(Object.assign({}, H0, { sag: -9 * u, hip: H0.hip - 13 * u, knee: H0.knee + 3 * u }), hold);
const poses = { low: low(1), l66: low(0.66), l33: low(0.33), hold, b1: S.key(Object.assign({}, H0, { hip: H0.hip - 0.6 }), hold) };
const ph = F.phaseEnds(meta);
const keyframes = [[0, 'low'], [ph.set, 'low'], [ph.set + 0.3, 'l66'], [ph.set + 0.65, 'l33'], [ph.lift, 'hold'], [ph.lift + 0.75, 'b1'], [ph.lift + 1.5, 'hold'], [ph.lift + 2.25, 'b1'], [ph.hold, 'hold'], [ph.hold + 0.4, 'l33'], [ph.hold + 0.7, 'l66'], [ph.lower, 'low'], [ph.rest, 'low']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'shoulder_r', p: S.SHT, when: () => true }]);
const W = (n) => L.fk(poses[n], S.contacts), Wl = W('low'), Wh = W('hold');
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p)); };
const set = K.F39.setKin(ex);
set('Body line', `${K.deg(line(Wl))} off straight (hips low)`, `${K.deg(line(Wh))} off straight`);
set('Support', `Hand under the shoulder, arm ${K.deg(V.angle(V.sub(Wh.shoulder_r.p, Wh.wrist_r.p), [0, 1, 0]))} from vertical, elbow ${K.deg(F.P.elbowAngle(Wh, 'r'))}`, `Unchanged (shoulder drift ${sw.drift} cm)`);
set('Hips', `Lowest point ${r1(S.lowHip(Wl))} cm above the mat`, `${r1(S.lowHip(Wh))} cm above the mat`);
set('Tempo', '0.8 s set', '1 s lift, 3 s hold with breathing settles, 1 s lower');
K.done(ex, ID, { measure: 'trunkFlexion', bad: [sw.drift > 0.4 && `shoulder drifts ${sw.drift}`].filter(Boolean) });
console.log('  drift', sw.drift, 'line', line(Wl).toFixed(1), line(Wh).toFixed(1), 'hips', S.lowHip(Wl).toFixed(1), S.lowHip(Wh).toFixed(1));
