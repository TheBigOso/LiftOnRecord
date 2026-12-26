// Dumbbell Split Stance Biceps Curl:
// staggered stance, right foot forward flat and the left foot a stride back on the ball of the foot, both knees
// soft, trunk tall, a dumbbell in each hand at the sides. Both dumbbells curl up together (palms turning up), elbows by the
// sides; short squeeze; slow lower and turn back to palms in. The stance is held still. Authored right foot forward (the
// player mirrors). Split stance from the lunge family (as the rear lunge authors); curl arms as the standing curl.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const BL = require('./families/b3-legs');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-split-stance-biceps-curl', name: 'Dumbbell Split Stance Biceps Curl', url: '',
  aliases: ['Staggered-stance dumbbell curl', 'Split-stance dumbbell curl', 'Lunge-stance biceps curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Core (anti-sway)'], equipment: ['Dumbbell (two)'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', laterality: 'Bilateral arms, staggered stance', side: 'right',
  muscles: { target: ['biceps_r', 'biceps_l'], synergist: ['forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'ant_deltoid_r', 'ant_deltoid_l', 'core', 'glute_med_r', 'glute_med_l'] },
  notes: { biceps_r: 'Main elbow flexor and supinator; works hardest with the palms up (Coratella 2023).', biceps_l: 'Main elbow flexor and supinator; works hardest with the palms up (Coratella 2023).', forearm_extensors_r: 'Brachioradialis helps flex the elbow (Marcolin 2018).', forearm_extensors_l: 'Brachioradialis helps flex the elbow (Marcolin 2018).', forearm_flexors_r: 'Grip the handle.', forearm_flexors_l: 'Grip the handle.', ant_deltoid_r: 'Keeps the elbow by the side.', ant_deltoid_l: 'Keeps the elbow by the side.', core: 'The staggered stance stops the trunk swinging the weight (clinical opinion).', glute_med_r: 'Steadies the pelvis on the narrow, staggered base.', glute_med_l: 'Steadies the pelvis on the narrow, staggered base.' },
  breathing: ['Breathe out as you curl up, in as you lower.', 'About 1 s up, short squeeze, about 1.3 s down'],
  rx: ['2-4', '8-12 (swap the front foot each set)', '1-0-2-0', '2 times a week', 'Add reps, then weight; the stance removes the hip swing.'],
  phases: [['setup', 'Split stance, dumbbells at the sides', 0, 0.6, 'natural', 0.15, 'Stagger the feet: right foot forward flat, left foot a stride back on the ball of the foot, knees soft. Dumbbells at your sides, palms in.'],
    ['lift', 'Curl up', 0.6, 1.6, 'exhale', 0.85, 'Breathe out and curl both dumbbells up, palms turning up, elbows by your sides.'],
    ['top', 'Squeeze', 1.6, 1.8, 'hold', 0.95, 'Squeeze the biceps; hips square, trunk still.'],
    ['lower', 'Lower slowly', 1.8, 3.1, 'inhale', 0.5, 'Lower slowly to straight arms, palms turning back in.'],
    ['reset', 'Reset', 3.1, 3.6, 'natural', 0.15, 'Arms long, stance unchanged, repeat.']],
  mistakes: [['Leaning back to swing the weight', 'The staggered stance is there to stop the swing; stay tall.'], ['Back heel dropping and the weight shifting back', 'Keep most of the weight on the front foot, back heel up.'], ['Elbows drifting forward', 'Pin the elbows to your sides.'], ['Rushing the lower', 'Take 1-2 s on the way down.']],
  kin: [['Stance', 'Staggered stance, about a stride long, back heel up (clinical opinion)', []], ['Elbow flexion', 'Nearly straight to about 135 degrees (Marcolin 2018 measured about 120 degrees of range in curls)', ['marcolin2018']], ['Forearm rotation', 'Neutral at the sides, supinated through the curl (Coratella 2023)', ['coratella2023']], ['Tempo', 'About 1 s up and 1-2 s down (clinical opinion)', []]],
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Elbow or shoulder pain: lighten the load and shorten the range.'], modify: ['Shorter stance if balance is hard.'], regressions: ['Standing dumbbell curl.', 'Lighter dumbbells.'], progressions: ['Half-kneeling curl.', 'Slower lowering (3 s).'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Dumbbells arc up to the shoulders' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'kneeFlexion',
});
const F = makeFamily({ toe: 6, half: 9 });
const BACK = +(process.env.BACK ?? -62);
const S = F.split('r', 0, BACK);
const HANG = { out: 10 };
const arms = (p) => { const q = BL.armsHang(p, HANG); delete q.__armCost; return q; };
const base = F.pose(Object.assign(clone(S.at(+(process.env.D ?? 0.05))), { arms }));
const poses = { stand: base, ...X.curlPoses(base) };
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.5, pose: 'stand' }, ...X.curlFrames(0.5, 'stand'), { t: 3.6, pose: 'stand' }];
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [BL.heldProp('r'), BL.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const W0 = F.fk(base), Wt = F.fk(poses.csq);
X.H.kin(ex, { Stance: [`Right foot ${-BACK} cm ahead of the left (ankle centres); front knee ≈${Math.round(F.kneeOf(W0, 'r'))}°, back knee ≈${Math.round(F.kneeOf(W0, 'l'))}°`, 'Unchanged (held)'],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(W0, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`], 'Forearm rotation': [`${base.ch.wrist_r.pron}° (palms in at the sides)`, '0° (palms up at the top)'],
  Tempo: ['Hold 0.5 s', '1 s up, 0.2 s squeeze, 1.3 s down, 0.5 s reset'] });
X.H.finish(ex, m, { pad: 4, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump }, fails: rep.dbFloor < 0 || rep.clear.d < -0.5 ? ['dumbbell through the body or floor'] : rep.jump.v > 6 ? [`jump ${JSON.stringify(rep.jump)}`] : [] });
