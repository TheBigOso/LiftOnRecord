// Dumbbell Hammer Strict Curl:
// the library's strict (wall) curl done with a neutral grip. Standing with the glutes, upper back and
// head against a wall, the backs of the elbows touching the wall; both arms curl with the thumbs up, elbows staying on
// the wall, short squeeze, slow lower. Bilateral. Body, wall and elbow path are the authored module's
// (src/exercises/dumbbell-strict-curl.json, built by author-dumbbell-strict-curl.js); the forearms are turned to the
// neutral grip on every key, and the dumbbells are checked against the wall.
const { L, H, C, base, addPron, dbScan, dg } = require('./families/b8-20');
const { clone, r1 } = L;
const b = base('dumbbell-strict-curl');

const m = H.meta({
  id: 'dumbbell-hammer-srtict-curl', name: 'Dumbbell Hammer Strict Curl', url: '',
  aliases: ['Dumbbell Hammer Srtict Curl (catalog spelling)', 'Wall hammer curl', 'Strict hammer curl against a wall'],
  bodyPart: 'Upper arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis)'], equipment: ['Dumbbell (two)', 'Wall'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*', 'forearm_extensors*'], synergist: ['forearm_flexors*'], stabilizer: ['post_deltoid*', 'core'] },
  notes: { biceps: 'Flexes the elbow with no swing; the wall removes body English (clinical opinion; Coratella 2023 on grip).', forearm_extensors: 'Brachioradialis is most active in the neutral (thumb-up) grip (Marcolin 2018; Coratella 2023).',
    forearm_flexors: 'Hold the dumbbells (clinical opinion).', post_deltoid: 'Keeps the elbows back on the wall (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower.', 'About 1.2 s up, 2.4 s down'],
  rx: ['3', '8-12', '1-1-2-0', '2 times a week', 'Add load in small steps; slower lowering.'],
  phases: [['setup', 'Back on the wall', 0, 0.6, 'natural', 0.15, 'Stand with glutes, upper back and head on the wall, elbows touching it, palms facing in, elbows slightly bent so the dumbbells clear the wall.'],
    ['lift', 'Curl up', 0.6, 1.8, 'exhale', 0.85, 'Curl both dumbbells up with the thumbs on top; elbows stay on the wall.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 1, 'Squeeze at the top without the elbows leaving the wall.'],
    ['lower', 'Lower slowly', 2.1, 4.5, 'inhale', 0.55, 'Lower slowly until the rear plates nearly reach the wall, thumbs still up.'],
    ['reset', 'Bottom', 4.5, 5.4, 'natural', 0.15, 'Arms almost straight, back still on the wall.']],
  mistakes: [['Elbows coming off the wall', 'Keep the backs of the elbows on the wall all the way up.'], ['Leaning off the wall', 'Glutes, upper back and head stay on it.'], ['Turning the palms up', 'Keep the thumbs up the whole way.'], ['Rushing the lowering', 'Take about 2 s down.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Full curl range, about 115-130 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Neutral grip throughout (Coratella 2023)', ['coratella2023']],
    ['Upper arm', 'Elbows held back on the wall (common coaching)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Lower under control.'], regressions: ['Dumbbell hammer curl (no wall).'], progressions: ['Slower lowering.', 'Pause at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [110, 135], label: 'Elbow about 125 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
const PRON = +(process.env.PRON ?? 88);
const poses = {};
for (const [k, p] of Object.entries(b.poses)) { poses[k] = addPron(clone(p), PRON); for (const s of ['r', 'l']) { const w = poses[k].ch[`wrist_${s}`]; w.dev = r1(Math.min(15, w.flex * 0.5)); w.flex = 0; } }
// The rear plate of a neutral-grip dumbbell would reach the wall with the arm straight: the bottom stops with the
// elbow a little bent (the c1 key of the wall curl), so the plates stay off the wall all the way.
poses.c0 = clone(poses.c1);
const kf = clone(b.keyframes).filter((k) => k.pose !== 'c1');
const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes: kf, props: clone(b.props) });
const wall = b.props.find((x) => x.kind === 'wall'), WX = wall.center[0] + wall.size[0] / 2;
const rep = C.loopCheck(ex, { skip: ['thigh_r', 'thigh_l', 'quad_r', 'quad_l'] }), ds = dbScan(ex, { wallX: WX });
const Wb = L.fk(poses.c0, ex.contacts), Wt = L.fk(poses.squeeze, ex.contacts);
H.kin(ex, {
  'Elbow flexion': [`${dg(C.elbowFlex(Wb, 'r'))} (elbows slightly bent, plates clear of the wall)`, `${dg(C.elbowFlex(Wt, 'r'))} at the top`],
  'Forearm rotation': [`${poses.c0.ch.wrist_r.pron}° (thumbs forward)`, `${poses.squeeze.ch.wrist_r.pron}° (thumbs up) at the top`],
  'Upper arm': ['Elbows on the wall, upper arms a little behind the trunk', 'Unchanged (elbows stay on the wall)'],
  Tempo: ['Arms straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s reset'],
});
H.finish(ex, m, { pad: 3, extra: Object.assign(rep, ds), fails: rep.body.d < -0.3 || rep.dbFloor < 0 || ds.wall < 0 ? ['dumbbell clearance'] : [] });
