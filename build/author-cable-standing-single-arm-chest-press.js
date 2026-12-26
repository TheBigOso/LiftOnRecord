// Cable Standing Single Arm Chest Press:
// standing facing away from a cable tower, feet about hip width
// (planted leg contacts), knees soft, a slight forward lean with the trunk braced square. The right hand holds a D-handle
// on the cable from a pulley at about shoulder height behind and to the right, palm down; the left hand rests on the hip.
// From the arm extended in front of the chest the handle comes back beside the chest (elbow back and out), pause, then
// presses forward again without letting the trunk turn toward the cable. Derived from author-cable-standing-chest-press.js
// (same right-arm path; the left arm rests and the left cable is removed). authoredSide 'right' (the player mirrors).
// Family build/families/b8-32.js (oneArm).
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b8-32');
const ID = 'cable-standing-single-arm-chest-press', BASE = 'cable-standing-chest-press';
const meta = F.meta({
  id: ID, name: 'Cable Standing Single Arm Chest Press', aliases: ['Standing one-arm cable chest press', 'Single-arm standing cable press', 'Unilateral standing cable press'],
  ref: F.gv(21519, 'cable-standing-single-arm-chest-press', 'Cable Standing Single Arm Chest Press'),
  bodyPart: 'Chest', secondary: ['Shoulders (front deltoid)', 'Upper arms (triceps)', 'Waist (obliques, anti-rotation)'], equipment: ['Cable machine (one pulley at about shoulder height)', 'D-handle'],
  difficulty: 'Beginner', mechanics: 'Compound (one-arm horizontal press, standing)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'triceps_r'], stabilizer: ['serratus_r', 'core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'glute_med_r', 'glute_med_l'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Prime mover: presses the arm forward and in (Saeterbakken 2012: standing cable presses load the chest less than lying presses but demand more trunk work).', ant_deltoid_r: 'Helps press the arm forward.', triceps_r: 'Straightens the elbow.', serratus_r: 'Pushes the shoulder blade forward at the end of the press.', core: 'Braces the trunk against the one-sided pull.', obliques_r: 'Stop the trunk turning toward the cable.', obliques_l: 'Stop the trunk turning toward the cable.', forearm_flexors_r: 'Grip the handle.', glute_med_r: 'Keep the pelvis square.', glute_med_l: 'Keep the pelvis square.' },
  breathing: ['Breathe in as the handle comes back, breathe out as you press.', 'About 2 s back, short pause, 1.3 s press'],
  rx: ['2-4', '8-12 each side', '2-0.3-1.3-0.5 (back-pause-press-squeeze, seconds)', '1-2 times a week', 'Add reps, then load; then a split stance farther from the tower'],
  phases: [
    ['setup', 'Arm extended', 'natural', 0.35, 'Stand facing away from the tower, feet hip width, knees soft; handle in the right hand, arm extended in front of the chest, left hand on the hip.'],
    ['lower', 'Handle back to the chest', 'inhale', 0.55, 'Breathe in and let the handle come back beside the chest, elbow back and out, trunk square.'],
    ['bottom', 'Pause at the chest', 'hold', 0.6, 'Brief pause with the chest open; do not let the cable turn the shoulders.'],
    ['press', 'Press', 'exhale', 0.95, 'Breathe out and press the handle forward and a little in until the arm is straight.'],
    ['reset', 'Squeeze', 'natural', 0.5, 'Reach the shoulder blade forward slightly, then repeat.'],
  ],
  mistakes: [['Trunk turning toward the cable', 'Brace and keep the hips and shoulders square to the front.'], ['Elbow flaring straight out to the side', 'Keep the elbow about 45-60 degrees from the trunk.'], ['Leaning forward more as you press', 'Hold the same slight lean throughout.'], ['Shrugging', 'Keep the shoulder down away from the ear.']],
  kin: [['Elbow flexion', 'From about 90-110 degrees at the chest to nearly straight (clinical opinion)'], ['Elbow flare', 'About 45-60 degrees from the trunk at the chest (clinical opinion)'], ['Grip', 'Palm down, handle across the body (clinical opinion)'], ['Cable', 'Pulley about shoulder height behind the working side (clinical opinion)'], ['Trunk', 'Square and braced; unilateral standing presses raise trunk muscle demand (Saeterbakken 2012)', ['saeterbakken2012']], ['Tempo', 'About 2 s back and 1.3 s press (clinical opinion)']],
  sources: ['saeterbakken2012', 'saeterbakken2011'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain at the front: shorten the range so the elbow stays in front of the trunk line.'], modify: ['Split stance with the left foot forward for more stability.'], regressions: ['Both arms together.', 'Lighter stack.'], progressions: ['Heavier stack.', 'Narrow stance or a step farther from the tower.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 2.8, to: 4.1, label: 'Press forward' }],
}, BASE);
const { ex } = F.oneArm(ID, BASE, meta);
const rep = F.check(ID, ex);
const set = L.setKin ? L.setKin(ex) : require('./families/hips').setKin(ex);
const A = ex.props.find((p) => p.attach).anchor;
set('Grip', 'setup', 'Right palm down, handle across the body; left hand on the hip'); set('Grip', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${A[1]} cm high, ${-A[0]} cm behind the hips and ${A[2]} cm to the right`); set('Cable', 'peak', `Cable clear of the body by at least ${r1(rep.line.d)} cm`);
F.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
