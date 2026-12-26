// Cable One Arm Decline Chest Fly:
// lying head-down on a bench set at a 15-degree decline beside a low pulley
// (feet planted on the floor). The right hand holds a D-handle on the cable from the pulley near the floor beside the
// bench at chest level; the left hand rests on the hip. From the hand over the lower chest the arm opens in a wide arc
// with a fixed soft elbow bend until the upper arm is about level with the bench, pause, then hugs back up along the same
// arc. Derived from author-cable-decline-fly.js (same right-arm arc; the left arm rests and the left cable is removed).
// authoredSide 'right' (the player mirrors). Family build/families/b8-32.js (oneArm).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b8-32');
const ID = 'cable-one-arm-decline-chest-fly', BASE = 'cable-decline-fly';
const meta = F.meta({
  id: ID, name: 'Cable One Arm Decline Chest Fly', aliases: ['Single-arm decline cable fly', 'One-arm cable decline fly', 'Unilateral decline cable fly'],
  ref: F.gv(21337, 'cable-one-arm-decline-chest-fly', 'Cable One Arm Decline Chest Fly'),
  bodyPart: 'Chest (lower)', secondary: ['Shoulders (front deltoid)'], equipment: ['Cable machine (one low pulley)', 'D-handle', 'Adjustable bench (set as a decline)'],
  difficulty: 'Intermediate', mechanics: 'Isolation (horizontal adduction of one arm on a decline)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r', 'serratus_r'], stabilizer: ['forearm_flexors_r', 'infraspinatus_r', 'core', 'obliques_r', 'obliques_l'], lengthened: ['pec_r', 'ant_deltoid_r'] },
  notes: { pec_r: 'Prime mover: hugs the arm up and in over the lower chest (horizontal adduction).', ant_deltoid_r: 'Helps bring the arm forward and in.', biceps_r: 'Holds the soft elbow bend.', serratus_r: 'Steadies the shoulder blade.', forearm_flexors_r: 'Grip the handle.', infraspinatus_r: 'Steadies the shoulder in the stretch.', core: 'Keeps the trunk flat on the bench.', obliques_r: 'Stop the trunk rolling toward the cable.', obliques_l: 'Stop the trunk rolling toward the cable.' },
  breathing: ['Breathe in as the arm opens, breathe out as it hugs back up.', 'About 2 s down, short pause, 1.5 s up'],
  rx: ['2-4', '10-15 each side', '2-0.3-1.5-0.5 (open-stretch-up-squeeze, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hand over the lower chest', 'natural', 0.35, 'Lie on the decline bench, feet planted; handle in the right hand over the lower chest, elbow softly bent, left hand on the hip.'],
    ['lower', 'Open the arm', 'inhale', 0.55, 'Breathe in and open the arm out to the side in a wide arc, elbow bend fixed.'],
    ['stretch', 'Stretch', 'hold', 0.6, 'Pause with the upper arm about level with the bench.'],
    ['press', 'Hug back up', 'exhale', 0.95, 'Breathe out and hug the arm back up over the lower chest along the same arc.'],
    ['reset', 'Squeeze', 'natural', 0.5, 'Squeeze the chest for a moment.'],
  ],
  mistakes: [['Turning the fly into a press', 'Keep the elbow bend fixed through the arc.'], ['Rolling toward the cable', 'Keep both shoulder blades on the bench.'], ['Opening below the bench', 'Stop with the upper arm about level with the pad.'], ['Shrugging', 'Keep the shoulder down.']],
  kin: [['Bench angle', 'Slight decline, head lower than the hips (clinical opinion; Rodriguez-Ridao 2020 for bench angle and chest regions)', ['rodriguez2020']], ['Elbow flexion', 'Fixed soft bend of about 20-30 degrees, as in the dumbbell fly protocol of Solstad 2020', ['solstad2020']], ['Arm opening', 'From over the lower chest to about level with the bench (clinical opinion)'], ['Grip', 'Neutral: palm facing in at the top, the ceiling at the bottom (clinical opinion)'], ['Cable', 'One cable from a low pulley beside the bench (clinical opinion)'], ['Knee flexion (feet planted)', 'Feet flat on the floor (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)']],
  sources: ['solstad2020', 'rodriguez2020'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Front-of-shoulder pain in the stretch: open less.', 'Head-down positions are not for everyone (high blood pressure, glaucoma, reflux).'], modify: ['Flat bench.', 'Smaller arc.'], regressions: ['Both arms together.', 'Lighter stack.'], progressions: ['Pause 1 s in the stretch.', 'Slower 3 s opening.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handArc', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Wide arc, elbow fixed' }],
}, BASE);
const { ex } = F.oneArm(ID, BASE, meta);
const rep = F.check(ID, ex);
const set = H.setKin(ex);
set('Cable', 'setup', `Pulley ${ex.props.find((p) => p.attach).anchor[1]} cm high beside the bench on the right`); set('Cable', 'peak', `Cable clear of the body by at least ${rep.line.d} cm`);
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
