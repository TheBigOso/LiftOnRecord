// Dumbbell Seated Zottman Curl: sitting tall on the end of a flat bench, feet
// flat, dumbbells hanging beside the bench. Curl both dumbbells up with the palms up (supinated), turn the palms down at
// the top (pronated), lower slowly with the palms down, and turn the palms back up near the bottom. Bilateral.
// The seated curl path is the authored module's (src/exercises/seated-dumbbell-curl.json, built by
// author-seated-dumbbell-curl.js); the Zottman adds the forearm turn at the top and the pronated lowering.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/b3-curls');
const H = require('./families/b7-15');
const base = require('../src/exercises/seated-dumbbell-curl.json');

const m = H.meta({
  id: 'dumbbell-seated-zottman-curl', name: 'Dumbbell Seated Zottman Curl', url: '',
  aliases: ['Seated Zottman curl', 'Zottman curl on a bench', 'Seated twist curl (palms up, palms down)'],
  bodyPart: 'Upper arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis, wrist extensors)'], equipment: ['Dumbbell (two)', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion with forearm rotation)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*', 'forearm_extensors*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'spinal_extensors*'] },
  notes: { biceps: 'Lifts with the palms up, the grip that gave the highest biceps activity (Coratella 2023).', forearm_extensors: 'Brachioradialis and wrist extensors work through the palms-down lowering, as in reverse curls (Marcolin 2018; Coratella 2023).',
    forearm_flexors: 'Grip the dumbbells through the forearm turns (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower.', 'About 1.2 s up, 0.6 s turn, 2 s down'],
  rx: ['3', '8-12', '1-1-2-0', '2 times a week', 'The palms-down lowering limits the load: progress the lowering time before the weight.'],
  phases: [['setup', 'Seated, palms forward', 0, 0.6, 'natural', 0.15, 'Sit tall on the end of the bench, dumbbells hanging beside it, palms forward.'],
    ['lift', 'Curl palms up', 0.6, 1.8, 'exhale', 0.85, 'Elbows by the sides, curl both dumbbells up with the palms up.'],
    ['turn', 'Turn the palms down', 1.8, 2.4, 'hold', 0.8, 'At the top, turn the palms down.'],
    ['lower', 'Lower palms down', 2.4, 4.3, 'inhale', 0.6, 'Lower slowly with the palms down, wrists straight.'],
    ['reset', 'Turn back, reset', 4.3, 5.4, 'natural', 0.15, 'Near the bottom turn the palms back up; arms straight.']],
  mistakes: [['Swinging the trunk', 'Sit tall and keep the elbows by the sides.'], ['Rushing the palms-down lowering', 'Take about 2 s on the way down.'],
    ['Turning the palms mid-curl', 'Turn only at the top and the bottom.'], ['Wrists bending back on the way down', 'Keep the wrists straight with the knuckles leading.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Full curl range, about 115-125 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Supinated up, pronated down (Coratella 2023 on grip and biceps / brachioradialis share)', ['coratella2023']],
    ['Upper arm', 'Elbows stay by the sides (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Elbow or wrist pain on the palms-down half: lighter dumbbells.'], regressions: ['Seated hammer curl.'], progressions: ['Slower palms-down lowering.', 'Standing Zottman curl.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 125], label: 'Elbow about 115 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});

const TURN = 165; // palms down: the forearm turned this far from the curled, palms-up position
const poses = {};
for (const [k, p] of Object.entries(base.poses)) poses[k] = clone(p);
const pronate = (p, add = TURN) => { const q = clone(p); for (const s of ['r', 'l']) { const w = q.ch[`wrist_${s}`]; w.pron = r1(w.pron + add); w.flex = r1(w.flex * 0.3); } return q; };
for (const k of ['c1', 'c2', 'c3', 'c4', 'c5', 'squeeze']) poses[`${k}P`] = pronate(poses[k]);
poses.turnMid = pronate(poses.squeeze, r1(TURN / 2));
const keyframes = [{ t: 0, pose: 'c0' }, { t: 0.6, pose: 'c0' }, { t: 0.85, pose: 'c1' }, { t: 1.1, pose: 'c2' }, { t: 1.35, pose: 'c3' }, { t: 1.55, pose: 'c4' }, { t: 1.8, pose: 'c5' }, { t: 1.95, pose: 'squeeze' },
  { t: 2.15, pose: 'turnMid' }, { t: 2.4, pose: 'squeezeP' }, { t: 2.8, pose: 'c4P' }, { t: 3.2, pose: 'c3P' }, { t: 3.6, pose: 'c2P' }, { t: 4.0, pose: 'c1P' }, { t: 4.45, pose: 'c1' }, { t: 4.8, pose: 'c0' }, { t: 5.4, pose: 'c0' }];
const ex = H.assemble(m, { contacts: clone(base.contacts), poses, keyframes, props: clone(base.props) });
const bench = base.props.find((x) => x.kind === 'bench');
const rep = C.loopCheck(ex, { benchBox: { center: bench.center, size: bench.size }, skip: ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'buttock_r', 'buttock_l', 'shank_r', 'shank_l', 'calf_r', 'calf_l'] });
const Wb = L.fk(poses.c0, ex.contacts), Wt = L.fk(poses.squeeze, ex.contacts);
H.kin(ex, {
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arms straight)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`],
  'Forearm rotation': [`${poses.c0.ch.wrist_r.pron}° (palms forward) on the way up`, `${poses.squeezeP.ch.wrist_r.pron}° (palms down) from the top all the way down`],
  'Upper arm': [`≈${Math.round(C.upperArmFromTrunk(Wb, 'r'))}° from the trunk line`, `≈${Math.round(C.upperArmFromTrunk(Wt, 'r'))}° at the top (elbows by the sides)`],
  Tempo: ['Arms straight 0.6 s', '1.2 s up, 0.6 s turn at the top, 1.6 s down palms down, 0.45 s turn back, 0.95 s reset'],
});
H.finish(ex, m, { pad: 3, extra: rep, fails: rep.body.d < -0.3 || rep.dbFloor < 0 || (rep.bench != null && rep.bench < 0) ? ['dumbbell clearance'] : [] });
