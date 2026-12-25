// Machine Ab Swing:
// seated on a seat that hangs from a swinging lever arm, forearms on
// arm pads and the hands on the handles, so the upper trunk stays still. Curling the pelvis under and drawing the knees
// toward the chest swings the seat forward and up on its arc; then the seat swings back down under control. The seat is
// a lever_machine pad on an arm swinging about a pivot fitted to the path of the hips; the upper trunk is held fixed in
// space on the pads (b7-03.js trunkFixedCrunch). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const B7 = require('./families/b7-03');
const ID = 'lever-ab-swing';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B7.meta({
  id: ID, name: 'Machine Ab Swing', url: B7.gv(ID, 16463), aliases: ['Ab swing machine', 'Swing seat crunch', 'Ab swing'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Obliques'], equipment: ['Lever (ab swing machine)'], difficulty: 'Beginner',
  mechanics: 'Compound (hip flexion with posterior pelvic tilt and lumbar flexion, reverse-crunch pattern)', laterality: 'Bilateral, symmetric',
  muscles: { target: ['core'], synergist: ['hip_flexors*', 'obliques*'], stabilizer: ['lats*', 'triceps*', 'forearm_flexors*', 'serratus*'] },
  notes: { core: 'Rectus abdominis curls the pelvis toward the ribs and swings the seat up.', hip_flexors: 'Draw the knees up.', obliques: 'Brace and help the curl.', lats: 'Press the arms into the pads to hold the trunk still.', triceps: 'Steady the elbows on the pads.', forearm_flexors: 'Hold the handles.', serratus: 'Steadies the shoulder blades.' },
  breathing: ['Breathe out as the seat swings up, in as it swings back.', 'About 1.2 s up, 1.8 s down'],
  rx: ['3', '12-15', '1.2 s up, brief hold, 1.8 s down', '2-3 times a week', 'Slower reps; then a longer hold at the top'],
  phases: [['setup', 'Seat down', 0, 0.6, 'inhale', 0.3, 'Sit on the swing seat, forearms on the pads, hands on the handles.'],
    ['raise', 'Swing up', 0.6, 1.8, 'exhale', 1, 'Curl the pelvis under and draw the knees toward the chest; the seat swings forward and up.'],
    ['top', 'Squeeze', 1.8, 2.2, 'hold', 1, 'Squeeze the abs at the top.'],
    ['lower', 'Swing back', 2.2, 4.0, 'inhale', 0.6, 'Let the seat swing back down under control.'],
    ['reset', 'Reset', 4.0, 4.5, 'natural', 0.3, 'Pause before the next rep.']],
  mistakes: [['Using momentum', 'Stop the swing at the bottom before each rep.'], ['Pulling with the arms', 'Keep the arms still on the pads.'], ['Shrugging', 'Keep the shoulders down.'], ['Rushing the return', 'Swing back over about 2 s.']],
  kin: [['Hip flexion', 'From seated to well flexed with the pelvis curled (common coaching)'], ['Pelvis and low back', 'The posterior pelvic tilt of the reverse crunch raises the abdominal demand (Axler and McGill 1997)', ['axler1997']], ['Upper trunk', 'Still on the arm pads (machine design)'], ['Seat', 'Swings on an arc forward and up (machine design)'], ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)']],
  sources: ['axler1997', 'escamilla2006'],
  safety: { cautions: ['Low back pain: keep the range small.'], modify: ['Smaller range.'], regressions: ['Seated knee tuck on a bench.'], progressions: ['Lever ab coaster crunch.', 'Hanging knee raise.'] },
  camera: 'side', measure: 'hipFlexion',
});
const R = B7.trunkFixedCrunch(meta, {
  rootY: 100,
  start: { pitch: ENV('PIT', -14), hip: ENV('HA', 84), knee: 88, ankle: -10, spine: [0, 0, 0], neck: -6, head: -4 },
  end: { pitch: ENV('PIT', -14), hip: ENV('HB', 116), knee: 100, ankle: -20, spine: [20, 12, 4], neck: -4, head: -4 },
  follow: { joints: ['hip_r', 'knee_r'], t: 0.22, off: -9.5 }, pad: [34, 6, 40], fitX: [-60, 60], fitY: [20, 160], grip: [26, -24],
  partSkip: { pad0: /^(hand|thumb|forearm|elbow|upperarm|triceps|biceps)/, pad1: /^(hand|thumb|forearm|elbow|upperarm|triceps|biceps)/, pad2: /^(hand|thumb|forearm)/ },
  skip: /^(hand|thumb|forearm)_|^(glute|buttock|pelvis|thigh|hamstring|quad)/,
});
const { ex, poses, rep, A1, piv, fitW, costs, Wst, Wpk } = R;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const top = poses.top, bot = poses.bottom;
set('Hip flexion', 'setup', d(top.ch.hip_r.flex)); set('Hip flexion', 'peak', d(bot.ch.hip_r.flex));
set('Pelvis and low back', 'setup', 'Neutral'); set('Pelvis and low back', 'peak', `Curled: ${bot.ch.spine_l5.flex + bot.ch.spine_t12.flex}° of lumbar and lower thoracic flexion`);
set('Upper trunk', 'setup', 'Forearms on the pads, hands on the handles'); set('Upper trunk', 'peak', 'Unchanged (fixed in space)');
set('Seat', 'setup', `Swing pivot ${Math.round(piv[1] - Wst.pelvis.p[1])} cm above the hips`); set('Seat', 'peak', `Swings ${Math.abs(A1)}°, hips ${Math.round(Wpk.pelvis.p[1] - Wst.pelvis.p[1])} cm higher`);
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s hold, 1.8 s down');
console.log(`Machine Ab Swing: wrote ${L.write(ex)}\n  piv ${piv} fit ${r1(fitW)} A1 ${A1} costs ${Math.max(...costs)} floor ${rep.floor}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
