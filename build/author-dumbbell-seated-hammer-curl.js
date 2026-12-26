// Dumbbell Seated Hammer Curl: sitting tall on the
// end of a flat bench, feet flat, dumbbells hanging beside the bench in a neutral grip (palms facing in, thumbs forward).
// Both arms curl together with the elbows by the sides, thumbs up the whole way, short squeeze, slow lower. Bilateral.
// The seated curl path, bench and body placement are the authored module's (src/exercises/seated-dumbbell-curl.json,
// built by author-seated-dumbbell-curl.js); the forearms are turned to the neutral grip on every key.
const { L, H, C, base, addPron, dg } = require('./families/b8-20');
const { clone } = L;
const b = base('seated-dumbbell-curl');

const m = H.meta({
  id: 'dumbbell-seated-hammer-curl', name: 'Dumbbell Seated Hammer Curl', url: '',
  aliases: ['Seated hammer curl', 'Seated neutral-grip dumbbell curl', 'Bench hammer curl'],
  bodyPart: 'Upper arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis)'], equipment: ['Dumbbell (two)', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*', 'forearm_extensors*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'spinal_extensors*'] },
  notes: { biceps: 'Flexes the elbow; a neutral grip shares the work with brachialis and brachioradialis (Coratella 2023).', forearm_extensors: 'Brachioradialis is most active in the neutral (thumb-up) grip (Marcolin 2018; Coratella 2023).',
    forearm_flexors: 'Hold the dumbbells (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower.', 'About 1.2 s up, 2.4 s down'],
  rx: ['3', '8-12', '1-1-2-0', '2 times a week', 'Add load in small steps; slower lowering.'],
  phases: [['setup', 'Seated, thumbs forward', 0, 0.6, 'natural', 0.15, 'Sit tall on the end of the bench, dumbbells hanging beside it, palms facing in.'],
    ['lift', 'Curl', 0.6, 1.8, 'exhale', 0.85, 'Elbows by the sides, curl both dumbbells up with the thumbs on top.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 1, 'Squeeze with the forearms near vertical, thumbs up.'],
    ['lower', 'Lower', 2.1, 4.5, 'inhale', 0.55, 'Lower slowly until the arms are straight; keep the palms facing in.'],
    ['reset', 'Reset', 4.5, 5.4, 'natural', 0.15, 'Sit tall, arms straight, dumbbells clear of the bench.']],
  mistakes: [['Swinging the trunk', 'Sit tall and keep the elbows by the sides.'], ['Elbows drifting forward', 'Pin the elbows beside the ribs.'], ['Turning the palms up', 'Keep the thumbs up the whole way.'], ['Dropping the dumbbells', 'Take about 2 s on the way down.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Full curl range, about 115-125 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Neutral grip throughout (Coratella 2023)', ['coratella2023']],
    ['Upper arm', 'Elbows stay by the sides (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Lower under control; do not let the elbows snap straight.'], regressions: ['Seated dumbbell curl with lighter dumbbells.'], progressions: ['Standing hammer curl.', 'Slower lowering.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 125], label: 'Elbow about 115 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
const PRON = +(process.env.PRON ?? 86);
const poses = {};
for (const [k, p] of Object.entries(b.poses)) { poses[k] = addPron(clone(p), PRON); for (const s of ['r', 'l']) poses[k].ch[`wrist_${s}`].flex = L.r1(poses[k].ch[`wrist_${s}`].flex * 0.4); }
const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes: clone(b.keyframes), props: clone(b.props) });
const bench = b.props.find((x) => x.kind === 'bench');
const rep = C.loopCheck(ex, { benchBox: { center: bench.center, size: bench.size }, skip: ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'buttock_r', 'buttock_l', 'shank_r', 'shank_l', 'calf_r', 'calf_l'] });
const Wb = L.fk(poses.c0, ex.contacts), Wt = L.fk(poses.squeeze, ex.contacts);
H.kin(ex, {
  'Elbow flexion': [`${dg(C.elbowFlex(Wb, 'r'))} (arms straight)`, `${dg(C.elbowFlex(Wt, 'r'))} at the top`],
  'Forearm rotation': [`${poses.c0.ch.wrist_r.pron}° (thumbs forward)`, `${poses.squeeze.ch.wrist_r.pron}° (thumbs up) at the top`],
  'Upper arm': [`${dg(C.upperArmFromTrunk(Wb, 'r'))} from the trunk line`, `${dg(C.upperArmFromTrunk(Wt, 'r'))} at the top (elbows by the sides)`],
  Tempo: ['Arms straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s reset'],
});
H.finish(ex, m, { pad: 3, extra: rep, fails: rep.body.d < -0.3 || rep.dbFloor < 0 || (rep.bench != null && rep.bench < 0) ? ['dumbbell clearance'] : [] });
