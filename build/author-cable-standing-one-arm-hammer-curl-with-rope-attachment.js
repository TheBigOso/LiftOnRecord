// Cable Standing One Arm Hammer Curl with Rope Attachment:
// standing tall facing a low pulley, feet about hip width
// (planted leg contacts), knees soft, left hand on the hip. The right fist holds one end of a short triceps rope (single
// rope, gear g3-bars 'rope1': the cable runs to the fist, the tail hangs past the little finger) with a neutral grip, thumb
// forward. The upper arm stays pinned at the side while the elbow bends from nearly straight to about 135 degrees, the
// palm facing in throughout, then lowers under control. Derived from author-cable-one-arm-biceps-curl.js (same shoulder and
// elbow motion; the forearm held in mid-rotation, pron 88 as in author-dumbbell-hammer-curl.js). authoredSide 'right'.
// Family build/families/b8-32.js (oneArm).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b8-32');
const ID = 'cable-standing-one-arm-hammer-curl-with-rope-attachment', BASE = 'cable-one-arm-biceps-curl';
const meta = F.meta({
  id: ID, name: 'Cable Standing One Arm Hammer Curl with Rope Attachment', aliases: ['One-arm cable rope hammer curl', 'Single-arm rope hammer curl', 'Standing unilateral cable hammer curl'],
  ref: F.gv(21220, 'cable-standing-one-arm-hammer-curl-with-rope-attachment', 'Cable Standing One Arm Hammer Curl with Rope Attachment'),
  bodyPart: 'Upper arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis)'], equipment: ['Cable machine (low pulley)', 'Triceps rope (one end held)'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow flexion, neutral grip, one arm)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['biceps_r', 'forearm_flexors_r'], synergist: [], stabilizer: ['ant_deltoid_r', 'forearm_extensors_r', 'core', 'obliques_l'] },
  notes: { biceps_r: 'Bends the elbow; the neutral grip shares the work with the brachialis and brachioradialis (Coratella 2023).', forearm_flexors_r: 'Grip the rope; the brachioradialis (forearm) works hard with the thumb up.', ant_deltoid_r: 'Holds the upper arm at the side.', forearm_extensors_r: 'Keep the wrist straight.', core: 'Keeps the trunk tall.', obliques_l: 'Stop the trunk leaning toward the working arm.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2.4 s down'],
  rx: ['2-4', '10-15 each side', '1.2-0.3-2.4-0.5 (up-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arm straight', 'natural', 0.3, 'Stand facing the low pulley, feet hip width; one end of the rope in the right fist, thumb forward, arm straight; left hand on the hip.'],
    ['curl', 'Curl up', 'exhale', 0.95, 'Breathe out and curl the rope up with the palm facing in, the elbow pinned at the side.'],
    ['top', 'Squeeze', 'hold', 1, 'Squeeze at the top, thumb toward the shoulder.'],
    ['lower', 'Lower under control', 'inhale', 0.55, 'Breathe in and lower slowly until the arm is straight.'],
    ['reset', 'Pause', 'natural', 0.3, 'Pause briefly, then repeat.'],
  ],
  mistakes: [['Turning the palm up', 'Keep the thumb pointing up and forward the whole time.'], ['Swinging the trunk', 'Stand tall, knees soft, and lighten the load.'], ['Elbow drifting forward', 'Keep the upper arm pinned at the side.'], ['Dropping the weight', 'Lower under control for 2-3 s.']],
  kin: [['Elbow flexion', 'Full range: mean elbow range was about 117-123 degrees across barbell, EZ-bar and alternating dumbbell curls (Marcolin 2018)', ['marcolin2018']], ['Upper arm', 'Elbow stays near the side (clinical opinion)'], ['Forearm rotation', 'Neutral (hammer) grip held throughout; grip changes shift the share between the elbow flexors (Coratella 2023)', ['coratella2023']], ['Cable', 'Low pulley in front of the athlete, cable in line with the working hand (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion); biceps activity was lower while lowering than lifting at the same load (Oliveira 2009)', ['oliveira2009']]],
  sources: ['coratella2023', 'oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Elbow pain on the outside: lighten the load.'], modify: ['Smaller range at the bottom.'], regressions: ['Lighter stack.', 'Dumbbell hammer curl.'], progressions: ['Pause 1 s at the top.', 'Slower 3 s lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['elbow_r'], measure: 'kneeFlexion',
  guides: [{ id: 'wristPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Forearm swings up, thumb up' }],
}, BASE);
const { ex } = F.oneArm(ID, BASE, meta, {
  free: null,
  pose: (p) => { p.ch.wrist_r = { pron: 88, flex: 0, dev: 0 }; return p; },
  props: (props) => props.map((pr) => (pr.attach ? Object.assign(pr, { id: 'rope', params: { attachment: 'rope1' } }) : pr)),
});
const rep = F.check(ID, ex);
const set = H.setKin(ex);
set('Forearm rotation', 'setup', 'Neutral grip (palm in, thumb forward), forearm mid-rotation'); set('Forearm rotation', 'peak', 'Unchanged (thumb toward the shoulder at the top)');
F.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
