// Batch 7, package b7-07: metadata for the band and cable modules (build/meta/<id>.json). Run
// `node build/families/b7-07-meta.js [id ...]` to (re)write the meta files; the author scripts fill the measured kinematics
// rows. Uses make() from build/families/b6-10-meta.js (unchanged); cable modules get cable safety and load text, and the
// alternating presses and flyes get an alternating five-phase timeline (setup, right out, right back, left out, left back).
// Literature is cited only from sources already used in the repo.
const fs = require('fs'), path = require('path');
const { make } = require('./b6-10-meta');
const META = path.join(__dirname, '../meta');

const both = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));
const right = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`]));
const left = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_l`]));

const BAND_SAFETY_N = 3;
const CABLE_SAFETY = [
  'Choose a cable load you can control for every rep; the load is user-chosen.',
  'Check that the attachment clip is closed and the pin is fully in the stack before each set.',
  'Return the weight under control; do not let the stack slam down.',
];
const CABLE_LOAD = 'Cable stack load is user-chosen: pick a weight that leaves about 2-3 reps in reserve (RPE 7-8) at the end of each set.';
const ROT_CAUTION = 'Low-back pain with loaded twisting: shorten the range and keep the turn in the upper back and hips (clinical opinion).';

// alternating timeline: setup, right arm out, right arm back, left arm out, left arm back
function alternate(m, s) {
  const durs = s.durs || [0.5, 1.1, 1.6, 1.1, 1.6], ids = ['setup', 'liftR', 'lowerR', 'liftL', 'lowerL'], breath = ['inhale', 'exhale', 'inhale', 'exhale', 'inhale'];
  let t = 0;
  const phases = ids.map((id, i) => { const p = { id, label: s.phases[i][0], start: +t.toFixed(2), end: +(t + durs[i]).toFixed(2), breath: breath[i], cue: `c${i + 1}` }; t += durs[i]; return p; });
  m.timeline.phases = phases; m.timeline.duration = +t.toFixed(2);
  m.exercise.cues.forEach((c, i) => { c.phase = ids[i]; });
  const [p0, r1_, r2, l1, l2] = phases, D = m.timeline.duration;
  const bump = (a, b, lo, hi) => [[a.start, lo], [+((a.start + a.end) / 2).toFixed(2), +(lo + (hi - lo) * 0.6).toFixed(3)], [a.end, hi], [+((b.start + b.end) / 2).toFixed(2), +(lo + (hi - lo) * 0.5).toFixed(3)], [b.end, lo]];
  for (const mu of Object.keys(m.activation)) {
    const base = mu.replace(/_[rl]$/, ''), lv = s.act[mu] || s.act[base];
    const lo = lv[0], hi = lv[1], mid = +(lo + (hi - lo) * 0.55).toFixed(3);
    let c;
    if (/_r$/.test(mu)) c = [[0, lo], [p0.end, lo], ...bump(r1_, r2, lo, hi).slice(1), [D, lo]];
    else if (/_l$/.test(mu)) c = [[0, lo], [p0.end, lo], [l1.start, lo], ...bump(l1, l2, lo, hi).slice(1), [D, lo]];
    else c = [[0, lo], [p0.end, lo], [r1_.end, mid], [r2.end, lo], [l1.end, mid], [l2.end, lo], [D, lo]];
    m.activation[mu] = c.filter((p, i, a) => i === 0 || p[0] > a[i - 1][0]).map(([a, b]) => [+a.toFixed(2), +b.toFixed(3)]);
  }
  m.guides[0].from = r1_.start; m.guides[0].to = r1_.end;
  m.exercise.laterality = 'Bilateral (alternating)'; m.exercise.authoredSide = 'bilateral';
  return m;
}

function mk(s) {
  const m = make(s);
  if (s.cable) {
    const c = m.exercise.safety.cautions; c.splice(0, BAND_SAFETY_N, ...CABLE_SAFETY);
    m.exercise.prescription.load = s.prescription && s.prescription.load ? s.prescription.load : CABLE_LOAD;
  }
  if (s.noBandSafety) m.exercise.safety.cautions.splice(0, BAND_SAFETY_N, ...s.noBandSafety);
  if (s.alt) alternate(m, s);
  if (s.lengthened) m.exercise.muscles.lengthened = s.lengthened;
  return m;
}

const PRESS_ACT = { pec: [0.25, 0.85], ant_deltoid: [0.3, 0.8], triceps: [0.25, 0.75], serratus: [0.2, 0.45], biceps: [0.12, 0.3], forearm_flexors: [0.3, 0.45], infraspinatus: [0.18, 0.35], rhomboids_midtrap: [0.18, 0.32], core: [0.2, 0.35], obliques: [0.15, 0.35] };
const FLY_ACT = { pec: [0.2, 0.85], ant_deltoid: [0.2, 0.6], biceps: [0.15, 0.35], serratus: [0.15, 0.4], forearm_flexors: [0.3, 0.42], infraspinatus: [0.15, 0.3], core: [0.18, 0.3], obliques: [0.12, 0.3] };
const ROW_ACT = { lats: [0.25, 0.75], rhomboids_midtrap: [0.25, 0.85], post_deltoid: [0.2, 0.75], biceps: [0.2, 0.55], forearm_flexors: [0.3, 0.5], infraspinatus: [0.15, 0.4], upper_traps: [0.15, 0.4], core: [0.2, 0.35], spinal_extensors: [0.2, 0.4], lat_deltoid: [0.15, 0.4] };
const ER_ACT = { infraspinatus: [0.2, 0.8], post_deltoid: [0.15, 0.5], rhomboids_midtrap: [0.15, 0.4], lat_deltoid: [0.1, 0.3], forearm_flexors: [0.25, 0.35], forearm_extensors: [0.15, 0.3], upper_traps: [0.12, 0.3], serratus: [0.12, 0.3], core: [0.12, 0.2] };
const ROT_ACT = { obliques: [0.2, 0.85], core: [0.25, 0.7], spinal_extensors: [0.15, 0.4], glute_max: [0.15, 0.45], glute_med: [0.15, 0.4], lat_deltoid: [0.15, 0.4], ant_deltoid: [0.15, 0.45], post_deltoid: [0.15, 0.45], lats: [0.15, 0.4], forearm_flexors: [0.3, 0.45], quads: [0.15, 0.4], rhomboids_midtrap: [0.15, 0.4] };
const PEC_NOTE = 'Main mover: brings the arm forward and across the body (horizontal adduction) and, with the shoulder, presses the hand forward.';
const ER_NOTE = 'Main mover: turns the upper arm out (external rotation) against the band; with the arm at the side or at 90 degrees, infraspinatus activity is high in band and dumbbell external rotation (Reinold 2004).';
const OBL_NOTE = 'Rotate the trunk and resist the cable\'s pull; the obliques are the main trunk rotators (McGill 1998).';
const BAND_KIN = ['Band', 'Elastic resistance can give muscle activity comparable to free weights at a matched effort (Andersen 2010).', ['andersen2010']];
const TEMPO = (txt) => ['Tempo', txt];

