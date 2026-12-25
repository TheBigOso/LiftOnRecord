// Bodyweight Side Squat Step:
// standing with the feet close, hands together in front of the chest. Step the right foot out to the side into a wide
// stance, sit into a squat (hips back, both knees bent about 90 degrees, arms reaching forward), stand up, then step the
// right foot back in. The left foot stays planted; the right foot is a leg contact that releases (weight 0) while it
// travels and is planted again at each end. Each key: root height solved for the left knee angle, legs fitted to their
// targets. Authored stepping to the right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'bodyweight-side-squat-step', name: 'Bodyweight Side Squat Step', url: '',
  aliases: ['Side step squat', 'Lateral step squat', 'Step-out squat'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (gluteus maximus, gluteus medius)', 'Thighs (adductors)'], equipment: ['Body weight'],
  mechanics: 'Compound (lateral step, hip and knee extension)', plane: 'Frontal', side: 'right', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['glute_med_r', 'glute_med_l', 'adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'calves_r', 'calves_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { quads_r: 'Straighten the knee out of the squat (Escamilla 1998).', quads_l: 'Straighten the knee out of the squat (Escamilla 1998).', glute_max_r: 'Extends the hip (Contreras 2015).', glute_max_l: 'Extends the hip (Contreras 2015).', glute_med_r: 'Steps the leg out and steadies the pelvis (clinical opinion).', glute_med_l: 'Holds the pelvis level while the other foot steps (Boren 2011).', adductors_r: 'Assist in the wide squat and pull the leg back in.', adductors_l: 'Assist in the wide squat.', hamstrings_r: 'Assist hip extension.', hamstrings_l: 'Assist hip extension.', core: 'Braces the trunk.', spinal_extensors_r: 'Hold the back flat.', spinal_extensors_l: 'Hold the back flat.', calves_r: 'Steady the ankle.', calves_l: 'Steady the ankle.', ant_deltoid_r: 'Reach the arms forward.', ant_deltoid_l: 'Reach the arms forward.' },
  breathing: { pattern: 'Breathe in as you step and sit down, breathe out as you stand.', cadence: 'About 0.7 s step, 1 s down, 0.8 s up, 0.7 s step back' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: 'Controlled', progression: 'Pause in the squat, then hold a dumbbell at the chest' },
  phases: [
    { id: 'setup', label: 'Feet close', end: 0.6, cue: 'Stand tall with the feet close, hands together in front of the chest.', w: 0.1 },
    { id: 'stepOut', label: 'Step out', end: 1.3, cue: 'Step the right foot out wide to the side, toes slightly out.', w: 0.3 },
    { id: 'down', label: 'Squat', end: 2.3, breath: 'inhale', cue: 'Breathe in and sit the hips back and down, arms reaching forward, knees over the toes.', w: 0.8 },
    { id: 'up', label: 'Stand', end: 3.1, breath: 'exhale', cue: 'Breathe out and stand up through both feet.', w: 1 },
    { id: 'stepIn', label: 'Step back in', end: 3.8, cue: 'Step the right foot back in beside the left.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 4.2, cue: 'Stand tall; repeat, then switch sides.', w: 0.1 },
  ],
  mistakes: [['Knees caving in', 'Push the knees out over the toes.'], ['Stepping too narrow', 'Step out to about one and a half shoulder widths.'], ['Heels lifting', 'Keep the weight over the mid-foot.'], ['Rounding the back', 'Chest up, back flat.']],
  kin: [['Step width', 'Step out to about 1.5 times shoulder width (clinical opinion)', []], ['Knee flexion', 'About 80-95 degrees in the squat (clinical opinion; Escamilla 1998)', ['escamilla1998']], ['Trunk inclination', 'About 25-35 degrees forward in the squat (clinical opinion)', ['contreras2015']], ['Tempo', 'Controlled step, squat and step back (clinical opinion)', []]],
  safety: { cautions: ['Clear space to the side.', 'Knee pain: squat less deep.'], modify: ['Smaller squat.'], regressions: ['Side step without the squat.'], progressions: ['Goblet side squat step.', 'Band around the knees.'] },
  act: { quads_r: [0.06, 0.55], quads_l: [0.06, 0.55], glute_max_r: [0.06, 0.5], glute_max_l: [0.06, 0.5], glute_med_r: [0.06, 0.32], glute_med_l: [0.06, 0.32], adductors_r: [0.05, 0.3], adductors_l: [0.05, 0.3], hamstrings_r: [0.05, 0.25], hamstrings_l: [0.05, 0.25], core: [0.1, 0.28], spinal_extensors_r: [0.1, 0.3], spinal_extensors_l: [0.1, 0.3], calves_r: [0.08, 0.2], calves_l: [0.08, 0.2], ant_deltoid_r: [0.1, 0.2], ant_deltoid_l: [0.1, 0.2] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.3, label: 'Right foot steps out' }],
  checks: { plantedContacts: ['leg_l'] },
});

