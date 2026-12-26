// Seated External Shoulder Rotation on Chair:
// sitting tall near the front of a chair, feet flat (planted). Elbows bent 90 degrees and tucked in at the
// sides, forearms pointing forward, thumbs up. Keeping the elbows against the sides, both forearms swing outward (upper arm
// external rotation) as far as is comfortable while the shoulder blades draw back, pause, and return to the front. Only the
// upper arm's axial rotation and the shoulder blades move. Bilateral, no load (a band or light dumbbells progress it).
const L = require('./lib');
const { r1 } = L;
const Y = require('./families/b7-19');

const ID = 'seated-external-shoulder-rotation-on-chair';
const meta = Y.meta({
  id: ID, name: 'Seated External Shoulder Rotation on Chair', aliases: ['Chair shoulder external rotation', 'Seated elbows-in external rotation', 'Seated W rotation'],
  ref: ['', '', 'Seated External Shoulder Rotation on Chair', false],
  bodyPart: 'Back', secondary: ['Shoulders (rotator cuff)'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder external rotation)', plane: 'Transverse',
  muscles: { target: ['infraspinatus*'], synergist: ['post_deltoid*', 'rhomboids_midtrap*'], stabilizer: ['lat_deltoid*', 'serratus*', 'core'], lengthened: [] },
  notes: { infraspinatus: 'Turns the upper arm out (infraspinatus and teres minor).', post_deltoid: 'Helps turn the arm out.', rhomboids_midtrap: 'Draws the shoulder blades back as the forearms open.', lat_deltoid: 'Holds the elbows at the sides.', serratus: 'Steadies the shoulder blades.', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe out as the forearms turn out, breathe in as they return.', 'About 1.5 s out, 1.5 s back'],
  rx: ['2-3', '12-20', '2-1-2-0', '3 times a week', 'Add a light band between the hands or light dumbbells'],
  phases: [
    ['setup', 'Forearms forward', 0, 0.6, 'inhale', 0.2, 'Sit tall near the front of the chair, feet flat. Bend the elbows 90 degrees, tuck them in at the sides, forearms forward, thumbs up.'],
    ['out', 'Rotate out', 0.6, 2.0, 'exhale', 0.85, 'Breathe out and swing both forearms outward, elbows staying against the sides.'],
    ['hold', 'Hold', 2.0, 2.6, 'hold', 1, 'Pause with the shoulder blades drawn back and the chest up.'],
    ['back', 'Return', 2.6, 4.0, 'inhale', 0.45, 'Breathe in and bring the forearms back to the front under control.'],
    ['reset', 'Forearms forward', 4.0, 4.5, 'natural', 0.2, 'Stay tall; repeat.'],
  ],
  mistakes: [['Elbows drifting away from the sides', 'Keep the elbows pinned to the ribs (a rolled towel helps).'], ['Leaning back to fake the range', 'Keep the trunk still; turn only at the shoulders.'], ['Shrugging', 'Shoulders down, neck long.'], ['Wrists bending back', 'Keep the wrists straight and thumbs up.']],
  kin: [['Shoulder external rotation', 'About 45-70 degrees of rotation from forearms forward, elbows at the sides (clinical opinion)', ['reinold2007']], ['Elbow flexion', 'About 90 degrees, held (clinical opinion)'], ['Elbow position', 'Elbows stay at the sides (clinical opinion)'], ['Tempo', 'About 1.5 s out, 0.5 s hold, 1.5 s back (clinical opinion)']],
  sources: ['reinold2007'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Recent shoulder surgery or dislocation: follow your clinician\'s range limits (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Smaller range', 'One arm at a time'], regressions: ['Smaller range'], progressions: ['Light band', 'Light dumbbells', 'Side-lying dumbbell external rotation'] },
  camera: 'front', planted: ['leg_r', 'leg_l'],
});

const ER = +(process.env.ER || 60);
const FWD = { sh: { plane: 8, elev: 10, axial: 4 }, el: 90, wr: { pron: 90 }, sc: { protract: 4, elevate: 0 } };
const OUT = { sh: { plane: 8, elev: 10, axial: 4 - ER }, el: 90, wr: { pron: 90 }, sc: { protract: -12, elevate: 0 } };
Y.seatedArms(meta, {
  arms: { fwd: FWD, mid: Y.lerpArm(FWD, OUT, 0.5), out: OUT, out2: { ...OUT, sh: { ...OUT.sh, axial: OUT.sh.axial - 2 } } },
  seq: [[0, 'fwd'], [0.6, 'fwd'], [1.3, 'mid'], [2.0, 'out'], [2.6, 'out2'], [3.3, 'mid'], [4.0, 'fwd'], [4.5, 'fwd']],
  kin: (set, W) => {
    set('Shoulder external', 'setup', 'Forearms pointing forward (rotation 0°)'); set('Shoulder external', 'peak', `${ER}° of external rotation (forearms turned out)`);
    set('Elbow flexion', 'setup', Y.deg(Y.elbowAng(W('fwd')))); set('Elbow flexion', 'peak', `${Y.deg(Y.elbowAng(W('out')))} (held)`);
    set('Elbow position', 'setup', `Upper arm ${Y.deg(Y.humFromDown(W('fwd')))} from vertical, elbow at the side`); set('Elbow position', 'peak', `Unchanged (${Y.deg(Y.humFromDown(W('out')))})`);
    set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1.4 s out, 0.6 s hold, 1.4 s back');
  },
});
