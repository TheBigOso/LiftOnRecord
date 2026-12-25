// Hands Assisted Sit To Stand on a Chair:
// sitting tall near the front of a chair, feet flat and a little back, hands on the thighs near the knees.
// Lean the chest forward over the feet ("nose over toes"), push down through the hands on the thighs and the feet to
// lift off the seat and stand up tall (the hands slide up the thighs), then reach the hips back and sit down slowly
// the same way. Feet planted (leg contacts). Each rising key: knee angle, root x and trunk pitch set, root height solved
// for the knee angle with the feet on their targets. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'hands-assisted-sit-to-stand-on-a-chair', name: 'Hands Assisted Sit To Stand on a Chair', url: '',
  aliases: ['Sit to stand with hands on thighs', 'Assisted chair stand', 'Chair rise'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (gluteus maximus)'], equipment: ['Chair'],
  mechanics: 'Compound (hip and knee extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'triceps_r', 'triceps_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'calves_r', 'calves_l', 'glute_med_r', 'glute_med_l'] },
  notes: { quads_r: 'Straighten the knee to stand (clinical opinion).', quads_l: 'Straighten the knee to stand (clinical opinion).', glute_max_r: 'Extends the hip from the forward lean (clinical opinion).', glute_max_l: 'Extends the hip from the forward lean (clinical opinion).', hamstrings_r: 'Assist hip extension.', hamstrings_l: 'Assist hip extension.', triceps_r: 'Push down through the hands on the thighs.', triceps_l: 'Push down through the hands on the thighs.', spinal_extensors_r: 'Keep the back long during the lean.', spinal_extensors_l: 'Keep the back long during the lean.', core: 'Braces the trunk.', calves_r: 'Steady the ankles.', calves_l: 'Steady the ankles.', glute_med_r: 'Keep the knees in line with the feet.', glute_med_l: 'Keep the knees in line with the feet.' },
  breathing: { pattern: 'Breathe out as you stand up, breathe in as you sit down.', cadence: 'About 1.2 s up, 1.4 s down' },
  rx: { sets: '2-3', reps: '8-12', tempo: '1-1-2-0', progression: 'Less help from the hands, then arms crossed, then a lower chair' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit near the front of a sturdy chair, feet flat and a little back, hands on the thighs near the knees.', w: 0.1 },
    { id: 'lean', label: 'Lean forward', end: 1.3, cue: 'Lean the chest forward over the feet, back long.', w: 0.4 },
    { id: 'rise', label: 'Stand up', end: 2.5, breath: 'exhale', cue: 'Breathe out, push through the hands and feet, and stand up tall.', w: 1 },
    { id: 'stand', label: 'Stand tall', end: 3.2, cue: 'Stand tall; squeeze the glutes.', w: 0.2 },
    { id: 'sit', label: 'Sit down slowly', end: 4.8, breath: 'inhale', cue: 'Breathe in, reach the hips back and lower slowly onto the seat.', w: 0.7 },
    { id: 'reset', label: 'Sit tall', end: 5.6, cue: 'Sit tall again and repeat.', w: 0.1 },
  ],
  mistakes: [['Standing up without leaning forward', 'Bring the nose over the toes first.'], ['Dropping onto the seat', 'Lower slowly with control.'], ['Knees falling in', 'Keep the knees in line with the feet.'], ['Feet too far forward', 'Draw the feet back under the knees.']],
  kin: [['Knee flexion', 'About 90-100 degrees seated to straight standing (clinical opinion)', []], ['Trunk lean', 'About 35-45 degrees forward at seat-off (clinical opinion)', []], ['Tempo', 'Up about 1-1.5 s, down about 2 s (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair against a wall so it cannot slide.', 'Dizziness on standing: pause before walking.'], modify: ['Higher seat (cushion).'], regressions: ['Push from the armrests.'], progressions: ['Arms crossed.', 'Hands out sumo squat on a chair.'] },
  act: { quads_r: [0.06, 0.6], quads_l: [0.06, 0.6], glute_max_r: [0.06, 0.5], glute_max_l: [0.06, 0.5], hamstrings_r: [0.05, 0.3], hamstrings_l: [0.05, 0.3], triceps_r: [0.05, 0.3], triceps_l: [0.05, 0.3], spinal_extensors_r: [0.12, 0.35], spinal_extensors_l: [0.12, 0.35], core: [0.1, 0.28], calves_r: [0.08, 0.2], calves_l: [0.08, 0.2], glute_med_r: [0.06, 0.2], glute_med_l: [0.06, 0.2] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.3, to: 2.5, label: 'Hips forward and up' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const b = C.seated({ footAhead: -4, stance: 13 }), LEAN = 38;
// hands on the thighs: wrist over the thigh at `at` (0 hip .. 1 knee), offset along the thigh's forward-up normal
function hands(p, at) {
  const W = L.fk(p, b.contacts), d = V.norm(V.sub(W.knee_r.p, W.hip_r.p)), n = V.norm([-d[1], d[0], 0]);
  const t = V.add(V.lerp(W.hip_r.p, W.knee_r.p, at), V.scale(n[1] < 0 ? V.scale(n, -1) : n, 9.5));
  const q = L.armToTarget(p, t, { wrist: { pron: 0, flex: 10, dev: 0 }, axial: 0, axialW: 0.01, guess: [60, 40, 0] });
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  q.ch.sc_r = { protract: 6, elevate: 0 }; q.ch.sc_l = { protract: 6, elevate: 0 };
  return q;
}
const seatedAt = (u) => hands(C.sit(b, { lean: LEAN * C.ease(u), neck: { flex: r1(-10 * u) }, head: { flex: r1(-10 * u) } }), 0.82);
const P_LEAN = C.sit(b, { lean: LEAN, neck: { flex: -10 }, head: { flex: -10 } });
const K0 = H.kneeOf(L.fk(P_LEAN, b.contacts), 'r'), FX = b.pose.ik.leg_r.target[0];
const XSTAND = FX - 6;
function rootYFor(p, knee) { let a = 30, c = 110; for (let i = 0; i < 50; i++) { const y = (a + c) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, b.contacts), 'r') > knee) a = y; else c = y; } p.root.pos[1] = +((a + c) / 2).toFixed(2); return p; }
function riseAt(s) { // s 0 = leaning on the seat, 1 = standing tall
  if (s <= 0) return hands(P_LEAN, 0.82);
  const p = clone(P_LEAN), g = C.ease(Math.min(1, s * 1.15));
  p.root.pos[0] = +(P_LEAN.root.pos[0] + (XSTAND - P_LEAN.root.pos[0]) * Math.sqrt(Math.min(1, s * 1.3))).toFixed(2);
  p.root.rot = { ...p.root.rot, pitch: r1(-LEAN * (1 - g)) };
  p.ch.neck_c7 = { rot: 0, flex: r1(-10 * (1 - s)) }; p.ch.head_c1 = { rot: 0, flex: r1(-10 * (1 - s)) };
  rootYFor(p, K0 + (4 - K0) * s);
  return hands(F.plantLegs(p, b.contacts), 0.82 - 0.32 * s);
}
const S = C.seq().add(0, seatedAt(0), 'sit').ref(0.6, 'sit').sweep(seatedAt, 0.6, 1.3, 3, { eased: true, tag: 'ln' }).sweep(riseAt, 1.3, 2.5, 6, { tag: 'up' }).ref(3.2, 'up6')
  .sweep((u) => riseAt(1 - u), 3.2, 4.8, 6, { tag: 'dn' }).sweep((u) => seatedAt(1 - u), 4.8, 5.4, 3, { eased: true, tag: 'bk' }).ref(5.6, 'sit');
const Ws = L.fk(S.poses.sit, b.contacts), Wst = L.fk(S.poses.up6, b.contacts), Wl = L.fk(S.poses.ln3, b.contacts);
const tr = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
C.finish({
  meta: m, contacts: b.contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion', label: 'hands-assisted-sit-to-stand-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[0], skip: C.SEAT_SKIP }, { box: b.chair[1] }], kin: (set) => {
    set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Ws, 'r'))}° seated`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wst, 'r'))}° standing`);
    set('Trunk lean', 'setup', `≈${tr(Ws)}° seated`); set('Trunk lean', 'peak', `≈${tr(Wl)}° forward at seat-off`);
    set('Tempo', 'setup', '0.6 s seated, 0.7 s lean'); set('Tempo', 'peak', '1.2 s up, 0.7 s standing, 1.6 s down');
  },
});
