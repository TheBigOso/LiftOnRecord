// Machine Ab Coaster Crunch:
// on an ab coaster style machine the athlete kneels on a carriage seat, leaning forward
// with the forearms on arm pads and the hands on the handles, so the upper trunk stays still. Curling the pelvis under
// and drawing the knees up toward the chest drives the carriage up its curved track; then the knees lower back under
// control. Here the curved track is a carriage pad on a lever arm swinging about a pivot fitted to the knees' path (prop
// kind 'lever_machine'); the upper trunk is held fixed in space on the pads (b7-03.js trunkFixedCrunch). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const B7 = require('./families/b7-03');
const ID = 'lever-ab-coaster-crunch';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B7.meta({
  id: ID, name: 'Machine Ab Coaster Crunch', url: B7.gv(ID, 18105), aliases: ['Ab coaster', 'Ab coaster machine crunch', 'Kneeling ab coaster knee raise'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Obliques'], equipment: ['Lever (ab coaster machine)'], difficulty: 'Beginner',
  mechanics: 'Compound (hip flexion with posterior pelvic tilt and lumbar flexion, reverse-crunch pattern)', laterality: 'Bilateral, symmetric',
  muscles: { target: ['core'], synergist: ['hip_flexors*', 'obliques*'], stabilizer: ['lats*', 'triceps*', 'forearm_flexors*', 'serratus*'] },
  notes: { core: 'Rectus abdominis curls the pelvis toward the ribs, the reverse-crunch action that drives the carriage.', hip_flexors: 'Draw the knees up.', obliques: 'Brace the trunk and help the curl.', lats: 'Press the arms into the pads to hold the trunk still.', triceps: 'Steady the elbows on the pads.', forearm_flexors: 'Hold the handles.', serratus: 'Steadies the shoulder blades.' },
  breathing: ['Breathe out as the knees come up, in as they lower.', 'About 1.3 s up, 2 s down'],
  rx: ['3', '10-15', '1.3 s up, brief hold, 2 s down', '2-3 times a week', 'Add plates to the carriage; then slower lowering'],
  phases: [['setup', 'Knees down', 0, 0.6, 'inhale', 0.3, 'Kneel on the carriage, forearms on the pads, hands on the handles, trunk leaning forward.'],
    ['raise', 'Curl up', 0.6, 1.9, 'exhale', 1, 'Curl the pelvis under and draw the knees up toward the chest; the carriage rides up the track.'],
    ['top', 'Squeeze', 1.9, 2.3, 'hold', 1, 'Squeeze the abs with the knees high.'],
    ['lower', 'Lower', 2.3, 4.3, 'inhale', 0.6, 'Let the carriage roll back down under control.'],
    ['reset', 'Reset', 4.3, 4.8, 'natural', 0.3, 'Pause before the next rep.']],
  mistakes: [['Pulling with the arms', 'Keep the arms still on the pads; curl from the abs.'], ['Swinging the carriage up', 'Move smoothly, no momentum.'], ['Letting the carriage crash down', 'Lower over about 2 s.'], ['Shrugging', 'Keep the shoulders down.']],
  kin: [['Hip flexion', 'From about 50 degrees to about 105-120 degrees (common coaching)'], ['Pelvis and low back', 'The posterior pelvic tilt of the reverse crunch raises the abdominal demand (Axler and McGill 1997)', ['axler1997']], ['Upper trunk', 'Still on the arm pads (machine design)'], ['Carriage', 'Rides a curved track up toward the chest (machine design)'], ['Tempo', 'About 1.3 s up and 2 s down (clinical opinion)']],
  sources: ['axler1997', 'escamilla2006'],
  safety: { cautions: ['Low back pain: keep the range small.'], modify: ['No added plates.', 'Smaller range.'], regressions: ['Reverse crunch on the floor.'], progressions: ['Added plates.', 'Hanging knee raise.'] },
  camera: 'side', measure: 'hipFlexion',
});
const R = B7.trunkFixedCrunch(meta, {
  rootY: 110,
  start: { pitch: ENV('PIT', -42), hip: ENV('HA', 50), knee: 95, ankle: -40, spine: [0, 0, 0], neck: -14, head: -8 },
  end: { pitch: ENV('PIT', -42), hip: ENV('HB', 106), knee: 110, ankle: -40, spine: [22, 14, 6], neck: -10, head: -6 },
  follow: { joints: ['knee_r', 'ankle_r'], t: 0.25, off: 7 }, pad: [26, 6, 40], fitX: [-80, 80], fitY: [-140, 60], grip: [26, -24],
});
const { ex, poses, rep, A1, piv, fitW, costs, Wst, Wpk } = R;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const top = poses.top, bot = poses.bottom;
set('Hip flexion', 'setup', d(top.ch.hip_r.flex)); set('Hip flexion', 'peak', d(bot.ch.hip_r.flex));
set('Pelvis and low back', 'setup', 'Neutral'); set('Pelvis and low back', 'peak', `Curled: ${bot.ch.spine_l5.flex + bot.ch.spine_t12.flex}° of lumbar and lower thoracic flexion`);
set('Upper trunk', 'setup', 'Forearms on the pads, hands on the handles'); set('Upper trunk', 'peak', 'Unchanged (fixed in space)');
set('Carriage', 'setup', `Knees on the carriage; arc pivot ${Math.round(piv[0] - Wst.knee_r.p[0])} cm ahead of and ${Math.round(piv[1] - Wst.knee_r.p[1])} cm above the knees`); set('Carriage', 'peak', `Swings ${Math.abs(A1)}°, knees ${Math.round(Wpk.knee_r.p[1] - Wst.knee_r.p[1])} cm higher`);
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down');
console.log(`Machine Ab Coaster Crunch: wrote ${L.write(ex)}\n  piv ${piv} fit ${r1(fitW)} A1 ${A1} costs ${Math.max(...costs)}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
