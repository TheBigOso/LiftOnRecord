// Bodyweight Rainbow Leg Raise: supine
// on a mat, palms planted by the hips (arm contacts). Both straight legs lift together to about 70 degrees, then sweep in a
// rainbow arc down to the right until the heels are just above the mat beside the body, back up over the top and down to
// the left, back to the top and down to the mat. The legs stay together (one hip abducts as the other adducts) and the
// pelvis stays still. Built with b6-20 legs (as author-lying-around-the-world.js). Bilateral (both sides in one loop).
const F = require('./families/b6-20');
const C8 = require('./families/b8-25');
const { L, r1 } = F;
const ID = 'bodyweight-rainbow-leg-raise';
const meta = C8.spec({
  id: ID, name: 'Bodyweight Rainbow Leg Raise', url: '', bodyPart: 'Waist',
  aliases: ['Rainbow leg raise', 'Lying leg arc side to side', 'Supine rainbow legs'], secondary: ['Hips'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip flexion with side-to-side arc, anti-rotation)', plane: 'Transverse',
  muscles: { target: ['core', 'obliques*', 'hip_flexors*'], synergist: ['adductors*', 'glute_med*'], stabilizer: ['quads*', 'lats*', 'triceps*'] },
  notes: { core: 'Keeps the low back flat as the legs move (Escamilla et al. 2016 for supine leg work).', obliques: 'Control the legs as they arc to each side and stop the pelvis rolling.', hip_flexors: 'Lift and hold the straight legs.', adductors: 'Keep the legs pressed together.', lats: 'Palms press into the floor to steady the trunk.' },
  breathing: ['Breathe out as the legs sweep down to a side, breathe in as they come back over the top.', 'About 1.2 s per half arc'],
  rx: ['2-3', '6-10 each side', 'Controlled', '2-3 times a week', 'Bigger arc, then add a light ball between the feet'],
  phases: [
    ['setup', 'Lie flat', 0, 0.6, 'natural', 0.1, 'Lie on your back, legs straight together, palms down by the hips.'],
    ['lift', 'Lift', 0.6, 1.4, 'exhale', 0.6, 'Lift both straight legs together to about 70 degrees.'],
    ['right', 'Arc right', 1.4, 2.6, 'exhale', 0.9, 'Sweep the legs in an arc down to the right until the heels are just above the mat.'],
    ['over', 'Over the top', 2.6, 5.0, 'inhale', 0.9, 'Bring them back up over the top and down to the left.'],
    ['back', 'Back to the top', 5.0, 6.2, 'inhale', 0.7, 'Sweep back up to the top.'],
    ['lower', 'Lower', 6.2, 7.0, 'inhale', 0.4, 'Lower the legs slowly to the mat.'],
    ['reset', 'Reset', 7.0, 7.6, 'natural', 0.1, 'Legs on the mat, low back flat.'],
  ],
  mistakes: [['Pelvis rolling with the legs', 'Press the palms down and keep both hips on the mat.'], ['Low back arching', 'Only take the legs as low as the back stays flat.'], ['Legs separating', 'Squeeze the legs together.'], ['Swinging', 'Control the arc at the same speed both ways.']],
  kin: [['Leg height', 'Legs from about 70 degrees down to just above the mat at the sides (clinical opinion)'], ['Side sweep', 'Legs arc about 20 degrees to each side (clinical opinion)'], ['Pelvis', 'Still on the mat (Escamilla et al. 2016)', ['escamilla2016']], ['Tempo', 'About 1.2 s per half arc (clinical opinion)']],
  sources: ['escamilla2016'],
  safety: { cautions: ['Low back pain: bend the knees and use a smaller arc.'], modify: ['Bent-knee rainbow.'], regressions: ['Bent-knee windshield wipers.', 'Lying leg raise.'], progressions: ['Bigger arc.', 'Ball between the feet.'] },
  planted: ['arm_r', 'arm_l'], still: ['pelvis', 'spine_t6'], measure: 'hipFlexion', camera: 'threeQuarter',
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
});
const { base, HC } = F.supineHands({ kneeFlex: 0 });
const TOP = 72, LOW = +(process.env.LOW ?? 14), SIDE = +(process.env.SIDE ?? 21);
const LEG = { knee: 3, dorsi: -20, rot: 0 }, ADD0 = -1.5;
// arc angle a (deg): 0 = top, 90 = low on the right, -90 = low on the left
const at = (a) => {
  const c = Math.cos(a * Math.PI / 180), f = LOW + (TOP - LOW) * c, s = SIDE * Math.sin(a * Math.PI / 180);
  return F.legs(base, Object.assign({ flex: f, abd: ADD0 + s }, LEG), Object.assign({ flex: f, abd: ADD0 - s }, LEG));
};
const rest = F.legs(base, { flex: base.ch.hip_r.flex, abd: ADD0, knee: 2, dorsi: -18, rot: 0 });
const poses = { rest };
const nm = (a) => { const k = `a${a < 0 ? 'm' + -a : a}`; if (!poses[k]) poses[k] = at(a); return k; };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seg = (id, a0, a1, n) => { const out = []; for (let i = 1; i <= n; i++) { const u = i / n, e = u * u * (3 - 2 * u); out.push({ t: +(ph[id].start + (ph[id].end - ph[id].start) * u).toFixed(3), pose: nm(Math.round(a0 + (a1 - a0) * e)) }); } return out; };
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.6, pose: 'rest' }];
poses.lift1 = F.legs(base, Object.assign({ flex: TOP * 0.5, abd: ADD0 }, LEG));
keyframes.push({ t: 1.0, pose: 'lift1' }, { t: 1.4, pose: nm(0) });
keyframes.push(...seg('right', 0, 90, 4), ...seg('over', 90, -90, 8), ...seg('back', -90, 0, 4));
keyframes.push({ t: 6.6, pose: 'lift1' }, { t: 7.0, pose: 'rest' }, { t: 7.6, pose: 'rest' });
const ex = F.CA.buildModule(meta, poses, keyframes, HC);
ex.props = JSON.parse(JSON.stringify(meta.props));
const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk) - 3, max: Math.ceil(pk) + 3 };
const rep = F.report(ex, { gap: (W) => F.legGap(W).d, heel: (W, p) => (p.ch.hip_r.flex > 8 ? Math.min(F.heelLow(W, 'r'), F.heelLow(W, 'l')) : 99) });
const Wt = L.fk(poses.a0, HC), Wr = L.fk(poses.a90, HC);
const sideDeg = (W) => Math.atan2(W.ankle_r.p[2] - W.hip_r.p[2], W.ankle_r.p[0] - W.hip_r.p[0]) * 180 / Math.PI;
F.setKin(ex, 'Leg height', 'Legs on the mat', `Top ${F.deg(F.CA.legFromFloor(Wt))} above the floor (hip ${F.deg(TOP)}); at the sides hip ${F.deg(LOW)}, heels ${Math.round(Math.min(F.heelLow(Wr, 'r'), F.heelLow(Wr, 'l')))} cm off the mat`);
F.setKin(ex, 'Side sweep', '–', `${F.deg(Math.abs(sideDeg(Wr)))} to each side (right hip abduction ${F.deg(poses.a90.ch.hip_r.abd)}, left hip adduction ${F.deg(-poses.a90.ch.hip_l.abd)})`);
F.setKin(ex, 'Pelvis', 'On the mat', `Unchanged (pelvis moves ${rep.still} cm)`);
F.setKin(ex, 'Tempo', 'Rest 0.6 s, lift 0.8 s', '1.2 s per half arc: right, over to the left, back to the top; lower 0.8 s');
console.log(`Rainbow Leg Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} side ${r1(sideDeg(Wr))}`);
F.CA.guard(ID, rep, [rep.gap[0] < -0.3 && `legs interpenetrate (${rep.gap[0]} cm)`, rep.heel[0] < 2 && `heels near the mat during the arc (${rep.heel[0]} cm)`]);
