// Bear Plank Floating March: bear
// plank on a mat (hands flat under the shoulders, balls of the feet planted hip width, hips over the knees, knees hovering
// a few centimetres off the floor, back flat). Keeping the hips level and the knees floating, lift the right foot a few
// centimetres (knee drawing slightly forward), set it down, then the left; two marches per side per loop. Bilateral,
// alternating. Bear base: b7-29 bearBase; a lifting leg hands over to FK on a key whose channels match its planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const meta = F.meta({
  id: 'bear-plank-floating-march', name: 'Bear Plank Floating March', url: '',
  aliases: ['Bear hover march', 'Bear plank foot taps', 'Hovering quadruped march'],
  bodyPart: 'Hips (hip flexors and glutes)', secondary: ['Core', 'Shoulders', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (anti-rotation hold with hip flexion)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['quads*', 'glute_med*'], stabilizer: ['obliques*', 'spinal_extensors*', 'ant_deltoid*', 'serratus*', 'triceps*', 'glute_max*'] },
  notes: { core: 'Holds the back flat and the hips level each time a foot leaves the floor (clinical opinion; quadruped work, Kelly 2016).', 'hip_flexors*': 'Lift each foot by drawing the knee slightly forward (clinical opinion).', 'quads*': 'Hold the knees bent and hovering.', 'glute_med*': 'The standing side keeps the pelvis level on three points.', 'obliques*': 'Resist rotation as the support shifts.', 'spinal_extensors*': 'Keep the back flat (Kelly 2016).', 'ant_deltoid*': 'Support the body on straight arms.', 'serratus*': 'Keep the shoulder blades flat on the ribs.', 'triceps*': 'Keep the elbows straight.', 'glute_max*': 'Hold the hips steady.' },
  breathing: ['Breathe steadily and evenly; do not hold your breath.', 'About 0.8 s per lift and set-down'],
  rx: ['2-3', '20-40 s (alternating marches)', 'about 0.8 s per lift', '2-3 times a week', 'Longer sets, then lift the opposite hand at the same time (bear plank shoulder tap march)'],
  phases: [['setup', 'Bear hover', 0, 0.6, 'natural', 0.5, 'Hands under the shoulders, balls of the feet hip width, knees under the hips and hovering just off the floor, back flat.'],
    ['marchR', 'Right foot', 0.6, 2.2, 'natural', 1, 'Lift the right foot a few centimetres, set it down softly; again. Hips stay level.'],
    ['marchL', 'Left foot', 2.2, 3.8, 'natural', 1, 'Now the left foot, twice; knees keep floating.'],
    ['reset', 'Hold', 3.8, 4.4, 'natural', 0.5, 'Hold the hover and keep marching.']],
  mistakes: [['Hips rocking side to side', 'Keep the hips level; lift the foot only a few centimetres.'], ['Hips rising into a pike', 'Keep the hips over the knees and the back flat.'], ['Knees touching the floor', 'Keep them hovering a few centimetres up.']],
  kin: [['Bear position', 'Hips over the knees, knees 3-5 cm off the floor, back flat (clinical opinion)'], ['Foot lift', 'A few centimetres per march (clinical opinion)'], ['Pelvis', 'Level and square on three points (clinical opinion; Kelly 2016)', ['kelly2016']], ['Tempo', 'About 0.8 s per lift and set-down (clinical opinion)']],
  sources: ['kelly2016'],
  safety: { cautions: ['Wrist discomfort: make fists or use push-up handles.'], modify: ['Knees down on the floor (quadruped donkey kick or leg extension).'], regressions: ['Bear plank hold.'], progressions: ['Opposite hand taps the shoulder at the same time.', 'Bear crawl.'] },
  camera: 'side', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], still: ['pelvis'], props: [F.MAT(0, 190, 70)],
});

const B = F.bearBase();
const base = B.pose, W0 = B.W;
function lift(s, f) {
  const q = clone(base); q.ik[`leg_${s}`].weight = 0;
  q.ch[`hip_${s}`] = Object.assign({}, base.ch[`hip_${s}`], { flex: r1(base.ch[`hip_${s}`].flex + 3 * f) });
  q.ch[`knee_${s}`] = { flex: r1(base.ch[`knee_${s}`].flex + 12 * f) };
  q.ch[`ankle_${s}`] = { dorsi: r1(base.ch[`ankle_${s}`].dorsi + 6 * f) };
  return q;
}
const poses = { hover: base };
for (const s of ['r', 'l']) { poses[`rel_${s}`] = lift(s, 0); poses[`${s}5`] = lift(s, 0.5); poses[`${s}1`] = lift(s, 1); }
const kf = [['hover', 0], ['hover', 0.6]];
const march = (s, t0) => { kf.push([`rel_${s}`, t0 + 0.06], [`${s}5`, t0 + 0.2], [`${s}1`, t0 + 0.36], [`${s}1`, t0 + 0.44], [`${s}5`, t0 + 0.6], [`rel_${s}`, t0 + 0.74], ['hover', t0 + 0.8]); };
march('r', 0.6); march('r', 1.4); march('l', 2.2); march('l', 3.0); kf.push(['hover', 4.4]);
const ex = H.module_(meta, B.contacts, poses, F.keys(kf));
const rep = F.CA.scan(ex, { knees: (W) => Math.min(H.bottomOf(W, 'shank_l'), H.bottomOf(W, 'shank_r')), foot: (W, q) => Math.min(q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 99, q.ik.leg_l.weight < 0.5 ? H.bottomOf(W, 'foot_l') : 99) });
const Wl = L.fk(poses.r1, B.contacts);
const set = H.setKin(ex);
set('Bear position', 'setup', `Trunk ${B.A}° above level, hips ${Math.round(base.ch.hip_r.flex)}°, knees ${Math.round(H.kneeOf(W0, 'r'))}°, knees ${r1(rep.knees[0])} cm off the floor`); set('Bear position', 'peak', 'Unchanged');
set('Foot lift', 'setup', 'Both feet planted'); set('Foot lift', 'peak', `${r1(H.bottomOf(Wl, 'foot_r'))} cm (knee +12°, hip +3°)`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', `Still (moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Hover 0.6 s'); set('Tempo', 'peak', '0.8 s per march, two per side');
F.finish(ex, rep, { extra: [rep.knees[0] < 1 && `knee touches ${rep.knees[0]}`, rep.foot[0] < -0.3 && `foot drags ${rep.foot[0]}`] });
