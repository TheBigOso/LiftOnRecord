// Single Leg Deadlift Lunge.
// Bodyweight, hands on the hips: balanced on the left leg, hinge forward with a flat back while the free right
// leg reaches back in line with the trunk; from the bottom, set the right foot down far behind on its ball while the trunk
// rises, and sink straight into a reverse lunge (front knee about 90 degrees, back knee just above the floor); drive up
// through the front heel and step the right foot back in beside the left. The left foot stays planted all loop. Authored
// right leg free (the player mirrors). Built on the lunge family (build/families/lunge.js) and b8-59 hingeSpec.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'single-leg-deadlift-lunge', name: 'Single Leg Deadlift Lunge', url: '',
  aliases: ['Single-leg RDL to reverse lunge', 'Single-leg deadlift into lunge', 'Hinge to reverse lunge combo'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Thighs (quadriceps)', 'Core (balance)'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (single-leg hip hinge plus lunge)', plane: 'Sagittal', laterality: 'Unilateral (one leg at a time)', side: 'right',
  muscles: { target: ['glute_max_l', 'hamstrings_l', 'quads_l'], synergist: ['spinal_extensors*', 'adductors_l', 'glute_max_r', 'calves_l'], stabilizer: ['glute_med_l', 'core', 'tibialis_l', 'quads_r'], lengthened: ['hamstrings_l', 'hip_flexors_r'] },
  notes: { glute_max_l: 'Extends the stance hip out of the hinge and out of the lunge.', hamstrings_l: 'Lengthen under load in the hinge (clinical opinion).', quads_l: 'Front-leg knee extensor in the lunge (lunge2015 for reverse lunge moments).',
    spinal_extensors: 'Hold the back flat in the hinge (clinical opinion).', glute_med_l: 'Keeps the pelvis level on the stance leg (clinical opinion).', hip_flexors_r: 'Lengthen as the back hip extends in the lunge (clinical opinion).' },
  breathing: ['Inhale as you hinge and sink into the lunge, exhale as you drive up.', 'About 1.6 s hinge, 1.4 s into the lunge, 0.75 s up'],
  rx: ['2-3', '6-10 each leg', 'Controlled', '2-3 times a week', 'Hold a dumbbell in each hand, or pause at the bottom of each part.'],
  phases: [['setup', 'Stand tall', 0, 0.8, 'natural', 0.15, 'Stand tall, hands on the hips, weight on the left foot.'],
    ['hinge', 'Hinge', 0.8, 2.6, 'inhale', 0.85, 'Hinge at the hip with a flat back; the right leg reaches back in line with the trunk.'],
    ['plant', 'Set the foot down behind', 2.6, 3.4, 'inhale', 0.6, 'Set the right foot down far behind on its ball as the chest rises.'],
    ['lower', 'Lunge down', 3.4, 4.1, 'inhale', 0.75, 'Sink straight down until the back knee is just above the floor.'],
    ['rise', 'Drive up', 4.1, 4.9, 'exhale', 1, 'Drive through the front heel and stand up.'],
    ['return', 'Step in, reset', 4.9, 6.4, 'natural', 0.15, 'Step the right foot back in beside the left and reset; repeat, then switch legs.']],
  mistakes: [['Rounding the back in the hinge', 'Hinge only as far as the back stays flat.'], ['Hips opening to the side', 'Point the free toes at the floor; hips square.'],
    ['Dropping onto the back knee', 'Lower under control and stop just above the floor.'], ['Front heel lifting in the lunge', 'Keep the weight through the whole front foot.']],
  kin: [['Trunk', 'Hinge to about 70-80 degrees with a neutral spine, then upright in the lunge (standard technique)', []], ['Front knee', 'Around 90 degrees at the bottom of the lunge (clinical opinion; lunge2015)', ['lunge2015']],
    ['Back knee', 'Just above the floor (common coaching)', []], ['Tempo', 'Controlled throughout (clinical opinion)', []]],
  sources: ['lunge2015'],
  safety: { cautions: ['Hamstring or low-back pain: shorten the hinge.'], modify: ['Touch the free toes down between the parts.', 'Hold a wall or rail with one hand.'], regressions: ['Single-leg deadlift alone.', 'Reverse lunge alone.'], progressions: ['Hold dumbbells.', 'Add a knee drive at the top.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'trunkPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.6, label: 'Hinge' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l'], still: ['ankle_l', 'toe_l'], measure: 'hipFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const LEFT = { c: 'flat', x: 0, z: -9 }, BACK = -80;
const P = (s) => F.pose(Object.assign(clone(s), { arms: H.capNeck(F.handsOnHips) }));
const hg = (o) => H.hingeSpec(F, Object.assign({ left: LEFT }, o));
const stand = F.stand({ r: { c: 'flat', x: 0, z: 9 }, l: LEFT }, { knee: 4, side: 'l' });
const hinge = (f) => hg({ hinge: 75 * f, knee: 8 + 10 * f, leg: 4 + 74 * f, freeKnee: r1(8 + 30 * (1 - f) ** 2), footPitch: r1(12 + 55 * f), spine: { l5: -1, t12: 1 * f, t6: 1 * f } });
const S = F.split('l', 0, BACK);
const back = (s, o = {}) => Object.assign(clone(s), { feet: { l: LEFT, r: Object.assign({ c: 'ball', x: BACK, z: 9 }, o) } });
// descending the free foot: trunk rising from the hinge while the foot reaches down toward its landing point
const reachDown = (u) => hg({ hinge: 75 - 45 * u, knee: 18 + 4 * u, freeKnee: 8 + 10 * u, footPitch: 60 - 10 * u, foot: (W) => { const h = W.hip_r.p, d = H.legLen(8 + 10 * u), a = (78 - 30 * u) * Math.PI / 180; return [h[0] - d * Math.sin(a), Math.max(F.ANK_FLAT + 4, h[1] - d * Math.cos(a)), 9]; } });
const swing = (lf, x, knee, pitch = -4) => F.rootY({ root: [x, 85, -1.5], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: LEFT, r: lf } }, knee, 'l');
const touch = clone(S.top); touch.feet.r.w = 0;
const poses = {
  stand: P(stand), lift: P(hinge(0.04)), h25: P(hinge(0.25)), h50: P(hinge(0.5)), h75: P(hinge(0.75)), bottom: P(hinge(1)), settle: P(hinge(0.985)),
  rd50: P(reachDown(0.5)), rd100: P(reachDown(1)), touch: P(touch), top: P(S.top), d50: P(S.at(0.5)), lunge: P(S.bottom), lsettle: P(S.at(0.985)), r50: P(S.at(0.5)), ltop: P(S.top),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], S.top.root[2]], feet: { l: S.top.feet.l, r: Object.assign({}, S.top.feet.r, { x: BACK + 2, lift: 2, w: 0 }) } })),
  swingIn: P(swing({ c: 'flat', x: -35, z: 9, lift: 8, w: 0 }, -6, 12, -8)),
  preLand: P(swing({ c: 'flat', x: 0, z: 9, lift: 0.8, w: 0 }, -1, 6)),
};
const keyframes = [['stand', 0], ['stand', 0.8], ['lift', 1.1], ['h25', 1.5], ['h50', 1.85], ['h75', 2.2], ['bottom', 2.6], ['settle', 2.8], ['rd50', 3.0], ['rd100', 3.2], ['touch', 3.32], ['top', 3.4],
  ['d50', 3.75], ['lunge', 4.1], ['lsettle', 4.2], ['lunge', 4.3], ['r50', 4.6], ['ltop', 4.9], ['unload', 5.1], ['swingIn', 5.35], ['preLand', 5.6], ['stand', 5.75], ['stand', 6.4]].map(([pose, t]) => ({ t, pose }));
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const rep = F.report(ex), Wb = F.fk(poses.bottom), Wl = F.fk(poses.lunge), Ws = F.fk(poses.stand);
H.kin(ex, {
  Trunk: [`≈${Math.round(F.trunkLean(Ws))}° from vertical`, `≈${Math.round(F.trunkLean(Wb))}° forward in the hinge, ≈${Math.round(F.trunkLean(Wl))}° in the lunge`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'l'))}° standing`, `≈${Math.round(F.kneeOf(Wl, 'l'))}° at the bottom of the lunge`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wl, 'r'))}°, ${r1(Wl.knee_r.p[1])} cm above the floor (knee joint centre)`],
  Tempo: ['Stand 0.8 s', '1.8 s hinge, 0.8 s to plant the foot, 0.7 s down, 0.8 s up, step in'],
});
H.finish(ex, m, { extra: rep });
