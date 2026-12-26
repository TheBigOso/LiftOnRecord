// Swimmer: the prone "swimming"
// drill. Lie face down with the arms reaching overhead and the legs long; lift the chest, arms and legs a little off the
// mat, then flutter: the right arm and left leg rise while the left arm and right leg lower (without touching), then
// switch, in a quick alternating rhythm; lower to rest after the set. The pelvis stays on the mat. Bilateral, alternating.
// Arm keys in the trunk frame (b7-23 armKey / drill with asymmetric {r, l} keys, as author-prone-y-raise.js); the chest
// and the leg heights are set per key through drill's body hook.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');
const M = require('./families/b8-65');
const X = require('./families/b6-14');

const ID = 'swimmer';
const m = M.meta({
  id: ID, name: 'Swimmer', url: '',
  aliases: ['Prone swimmer', 'Pilates swimming', 'Superman flutter', 'Alternating superman'], bodyPart: 'Hips', secondary: ['Back', 'Shoulders'],
  equipment: ['Body weight', 'Exercise mat (optional)'], difficulty: 'Intermediate', mechanics: 'Compound (prone back extension hold with alternating arm and leg lifts)', plane: 'Sagittal', laterality: 'Bilateral, alternating (opposite arm and leg)', camera: 'threeQuarter', planted: [],
  muscles: { target: ['glute_max*', 'spinal_extensors*', 'hamstrings*'], synergist: ['post_deltoid*', 'lower_traps*', 'rhomboids_midtrap*', 'lats*'], stabilizer: ['core', 'obliques*', 'glute_med*'] },
  notes: { glute_max: 'Lift each straight leg in turn.', spinal_extensors: 'Hold the chest off the mat.', hamstrings: 'Help lift the legs.', post_deltoid: 'Lifts the arm overhead.', lower_traps: 'Hold the shoulder blades down as the arms lift.', rhomboids_midtrap: 'Steady the shoulder blades.', lats: 'Control the arm as it lowers.', core: 'Keeps the lower back from over-arching.', obliques: 'Stop the trunk rocking as the limbs alternate.', glute_med: 'Keeps the pelvis level.' },
  kin: [['Chest', 'Chest a few cm off the mat, neck long (clinical opinion)'], ['Arm and leg lift', 'Opposite arm and leg lift together, the others hover just off the mat (clinical opinion)'], ['Pelvis', 'Pelvis stays on the mat and level (clinical opinion)'], ['Tempo', 'Quick, controlled alternation, about 2 switches per second (clinical opinion)']],
  sources: [], still: ['pelvis'], measure: 'hipFlexion',
  breathing: ['Breathe steadily; in for four switches, out for four switches.', 'About 0.5 s per switch'],
  rx: ['2-3', '20-30 switches', 'Quick, controlled', '2-3 times a week', 'Longer sets, then a higher chest and limb lift'],
  phases: [
    ['setup', 'Lie face down', 0, 0.6, 'natural', 0.05, 'Lie face down, arms reaching overhead, legs long.'],
    ['lift', 'Lift', 0.6, 1.4, 'exhale', 0.6, 'Lift the chest, arms and legs a little off the mat; neck long.'],
    ['swim1', 'Right arm, left leg', 1.4, 1.9, 'inhale', 0.85, 'Right arm and left leg up, left arm and right leg down (hovering).'],
    ['swim2', 'Left arm, right leg', 1.9, 2.4, 'inhale', 0.85, 'Switch: left arm and right leg up.'],
    ['swim3', 'Right arm, left leg', 2.4, 2.9, 'exhale', 0.85, 'Switch again, quick and controlled.'],
    ['swim4', 'Left arm, right leg', 2.9, 3.4, 'exhale', 0.85, 'Keep the pelvis still on the mat.'],
    ['lower', 'Lower', 3.4, 4.2, 'natural', 0.3, 'Lower everything to the mat.'],
    ['reset', 'Relax', 4.2, 4.8, 'natural', 0.05, 'Relax, then repeat.'],
  ],
  mistakes: [['Cranking the head up', 'Keep the neck long, eyes on the mat.'], ['Bending the knees and elbows', 'Reach long through the fingers and toes.'], ['Rocking side to side', 'Brace and keep the pelvis heavy and level.'], ['Holding the breath', 'Breathe in a steady rhythm.']],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Low back discomfort: keep the chest lower and the lifts small.'], regressions: ['Bird dog.', 'Alternating arm and leg lift with rests.'], progressions: ['Faster tempo with longer sets.', 'Higher chest lift.'] },
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const Bd = F.prone();
const E = 158;
// body: chest lift u, hip extension for the right / left leg
const body = (u, hr, hl) => (b) => {
  const sp = [-2, -4, -5];
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { b.ch[j] = Object.assign({}, b.ch[j], { flex: r1(sp[i] * u) }); });
  b.ch.hip_r = Object.assign({}, b.ch.hip_r, { flex: r1(Bd.pose.ch.hip_r.flex - hr) }); b.ch.hip_l = Object.assign({}, b.ch.hip_l, { flex: r1(Bd.pose.ch.hip_l.flex - hl) });
};
const arm = (pl, sc) => ({ up: [E, pl], fore: [E, pl], thumb: [-1, 0, 0], sc: sc || { protract: 0, elevate: 10 } });
const lifted = clone(Bd.pose); body(1, 0, 0)(lifted);
const pl = (base, h) => F.fitPl(base, (x) => arm(x), h, { part: 'hand', lo: -40, hi: 120 });
const plRest = pl(Bd.pose, 0.4), plLow = pl(lifted, 6), plHigh = pl(lifted, 17), plHov = pl(lifted, 9);
const key = (u, r, l, hr, hl) => ({ r: arm(r), l: arm(l), body: body(u, hr, hl) });
const keys = { rest: key(0, plRest, plRest, 0, 0), hover: key(1, plHov, plHov, 7, 7), A: key(1, plHigh, plLow, 3, 14), B: key(1, plLow, plHigh, 14, 3) };
const { ex, poses, rep } = F.drill(m, {
  base: Bd.pose, props: Bd.props, still: ['pelvis'], keys,
  seq: [[0, 'rest'], [0.6, 'rest'], [1.4, 'hover'], [1.9, 'A'], [2.4, 'B'], [2.9, 'A'], [3.4, 'B'], [3.7, 'hover'], [4.2, 'rest'], [4.8, 'rest']],
  measure: { name: 'hipFlexion', min: -30, max: 30 }, jumpMax: 9,
  probe: { handR: (W) => P.bottomOf(W, 'hand_r'), handL: (W) => P.bottomOf(W, 'hand_l'), chest: (W) => P.bottomOf(W, 'chest'), footR: (W) => P.bottomOf(W, 'foot_r'), footL: (W) => P.bottomOf(W, 'foot_l') },
});
X.fitMeasure(ex, 'hipFlexion');
const set = F.setKin(ex), Wa = L.fk(poses.A);
set('Chest', 'setup', 'On the mat'); set('Chest', 'peak', `${r1(P.bottomOf(Wa, 'chest'))} cm off the mat (spine extended 11° over three segments)`);
set('Arm and leg lift', 'setup', 'Arms overhead and legs long on the mat'); set('Arm and leg lift', 'peak', `Right hand ${r1(P.bottomOf(Wa, 'hand_r'))} cm and left foot ${r1(P.bottomOf(Wa, 'foot_l'))} cm up; left hand ${r1(P.bottomOf(Wa, 'hand_l'))} cm and right foot ${r1(P.bottomOf(Wa, 'foot_r'))} cm (hovering)`);
set('Pelvis', 'setup', 'On the mat'); set('Pelvis', 'peak', `Unchanged (moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 0.6 s, lift 0.8 s'); set('Tempo', 'peak', '0.5 s per switch, four switches, 0.8 s down');
F.write(ex);
console.log('  ', JSON.stringify({ plRest, plLow, plHov, plHigh, handR: rep.handR, footL: rep.footL, chest: rep.chest, floor: rep.floor, jump: rep.jump, err: rep.err, measure: ex.checks.measure }));