const TOE = 10, Z0 = 8, ZW = 40;
const contacts = ['r', 'l'].map((s) => H.legC(s, { pole: [Math.cos(TOE * L.R.DEG), 0, (s === 'r' ? 1 : -1) * Math.sin(TOE * L.R.DEG)].map((v) => +v.toFixed(4)), rot: L.footRot(s === 'r' ? -TOE : TOE) }));
const FL = [0, L.ANKLE_H, -Z0];
const st = L.POSES.standing({ stance: Z0, toeOut: TOE }).pose;
// hands: together in front of the chest (u 0) -> arms reaching forward at shoulder height (u 1)
function arms(p, u) {
  const W = L.fk(p, contacts), mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const tChest = V.add(mid, [26, -22, 0]), tFwd = V.add(mid, [L.reach(8) * 0.98, -4, 0]);
  const t = V.lerp(tChest, tFwd, u);
  let q = C.armTo(p, 'r', V.add(t, [0, 0, 3 + 12 * u]), { wrist: { pron: -60 + 60 * u, flex: 0, dev: 0 }, axial: 0, axialW: 0.01, guess: [80, 70, 0] });
  q = C.armTo(q, 'l', V.add(t, [0, 0, -3 - 12 * u]), { wrist: { pron: -60 + 60 * u, flex: 0, dev: 0 }, axial: 0, axialW: 0.01, guess: [80, 70, 0] });
  q.ch.sc_r = { protract: 6, elevate: 2 }; q.ch.sc_l = { protract: 6, elevate: 2 };
  return q;
}
// cz: pelvis z; d: squat depth 0..1; R: { t: right ankle target, w: weight }
function pose({ cz, d, R, armsU }) {
  const p = clone(st);
  const pitch = -30 * d, back = -14 * d;
  p.root.pos = [r1(back), 90, r1(cz)]; p.root.rot = { pitch: r1(pitch) };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: r1(-3 * d), latFlex: 0 }, spine_t12: { rot: 0, flex: r1(-2 * d), latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(-10 * d) }; p.ch.head_c1 = { rot: 0, flex: r1(-12 * d) };
  p.ik = { leg_l: { target: FL.slice(), weight: 1 }, leg_r: { target: R.t.map(r1), weight: R.w } };
  const kL = 4 + 86 * d;
  let a = 30, c = 105;
  for (let i = 0; i < 50; i++) { const y = (a + c) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, contacts.slice(1)), 'l') > kL) a = y; else c = y; }
  p.root.pos[1] = r1((a + c) / 2);
  let q = H.fitLeg(p, 'l', contacts[1], FL, { rot: -TOE });
  q = H.fitLeg(q, 'r', contacts[0], q.ik.leg_r.target, { rot: -TOE });
  return arms(q, armsU);
}
const RZ = (u) => Z0 + ZW * u, lift = (u) => L.ANKLE_H + 7 * Math.sin(Math.PI * u);
const stepOut = (u) => pose({ cz: r1(ZW / 2 * u * 0.7 - 0), d: 0, R: { t: [0, lift(u), RZ(u)], w: u <= 0 || u >= 1 ? 1 : 0 }, armsU: 0 });
const squat = (u) => pose({ cz: ZW / 2 * 0.7 + (ZW / 2 * 0.3) * u, d: u, R: { t: [0, L.ANKLE_H, Z0 + ZW], w: 1 }, armsU: u });
const stepIn = (u) => pose({ cz: ZW / 2 * 0.7 * (1 - u), d: 0, R: { t: [0, lift(u), RZ(1 - u)], w: u <= 0 || u >= 1 ? 1 : 0 }, armsU: 0 });
const S = C.seq().add(0, stepOut(0), 'stand').ref(0.6, 'stand').sweep(stepOut, 0.6, 1.3, 6, { tag: 'so' }).sweep(squat, 1.3, 2.3, 5, { eased: true, tag: 'dn' })
  .sweep((u) => squat(1 - u), 2.3, 3.1, 5, { eased: true, tag: 'up' }).sweep(stepIn, 3.1, 3.8, 6, { tag: 'si' }).ref(4.2, 'stand');
// the squat starts from the stepped-out pose (same pelvis z): keep the first squat key equal to the last step key
const Wb = L.fk(S.poses.dn5, contacts), Ws = L.fk(S.poses.stand, contacts);
C.finish({
  meta: m, contacts, poses: S.poses, keyframes: S.keyframes, planted: ['leg_l'], measure: 'kneeFlexion', label: 'bodyweight-side-squat-step', kin: (set) => {
    set('Step width', 'setup', `Ankles ${2 * Z0} cm apart`); set('Step width', 'peak', `${2 * Z0 + ZW} cm apart after the step`);
    set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Ws, 'l'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}° left, ≈${Math.round(H.kneeOf(Wb, 'r'))}° right in the squat`);
    set('Trunk inclination', 'setup', 'Upright'); set('Trunk inclination', 'peak', `≈${Math.round(V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))}° forward`);
    set('Tempo', 'setup', '0.6 s stand'); set('Tempo', 'peak', '0.7 s step, 1.0 s down, 0.8 s up, 0.7 s step back');
  },
});
