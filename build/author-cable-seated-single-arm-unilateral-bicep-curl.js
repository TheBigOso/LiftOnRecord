// Cable Seated Single Arm Unilateral Bicep Curl:
// sitting tall on the end of a flat bench facing a low
// pulley, feet flat (planted leg contacts). The right hand holds a D-handle underhand on the cable from the pulley in line
// with the hand; the left hand rests on the hip. The upper arm is held still a little forward of the trunk while the
// elbow bends from just above the knee to about 135 degrees, then lowers under control. Derived from
// author-cable-seated-curl.js (same right-arm motion; the bar becomes a single D-handle, the pulley moved in line with the
// right hand, the left arm rests). authoredSide 'right' (the player mirrors). Family build/families/b8-32.js (oneArm).
const L = require('./lib');
const { R, r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const F = require('./families/b8-32');
const ID = 'cable-seated-single-arm-unilateral-bicep-curl', BASE = 'cable-seated-curl';
const meta = F.meta({
  id: ID, name: 'Cable Seated Single Arm Unilateral Bicep Curl', aliases: ['Seated one-arm cable curl', 'Seated single-arm low-pulley curl', 'Unilateral seated cable biceps curl'],
  ref: F.gv(21292, 'cable-seated-single-arm-unilateral-bicep-curl', 'Cable Seated Single Arm Unilateral Bicep Curl', 'animated-gifs'),
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Flat bench'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow flexion, one arm)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'forearm_extensors_r', 'core', 'obliques_l'] },
  notes: { biceps_r: 'Prime mover: bends the elbow and keeps the palm turned up (Coratella 2023).', forearm_flexors_r: 'Grip and help bend the elbow.', ant_deltoid_r: 'Holds the upper arm still a little forward.', forearm_extensors_r: 'Keep the wrist straight.', core: 'Keeps the trunk tall on the seat.', obliques_l: 'Stop the trunk leaning toward the working arm.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2.4 s down'],
  rx: ['2-4', '10-15 each side', '1.2-0.3-2.4-0.5 (up-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Handle over the knee', 'natural', 0.3, 'Sit tall on the end of the bench facing the low pulley, feet flat; handle in the right hand, palm up, just above the knee; left hand on the hip.'],
    ['curl', 'Curl up', 'exhale', 0.95, 'Breathe out and curl the handle up, the upper arm still.'],
    ['top', 'Squeeze', 'hold', 1, 'Squeeze the biceps at the top without letting the elbow drift forward.'],
    ['lower', 'Lower under control', 'inhale', 0.55, 'Breathe in and lower slowly to just above the knee.'],
    ['reset', 'Pause', 'natural', 0.3, 'Pause briefly, then repeat.'],
  ],
  mistakes: [['Leaning back to lift', 'Sit tall; the trunk stays still.'], ['Elbow swinging forward', 'Hold the upper arm still.'], ['Wrist curling', 'Keep the wrist straight in line with the forearm.'], ['Dropping the handle', 'Lower under control for 2-3 s.']],
  kin: [['Elbow flexion', 'Full range: mean elbow range was about 117-123 degrees across barbell, EZ-bar and alternating dumbbell curls (Marcolin 2018)', ['marcolin2018']], ['Upper arm', 'Upper arm still, a little forward of the trunk (clinical opinion)'], ['Grip', 'Underhand (supinated); the supinated grip gave the highest biceps activity in the lifting phase (Coratella 2023)', ['coratella2023']], ['Seat', 'Sitting tall, feet flat, knees about 90 degrees (clinical opinion)'], ['Cable', 'Low pulley in front, in line with the working hand (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion); biceps activity was lower while lowering than lifting at the same load (Oliveira 2009)', ['oliveira2009']]],
  sources: ['coratella2023', 'oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Elbow pain at the front: lighten the load and shorten the bottom of the range.'], modify: ['Smaller range at the bottom.'], regressions: ['Lighter stack.', 'Both arms with a bar.'], progressions: ['Pause 1 s at the top.', 'Slower 3 s lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['elbow_r', 'pelvis'], measure: 'trunkFlexion',
  guides: [{ id: 'wristPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Forearm swings up, elbow still' }],
}, BASE);
const { ex } = F.oneArm(ID, BASE, meta, {
  props: (props, base) => {
    const W = L.fk(base.poses[base.keyframes[0].pose], base.contacts), g = EQ.gripPoint(W, 'r', 'handle').p, tw = props.find((p) => p.id === 'tower');
    const z = r1(g[2]); tw.center = [tw.center[0], 0, z]; tw.anchor = [tw.anchor[0], tw.anchor[1], z];
    return [...props, { id: 'handle', kind: 'cable', attachment: 'handle', anchor: tw.anchor.slice(), attach: { joint: 'wrist_r' } }];
  },
});
const rep = F.check(ID, ex);
const set = H.setKin(ex);
set('Grip', 'setup', 'Right palm up on a D-handle; left hand on the hip'); set('Grip', 'peak', 'Unchanged');
const A = ex.props.find((p) => p.attach).anchor;
set('Cable', 'setup', `Pulley ${A[1]} cm high, ${r1(A[0])} cm in front, in line with the right hand`); set('Cable', 'peak', `Cable clear of the body by at least ${rep.line.d} cm`);
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