const SPECS = [
  /* ---------------- cable core ---------------- */
  {
    id: 'cable-kneeling-side-crunch', name: 'Cable Kneeling Side Crunch', url: '', cable: true, uni: true,
    aliases: ['Kneeling cable oblique crunch', 'Kneeling cable side bend', 'High-pulley kneeling side crunch'],
    bodyPart: 'Waist', secondary: ['Obliques', 'Quadratus lumborum'], equipment: ['Cable machine (high pulley)', 'D-handle attachment', 'Mat'],
    mechanics: 'Isolation (trunk)', plane: 'Frontal', difficulty: 'Intermediate',
    muscles: { target: left('obliques'), synergist: [...left('spinal_extensors'), 'core'], stabilizer: [...right('obliques', 'forearm_flexors', 'lat_deltoid', 'biceps'), ...both('glute_med')] },
    act: { obliques_l: [0.2, 0.85], obliques_r: [0.2, 0.45], spinal_extensors: [0.15, 0.5], core: [0.2, 0.55], forearm_flexors: [0.3, 0.45], lat_deltoid: [0.2, 0.35], biceps: [0.2, 0.35], glute_med: [0.15, 0.3] },
    notes: { obliques_l: 'Main mover: bends the trunk sideways away from the pulley against the cable (McGill 1998).', obliques_r: 'Controls the return and steadies the trunk.', spinal_extensors_l: 'Quadratus lumborum and the lumbar extensors assist the side bend (McGill, Juker and Kropf, QL study).', core: 'Rectus abdominis and the deep wall keep the ribs down.', forearm_flexors_r: 'Grip the handle.', lat_deltoid_r: 'Holds the hand beside the head.', biceps_r: 'Holds the elbow bent.', glute_med_r: 'Keeps the hips square over the knees.', glute_med_l: 'Keeps the hips square over the knees.' },
    breathing: { pattern: 'Breathe out as you bend sideways, breathe in as you come back up.', cadence: 'About 1.2 s down, short squeeze, about 2 s up' },
    prescription: { reps: '10-15 each side', tempo: '2-0-1-1', progression: 'More reps, a longer squeeze, then more weight.' },
    phases: [
      ['Tall kneel', 'Kneel tall on a mat side-on to a high pulley on your right, knees hip width, toes tucked. Hold the D-handle in the right hand beside the right ear, elbow bent; left hand on the left hip.'],
      ['Side crunch', 'Breathe out and bend sideways to the left, ribs toward the left hip, while the hips stay over the knees.'],
      ['Squeeze', 'Short squeeze at the bottom; do not twist.'],
      ['Rise', 'Breathe in and come back up against the cable to upright.'],
      ['Reset', 'Short pause tall, then crunch again; switch sides after the set.'],
    ],
    mistakes: [['Pulling the handle down with the arm', 'Keep the hand fixed beside the ear; move only the trunk.'], ['Twisting or leaning forward', 'Bend straight sideways, chest facing forward.'], ['Hips sliding out to the side', 'Keep the hips stacked over the knees.'], ['Letting the cable yank you upright', 'Come back up slowly.']],
    kin: [['Side bend', 'About 25-35 degrees of trunk lateral flexion (clinical opinion)'], ['Hand', 'Fixed beside the ear (clinical opinion)'], ['Hips', 'Stacked over the knees (clinical opinion)'], ['Cable', 'High pulley on the loaded side: the cable resists the side bend away from it (clinical opinion)'], TEMPO('About 1.2 s down and 2 s up (clinical opinion)')],
    sources: ['mcgill1998', 'mcgill1996ql'],
    safety: { cautions: ['Low-back pain with side bending: smaller range or a side plank instead (clinical opinion).'], modify: ['Knee discomfort: thicker pad under the knees.'], regressions: ['Lighter weight.', 'Standing side bend without load.'], progressions: ['Pause 2 s at the bottom.', 'More weight.'] },
    pathLabel: 'Ribs bend toward the left hip', durs: [0.5, 1.2, 0.4, 1.9, 0.5],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 60, max: 120 } },
  },
  {
    id: 'cable-reverse-woodchop', name: 'Cable Reverse Woodchop', url: '', cable: true, uni: true,
    aliases: ['Cable low-to-high woodchop', 'Cable low-to-high chop', 'Reverse cable chop'],
    bodyPart: 'Waist', secondary: ['Obliques', 'Shoulders', 'Hips'], equipment: ['Cable machine (low pulley)', 'D-handle attachment'],
    mechanics: 'Compound (trunk, hips, shoulders)', plane: 'Multiplanar', difficulty: 'Intermediate',
    muscles: { target: both('obliques'), synergist: ['core', ...both('glute_max', 'ant_deltoid', 'quads')], stabilizer: [...both('lat_deltoid', 'forearm_flexors', 'spinal_extensors', 'glute_med')] },
    act: ROT_ACT,
    notes: { obliques: OBL_NOTE, core: 'Transfers the drive from the legs to the arms and keeps the ribs stacked.', glute_max: 'Extends and turns the hips as you rise.', ant_deltoid: 'Raises the arms up and across.', quads: 'Straighten the knees from the quarter squat.', lat_deltoid: 'Helps lift the arms.', forearm_flexors: 'Grip the handle.', spinal_extensors: 'Hold the back long.', glute_med: 'Steadies the pelvis as the hips turn.' },
    breathing: { pattern: 'Breathe out as you drive up and across, breathe in as you return.', cadence: 'About 1 s up, short pause, about 1.5 s down' },
    prescription: { reps: '8-12 each side', tempo: '2-0-1-1', progression: 'More reps, then more weight; a slower return.' },
    phases: [
      ['Low reach', 'Stand side-on to a low pulley on your right, feet a little wider than the hips. Quarter squat turned toward the pulley, both hands on the D-handle low outside the right knee, arms long.'],
      ['Chop up', 'Breathe out and drive up and across to above the left shoulder as the legs straighten and the hips and ribs turn left together.'],
      ['Top', 'Short pause, arms long above the left shoulder, ribs down.'],
      ['Return', 'Breathe in and lower back down and across to the right knee under control.'],
      ['Reset', 'Short pause low, then chop again; switch sides after the set.'],
    ],
    mistakes: [['Turning only with the arms', 'Turn the hips and ribs together; the arms stay long.'], ['Leaning back at the top', 'Finish tall with the ribs down.'], ['Knees caving in', 'Keep the knees over the toes and pivot on the back foot.'], ['Letting the stack pull you back down', 'Lower slowly.']],
    kin: [['Trunk rotation', 'Pelvis and thorax turn together, about 70-90 degrees in total (clinical opinion)'], ['Hand path', 'Diagonal from outside the right knee to above the left shoulder (clinical opinion)'], ['Knee flexion', 'Quarter squat at the bottom to nearly straight at the top (clinical opinion)'], ['Elbow flexion', 'Arms long throughout (clinical opinion)'], TEMPO('About 1 s up and 1.5 s down (clinical opinion)')],
    sources: ['mcgill1998'],
    safety: { cautions: [ROT_CAUTION], modify: ['Shoulder discomfort overhead: finish at chest height.'], regressions: ['Lighter weight.', 'Half-kneeling chop.'], progressions: ['More weight.', 'Pause at the top.'] },
    pathLabel: 'Hands sweep up and across', durs: [0.6, 1.0, 0.3, 1.5, 0.5],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 30, max: 60 } },
  },
  {
    id: 'cable-rotary-pull', name: 'Cable Rotary Pull', url: '', cable: true, uni: true,
    aliases: ['Cable rotational pull', 'Cable rotational row', 'Standing cable rotation pull'],
    bodyPart: 'Waist', secondary: ['Obliques', 'Upper back'], equipment: ['Cable machine (pulley at chest height)', 'D-handle attachment'],
    mechanics: 'Compound (trunk and shoulders)', plane: 'Transverse', difficulty: 'Intermediate',
    muscles: { target: both('obliques'), synergist: ['core', ...both('rhomboids_midtrap', 'post_deltoid', 'lats', 'glute_max')], stabilizer: [...both('forearm_flexors', 'spinal_extensors', 'glute_med')] },
    act: ROT_ACT,
    notes: { obliques: OBL_NOTE, core: 'Links the hip turn to the pull and holds the ribs stacked.', rhomboids_midtrap: 'Draw the shoulder blades back as the hands pull in.', post_deltoid: 'Pulls the upper arm back.', lats: 'Pull the handle toward the body.', glute_max: 'Turns the pelvis away from the pulley.', forearm_flexors: 'Grip the handle.', spinal_extensors: 'Hold the back tall.', glute_med: 'Steadies the pelvis over the planted feet.' },
    breathing: { pattern: 'Breathe out as you turn and pull, breathe in as you return.', cadence: 'About 1 s pull, short pause, about 1.5 s back' },
    prescription: { reps: '8-12 each side', tempo: '2-0-1-1', progression: 'More reps, then more weight.' },
    phases: [
      ['Reach', 'Stand side-on to a pulley set at chest height on your right, feet a little wider than the hips, knees soft. Turn toward the pulley and hold the D-handle in both hands, arms reaching toward it.'],
      ['Turn and pull', 'Breathe out and turn the hips and ribs to the left as the arms pull the handle across in front of the chest.'],
      ['Hold', 'Short pause turned away, handle in front of the left chest, shoulders down.'],
      ['Return', 'Breathe in and let the cable turn you back toward the pulley under control, arms reaching again.'],
      ['Reset', 'Short pause, then pull again; switch sides after the set.'],
    ],
    mistakes: [['Pulling only with the arms', 'Start the turn from the hips and ribs.'], ['Leaning toward or away from the pulley', 'Stay tall and centred over both feet.'], ['Shrugging', 'Shoulders down and back.'], ['Snapping back', 'Return slowly.']],
    kin: [['Trunk rotation', 'Pelvis and thorax turn together, about 60-80 degrees in total (clinical opinion)'], ['Hand path', 'Horizontal at about chest height (clinical opinion)'], ['Elbow flexion', 'Arms long toward the pulley, bent as the handle comes in (clinical opinion)'], ['Knee flexion', 'Knees soft (clinical opinion)'], TEMPO('About 1 s pull and 1.5 s back (clinical opinion)')],
    sources: ['mcgill1998', 'fenwick2009'],
    safety: { cautions: [ROT_CAUTION], modify: ['Smaller turn if the back complains.'], regressions: ['Lighter weight.', 'Cable Pallof press (no turn).'], progressions: ['More weight.', 'Split stance.'] },
    pathLabel: 'Handle pulled across the chest', durs: [0.5, 1.0, 0.4, 1.5, 0.5],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 5, max: 30 } },
  },
  {
    id: 'cable-split-stance-horizontal-pallof-press', name: 'Cable Split Stance Horizontal Pallof Press', url: '', cable: true, uni: true,
    aliases: ['Split-stance cable Pallof press', 'Staggered-stance anti-rotation press', 'Cable split stance press-out'],
    bodyPart: 'Waist', secondary: ['Obliques', 'Hips'], equipment: ['Cable machine (pulley at chest height)', 'D-handle attachment'],
    mechanics: 'Isometric (trunk anti-rotation)', plane: 'Transverse', difficulty: 'Beginner',
    muscles: { target: [...both('obliques'), 'core'], synergist: [...both('ant_deltoid', 'pec', 'triceps')], stabilizer: [...both('glute_med', 'glute_max', 'spinal_extensors', 'forearm_flexors', 'serratus')] },
    act: { obliques: [0.25, 0.7], core: [0.25, 0.65], ant_deltoid: [0.15, 0.4], pec: [0.12, 0.3], triceps: [0.12, 0.3], glute_med: [0.15, 0.35], glute_max: [0.15, 0.3], spinal_extensors: [0.15, 0.3], forearm_flexors: [0.3, 0.4], serratus: [0.12, 0.3] },
    notes: { obliques: 'Resist the cable\'s turning pull as the arms press out (anti-rotation; McGill 1998).', core: 'Holds the ribs and pelvis square.', ant_deltoid: 'Holds the arms out in front.', pec: 'Presses the handle out.', triceps: 'Straighten the elbows.', glute_med: 'Steady the pelvis on the narrow split stance.', glute_max: 'Steadies the hips.', spinal_extensors: 'Hold the back tall.', forearm_flexors: 'Grip the handle.', serratus: 'Hold the shoulder blades on the ribs at arm\'s length.' },
    breathing: { pattern: 'Breathe out as you press out, breathe steadily in the hold, breathe in as you bring it back.', cadence: 'About 1 s out, 1.5 s hold, 1 s back' },
    prescription: { reps: '8-12 each side', tempo: '1-1.5-1-0.5', progression: 'Longer holds, then more weight.' },
    phases: [
      ['At the chest', 'Stand side-on to a pulley at chest height on your right in a split stance, right foot forward, knees soft. Both hands hold the D-handle against the middle of the chest.'],
      ['Press out', 'Breathe out and press the handle straight out to arm\'s length without letting the trunk turn.'],
      ['Hold', 'Hold square for a breath, hands in line with the breastbone.'],
      ['Return', 'Bring the handle back to the chest under control.'],
      ['Reset', 'Short pause, then press again; switch sides and feet after the set.'],
    ],
    mistakes: [['Turning toward the pulley', 'Keep the hips and shoulders square to the front.'], ['Leaning away from the cable', 'Stay tall and centred.'], ['Hands drifting toward the pulley', 'Press straight out from the breastbone.'], ['Shrugging', 'Shoulders down.']],
    kin: [['Trunk rotation', 'None: pelvis and shoulders stay square (anti-rotation; clinical opinion)'], ['Hand travel', 'Straight out from the chest at chest height (clinical opinion)'], ['Elbow flexion', 'From bent at the chest to nearly straight (clinical opinion)'], ['Stance', 'Split stance narrows the base, so the hips must work harder to stay square (clinical opinion)'], TEMPO('About 1 s out, 1.5 s hold, 1 s back (clinical opinion)')],
    sources: ['mcgill1998'],
    safety: { cautions: ['Low-back pain: keep the hold short and the load light (clinical opinion).'], modify: ['Wider stance for more balance.'], regressions: ['Lighter weight.', 'Feet side by side.'], progressions: ['Longer holds.', 'Half-kneeling version.'] },
    pathLabel: 'Handle presses straight out', durs: [0.6, 1.0, 1.5, 1.0, 0.5],
    checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['pelvis', 'neck_c7'], measure: { name: 'kneeFlexion', min: 5, max: 30 } },
  },
  {
    id: 'cable-bent-over-golf-swing-pull-torso-rotation', name: 'Cable Bent Over Golf Swing Pull Torso Rotation', url: '', cable: true, uni: true,
    aliases: ['Cable golf swing pull', 'Bent-over cable rotation pull', 'Cable golf rotation'],
    bodyPart: 'Waist', secondary: ['Obliques', 'Hips', 'Upper back'], equipment: ['Cable machine (low pulley)', 'D-handle attachment'],
    mechanics: 'Compound (trunk, hips, shoulders)', plane: 'Multiplanar', difficulty: 'Intermediate',
    muscles: { target: both('obliques'), synergist: ['core', ...both('glute_max', 'lats', 'post_deltoid', 'spinal_extensors')], stabilizer: [...both('hamstrings', 'glute_med', 'forearm_flexors', 'rhomboids_midtrap')] },
    act: { ...ROT_ACT, hamstrings: [0.2, 0.4], spinal_extensors: [0.3, 0.55] },
    notes: { obliques: OBL_NOTE, core: 'Holds the hinged spine long while the trunk turns.', glute_max: 'Turns and extends the hips through the swing.', lats: 'Pull the arms across.', post_deltoid: 'Swings the lead arm back and up.', spinal_extensors: 'Hold the bent-over back flat (hip hinge).', hamstrings: 'Hold the hinge.', glute_med: 'Steadies the pelvis.', forearm_flexors: 'Grip the handle.', rhomboids_midtrap: 'Steady the shoulder blades.' },
    breathing: { pattern: 'Breathe out as you swing across, breathe in as you return.', cadence: 'About 1 s swing, short pause, about 1.5 s back' },
    prescription: { reps: '8-12 each side', tempo: '2-0-1-1', progression: 'More reps, then more weight.' },
    phases: [
      ['Address', 'Stand side-on to a low pulley on your right, feet wider than the hips, knees bent and hips hinged so the back is flat and about 45 degrees forward, like a golf address. Both hands on the D-handle low outside the right shin, arms long.'],
      ['Swing pull', 'Breathe out and turn the hips and ribs to the left, swinging the handle across and up to about the left hip, arms long, back flat.'],
      ['Finish', 'Short pause turned away, chest still over the feet.'],
      ['Return', 'Breathe in and let the cable bring you back to the address under control.'],
      ['Reset', 'Short pause, then swing again; switch sides after the set.'],
    ],
    mistakes: [['Rounding the back', 'Keep the hinge: chest proud, back flat.'], ['Standing up during the swing', 'Keep the hips back and the trunk angle the same.'], ['Pulling only with the arms', 'Turn from the hips and ribs.'], ['Snapping back', 'Return slowly.']],
    kin: [['Trunk rotation', 'Pelvis and thorax turn together, about 60-80 degrees in total (clinical opinion)'], ['Trunk angle', 'Hinged about 40-50 degrees forward of vertical throughout (clinical opinion)'], ['Hand path', 'From outside the right shin across and up to the left hip (clinical opinion)'], ['Knee flexion', 'Knees bent as at a golf address (clinical opinion)'], TEMPO('About 1 s swing and 1.5 s back (clinical opinion)')],
    sources: ['mcgill1998', 'fenwick2009'],
    safety: { cautions: [ROT_CAUTION, 'Keep the back flat in the hinge; stop if you cannot (clinical opinion).'], modify: ['Less hinge (more upright) if the back tires.'], regressions: ['Lighter weight.', 'Standing cable rotation.'], progressions: ['More weight.'] },
    pathLabel: 'Hands swing across and up', durs: [0.6, 1.0, 0.3, 1.5, 0.5],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 30, max: 70 } },
  },

  /* ---------------- band presses and flyes ---------------- */
  {
    id: 'band-alternate-low-chest-fly', name: 'Band Alternate Low Chest Fly', url: '', alt: true,
    aliases: ['Alternating band low-to-high fly', 'Band alternating low fly', 'Band single-arm alternating upward fly'],
    bodyPart: 'Chest (upper, clavicular fibres)', secondary: ['Front of the shoulders', 'Biceps (stabiliser)'], equipment: ['Resistance band (two)', 'Rack (band anchor)'],
    mechanics: 'Isolation (shoulder)', plane: 'Multiplanar',
    muscles: { target: both('pec'), synergist: both('ant_deltoid', 'biceps'), stabilizer: [...both('serratus', 'forearm_flexors', 'obliques'), 'core'] },
    act: FLY_ACT,
    notes: { pec: `${PEC_NOTE} The low-to-high path favours the upper (clavicular) fibres (clinical opinion).`, ant_deltoid: 'Raises the arm forward and up.', biceps: 'Holds the slight elbow bend.', serratus: 'Keeps the shoulder blade on the rib cage.', forearm_flexors: 'Grip the band.', obliques: 'Stop the trunk turning as one arm works.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as each arm sweeps up, breathe in as it lowers.', cadence: 'About 1 s up, about 1.5 s down, each arm in turn' },
    prescription: { reps: '8-12 each arm', tempo: '1.5-0-1-0 each arm', progression: 'More reps, a slower lowering, then a stronger band.' },
    phases: [
      ['Arms low', 'Staggered stance, back to a rack with a band looped low round each upright. A band end in each hand, arms low beside the hips, palms forward, elbows slightly bent.'],
      ['Right arm up', 'Breathe out and sweep the right arm forward and up in an arc until the hand is in front of the upper chest, palm up.'],
      ['Right arm down', 'Breathe in and lower it back beside the hip under control.'],
      ['Left arm up', 'Breathe out and sweep the left arm up the same way.'],
      ['Left arm down', 'Breathe in and lower it back; keep alternating.'],
    ],
    mistakes: [['Bending the elbow to press', 'Lock the slight elbow bend; move only at the shoulder.'], ['Trunk twisting with the arm', 'Keep the chest square.'], ['Shrugging at the top', 'Shoulders down.'], ['Swinging the arm up', 'Smooth, controlled arcs.']],
    kin: [['Arm path', 'From beside the hip to in front of the upper chest (clinical opinion)'], ['Elbow flexion', 'Fixed, about 15-25 degrees (clinical opinion)'], ['Stance', 'Staggered stance, trunk still (clinical opinion)'], BAND_KIN, TEMPO('About 1 s up and 1.5 s down each arm (clinical opinion)')],
    sources: ['solstad2020', 'andersen2010'],
    safety: { cautions: ['Shoulder discomfort: smaller range.'], modify: ['Stop the hands at shoulder height.'], regressions: ['Lighter band.', 'Both arms together.'], progressions: ['Stronger band.', 'Pause 1 s at the top.'] },
    pathLabel: 'Right hand sweeps up and in',
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'band-low-alternate-chest-press', name: 'Band Low Alternate Chest Press', url: '', alt: true,
    aliases: ['Band alternating decline chest press', 'Alternating high-to-low band press', 'Band low alternating press'],
    bodyPart: 'Chest (lower, sternal fibres)', secondary: ['Front of the shoulders', 'Triceps'], equipment: ['Resistance band (two)', 'Rack (band anchor)'],
    mechanics: 'Compound (shoulder and elbow)', plane: 'Transverse',
    muscles: { target: both('pec'), synergist: both('ant_deltoid', 'triceps', 'serratus'), stabilizer: [...both('biceps', 'forearm_flexors', 'obliques'), 'core'] },
    act: PRESS_ACT,
    notes: { pec: `${PEC_NOTE} Pressing forward and down favours the lower (sternal) fibres (clinical opinion).`, ant_deltoid: 'Flexes the shoulder as the arm reaches forward.', triceps: 'Straightens the elbow.', serratus: 'Carries the shoulder blade forward at the end of the press.', biceps: 'Controls the return.', forearm_flexors: 'Grip the band.', obliques: 'Stop the trunk turning as one arm presses.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as each arm presses, breathe in as it returns.', cadence: 'About 1 s press, about 1.5 s back, each arm in turn' },
    prescription: { reps: '8-12 each arm', tempo: '1.5-0-1-0 each arm', progression: 'More reps, then a stronger band.' },
    phases: [
      ['Hands at chest', 'Staggered stance, back to a rack with a band looped round each upright above shoulder height. A band end in each hand beside the chest, elbows back and out, palms down.'],
      ['Right press', 'Breathe out and press the right hand forward and down to nearly straight.'],
      ['Right back', 'Breathe in and bring it back beside the chest.'],
      ['Left press', 'Breathe out and press the left hand forward and down.'],
      ['Left back', 'Breathe in and bring it back; keep alternating.'],
    ],
    mistakes: [['Trunk turning with the pressing arm', 'Keep the chest square; the obliques hold it.'], ['Locking the elbow hard', 'Stop just short of lockout.'], ['Flaring the elbow straight out', 'Elbow about 45 degrees from the side.'], ['Letting the band snap back', 'Return slowly.']],
    kin: [['Press angle', 'Forward and about 15-25 degrees down (clinical opinion)'], ['Elbow flexion', 'From about 90-100 degrees at the chest to nearly straight (clinical opinion)'], ['Stance', 'Staggered stance, trunk still (clinical opinion)'], BAND_KIN, TEMPO('About 1 s press and 1.5 s back each arm (clinical opinion)')],
    sources: ['andersen2010', 'calatayud2015'],
    safety: { cautions: ['Shoulder discomfort: keep the elbows nearer the sides.'], modify: ['Shorter range at the chest.'], regressions: ['Lighter band.', 'Both arms together.'], progressions: ['Stronger band.', 'Pause 1 s at full reach.'] },
    pathLabel: 'Right hand presses forward and down',
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'band-standing-alternate-chest-press', name: 'Band Standing Alternate Chest Press', url: '', alt: true,
    aliases: ['Alternating band chest press', 'Standing band alternating press', 'Band alternating punch press'],
    bodyPart: 'Chest', secondary: ['Front of the shoulders', 'Triceps'], equipment: ['Resistance band (two)', 'Rack (band anchor)'],
    mechanics: 'Compound (shoulder and elbow)', plane: 'Transverse',
    muscles: { target: both('pec'), synergist: both('ant_deltoid', 'triceps', 'serratus'), stabilizer: [...both('biceps', 'forearm_flexors', 'obliques'), 'core'] },
    act: PRESS_ACT,
    notes: { pec: PEC_NOTE, ant_deltoid: 'Flexes the shoulder as the arm reaches forward.', triceps: 'Straightens the elbow.', serratus: 'Carries the shoulder blade forward at the end of the press.', biceps: 'Controls the return.', forearm_flexors: 'Grip the band.', obliques: 'Stop the trunk turning as one arm presses.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as each arm presses, breathe in as it returns.', cadence: 'About 1 s press, about 1.5 s back, each arm in turn' },
    prescription: { reps: '8-12 each arm', tempo: '1.5-0-1-0 each arm', progression: 'More reps, then a stronger band.' },
    phases: [
      ['Hands at chest', 'Staggered stance, back to a rack with a band looped round each upright at shoulder height. A band end in each hand beside the chest, elbows back and out, palms down.'],
      ['Right press', 'Breathe out and press the right hand straight forward at chest height to nearly straight.'],
      ['Right back', 'Breathe in and bring it back beside the chest.'],
      ['Left press', 'Breathe out and press the left hand straight forward.'],
      ['Left back', 'Breathe in and bring it back; keep alternating.'],
    ],
    mistakes: [['Trunk turning with the pressing arm', 'Keep the chest square.'], ['Locking the elbow hard', 'Stop just short of lockout.'], ['Shrugging', 'Shoulders down.'], ['Letting the band snap back', 'Return slowly.']],
    kin: [['Press angle', 'Straight forward at about chest height (clinical opinion)'], ['Elbow flexion', 'From about 90-100 degrees at the chest to nearly straight (clinical opinion)'], ['Stance', 'Staggered stance, trunk still (clinical opinion)'], BAND_KIN, TEMPO('About 1 s press and 1.5 s back each arm (clinical opinion)')],
    sources: ['andersen2010', 'calatayud2015'],
    safety: { cautions: ['Shoulder discomfort: keep the elbows nearer the sides.'], modify: ['Shorter range at the chest.'], regressions: ['Lighter band.', 'Both arms together.'], progressions: ['Stronger band.', 'Faster, punch-like presses once the form is solid.'] },
    pathLabel: 'Right hand presses straight forward',
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'band-low-chest-fly', name: 'Band Low Chest Fly', url: '',
    aliases: ['Band low-to-high fly', 'Band upward chest fly', 'Standing band low fly'],
    bodyPart: 'Chest (upper, clavicular fibres)', secondary: ['Front of the shoulders', 'Biceps (stabiliser)'], equipment: ['Resistance band (two)', 'Rack (band anchor)'],
    mechanics: 'Isolation (shoulder)', plane: 'Multiplanar',
    muscles: { target: both('pec'), synergist: both('ant_deltoid', 'biceps'), stabilizer: [...both('serratus', 'forearm_flexors'), 'core'] },
    lengthened: both('pec'),
    act: FLY_ACT,
    notes: { pec: `${PEC_NOTE} The low-to-high path favours the upper (clavicular) fibres (clinical opinion); flyes gave pectoral activity similar to the bench press (Solstad 2020).`, ant_deltoid: 'Raises the arms forward and up.', biceps: 'Holds the slight elbow bend.', serratus: 'Keeps the shoulder blades on the rib cage.', forearm_flexors: 'Grip the band.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as the arms sweep up and together, breathe in as they lower.', cadence: 'About 1 s up, short squeeze, about 2 s down' },
    prescription: { tempo: '2-0-1-1', progression: 'More reps, a slower lowering, then a stronger band.' },
    phases: [
      ['Arms low', 'Staggered stance, back to a rack with a band looped low round each upright. A band end in each hand, arms low beside the hips, palms forward, elbows slightly bent.'],
      ['Sweep up', 'Breathe out and sweep both arms forward and up in an arc until the hands meet in front of the upper chest, palms up.'],
      ['Squeeze', 'Hands together, shoulders down; squeeze the chest.'],
      ['Lower', 'Breathe in and lower the arms back beside the hips under control.'],
      ['Reset', 'Short pause, then sweep again.'],
    ],
    mistakes: [['Bending the elbows to press', 'Lock the slight elbow bend.'], ['Shrugging at the top', 'Shoulders down.'], ['Leaning back', 'Weight over the front foot, ribs down.'], ['Letting the band snap the arms back', 'Lower slowly.']],
    kin: [['Arm path', 'From beside the hips to the hands together in front of the upper chest (clinical opinion)'], ['Elbow flexion', 'Fixed, about 15-25 degrees (clinical opinion)'], ['Stance', 'Staggered stance, trunk still (clinical opinion)'], ['Band', 'Anchored low behind: tension is highest with the hands up and together; dumbbell flyes and the bench press give similar pectoral activity (Solstad 2020); elastic resistance can match free weights (Andersen 2010).', ['solstad2020', 'andersen2010']], TEMPO('About 1 s up and 2 s down (clinical opinion)')],
    sources: ['solstad2020', 'andersen2010'],
    safety: { cautions: ['Shoulder discomfort: smaller range.'], modify: ['Stop the hands at shoulder height.'], regressions: ['Lighter band.', 'One arm at a time.'], progressions: ['Stronger band.', 'Pause 2 s at the top.', 'Cable low fly.'] },
    pathLabel: 'Hands sweep up and together', guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [10, 30], label: 'Elbows slightly bent, fixed' }],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'band-cross-body-one-arm-chest-press', name: 'Band Cross Body One Arm Chest Press', url: '', uni: true,
    aliases: ['Band single-arm cross-body press', 'One-arm band crossover press', 'Band across-body chest press'],
    bodyPart: 'Chest', secondary: ['Front of the shoulder', 'Triceps'], equipment: ['Resistance band', 'Rack (band anchor)'],
    mechanics: 'Compound (shoulder and elbow)', plane: 'Transverse',
    muscles: { target: right('pec'), synergist: right('ant_deltoid', 'triceps', 'serratus'), stabilizer: [...right('biceps', 'forearm_flexors'), ...both('obliques'), 'core'] },
    act: PRESS_ACT,
    notes: { pec_r: `${PEC_NOTE} Finishing across the midline adds horizontal adduction (clinical opinion).`, ant_deltoid_r: 'Flexes and adducts the shoulder.', triceps_r: 'Straightens the elbow.', serratus_r: 'Carries the shoulder blade forward and around.', biceps_r: 'Controls the return.', forearm_flexors_r: 'Grip the band.', obliques_r: 'Stop the trunk turning with the press.', obliques_l: 'Stop the trunk turning with the press.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as you press across, breathe in as you return.', cadence: 'About 1.1 s press, short hold, about 1.8 s back' },
    prescription: { reps: '10-15 each arm', tempo: '2-0-1-1', progression: 'More reps, then a stronger band.' },
    phases: [
      ['Hand at chest', 'Staggered stance, back to a rack with a band looped round the right upright at shoulder height. Right hand holds the band beside the right chest, elbow back; left hand on the hip.'],
      ['Press across', 'Breathe out and press the right hand forward and across until it is in front of the left side of the chest, arm nearly straight.'],
      ['Squeeze', 'Short squeeze; chest stays square.'],
      ['Return', 'Breathe in and bring the hand back beside the right chest under control.'],
      ['Reset', 'Short pause, then press again; switch arms after the set.'],
    ],
    mistakes: [['Turning the trunk to reach across', 'Keep the hips and shoulders square.'], ['Shrugging', 'Shoulder down, away from the ear.'], ['Locking the elbow hard', 'Stop just short of lockout.'], ['Letting the band snap back', 'Return slowly.']],
    kin: [['Press angle', 'Forward and across the midline at chest height (clinical opinion)'], ['Elbow flexion', 'From about 90-100 degrees to nearly straight (clinical opinion)'], ['Stance', 'Staggered stance, trunk still (clinical opinion)'], BAND_KIN, TEMPO('About 1 s press and 2 s back (clinical opinion)')],
    sources: ['andersen2010'],
    safety: { cautions: ['Shoulder discomfort: finish in front of the breastbone instead of across.'], modify: ['Shorter range.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Pause 1 s across.'] },
    pathLabel: 'Right hand presses forward and across',
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'resistance-band-lateral-hit', name: 'Resistance Band Lateral Hit', url: '', uni: true,
    aliases: ['Band hook punch', 'Resistance band lateral strike', 'Band horizontal hook'],
    bodyPart: 'Chest', secondary: ['Front of the shoulder', 'Obliques'], equipment: ['Resistance band', 'Rack (band anchor)'],
    mechanics: 'Compound (shoulder and trunk)', plane: 'Transverse', difficulty: 'Intermediate',
    muscles: { target: right('pec'), synergist: [...right('ant_deltoid', 'serratus'), ...both('obliques')], stabilizer: [...right('biceps', 'forearm_flexors', 'lat_deltoid'), 'core', ...both('glute_med')] },
    act: { pec: [0.2, 0.85], ant_deltoid: [0.2, 0.7], serratus: [0.15, 0.45], obliques: [0.2, 0.6], biceps: [0.15, 0.35], forearm_flexors: [0.3, 0.4], lat_deltoid: [0.2, 0.4], core: [0.2, 0.4], glute_med: [0.15, 0.3] },
    notes: { pec_r: 'Main mover: swings the bent arm across the body (horizontal adduction), like a hook punch.', ant_deltoid_r: 'Assists the horizontal swing.', serratus_r: 'Drives the shoulder blade around the ribs.', obliques_r: 'Turn the trunk into the hit.', obliques_l: 'Turn the trunk into the hit.', biceps_r: 'Holds the elbow bend.', forearm_flexors_r: 'Grip the band.', lat_deltoid_r: 'Holds the arm up at shoulder height.', core: 'Links the hip turn to the arm.', glute_med_r: 'Steadies the pelvis as it turns.', glute_med_l: 'Steadies the pelvis as it turns.' },
    breathing: { pattern: 'Breathe out sharply on the hit, breathe in as the arm returns.', cadence: 'About 0.8 s hit, short hold, about 1.6 s back' },
    prescription: { reps: '10-15 each side', tempo: '2-0-1-1', progression: 'More reps, then a stronger band; then faster hits once the form is solid.' },
    phases: [
      ['Guard', 'Staggered stance, left foot forward, side-on to a rack standing out to your right, a band looped round its near upright a little above head height. Right hand holds the band, arm out to the side at shoulder height, elbow bent about 90 degrees; left hand on the hip.'],
      ['Hit', 'Breathe out and swing the bent arm forward and across like a hook punch, turning the ribs to the left, until the fist is in front of the left shoulder.'],
      ['Hold', 'Short hold; elbow stays at shoulder height.'],
      ['Return', 'Breathe in and let the band draw the arm back out to the side under control.'],
      ['Reset', 'Short pause, then hit again; switch sides after the set.'],
    ],
    mistakes: [['Straightening the arm', 'Keep the elbow bent about 90 degrees: it is a hook, not a press.'], ['Dropping the elbow', 'Elbow at shoulder height.'], ['Over-rotating the back', 'A moderate turn of the ribs; hips steady.'], ['Letting the band yank the arm back', 'Return slowly; stop with the arm in line with the body.']],
    kin: [['Arm swing', 'Bent arm swings from beside the body to across the front (clinical opinion)'], ['Elbow flexion', 'Fixed, about 80-100 degrees (clinical opinion)'], ['Trunk rotation', 'Moderate turn of the ribs toward the hit (clinical opinion)'], BAND_KIN, TEMPO('About 0.8 s hit and 1.6 s back (clinical opinion)')],
    sources: ['andersen2010'],
    safety: { cautions: ['Do not let the band pull the arm back behind the body (clinical opinion).'], modify: ['Smaller swing if the shoulder complains.'], regressions: ['Lighter band.', 'Slow tempo.'], progressions: ['Stronger band.', 'Faster hits.'] },
    pathLabel: 'Fist swings across', durs: [0.5, 0.8, 0.3, 1.6, 0.4],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'resistance-band-overhead-hit', name: 'Resistance Band Overhead Hit', url: '', uni: true,
    aliases: ['Band overhead strike', 'Resistance band overhead throw', 'Band overhand hit'],
    bodyPart: 'Chest', secondary: ['Lats', 'Front of the shoulder', 'Triceps', 'Abdominals'], equipment: ['Resistance band', 'Rack (band anchor)'],
    mechanics: 'Compound (shoulder, elbow, trunk)', plane: 'Sagittal', difficulty: 'Intermediate',
    muscles: { target: right('pec'), synergist: [...right('lats', 'triceps', 'ant_deltoid'), 'core'], stabilizer: [...right('serratus', 'forearm_flexors'), ...both('obliques', 'glute_med')] },
    act: { pec: [0.2, 0.85], lats: [0.2, 0.7], triceps: [0.15, 0.6], ant_deltoid: [0.15, 0.45], core: [0.2, 0.6], serratus: [0.15, 0.45], forearm_flexors: [0.3, 0.45], obliques: [0.2, 0.5], glute_med: [0.12, 0.25] },
    notes: { pec_r: 'Main mover: drives the raised arm forward and down (sternal fibres and shoulder extension from overhead).', lats_r: 'Pull the arm down from overhead.', triceps_r: 'Straightens the elbow through the hit.', ant_deltoid_r: 'Guides the arm forward from overhead.', core: 'Rectus abdominis flexes the trunk a little into the hit.', serratus_r: 'Steadies the shoulder blade overhead.', forearm_flexors_r: 'Grip the band.', obliques_r: 'Help the trunk follow the arm.', obliques_l: 'Help the trunk follow the arm.', glute_med_r: 'Steadies the pelvis.', glute_med_l: 'Steadies the pelvis.' },
    breathing: { pattern: 'Breathe out sharply on the hit, breathe in as the arm returns overhead.', cadence: 'About 0.9 s hit, short hold, about 1.7 s back' },
    prescription: { reps: '10-15 each side', tempo: '2-0-1-1', progression: 'More reps, then a stronger band; then faster hits once the form is solid.' },
    phases: [
      ['Cocked', 'Staggered stance, left foot forward, back to a rack with a band looped high round the right upright. Right hand holds the band above and behind the head, elbow bent and pointing up; left hand on the hip.'],
      ['Hit', 'Breathe out and drive the arm forward and down like an overhand strike, straightening the elbow and letting the trunk lean in a little, until the hand is in front of the hip.'],
      ['Hold', 'Short hold, arm long, ribs down.'],
      ['Return', 'Breathe in and let the band draw the arm back up overhead under control.'],
      ['Reset', 'Short pause cocked, then hit again; switch sides after the set.'],
    ],
    mistakes: [['Arching the low back at the top', 'Ribs down, glutes on.'], ['Throwing from the elbow only', 'Lead with the upper arm, then straighten the elbow.'], ['Shrugging', 'Shoulder down as the arm comes over.'], ['Letting the band snap the arm back', 'Return slowly.']],
    kin: [['Arm path', 'From overhead and behind the head to in front of the hip (clinical opinion)'], ['Elbow flexion', 'Bent overhead, nearly straight at the finish (clinical opinion)'], ['Trunk', 'Leans a little forward into the hit (clinical opinion)'], BAND_KIN, TEMPO('About 0.9 s hit and 1.7 s back (clinical opinion)')],
    sources: ['andersen2010'],
    safety: { cautions: ['Shoulder pain overhead: shorten the range at the top (clinical opinion).'], modify: ['Start from the arm in front of the face instead of behind the head.'], regressions: ['Lighter band.', 'Slow tempo.'], progressions: ['Stronger band.', 'Faster hits.'] },
    pathLabel: 'Hand drives forward and down', durs: [0.5, 0.9, 0.3, 1.7, 0.4],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },

  /* ---------------- band rows, retraction, external rotation ---------------- */
  {
    id: 'band-straight-back-seated-row', name: 'Band Straight Back Seated Row', url: '',
    aliases: ['Seated band row', 'Long-sit band row', 'Band seated row (feet anchor)'],
    bodyPart: 'Back', secondary: ['Rear shoulders', 'Biceps'], equipment: ['Resistance band (two)', 'Mat'],
    mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal',
    muscles: { target: [...both('lats', 'rhomboids_midtrap')], synergist: both('post_deltoid', 'biceps'), stabilizer: [...both('forearm_flexors', 'spinal_extensors', 'infraspinatus', 'upper_traps', 'hamstrings'), 'core'] },
    act: { ...ROW_ACT, hamstrings: [0.15, 0.25] },
    notes: { lats: 'Pull the upper arms back and down to the sides.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the end of the row.', post_deltoid: 'Pulls the upper arm back.', biceps: 'Bends the elbow.', forearm_flexors: 'Grip the band.', spinal_extensors: 'Hold the back straight and tall against the band\'s pull (Fenwick 2009 measured trunk demand in rows).', infraspinatus: 'Steadies the shoulder.', upper_traps: 'Steady the shoulder girdle.', hamstrings: 'Lengthened by the long sit; allow the upright pelvis.', core: 'Holds the trunk still.' },
    breathing: { pattern: 'Breathe out as you row, breathe in as the arms reach forward.', cadence: 'About 1.1 s row, short squeeze, about 1.8 s back' },
    prescription: { tempo: '2-0-1-1', progression: 'More reps, a longer squeeze, then a stronger band.' },
    phases: [
      ['Arms forward', 'Sit tall on a mat, legs straight, knees soft. A band looped round each foot; hold a band end in each hand, arms reaching forward, palms facing in, back straight.'],
      ['Row', 'Breathe out and pull the elbows back close to the sides until the hands reach the waist, squeezing the shoulder blades together; the back stays straight.'],
      ['Squeeze', 'Short squeeze, chest up.'],
      ['Reach', 'Breathe in and let the arms reach forward under control, back still straight.'],
      ['Reset', 'Short pause, then row again.'],
    ],
    mistakes: [['Rounding the back or rocking', 'Sit tall; only the arms move.'], ['Shrugging', 'Shoulders down.'], ['Elbows flaring', 'Elbows close to the sides.'], ['Letting the band snap the arms forward', 'Return slowly.']],
    kin: [['Elbow flexion', 'From nearly straight to about 90-110 degrees at the waist (clinical opinion)'], ['Trunk', 'Upright and straight throughout (clinical opinion)'], ['Shoulder blades', 'Retracted at the end of the row (clinical opinion)'], ['Band', 'Looped round the feet; elastic resistance can give muscle activity comparable to free weights at a matched effort (Andersen 2010).', ['andersen2010']], TEMPO('About 1 s row and 2 s back (clinical opinion)')],
    sources: ['fenwick2009', 'andersen2010'],
    safety: { cautions: ['Tight hamstrings: bend the knees a little or sit on a folded towel to keep the back straight (clinical opinion).'], modify: ['Knees bent if the back rounds.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Pause 2 s at the waist.'] },
    pathLabel: 'Hands row to the waist', guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [10, 110], label: 'Elbow bends to about 90-110 degrees' }],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 70, max: 110 } },
  },
  {
    id: 'resistance-band-seated-wide-row', name: 'Resistance Band Seated Wide Row', url: '',
    aliases: ['Seated band wide-grip row', 'Band seated high row (elbows out)', 'Seated band rear-delt row'],
    bodyPart: 'Back', secondary: ['Rear shoulders', 'Upper back'], equipment: ['Resistance band (two)', 'Rack (band anchor)', 'Flat bench'],
    mechanics: 'Compound (shoulder and elbow)', plane: 'Transverse',
    muscles: { target: both('rhomboids_midtrap', 'post_deltoid'), synergist: both('lats', 'biceps', 'infraspinatus'), stabilizer: [...both('forearm_flexors', 'upper_traps', 'spinal_extensors', 'lat_deltoid'), 'core'] },
    act: { ...ROW_ACT, rhomboids_midtrap: [0.25, 0.85], post_deltoid: [0.25, 0.85], lats: [0.2, 0.55] },
    notes: { rhomboids_midtrap: 'Pull the shoulder blades together as the elbows go back.', post_deltoid: 'Main mover with the elbows out: pulls the upper arm back in the horizontal plane.', lats: 'Assist the pull.', biceps: 'Bends the elbow.', infraspinatus: 'Turns the upper arm out a little and steadies the shoulder.', forearm_flexors: 'Grip the band.', upper_traps: 'Steady the shoulder girdle.', spinal_extensors: 'Hold the trunk tall.', lat_deltoid: 'Holds the arms up at about shoulder height.', core: 'Holds the trunk still.' },
    breathing: { pattern: 'Breathe out as you row, breathe in as the arms reach forward.', cadence: 'About 1.1 s row, short squeeze, about 1.8 s back' },
    prescription: { tempo: '2-0-1-1', progression: 'More reps, a longer squeeze, then a stronger band.' },
    phases: [
      ['Arms forward', 'Sit tall on the end of a bench facing a rack, a band looped round each upright at about chest height. A band end in each hand, arms reaching forward, palms down.'],
      ['Wide row', 'Breathe out and pull the elbows back and out, upper arms about level with the shoulders, until the hands are beside the chest; squeeze the shoulder blades together.'],
      ['Squeeze', 'Short squeeze, chest up, shoulders down.'],
      ['Reach', 'Breathe in and let the arms reach forward under control.'],
      ['Reset', 'Short pause, then row again.'],
    ],
    mistakes: [['Leaning back to finish the row', 'Sit tall; only the arms move.'], ['Shrugging', 'Shoulders down.'], ['Elbows dropping to the sides', 'Keep the upper arms about level with the shoulders.'], ['Letting the band snap back', 'Return slowly.']],
    kin: [['Elbow flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)'], ['Upper arm', 'About 70-90 degrees out from the trunk throughout (clinical opinion)'], ['Shoulder blades', 'Retracted at the end of the row (clinical opinion)'], BAND_KIN, TEMPO('About 1 s row and 2 s back (clinical opinion)')],
    sources: ['fenwick2009', 'andersen2010'],
    safety: { cautions: ['Shoulder discomfort: lower the elbows a little.'], modify: ['Elbows at 45 degrees instead of shoulder height.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Pause 2 s at the chest.'] },
    pathLabel: 'Hands row back, elbows out',
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 70, max: 110 } },
  },
  {
    id: 'resistance-band-standing-scapular-retraction', name: 'Resistance Band Standing Scapular Retraction', url: '',
    aliases: ['Band scapular squeeze', 'Band straight-arm scapular retraction', 'Standing band shoulder blade squeeze'],
    bodyPart: 'Back', secondary: ['Middle trapezius', 'Rhomboids'], equipment: ['Resistance band', 'Rack (band anchor)'],
    mechanics: 'Isolation (shoulder girdle)', plane: 'Transverse',
    muscles: { target: both('rhomboids_midtrap'), synergist: both('post_deltoid', 'upper_traps'), stabilizer: [...both('forearm_flexors', 'triceps', 'infraspinatus', 'serratus'), 'core'] },
    act: { rhomboids_midtrap: [0.2, 0.75], post_deltoid: [0.15, 0.4], upper_traps: [0.15, 0.35], forearm_flexors: [0.3, 0.4], triceps: [0.15, 0.25], infraspinatus: [0.12, 0.3], serratus: [0.12, 0.3], core: [0.12, 0.2] },
    notes: { rhomboids_midtrap: 'Main movers: draw the shoulder blades together (retraction); the middle trapezius is strongly active in retraction exercises (Ekstrom 2003).', post_deltoid: 'Keeps the straight arms in line with the band.', upper_traps: 'Part of the trapezius; should stay quiet (no shrug).', forearm_flexors: 'Grip the band.', triceps: 'Keep the elbows straight.', infraspinatus: 'Steadies the shoulder.', serratus: 'Controls the shoulder blades as they come forward again.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as you squeeze back, breathe in as the shoulder blades glide forward.', cadence: 'About 1 s squeeze, 1 s hold, about 1.5 s back' },
    prescription: { reps: '12-20', tempo: '1.5-0-1-1', progression: 'Longer holds, then a stronger band.' },
    phases: [
      ['Reach', 'Stand tall facing a rack upright with a band looped round it at about shoulder height. A band end in each hand, arms straight in front at shoulder height, shoulder blades drawn forward.'],
      ['Squeeze', 'Breathe out and draw the shoulder blades back and together without bending the elbows; the hands move back only a few centimetres.'],
      ['Hold', 'Hold the squeeze, shoulders down, neck long.'],
      ['Release', 'Breathe in and let the shoulder blades glide forward again under control.'],
      ['Reset', 'Short pause, then squeeze again.'],
    ],
    mistakes: [['Bending the elbows (turning it into a row)', 'Arms stay straight; move only the shoulder blades.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Arching the low back', 'Ribs down.'], ['Poking the chin forward', 'Neck long.']],
    kin: [['Shoulder blades', 'From drawn forward (protracted) to squeezed together (retracted) (clinical opinion)'], ['Elbow flexion', 'Straight throughout (clinical opinion)'], ['Hand travel', 'A few centimetres straight back (clinical opinion)'], ['Band', 'Elastic resistance can give muscle activity comparable to free weights at a matched effort (Andersen 2010); retraction drills target the middle trapezius (Ekstrom 2003).', ['andersen2010', 'ekstrom2003']], TEMPO('About 1 s back, 1 s hold, 1.5 s forward (clinical opinion)')],
    sources: ['ekstrom2003', 'andersen2010'],
    safety: { cautions: ['Neck tension: lighter band and focus on keeping the shoulders down.'], modify: ['Smaller range.'], regressions: ['Lighter band.', 'No band: squeeze against no load.'], progressions: ['Stronger band.', 'Longer holds.', 'Band row.'] },
    pathLabel: 'Hands glide straight back', durs: [0.6, 1.0, 1.0, 1.5, 0.4],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 20 } },
  },
  {
    id: 'resistance-band-standing-shoulder-external-rotation', name: 'Resistance Band Standing Shoulder External Rotation', url: '',
    aliases: ['Band two-arm external rotation', 'Band pull-apart external rotation (elbows at sides)', 'Standing bilateral band external rotation'],
    bodyPart: 'Back', secondary: ['Rotator cuff', 'Rear shoulders'], equipment: ['Resistance band'],
    mechanics: 'Isolation (shoulder)', plane: 'Transverse',
    muscles: { target: both('infraspinatus'), synergist: both('post_deltoid', 'rhomboids_midtrap'), stabilizer: [...both('forearm_flexors', 'forearm_extensors', 'biceps', 'upper_traps'), 'core'] },
    act: { ...ER_ACT, biceps: [0.15, 0.25] },
    notes: { infraspinatus: ER_NOTE, post_deltoid: 'Assists external rotation.', rhomboids_midtrap: 'Hold the shoulder blades back as the forearms open.', forearm_flexors: 'Grip the band.', forearm_extensors: 'Keep the wrists straight.', biceps: 'Holds the elbows bent 90 degrees.', upper_traps: 'Should stay quiet (no shrug).', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as the hands open, breathe in as they come back.', cadence: 'About 1.2 s out, short hold, about 1.8 s back' },
    prescription: { reps: '12-20', tempo: '2-1-1-0', progression: 'More reps, a longer hold, then a stronger band.' },
    phases: [
      ['Hands in front', 'Stand tall, feet hip width. Hold a band between the hands, palms up or facing in, elbows bent 90 degrees and tucked at the sides, forearms pointing forward.'],
      ['Open', 'Breathe out and turn the forearms out like opening doors, elbows staying at the sides, stretching the band.'],
      ['Hold', 'Short hold, shoulder blades back and down.'],
      ['Return', 'Breathe in and bring the hands back in front under control.'],
      ['Reset', 'Short pause, then open again.'],
    ],
    mistakes: [['Elbows drifting away from the sides', 'Keep the elbows tucked; a towel roll under each arm helps.'], ['Shrugging', 'Shoulders down.'], ['Bending the wrists', 'Wrists straight; the forearms do the work.'], ['Leaning back', 'Stand tall, ribs down.']],
    kin: [['External rotation', 'From forearms forward to about 40-60 degrees out (clinical opinion)'], ['Upper arm', 'By the sides throughout (clinical opinion)'], ['Elbow flexion', 'About 90 degrees, fixed (clinical opinion)'], ['Band', 'Held between the hands; band and dumbbell external rotation exercises give high infraspinatus activity (Reinold 2004); elastic resistance can match free weights (Andersen 2010).', ['reinold2004', 'andersen2010']], TEMPO('About 1.2 s out and 1.8 s back (clinical opinion)')],
    sources: ['reinold2004', 'andersen2010'],
    safety: { cautions: ['Shoulder pain: smaller range and a lighter band (clinical opinion).'], modify: ['Smaller range.'], regressions: ['Lighter band.', 'One arm at a time with the band anchored.'], progressions: ['Stronger band.', 'Hold 2 s at the end.'] },
    pathLabel: 'Hands open out', durs: [0.6, 1.2, 0.5, 1.8, 0.4],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 20 } },
  },
  {
    id: 'resistance-band-standing-90-degrees-shoulder-extrernal-rotation', name: 'Resistance Band Standing 90 degrees Shoulder Extrernal Rotation', url: '', uni: true,
    aliases: ['Band 90/90 external rotation', 'Standing band external rotation at 90 degrees abduction', 'Band throwers external rotation'],
    bodyPart: 'Back', secondary: ['Rotator cuff', 'Rear shoulder'], equipment: ['Resistance band', 'Rack (band anchor)'],
    mechanics: 'Isolation (shoulder)', plane: 'Sagittal', difficulty: 'Intermediate',
    muscles: { target: right('infraspinatus'), synergist: right('post_deltoid', 'rhomboids_midtrap'), stabilizer: [...right('lat_deltoid', 'forearm_flexors', 'forearm_extensors', 'upper_traps', 'serratus'), 'core'] },
    act: ER_ACT,
    notes: { infraspinatus_r: ER_NOTE, post_deltoid_r: 'Assists external rotation and holds the arm out.', rhomboids_midtrap_r: 'Hold the shoulder blade back.', lat_deltoid_r: 'Holds the upper arm out at shoulder height.', forearm_flexors_r: 'Grip the band.', forearm_extensors_r: 'Keep the wrist straight.', upper_traps_r: 'Supports the raised arm; should not shrug.', serratus_r: 'Rotates the shoulder blade up to support the raised arm.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as the forearm rises, breathe in as it lowers.', cadence: 'About 1.2 s up, short hold, about 1.8 s down' },
    prescription: { reps: '12-15 each arm', tempo: '2-1-1-0', progression: 'More reps, a longer hold, then a stronger band.' },
    phases: [
      ['Forearm forward', 'Stand tall facing a rack, a band looped round the upright in line with the right shoulder at about shoulder height. Right upper arm out to the side at shoulder height, elbow bent 90 degrees, forearm pointing forward holding the band; left arm relaxed.'],
      ['Rotate up', 'Breathe out and turn the forearm up until it points to the ceiling, the elbow staying at shoulder height.'],
      ['Hold', 'Short hold, shoulder down.'],
      ['Lower', 'Breathe in and let the forearm turn back down to forward under control.'],
      ['Reset', 'Short pause, then rotate again; switch arms after the set.'],
    ],
    mistakes: [['Elbow dropping', 'Keep the upper arm level with the shoulder.'], ['Shrugging', 'Shoulder down.'], ['Arching the back to finish', 'Ribs down; stop when the forearm is vertical.'], ['Letting the band snap the forearm down', 'Lower slowly.']],
    kin: [['External rotation', 'From forearm forward (0 degrees) to vertical (about 90 degrees) (clinical opinion)'], ['Upper arm', 'Out to the side at about shoulder height, still (clinical opinion)'], ['Elbow flexion', 'About 90 degrees, fixed (clinical opinion)'], ['Band', 'Anchored in front at shoulder height; external rotation at 90 degrees of abduction is a common rotator cuff drill with high infraspinatus activity (Reinold 2004).', ['reinold2004']], TEMPO('About 1.2 s up and 1.8 s down (clinical opinion)')],
    sources: ['reinold2004', 'andersen2010'],
    safety: { cautions: ['Shoulder pain or a feeling of instability at the top: stop short of vertical or train with the elbow at the side first (clinical opinion).'], modify: ['Elbow a little lower (45-60 degrees out).'], regressions: ['Lighter band.', 'Elbow-at-the-side external rotation.'], progressions: ['Stronger band.', 'Hold 2 s at the top.'] },
    pathLabel: 'Forearm turns up', durs: [0.6, 1.2, 0.5, 1.8, 0.4],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 20 } },
  },
  {
    id: 'resistance-band-shoulder-external-rotation-in-support', name: 'Resistance Band Shoulder External Rotation in Support', url: '', uni: true,
    aliases: ['Supported band 90/90 external rotation', 'Seated band external rotation, elbow supported', 'Band external rotation with elbow on a support'],
    bodyPart: 'Back', secondary: ['Rotator cuff', 'Rear shoulder'], equipment: ['Resistance band', 'Rack (band anchor)', 'Flat bench', 'Box (elbow support)'],
    mechanics: 'Isolation (shoulder)', plane: 'Sagittal',
    muscles: { target: right('infraspinatus'), synergist: right('post_deltoid', 'rhomboids_midtrap'), stabilizer: [...right('forearm_flexors', 'forearm_extensors', 'serratus'), 'core'] },
    act: ER_ACT,
    notes: { infraspinatus_r: `${ER_NOTE} The support takes the weight of the arm, so the cuff can work without the deltoid holding the arm up (clinical opinion).`, post_deltoid_r: 'Assists external rotation.', rhomboids_midtrap_r: 'Hold the shoulder blade back.', forearm_flexors_r: 'Grip the band.', forearm_extensors_r: 'Keep the wrist straight.', serratus_r: 'Steadies the shoulder blade.', core: 'Keeps the trunk still.' },
    breathing: { pattern: 'Breathe out as the forearm rises, breathe in as it lowers.', cadence: 'About 1.2 s up, short hold, about 1.8 s down' },
    prescription: { reps: '12-20 each arm', tempo: '2-1-1-0', progression: 'More reps, a longer hold, then a stronger band.' },
    phases: [
      ['Forearm forward', 'Sit tall on the end of a bench with the right elbow resting on a padded box beside you at shoulder height, upper arm a little forward of the body line. A band looped round a rack upright in front at about elbow height; right hand holds it, forearm pointing forward; left hand on the hip.'],
      ['Rotate up', 'Breathe out and turn the forearm up until it points to the ceiling, the elbow staying on the support.'],
      ['Hold', 'Short hold, shoulder down.'],
      ['Lower', 'Breathe in and let the forearm turn back down to forward under control.'],
      ['Reset', 'Short pause, then rotate again; switch arms after the set.'],
    ],
    mistakes: [['Lifting the elbow off the support', 'Keep the elbow resting on the box.'], ['Shrugging', 'Shoulder down.'], ['Leaning the trunk away', 'Sit tall and still.'], ['Letting the band snap the forearm down', 'Lower slowly.']],
    kin: [['External rotation', 'From forearm forward to vertical (about 90 degrees) (clinical opinion)'], ['Upper arm', 'Resting on the support at about shoulder height, a little forward of the body (scapular plane) (clinical opinion)'], ['Elbow flexion', 'About 90 degrees, fixed (clinical opinion)'], ['Band', 'Anchored in front at elbow height; external rotation exercises give high infraspinatus activity (Reinold 2004).', ['reinold2004']], TEMPO('About 1.2 s up and 1.8 s down (clinical opinion)')],
    sources: ['reinold2004', 'andersen2010'],
    safety: { cautions: ['Shoulder pain at the top: stop short of vertical (clinical opinion).'], modify: ['Lower support (elbow 45-60 degrees out).'], regressions: ['Lighter band.', 'Elbow-at-the-side external rotation.'], progressions: ['Stronger band.', 'Standing 90/90 external rotation without support.'] },
    pathLabel: 'Forearm turns up', durs: [0.6, 1.2, 0.5, 1.8, 0.4],
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 70, max: 110 } },
  },

  /* ---------------- calves, push-up ---------------- */
  {
    id: 'resistance-band-calf-press-sitting-on-chair', name: 'Resistance Band Calf Press Sitting on Chair', url: '', uni: true,
    aliases: ['Seated band ankle plantar flexion', 'Band calf press (seated)', 'Seated band toe press'],
    bodyPart: 'Calves', secondary: ['Ankle'], equipment: ['Resistance band', 'Chair (box)'],
    mechanics: 'Isolation (ankle)', plane: 'Sagittal',
    muscles: { target: right('calves'), synergist: [], stabilizer: [...both('forearm_flexors', 'biceps'), ...right('quads', 'hip_flexors'), 'core'] },
    act: { calves: [0.15, 0.75], forearm_flexors: [0.3, 0.4], biceps: [0.2, 0.3], quads: [0.2, 0.3], hip_flexors: [0.2, 0.3], core: [0.12, 0.2] },
    notes: { calves_r: 'Main mover: points the foot (plantar flexion) against the band; with the knee straight the gastrocnemius shares the work with the soleus (clinical opinion).', forearm_flexors_r: 'Grip the band.', forearm_flexors_l: 'Grip the band.', biceps_r: 'Hold the band ends at the lap.', biceps_l: 'Hold the band ends at the lap.', quads_r: 'Keep the knee straight.', hip_flexors_r: 'Hold the leg out in front.', core: 'Keeps the trunk tall.' },
    breathing: { pattern: 'Breathe out as you point the foot, breathe in as it comes back.', cadence: 'About 1 s press, short hold, about 1.8 s back' },
    prescription: { reps: '15-20 each leg', tempo: '2-1-1-0', progression: 'More reps, a longer hold, then a stronger band.' },
    phases: [
      ['Foot flexed', 'Sit tall on a chair, the right leg out in front with the knee almost straight and the heel just above the floor. Loop a band round the ball of the right foot and hold both ends at the lap; toes pulled up toward the shin.'],
      ['Press', 'Breathe out and point the foot away against the band as far as it comfortably goes.'],
      ['Hold', 'Short hold; knee stays straight.'],
      ['Return', 'Breathe in and let the band pull the toes back up under control.'],
      ['Reset', 'Short pause, then press again; switch legs after the set.'],
    ],
    mistakes: [['Bending the knee', 'Keep the leg long so the whole calf works.'], ['Pulling the band with the arms', 'The hands only hold the band; the foot does the work.'], ['Curling the toes only', 'Move the whole foot at the ankle.'], ['Rushing the return', 'Let the toes come back slowly.']],
    kin: [['Ankle', 'From toes pulled up (about 10-15 degrees dorsiflexion) to pointed (about 35-45 degrees plantar flexion) (clinical opinion)'], ['Knee', 'Almost straight, still (clinical opinion)'], ['Hands', 'Holding the band ends at the lap, still (clinical opinion)'], ['Band', 'Looped round the ball of the foot; elastic resistance can give muscle activity comparable to free weights at a matched effort (Andersen 2010).', ['andersen2010']], TEMPO('About 1 s press and 1.8 s back (clinical opinion)')],
    sources: ['andersen2010'],
    safety: { cautions: ['Cramp in the calf or foot: stop, flex the foot gently and rest (clinical opinion).'], modify: ['Smaller range.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Standing calf raise.'] },
    pathLabel: 'Toes press away', durs: [0.6, 1.0, 0.5, 1.8, 0.4],
    checks: { plantedContacts: ['leg_l'], measure: { name: 'hipFlexion', min: 60, max: 110 } },
  },
  {
    id: 'resistance-band-assisted-push-up', name: 'Resistance Band Assisted Push-up', url: '',
    aliases: ['Band-assisted push-up', 'Push-up with band support', 'Rack band assisted push-up'],
    bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders', 'Core'], equipment: ['Resistance band', 'Rack (band anchor)'],
    mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal',
    muscles: { target: both('pec'), synergist: both('triceps', 'ant_deltoid', 'serratus'), stabilizer: ['core', ...both('obliques', 'glute_max', 'quads', 'forearm_flexors')] },
    act: { pec: [0.2, 0.7], triceps: [0.2, 0.65], ant_deltoid: [0.2, 0.6], serratus: [0.2, 0.45], core: [0.25, 0.45], obliques: [0.2, 0.35], glute_max: [0.15, 0.25], quads: [0.15, 0.25], forearm_flexors: [0.2, 0.3] },
    notes: { pec: 'Main mover: presses the body up from the floor; push-ups and the bench press give similar muscle activity at matched effort (Calatayud 2015). The band takes part of the body weight, most at the bottom.', triceps: 'Straighten the elbows.', ant_deltoid: 'Assists the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Holds the plank line.', obliques: 'Stop the hips sagging or twisting.', glute_max: 'Keeps the hips in line.', quads: 'Keep the knees straight.', forearm_flexors: 'Steady the hands on the floor.' },
    breathing: { pattern: 'Breathe in as you lower, breathe out as you press up.', cadence: 'About 2 s down, short pause, about 1 s up' },
    prescription: { reps: '6-15', tempo: '2-0-1-1', progression: 'More reps, then a lighter band, then the full push-up.', load: 'The band takes part of the body weight (most at the bottom, where it is stretched most): a stronger band gives more help. Pick a band that lets you do the target reps with good form.' },
    phases: [
      ['Plank', 'Set a band across the rack hooks above the floor and lie with it under the hips, then come up into a high plank: hands a little wider than the shoulders, body in one line, the band under the hips.'],
      ['Lower', 'Breathe in and lower the body as one piece, elbows about 45 degrees from the sides, until the chest is near the floor; the band stretches and supports you.'],
      ['Pause', 'Short pause near the floor, body straight.'],
      ['Press', 'Breathe out and press back up to straight arms.'],
      ['Reset', 'Short pause at the top, then lower again.'],
    ],
    mistakes: [['Hips sagging into the band', 'Brace the trunk and squeeze the glutes; the body stays straight.'], ['Elbows flaring to 90 degrees', 'Elbows about 45 degrees from the sides.'], ['Half reps', 'Lower until the chest is near the floor.'], ['Head dropping', 'Neck long, eyes just ahead of the hands.']],
    kin: [['Elbow flexion', 'From straight to about 90 degrees or more at the bottom (clinical opinion)'], ['Body line', 'Straight from head to heels (clinical opinion)'], ['Band', 'Stretched across the rack under the hips; it takes the most weight at the bottom (clinical opinion)'], ['Load on the hands', 'About 64% of body mass in a standard push-up (Wurm 2010); the band reduces this (clinical opinion).', ['wurm2010']], TEMPO('About 2 s down and 1 s up (clinical opinion)')],
    sources: ['calatayud2015', 'wurm2010'],
    safety: { cautions: ['Wrist discomfort: push-up handles or fists keep the wrists straight (clinical opinion).'], modify: ['Hands on a bench (incline) for less load.'], regressions: ['Stronger band.', 'Incline push-up.'], progressions: ['Lighter band.', 'Push-up.'] },
    noBandSafety: ['Check the band for nicks or tears before every session; set it on the rack hooks so it cannot slide off.', 'Set the rack hooks at a height where the band supports you near the bottom without lifting you off the floor at the top.', 'Step out of the band carefully at the end; do not let it snap back.'],
    pathLabel: 'Chest lowers toward the floor', durs: [0.8, 1.8, 0.3, 1.1, 0.8], liftBreath: 'inhale', lowerBreath: 'exhale',
    checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 60, max: 100 } },
  },
];

if (require.main === module) {
  const only = process.argv.slice(2);
  for (const s of SPECS) {
    if (only.length && !only.includes(s.id)) continue;
    fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(mk(s)), null, 1) + '\n');
    console.log(`wrote build/meta/${s.id}.json`);
  }
}
module.exports = { mk, SPECS };
