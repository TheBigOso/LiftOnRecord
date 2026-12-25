// Dumbbell Seated Double Concentration Curl:
// seated on the end of a flat bench, feet wide and flat, trunk leaning forward from the hips, the backs of BOTH upper arms
// braced against the insides of the thighs. Both forearms curl their dumbbells up together toward the shoulders (palms
// up), short squeeze, slow lower to nearly straight arms. Bilateral.
// Body, bench and the right elbow brace are the authored concentration curl's (src/exercises/dumbbell-concentration-curl.json,
// built by author-dumbbell-concentration-curl.js; its legs and trunk are symmetric); the left arm (and scapula) mirrors
// the right on every key, with the forearms turned partly in so the dumbbells clear each other. The two dumbbells are checked against each other.
const { L, H, C, base, mirrorArm, dbScan, dg } = require('./families/b8-20');
const { clone, r1 } = L;
const b = base('dumbbell-concentration-curl');

const m = H.meta({
  id: 'dumbbell-seated-double-concentration-curl', name: 'Dumbbell Seated Double Concentration Curl', url: '',
  aliases: ['Double concentration curl', 'Two-arm seated concentration curl', 'Seated double-arm concentration curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Dumbbell (two)', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*'], synergist: ['forearm_extensors*'], stabilizer: ['forearm_flexors*', 'core', 'spinal_extensors*'] },
  notes: { biceps: 'The braced upper arm takes the shoulder out, so the biceps does the lift (Oliveira 2009; Marcolin 2018).', forearm_extensors: 'Brachioradialis assists elbow flexion (Marcolin 2018).',
    forearm_flexors: 'Hold the dumbbells (clinical opinion).', spinal_extensors: 'Hold the forward lean with a long spine (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower.', 'About 1.2 s up, 2.4 s down'],
  rx: ['3', '8-12', '1-1-2-0', '2 times a week', 'Add load in small steps; pause at the top.'],
  phases: [['setup', 'Brace both arms', 0, 0.6, 'natural', 0.15, 'Sit on the end of the bench, feet wide, lean forward and brace the backs of both arms against the inner thighs.'],
    ['lift', 'Curl both', 0.6, 1.8, 'exhale', 0.85, 'Curl both dumbbells up toward the shoulders, palms up and angled slightly in so the dumbbells pass each other.'],
    ['top', 'Squeeze', 1.8, 2.3, 'hold', 1, 'Squeeze both biceps without the elbows leaving the thighs.'],
    ['lower', 'Lower', 2.3, 4.7, 'inhale', 0.55, 'Lower both slowly to nearly straight arms.'],
    ['reset', 'Reset', 4.7, 6, 'natural', 0.15, 'Arms hanging, elbows still braced.']],
  mistakes: [['Elbows sliding off the thighs', 'Press the backs of both arms into the inner thighs.'], ['Swinging the trunk up', 'Hold the forward lean; only the forearms move.'], ['One arm leading', 'Curl both dumbbells together.'], ['Dropping into locked elbows', 'Lower slowly and stop just short of straight.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Concentration range, about 120-130 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Supinated to semi-supinated (Coratella 2023 on grip)', ['coratella2023']],
    ['Upper arm', 'Braced against the inner thighs (common coaching)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['coratella2023', 'marcolin2018', 'oliveira2009'],
  safety: { cautions: ['Keep the back long in the forward lean; sit up between sets if the low back tires.'], regressions: ['One-arm concentration curl.'], progressions: ['Heavier dumbbells.', 'Pause at the top.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [110, 130], label: 'Elbows about 120 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
const poses = {};
// Both dumbbells hang between the knees: with the palms fully up their plates would meet, so the forearms are turned
// partly in (the dumbbells angled, inner plates forward) and the upper arms turned slightly out (axial; the elbow stays
// where it is braced), as lifters do when curling two dumbbells between the legs.
const AX = +(process.env.AX ?? -15), PR = +(process.env.PR ?? 50);
for (const [k, p] of Object.entries(b.poses)) { const q = clone(p); q.ch.shoulder_r.axial = r1(q.ch.shoulder_r.axial + AX); q.ch.wrist_r.pron = r1(q.ch.wrist_r.pron + PR); poses[k] = mirrorArm(q, 'r'); }
const props = clone(b.props); props.push({ id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } });
const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes: clone(b.keyframes), props });
const rep = C.loopCheck(ex, { skip: ['upperarm_r', 'biceps_r', 'triceps_r', 'upperarm_l', 'biceps_l', 'triceps_l'] }), ds = dbScan(ex);
const Wb = L.fk(poses.bottom, ex.contacts), Wt = L.fk(poses.squeeze, ex.contacts);
H.kin(ex, {
  'Elbow flexion': [`${dg(C.elbowFlex(Wb, 'r'))} (arms hanging)`, `${dg(C.elbowFlex(Wt, 'r'))} at the top`],
  'Forearm rotation': [`${poses.bottom.ch.wrist_r.pron}°`, `${poses.squeeze.ch.wrist_r.pron}° (palms up, turned slightly in) at the top`],
  'Upper arm': ['Backs of both upper arms on the inner thighs', 'Unchanged'],
  Tempo: ['Arms hanging 0.6 s', '1.2 s up, 0.5 s squeeze, 2.4 s down, 1.3 s reset'],
});
H.finish(ex, m, { pad: 3, extra: Object.assign(rep, ds), fails: rep.body.d < -0.3 || rep.dbFloor < 0 || ds.pair < 0.5 ? ['dumbbell clearance'] : [] });
