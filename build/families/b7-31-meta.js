// Batch 7, package b7-31: metadata for the b7-31 modules (build/meta/<id>.json). Run `node build/families/b7-31-meta.js
// [id ...]` to (re)write the meta files; the author scripts fill the measured kinematics rows, props and measure windows.
// The generator follows build/families/b7-14-meta.js (another branch). Literature is cited only from sources already used
// in the repo (titles and links copied from the existing meta files). movement reference links are movement references only (the
// pages could not be read here).
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');

const both = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));
const right = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`]));
const SRC = (() => {
  const out = {};
  for (const f of fs.readdirSync(META)) { try { const m = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of m.exercise.sources || []) if (s.id !== 'movement-reference' && !out[s.id]) out[s.id] = s; } catch (e) { /* skip */ } }
  return out;
})();
const CAM = (yaw = 50, pitch = 14) => ({ default: 'threeQuarter', presets: { threeQuarter: { yaw, pitch, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } });
const BW_CAUTION = ['Stop if sharp pain, a pinching feeling in the shoulder, numbness or tingling occurs.', 'Move only through a range you can control without pain.'];
const LOAD_CAUTION = ['Stop if sharp pain, a pinching feeling in the shoulder, numbness or tingling occurs.', 'The load is user-chosen: pick one you can control for every rep with good form.'];
const TAIL = ['Muscle glow colours and activation curves are illustrative, not measured EMG.'];

const NOTE = {
  ant_deltoid: 'Front of the shoulder: raises the arm forward and helps press overhead.',
  lat_deltoid: 'Side of the shoulder: lifts the arm out to the side (abduction).',
  post_deltoid: 'Back of the shoulder: draws the arm back and out (horizontal abduction).',
  upper_traps: 'Rotates and lifts the shoulder blade as the arm goes up.',
  rhomboids_midtrap: 'Squeeze the shoulder blades together and hold them steady.',
  serratus: 'Rotates the shoulder blade upward round the rib cage as the arm rises.',
  infraspinatus: 'Rotator cuff: turns the upper arm out and centres the shoulder joint.',
  triceps: 'Straightens the elbow to finish the press.',
  biceps: 'Holds the elbow angle.',
  forearm_flexors: 'Grip the implement.',
  forearm_extensors: 'Hold the wrist steady.',
  core: 'Braces the trunk so it does not rock or arch.',
  obliques: 'Resist the trunk twisting or bending sideways.',
  spinal_extensors: 'Hold the back tall against the load.',
  glute_max: 'Extends the hips (standing up, driving the load).',
  glute_med: 'Keeps the pelvis level.',
  quads: 'Straighten the knees.',
  hamstrings: 'Help hold the hips in position.',
  calves: 'Steady the ankles (and rise onto the balls of the feet in a drive).',
  pec: 'The upper (clavicular) fibres help raise the arm forward.',
  lats: 'Steady the shoulder and control the lowering.',
  hip_flexors: 'Hold the hips piked.',
};

function curve(phases, lv) {
  const [lo, hi] = lv, k = (e) => +(lo + (hi - lo) * e).toFixed(3);
  const out = [[0, k(phases[phases.length - 1].e)]];
  for (const p of phases) { if (p.end - out[out.length - 1][0] > 0.6) out.push([+((out[out.length - 1][0] + p.end) / 2).toFixed(2), k((p.e + p.e0) / 2)]); out.push([p.end, k(p.e)]); }
  return out.filter((p, i, a) => i === 0 || p[0] > a[i - 1][0]);
}

function make(s) {
  let t = 0, prevE = s.phases[s.phases.length - 1][5];
  const phases = s.phases.map(([id, label, dur, breath, cue, e], i) => { const p = { id, label, start: +t.toFixed(2), end: +(t + dur).toFixed(2), breath, cue: `c${i + 1}`, e, e0: prevE, text: cue }; t += dur; prevE = e; return p; });
  const all = [...s.muscles.target, ...s.muscles.synergist, ...(s.muscles.stabilizer || [])];
  const activation = {};
  for (const m of all) { const base = m.replace(/_[rl]$/, ''), lv = s.act[m] || s.act[base]; if (!lv) throw new Error(`${s.id}: no activation for ${m}`); activation[m] = curve(phases, lv); }
  const muscleNotes = {};
  for (const m of all) { const base = m.replace(/_[rl]$/, ''), n = (s.notes || {})[m] || (s.notes || {})[base] || NOTE[base]; if (n) muscleNotes[m] = n; }
  const url = s.url, productRef = (url.match(/\/(\d+)-/) || [])[1];
  const work = phases.find((p) => p.id === s.pathPhase) || phases[1];
  const loaded = !(s.equipment.length === 1 && s.equipment[0] === 'Body weight');
  return {
    exercise: {
      id: s.id, name: s.name, aliases: s.aliases,
      reference: { source: '', productRef, title: s.name, url, listing: `Video (movement reference only; the page could not be fetched from the authoring environment, so the data sheet was not read; the movement is taken from the exercise name and standard coaching practice${s.interp ? `; ${s.interp}` : ''})`, note: '' },
      type: 'Strength', bodyPart: s.bodyPart, secondaryBodyParts: s.secondary, equipment: s.equipment, difficulty: s.difficulty || 'Beginner', mechanics: s.mechanics, plane: s.plane,
      laterality: s.laterality || (s.uni ? 'Unilateral' : 'Bilateral (both arms together)'), authoredSide: s.uni ? 'right' : 'bilateral',
      muscles: s.muscles,
      breathing: s.breathing,
      prescription: Object.assign({ sets: '2-3', reps: '10-15', effort: 'Stop 1-3 reps short of failure (RIR 1-3)', rest: '45-90 s', frequency: '2-3 times a week', progression: 'Add reps, then slow the tempo' }, s.prescription),
      cues: phases.map((p) => ({ id: p.cue, phase: p.id, text: p.text })),
      mistakes: s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix })),
      kinematics: s.kin.map(([measure, norm, sources = []]) => ({ measure, setup: '', peak: '', norm, sources })),
      sources: [{ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url }, ...s.sources.map((id) => { if (!SRC[id]) throw new Error(`${s.id}: unknown source ${id}`); return SRC[id]; })],
      safety: { cautions: [...(loaded ? LOAD_CAUTION : BW_CAUTION), ...(s.safety.cautions || []), ...TAIL], modify: s.safety.modify, regressions: s.safety.regressions, progressions: s.safety.progressions },
      muscleNotes,
    },
    camera: s.camera || CAM(),
    props: [],
    timeline: { duration: +t.toFixed(2), fps: 60, loop: true, interpolation: 'monotoneCubic', phases: phases.map(({ e, e0, text, ...p }) => p) },
    activation,
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: work.start, to: work.end, label: s.pathLabel }, ...(s.guides || [])],
    checks: Object.assign({ plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5 }, s.checks),
  };
}

const raise5 = (labels, cues, durs = [0.6, 1.6, 0.4, 2.0, 0.4], breath = ['natural', 'exhale', 'hold', 'inhale', 'natural']) =>
  ['setup', 'raise', 'top', 'lower', 'reset'].map((id, i) => [id, labels[i], durs[i], breath[i], cues[i], [0.1, 0.8, 1, 0.35, 0.1][i]]);

const FRONT_ACT = { ant_deltoid: [0.1, 0.8], lat_deltoid: [0.08, 0.4], pec: [0.08, 0.45], serratus: [0.08, 0.55], upper_traps: [0.08, 0.5], infraspinatus: [0.06, 0.35], rhomboids_midtrap: [0.06, 0.3], core: [0.1, 0.25], spinal_extensors: [0.1, 0.25], forearm_flexors: [0.1, 0.3], triceps: [0.06, 0.2], lats: [0.05, 0.2], obliques: [0.08, 0.2] };
const PRESS_ACT = { ant_deltoid: [0.15, 0.85], lat_deltoid: [0.12, 0.65], triceps: [0.12, 0.8], upper_traps: [0.1, 0.6], serratus: [0.1, 0.6], infraspinatus: [0.08, 0.35], core: [0.12, 0.4], obliques: [0.1, 0.35], spinal_extensors: [0.1, 0.35], forearm_flexors: [0.15, 0.4], glute_max: [0.1, 0.5], quads: [0.1, 0.55], calves: [0.08, 0.4], pec: [0.08, 0.35], rhomboids_midtrap: [0.06, 0.3] };
const BW_PROG = ['Slower tempo.', 'Hold the end position 2 s.', 'Light dumbbells or a band once the pattern is easy.'];

const SPECS = [
  {
    id: 'standing-shoulders-full-flexion', name: 'Standing Shoulders Full Flexion', url: '',
    aliases: ['Standing arm raise to overhead', 'Active shoulder flexion', 'Full-range bodyweight front raise'],
    bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Serratus anterior', 'Upper trapezius', 'Upper chest'], equipment: ['Body weight'],
    mechanics: 'Isolation (shoulder flexion, full range)', plane: 'Sagittal',
    interp: 'authored as an active full-range shoulder flexion: both straight arms rise forward from the sides to overhead and lower again',
    muscles: { target: both('ant_deltoid'), synergist: both('serratus', 'upper_traps', 'pec', 'lat_deltoid'), stabilizer: ['core', ...both('spinal_extensors')] },
    act: Object.assign({}, FRONT_ACT, { ant_deltoid: [0.06, 0.45], serratus: [0.06, 0.45], upper_traps: [0.06, 0.4], pec: [0.05, 0.25], lat_deltoid: [0.05, 0.25] }),
    breathing: { pattern: 'Breathe in as the arms rise, breathe out as they lower.', cadence: 'About 2 s up, short hold, about 2 s down' },
    prescription: { reps: '10-15', load: 'Body weight (the arm is the load)', tempo: '2-0.5-2-0.4 (up-hold-down-pause, seconds)', progression: 'Slower reps, then very light dumbbells' },
    phases: raise5(['Arms at the sides', 'Raise to overhead', 'Overhead', 'Lower', 'Pause'], [
      'Stand tall, feet hip width, knees soft, arms straight at the sides, palms facing the thighs.',
      'Raise both straight arms forward, thumbs leading, past shoulder height and on up overhead.',
      'Arms overhead by the ears, ribs down, no arch in the low back.',
      'Lower the arms forward and down under control.',
      'Short pause at the sides, then repeat.'], [0.6, 2.0, 0.5, 2.0, 0.4], ['natural', 'inhale', 'hold', 'exhale', 'natural']),
    mistakes: [['Arching the low back to get the arms higher', 'Ribs down, glutes lightly braced; stop where the trunk starts to lean back.'], ['Shrugging the shoulders to the ears', 'Let the shoulder blades rotate up but keep the neck long.'], ['Bending the elbows', 'Arms long, elbows soft and fixed.']],
    kin: [['Shoulder flexion', 'From the side to about 160-180 degrees overhead (CDC reference values, Soucie 2011).', ['soucie2011']], ['Elbow flexion', 'Soft, fixed (clinical opinion)'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Tempo', 'About 2 s up, 0.5 s hold, 2 s down (clinical opinion)']],
    sources: ['soucie2011', 'moon2013'],
    safety: { modify: ['Shoulder pain overhead: stop at the highest pain-free point.'], regressions: ['One arm at a time.', 'Lying on the back (gravity helps the top of the range).'], progressions: BW_PROG },
    notes: { ant_deltoid: 'Prime mover of shoulder flexion; flexion angle changes the load on the shoulder muscles (Moon 2013).', serratus: 'Rotates the shoulder blade upward so the arm can reach full overhead flexion.' },
    pathLabel: 'Arms forward and up to overhead',
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 15 } },
  },
  {
    id: 'stick-standing-front-raise', name: 'Stick Standing Front Raise', url: '',
    aliases: ['Dowel front raise', 'PVC pipe front raise', 'Stick front raise'],
    bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Upper chest', 'Serratus anterior'], equipment: ['Stick (dowel)'],
    mechanics: 'Isolation (shoulder flexion)', plane: 'Sagittal',
    interp: 'authored holding a light stick in both hands with an overhand shoulder-width grip, raising it with straight arms from the thighs to just above shoulder height',
    muscles: { target: both('ant_deltoid'), synergist: both('pec', 'serratus', 'upper_traps', 'lat_deltoid'), stabilizer: [...both('forearm_flexors'), 'core', ...both('spinal_extensors')] },
    act: FRONT_ACT,
    breathing: { pattern: 'Breathe out as the stick rises, breathe in as it lowers.', cadence: 'About 1.6 s up, short pause, about 2 s down' },
    prescription: { reps: '12-15', load: 'A light stick (warm-up or technique work); a bar or plate for strength', tempo: '2-0.4-1.6-0.4 (down-pause-up-pause, seconds)' },
    phases: raise5(['Stick at the thighs', 'Raise', 'Shoulder height', 'Lower slowly', 'Pause'], [
      'Stand tall, feet hip width, knees soft. Hold the stick in front of the thighs, hands shoulder width, palms facing back (overhand).',
      'Breathe out and raise the stick forward with straight arms.',
      'Stop with the stick just above shoulder height; shoulders down.',
      'Lower the stick slowly to the thighs.',
      'Brief pause, then repeat.']),
    mistakes: [['Leaning back to swing the stick up', 'Brace the trunk; the arms do the work.'], ['Shrugging', 'Shoulders down away from the ears.'], ['Bending the elbows', 'Arms long, elbows soft.']],
    kin: [['Shoulder flexion', 'From about 10-20 degrees at the thighs to about 90-100 degrees (just above shoulder height); the front raise loads the anterior deltoid most (Coratella 2020).', ['coratella2020']], ['Grip', 'Overhand, hands about shoulder width (clinical opinion)'], ['Elbow flexion', 'Soft, fixed (clinical opinion)'], ['Trunk', 'Upright (clinical opinion)'], ['Tempo', 'About 1.6 s up, 0.4 s pause, 2 s down (clinical opinion)']],
    sources: ['coratella2020', 'campos2020'],
    safety: { modify: ['Shoulder pain: stop below shoulder height.'], regressions: ['No stick, arms only.', 'Smaller range.'], progressions: ['Barbell or plate front raise.', 'Slower lowering.'] },
    notes: { ant_deltoid: 'Prime mover: flexes the shoulder; the front raise loads the anterior deltoid most among raises (Coratella 2020).' },
    pathLabel: 'Stick up to shoulder height',
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 15 } },
  },
  {
    id: 'stick-lying-front-raise', name: 'Stick Lying Front Raise', url: '',
    aliases: ['Supine stick shoulder flexion', 'Lying dowel raise to overhead', 'Supine stick pullover raise'],
    bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Serratus anterior', 'Latissimus dorsi (lengthened)', 'Upper chest'], equipment: ['Stick (dowel)', 'Mat'],
    mechanics: 'Isolation (shoulder flexion, full range)', plane: 'Sagittal',
    interp: 'authored lying on the back with the knees bent, a stick held in both hands with an overhand shoulder-width grip; straight arms raise it from the thighs over the chest to overhead toward the floor and back',
    muscles: { target: both('ant_deltoid'), synergist: both('serratus', 'pec', 'lats', 'triceps'), stabilizer: [...both('forearm_flexors'), 'core'], lengthened: both('lats') },
    act: Object.assign({}, FRONT_ACT, { ant_deltoid: [0.08, 0.6], lats: [0.06, 0.35], triceps: [0.06, 0.25], core: [0.08, 0.3] }),
    breathing: { pattern: 'Breathe in as the stick goes overhead, breathe out as it comes back to the thighs.', cadence: 'About 2 s over, short pause, about 2 s back' },
    prescription: { reps: '10-15', load: 'A light stick (mobility-strength work)', tempo: '2-0.5-2-0.4 (over-hold-back-pause, seconds)' },
    phases: raise5(['Stick on the thighs', 'Raise overhead', 'Overhead', 'Back to the thighs', 'Pause'], [
      'Lie on the back on a mat, knees bent, feet flat. Hold the stick on the thighs, hands shoulder width, palms down, arms straight.',
      'Raise the stick with straight arms up over the chest and on overhead toward the floor behind the head.',
      'Reach long overhead, ribs and low back staying on the mat.',
      'Bring the stick back up over the chest and down to the thighs.',
      'Short pause, then repeat.'], [0.6, 2.0, 0.5, 2.0, 0.4], ['natural', 'inhale', 'hold', 'exhale', 'natural']),
    mistakes: [['Ribs flaring and the low back arching off the mat', 'Keep the ribs down; stop the stick where the back starts to lift.'], ['Bending the elbows overhead', 'Arms long all the way.'], ['Rushing through the top', 'Slow, even arc.']],
    kin: [['Shoulder flexion', 'From about 20 degrees (stick on the thighs) to about 160-180 degrees overhead (CDC reference values, Soucie 2011).', ['soucie2011']], ['Grip', 'Overhand, hands about shoulder width (clinical opinion)'], ['Elbow flexion', 'Soft, fixed (clinical opinion)'], ['Back', 'Ribs and low back stay on the mat (clinical opinion)'], ['Tempo', 'About 2 s over, 0.5 s hold, 2 s back (clinical opinion)']],
    sources: ['soucie2011', 'pezarat2020'],
    safety: { modify: ['Shoulder pain overhead: stop at the highest pain-free point.'], regressions: ['Smaller range.', 'One arm at a time without the stick.'], progressions: ['Hold the overhead reach 3 s.', 'Light weight plate instead of the stick.'] },
    notes: { ant_deltoid: 'Lifts the stick up off the thighs against gravity (first half of the arc).', lats: 'Lengthen as the arms go overhead and control the arc back from overhead (pullover action, Pezarat-Correia 2020).', triceps: 'Long head lengthens overhead; keeps the elbows straight.' },
    pathLabel: 'Stick over the chest to overhead',
    checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 60, max: 120 } }, camera: CAM(60, 30),
  },
  {
    id: 'standing-angel-wall-supported', name: 'Standing Angel Wall Supported', url: '',
    aliases: ['Wall angel', 'Wall slide W to Y', 'Back-to-wall snow angel'],
    bodyPart: 'Shoulders (scapular upward rotators)', secondary: ['Lower and middle trapezius', 'Serratus anterior', 'Rotator cuff'], equipment: ['Body weight', 'Wall'],
    mechanics: 'Isolation (shoulder abduction with external rotation against a wall)', plane: 'Frontal',
    interp: 'authored standing with the back, head and arms against a wall, heels a little away from it; the forearms and backs of the hands slide from a W (elbows bent below shoulder height) up to a Y overhead and back down',
    muscles: { target: both('upper_traps', 'serratus'), synergist: both('lat_deltoid', 'infraspinatus', 'rhomboids_midtrap', 'ant_deltoid'), stabilizer: ['core', ...both('spinal_extensors')] },
    act: { upper_traps: [0.1, 0.55], serratus: [0.1, 0.55], lat_deltoid: [0.08, 0.45], infraspinatus: [0.1, 0.45], rhomboids_midtrap: [0.1, 0.4], ant_deltoid: [0.06, 0.35], core: [0.12, 0.3], spinal_extensors: [0.1, 0.2] },
    breathing: { pattern: 'Breathe out as the arms slide up, breathe in as they slide down.', cadence: 'About 2 s up, short hold, about 2 s down' },
    prescription: { reps: '8-12', load: 'Body weight', tempo: '2-0.5-2-0.5 (up-hold-down-pause, seconds)' },
    phases: raise5(['W against the wall', 'Slide up', 'Y overhead', 'Slide down', 'Pause'], [
      'Stand with the back of the head, upper back and hips against the wall, feet about a foot length out, knees soft. Elbows bent, upper arms out a little below shoulder height, forearms and backs of the hands on the wall (a W).',
      'Breathe out and slide the arms up the wall, keeping the elbows, wrists and backs of the hands in contact.',
      'Arms straight-ish overhead in a Y, low back and ribs still against the wall.',
      'Slide the arms back down to the W, squeezing the shoulder blades down and together.',
      'Short pause, then repeat.'], [0.8, 2.0, 0.5, 2.0, 0.5]),
    mistakes: [['Arching the low back off the wall', 'Ribs down; slide only as high as you can keep the back flat.'], ['Hands or elbows leaving the wall', 'Shorten the range until contact stays.'], ['Shrugging', 'Draw the shoulder blades down as the arms come down.']],
    kin: [['Shoulder abduction', 'From about 70-80 degrees (W) to about 150-170 degrees (Y) with the arm externally rotated against the wall (clinical opinion; overhead elevation calls on the lower trapezius and serratus, Ekstrom 2003).', ['ekstrom2003']], ['Elbow flexion', 'From about 90 degrees (W) to nearly straight (Y) (clinical opinion)'], ['Wall contact', 'Head, upper back and hips on the wall; forearms and hands on the wall (clinical opinion)'], ['Tempo', 'About 2 s up, 0.5 s hold, 2 s down (clinical opinion)']],
    sources: ['ekstrom2003', 'ludewig2004'],
    safety: { modify: ['Tight shoulders: stand a little farther from the wall or let the hands come off it at the top.'], regressions: ['Lying on the floor (floor angel).', 'Smaller range.'], progressions: ['Hold the Y 3 s.', 'Lift the hands 1 cm off the wall at the top.'] },
    notes: { upper_traps: 'Trapezius (upper and lower fibres) rotate the shoulder blade upward as the arms rise overhead; the lower fibres work hard in overhead arm positions (Ekstrom 2003).', serratus: 'Upward rotation and protraction of the shoulder blade along the rib cage (Ekstrom 2003; Ludewig 2004).', infraspinatus: 'Holds the arm turned out so the forearms stay against the wall.' },
    pathLabel: 'Arms slide up the wall, W to Y', camera: CAM(65, 10),
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 25 } },
  },
  {
    id: 'side-lying-internal-rotation', name: 'Side Lying Internal Rotation', url: '',
    aliases: ['Side-lying shoulder internal rotation', 'Bottom-arm internal rotation', 'Lying internal rotation'], uni: true,
    bodyPart: 'Shoulders (rotator cuff: internal rotators)', secondary: ['Pectoralis major', 'Latissimus dorsi', 'Anterior deltoid'], equipment: ['Body weight', 'Mat'],
    mechanics: 'Isolation (shoulder internal rotation)', plane: 'Transverse', laterality: 'Unilateral (one arm at a time)',
    interp: 'authored lying on the right side (the working arm underneath), the upper arm on the mat a little in front of the trunk with the elbow bent 90 degrees; the forearm rotates up from the mat toward the belly about the upper arm (bodyweight; a light dumbbell is the usual progression)',
    muscles: { target: right('pec', 'lats'), synergist: right('ant_deltoid', 'infraspinatus'), stabilizer: ['core', ...right('obliques', 'forearm_flexors')] },
    act: { pec: [0.06, 0.45], lats: [0.06, 0.35], ant_deltoid: [0.05, 0.3], infraspinatus: [0.06, 0.3], core: [0.08, 0.2], obliques: [0.08, 0.2], forearm_flexors: [0.05, 0.15] },
    breathing: { pattern: 'Breathe out as the hand lifts toward the belly, breathe in as it lowers.', cadence: 'About 2 s up, short pause, about 2.5 s down' },
    prescription: { reps: '15-20 each side', load: 'Body weight first, then a very light dumbbell', tempo: '2.5-0.5-2-0.6 (down-pause-up-pause, seconds)' },
    phases: raise5(['Forearm on the mat', 'Rotate up', 'Hand at the belly', 'Lower slowly', 'Pause'], [
      'Lie on the right side on a mat, hips and knees bent and stacked, head resting. Right upper arm on the mat a little in front of the trunk, elbow bent 90 degrees, forearm resting on the mat pointing forward.',
      'Keep the elbow where it is and rotate the forearm up toward the belly, turning the upper arm in.',
      'Hand just in front of the belly; elbow still bent 90 degrees and still on the mat.',
      'Lower the forearm slowly back to the mat.',
      'Short pause, then repeat. Change sides after the set.'], [0.6, 2.0, 0.5, 2.5, 0.6]),
    mistakes: [['Lifting the elbow off the mat', 'The upper arm stays put; only the forearm moves.'], ['Rolling the trunk back to help', 'Stay stacked on the side.'], ['Opening the elbow angle', 'Keep the elbow at 90 degrees.']],
    kin: [['Internal rotation', 'From about 0-10 degrees (forearm on the mat) to about 70-90 degrees of internal rotation (hand at the belly) (clinical opinion; CDC reference range, Soucie 2011).', ['soucie2011']], ['Elbow position', 'Bent 90 degrees, upper arm still (clinical opinion)'], ['Body position', 'Side-lying, hips and knees bent (clinical opinion)'], ['Tempo', 'About 2 s up, 0.5 s pause, 2.5 s down (clinical opinion)']],
    sources: ['soucie2011', 'andersen2010'],
    safety: { cautions: ['Lying on a painful shoulder: put a folded towel under the upper arm or do the band version standing.'], modify: ['Shoulder pain lying on it: band internal rotation standing instead.'], regressions: ['Smaller range.'], progressions: ['Very light dumbbell.', 'Slower lowering (3 s).'] },
    notes: { pec: 'Internal rotator of the humerus (the rig has no subscapularis, the main internal rotator; the pectoralis stands in).', lats: 'Internal rotator and adductor of the humerus; helps the rotation.', infraspinatus: 'Rotator cuff: centres the humeral head; it lengthens as the arm turns in (stands in for the cuff as a whole on this rig).', ant_deltoid: 'Assists internal rotation.' },
    pathLabel: 'Hand up toward the belly', camera: CAM(70, 25),
    checks: { plantedContacts: [], measure: { name: 'trunkFlexion', min: 0, max: 180 } },
  },
  {
    id: 'arms-forward-and-behind-the-neck', name: 'Arms Forward and Behind the Neck', url: '',
    aliases: ['Reach forward and hands behind the head', 'Arm reach and neck pull drill', 'Forward reach to behind-neck'],
    bodyPart: 'Shoulders (deltoids)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff'], equipment: ['Body weight'],
    mechanics: 'Isolation (shoulder flexion, horizontal abduction and external rotation)', plane: 'Multiplanar',
    interp: 'authored from the hands at the chest: both straight arms reach forward at shoulder height, come back to the chest, then the hands go behind the neck with the elbows pulled wide and back, and back to the chest',
    muscles: { target: both('ant_deltoid', 'post_deltoid'), synergist: both('rhomboids_midtrap', 'infraspinatus', 'lat_deltoid', 'serratus'), stabilizer: ['core', ...both('spinal_extensors')] },
    act: { ant_deltoid: [0.1, 0.45], post_deltoid: [0.08, 0.45], rhomboids_midtrap: [0.08, 0.45], infraspinatus: [0.08, 0.4], lat_deltoid: [0.08, 0.4], serratus: [0.06, 0.35], core: [0.1, 0.2], spinal_extensors: [0.1, 0.25] },
    breathing: { pattern: 'Breathe out on the reach forward, breathe in as the elbows open behind the neck.', cadence: 'About 1 s per movement' },
    prescription: { reps: '10-12 rounds', load: 'Body weight (warm-up drill)', tempo: 'About 1 s per movement' },
    phases: [
      ['setup', 'Hands at the chest', 0.6, 'natural', 'Stand tall, feet hip width, hands in front of the chest, elbows out at shoulder height, palms down.', 0.15],
      ['forward', 'Reach forward', 1.0, 'exhale', 'Push both arms straight forward at shoulder height.', 0.5],
      ['back1', 'Hands to the chest', 0.9, 'inhale', 'Bring the hands back in front of the chest, elbows out.', 0.3],
      ['neck', 'Hands behind the neck', 1.1, 'inhale', 'Lift the hands over the head and place the fingertips behind the neck, elbows pulled wide and back.', 0.55],
      ['back2', 'Hands to the chest', 1.0, 'exhale', 'Bring the hands back in front of the chest and repeat.', 0.15],
    ],
    mistakes: [['Pushing the head forward when the hands go behind the neck', 'Keep the head tall; the hands rest lightly, no pulling on the neck.'], ['Arching the low back', 'Ribs down, glutes lightly braced.'], ['Elbows collapsing forward behind the neck', 'Open the elbows wide and squeeze the shoulder blades.']],
    kin: [['Shoulder flexion', 'Arms forward at about 90 degrees (shoulder height) (clinical opinion)'], ['Elbows behind the neck', 'Upper arms out to the sides about level with the shoulders, elbows bent, hands behind the neck (clinical opinion)'], ['Trunk', 'Upright and still (clinical opinion)'], ['Tempo', 'About 1 s per movement (clinical opinion)']],
    sources: ['ekstrom2003'],
    safety: { cautions: ['Never pull on the head or neck with the hands.'], modify: ['Tight shoulders: hands on top of the head instead of behind the neck.'], regressions: ['Smaller range.'], progressions: ['Hold each position 2 s.', 'Light band between the hands for the forward reach.'] },
    notes: { rhomboids_midtrap: 'Pull the shoulder blades together as the elbows open behind the neck (Ekstrom 2003 for middle trapezius work in retraction).', post_deltoid: 'Draws the elbows back behind the neck.', ant_deltoid: 'Holds the arms forward at shoulder height.', infraspinatus: 'Turns the upper arm out as the hands go behind the neck.' },
    pathLabel: 'Hands forward, back, behind the neck', pathPhase: 'neck', camera: CAM(40, 10),
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 15 } },
  },
  {
    id: 'elbow-touch-and-press-up', name: 'Elbow Touch and Press-up', url: '',
    aliases: ['Elbow squeeze to overhead press', 'Elbows together and press up', 'Bodyweight elbow touch press'],
    bodyPart: 'Shoulders (deltoids)', secondary: ['Upper chest', 'Upper trapezius', 'Serratus anterior', 'Triceps'], equipment: ['Body weight'],
    mechanics: 'Compound drill (horizontal adduction, then overhead press)', plane: 'Multiplanar',
    interp: 'authored from the goal-post position (upper arms out at shoulder height, elbows bent 90 degrees, fists up): the elbows squeeze together in front of the face, open back to the goal post, then the arms press straight up overhead and come back',
    muscles: { target: both('ant_deltoid', 'lat_deltoid'), synergist: both('pec', 'upper_traps', 'serratus', 'triceps'), stabilizer: ['core', ...both('spinal_extensors', 'infraspinatus')] },
    act: { ant_deltoid: [0.12, 0.55], lat_deltoid: [0.12, 0.5], pec: [0.06, 0.45], upper_traps: [0.08, 0.45], serratus: [0.08, 0.45], triceps: [0.06, 0.35], core: [0.1, 0.2], spinal_extensors: [0.1, 0.2], infraspinatus: [0.08, 0.3] },
    breathing: { pattern: 'Breathe out as the elbows squeeze together and as the arms press up; breathe in as they open and lower.', cadence: 'About 1 s per movement' },
    prescription: { reps: '10-12 rounds', load: 'Body weight (warm-up or shoulder endurance drill)', tempo: 'About 1 s per movement' },
    phases: [
      ['setup', 'Goal post', 0.6, 'natural', 'Stand tall, feet hip width. Upper arms out to the sides at shoulder height, elbows bent 90 degrees, fists up beside the head.', 0.25],
      ['touch', 'Elbows together', 1.0, 'exhale', 'Squeeze the elbows and forearms together in front of the face, fists up.', 0.55],
      ['open', 'Open', 0.9, 'inhale', 'Open the elbows back out to the goal post, chest tall.', 0.35],
      ['press', 'Press up', 1.0, 'exhale', 'Press both arms straight up overhead.', 0.6],
      ['lower', 'Lower', 1.0, 'inhale', 'Lower back to the goal post and repeat.', 0.25],
    ],
    mistakes: [['Elbows dropping below shoulder height', 'Keep the upper arms level with the shoulders in the squeeze.'], ['Arching the back on the press', 'Ribs down; press only as high as the trunk stays still.'], ['Shrugging', 'Shoulders down away from the ears.']],
    kin: [['Shoulder abduction', 'Upper arms at about 90 degrees (goal post), about 160-170 degrees overhead (clinical opinion)'], ['Horizontal adduction', 'Elbows meet in front of the face (clinical opinion)'], ['Elbow flexion', 'About 90 degrees in the goal post and squeeze, nearly straight overhead (clinical opinion)'], ['Tempo', 'About 1 s per movement (clinical opinion)']],
    sources: ['botton2013', 'saeterbakken2013'],
    safety: { modify: ['Shoulder pain overhead: skip the press and repeat only the elbow squeeze.'], regressions: ['Smaller press.'], progressions: ['Light dumbbells.', 'Hold each position 2 s.'] },
    notes: { ant_deltoid: 'Draws the elbows together in front (with the chest) and presses overhead (Botton 2013 for deltoid portions; Saeterbakken 2013 for presses).', lat_deltoid: 'Holds the arms out at shoulder height and presses up.', pec: 'Squeezes the elbows together in front of the face (horizontal adduction).' },
    pathLabel: 'Press up from the goal post', pathPhase: 'press', camera: CAM(55, 10),
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 15 } },
  },
  {
    id: 'forward-side-top-presses', name: 'Forward Side Top Presses', url: '',
    aliases: ['Front, side and overhead punches', 'Three-way arm press', 'Forward-side-up presses'],
    bodyPart: 'Shoulders (deltoids)', secondary: ['Triceps', 'Serratus anterior', 'Upper trapezius'], equipment: ['Body weight'],
    mechanics: 'Compound drill (presses in three directions)', plane: 'Multiplanar',
    interp: 'authored with the fists at the shoulders: both arms press straight forward and back, straight out to the sides and back, then straight up overhead and back',
    muscles: { target: both('ant_deltoid', 'lat_deltoid'), synergist: both('triceps', 'serratus', 'upper_traps', 'pec'), stabilizer: ['core', ...both('spinal_extensors')] },
    act: { ant_deltoid: [0.1, 0.5], lat_deltoid: [0.1, 0.5], triceps: [0.08, 0.45], serratus: [0.08, 0.45], upper_traps: [0.08, 0.4], pec: [0.06, 0.3], core: [0.1, 0.2], spinal_extensors: [0.1, 0.2] },
    breathing: { pattern: 'Breathe out on each press, breathe in as the fists come back.', cadence: 'About 0.8 s out, 0.8 s back' },
    prescription: { reps: '8-12 rounds', load: 'Body weight (light dumbbells as a progression)', tempo: 'About 0.8 s out, 0.8 s back' },
    phases: [
      ['setup', 'Fists at the shoulders', 0.5, 'natural', 'Stand tall, feet hip width, knees soft, fists at the front of the shoulders, elbows down, palms facing each other.', 0.2],
      ['fwd', 'Press forward', 0.8, 'exhale', 'Press both arms straight forward at shoulder height.', 0.5],
      ['back1', 'Back', 0.8, 'inhale', 'Bring the fists back to the shoulders.', 0.25],
      ['side', 'Press to the sides', 0.8, 'exhale', 'Press both arms straight out to the sides at shoulder height.', 0.55],
      ['back2', 'Back', 0.8, 'inhale', 'Bring the fists back to the shoulders.', 0.25],
      ['up', 'Press up', 0.8, 'exhale', 'Press both arms straight up overhead.', 0.6],
      ['back3', 'Back', 0.8, 'inhale', 'Lower the fists back to the shoulders and repeat.', 0.2],
    ],
    mistakes: [['Arms drifting below shoulder height in the forward and side presses', 'Press level with the shoulders.'], ['Arching the back on the overhead press', 'Ribs down, glutes lightly braced.'], ['Snapping the elbows straight', 'Reach long but stop just short of a hard lockout.']],
    kin: [['Shoulder elevation', 'Forward and side presses at about 90 degrees (shoulder height), overhead press about 160-170 degrees (clinical opinion)'], ['Elbow flexion', 'From fully bent at the shoulders to nearly straight in each press (clinical opinion)'], ['Trunk', 'Upright and still (clinical opinion)'], ['Tempo', 'About 0.8 s out, 0.8 s back (clinical opinion)']],
    sources: ['botton2013', 'saeterbakken2013'],
    safety: { modify: ['Shoulder pain overhead: replace the overhead press with a second forward press.'], regressions: ['Slower presses.', 'One direction at a time.'], progressions: ['Light dumbbells.', 'Faster presses for conditioning.'] },
    notes: { ant_deltoid: 'Presses the arms forward and overhead (Botton 2013).', lat_deltoid: 'Presses the arms out to the sides and overhead.', triceps: 'Straightens the elbows in each press.' },
    pathLabel: 'Presses forward, to the sides and up', pathPhase: 'up', camera: CAM(50, 10),
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 15 } },
  },
  {
    id: 'weighted-stone-standing-power-overhead-press', name: 'Weighted Stone Standing Power Overhead Press', url: '',
    aliases: ['Stone push press', 'Atlas stone overhead press (light stone)', 'Stone power press'],
    bodyPart: 'Shoulders (anterior and middle deltoid)', secondary: ['Triceps', 'Quadriceps and glutes (leg drive)', 'Core'], equipment: ['Stone (or medicine ball)'],
    difficulty: 'Intermediate', mechanics: 'Compound (leg drive and overhead press)', plane: 'Sagittal',
    interp: 'authored as a push press with a light stone held in both hands at the chest: a short dip of the knees, a fast drive up through the legs that starts the stone moving, and the arms finish the press overhead; then the stone comes back to the chest',
    muscles: { target: both('ant_deltoid', 'triceps'), synergist: both('lat_deltoid', 'upper_traps', 'serratus', 'quads', 'glute_max'), stabilizer: ['core', ...both('obliques', 'spinal_extensors', 'forearm_flexors', 'calves')] },
    act: PRESS_ACT,
    breathing: { pattern: 'Breathe in and brace before the dip, breathe out through the drive and press.', cadence: 'Dip 0.4 s, drive and press about 0.8 s, lower about 1.5 s' },
    prescription: { sets: '3-5', reps: '5-8', load: 'Stone or medicine ball you can press with a short dip', rest: '90-120 s', tempo: 'Fast drive, controlled lowering', progression: 'Heavier stone, then strict presses' },
    phases: [
      ['setup', 'Stone at the chest', 0.6, 'inhale', 'Stand with the feet hip width, the stone held in both hands at the chest, palms on its sides, elbows down and in front.', 0.2],
      ['dip', 'Dip', 0.5, 'hold', 'Brace and dip a short way by bending the knees, trunk upright, heels down.', 0.45],
      ['drive', 'Drive and press', 0.8, 'exhale', 'Drive up hard through the legs and press the stone straight up overhead.', 1],
      ['lockout', 'Lock out', 0.5, 'hold', 'Arms straight, stone over the middle of the feet, ribs down.', 0.7],
      ['lower', 'Lower to the chest', 1.6, 'inhale', 'Lower the stone under control back to the chest, absorbing with the knees.', 0.3],
    ],
    mistakes: [['Dipping by leaning forward at the hips', 'Bend the knees straight down, chest up.'], ['Pressing the stone forward away from the head', 'Press straight up; the head moves back slightly, then through.'], ['Arching the back at the lockout', 'Squeeze the glutes and keep the ribs down.']],
    kin: [['Knee flexion (dip)', 'Short dip, about 15-25 degrees (clinical opinion)'], ['Shoulder flexion', 'From the stone at the chest to about 160-170 degrees overhead (clinical opinion; standing presses load the deltoids, Saeterbakken 2013)', ['saeterbakken2013']], ['Elbow flexion', 'From strongly bent at the chest to straight overhead (clinical opinion)'], ['Trunk', 'Upright through the dip and drive (clinical opinion)'], ['Tempo', 'Dip 0.5 s, drive 0.8 s, lower 1.6 s (clinical opinion)']],
    sources: ['saeterbakken2013', 'oliva2020'],
    safety: { cautions: ['Keep the stone over the head and feet; if it drifts, lower it to the chest rather than chasing it.'], modify: ['Shoulder pain overhead: press only to forehead height or use a front push press with a dumbbell.'], regressions: ['Strict press with a lighter stone or ball.', 'Medicine ball push press.'], progressions: ['Heavier stone.', 'Pause at the lockout 2 s.'] },
    notes: { ant_deltoid: 'Prime mover of the overhead press (Saeterbakken 2013).', triceps: 'Straightens the elbows to finish the press.', quads: 'Drive the knees straight out of the dip.', glute_max: 'Extends the hips in the drive.', core: 'Braces the trunk so the leg drive reaches the stone (Oliva-Lozano 2020 for core activity in standing exercises).' },
    pathLabel: 'Stone straight up overhead', pathPhase: 'drive', camera: CAM(40, 10),
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 30 } },
  },
  {
    id: 'weighted-plate-front-rotation-raise', name: 'Weighted Plate Front Rotation Raise', url: '',
    aliases: ['Plate steering wheel raise', 'Plate front raise with rotation', 'Front raise steering wheel'],
    bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Rotator cuff', 'Forearms', 'Core (anti-rotation)'], equipment: ['Weight plate'],
    mechanics: 'Isolation (shoulder flexion with a rotation hold)', plane: 'Multiplanar',
    interp: 'authored holding a weight plate by its rim at 3 and 9 o\'clock, raising it with straight arms to shoulder height, turning it like a steering wheel to one side and then the other, back to level and lowering it',
    muscles: { target: both('ant_deltoid'), synergist: both('lat_deltoid', 'pec', 'serratus', 'upper_traps', 'infraspinatus'), stabilizer: [...both('forearm_flexors', 'obliques'), 'core', ...both('spinal_extensors')] },
    act: Object.assign({}, FRONT_ACT, { infraspinatus: [0.08, 0.45], forearm_flexors: [0.2, 0.55], obliques: [0.08, 0.35] }),
    breathing: { pattern: 'Breathe out as the plate rises, breathe steadily through the turns, breathe in as it lowers.', cadence: 'About 1.6 s up, 1 s each turn, about 2 s down' },
    prescription: { reps: '8-10', load: 'Light plate (5-10 kg)', tempo: '1.6 s up, 1 s each turn, 2 s down', progression: 'Heavier plate, or more turns per rep' },
    phases: [
      ['setup', 'Plate at the thighs', 0.6, 'natural', 'Stand tall, feet hip width, knees soft, a plate held by the rim at 3 and 9 o\'clock in front of the thighs, arms long.', 0.15],
      ['raise', 'Raise', 1.6, 'exhale', 'Raise the plate with straight arms to shoulder height.', 0.75],
      ['turnR', 'Turn right', 1.0, 'natural', 'Turn the plate to the right like a steering wheel, arms staying at shoulder height.', 0.9],
      ['turnL', 'Turn left', 1.4, 'natural', 'Turn it through level and on to the left.', 0.95],
      ['level', 'Level', 0.7, 'natural', 'Bring the plate back to level at shoulder height.', 0.85],
      ['lower', 'Lower', 2.0, 'inhale', 'Lower the plate slowly to the thighs.', 0.3],
      ['reset', 'Pause', 0.4, 'natural', 'Short pause, then repeat.', 0.15],
    ],
    mistakes: [['Arms dropping during the turns', 'Keep the plate at shoulder height through the whole turn.'], ['Twisting the trunk with the plate', 'Hips and ribs stay square; only the arms turn the plate.'], ['Leaning back to lift the plate', 'Brace the trunk; use a lighter plate.']],
    kin: [['Shoulder flexion', 'From about 15-20 degrees at the thighs to about 90 degrees (shoulder height) (clinical opinion; the front raise loads the anterior deltoid most, Coratella 2020).', ['coratella2020']], ['Plate rotation', 'About 45-60 degrees each way, like a steering wheel (clinical opinion)'], ['Grip', 'Rim at 3 and 9 o\'clock (clinical opinion)'], ['Trunk', 'Upright and square (clinical opinion)'], ['Tempo', 'About 1.6 s up, 1 s per turn, 2 s down (clinical opinion)']],
    sources: ['coratella2020', 'campos2020'],
    safety: { modify: ['Shoulder pain: smaller turns, plate just below shoulder height.'], regressions: ['Plate front raise without the turns.', 'Lighter plate.'], progressions: ['Heavier plate.', 'Two turns each way per rep.'] },
    notes: { ant_deltoid: 'Holds the arms at shoulder height through the raise and the turns (Coratella 2020).', infraspinatus: 'Rotator cuff: one arm turns out, the other in, as the plate turns.', obliques: 'Keep the trunk square against the turning load.' },
    pathLabel: 'Plate up, turn right, turn left', pathPhase: 'raise', camera: CAM(55, 10),
    checks: { measure: { name: 'kneeFlexion', min: 3, max: 15 } },
  },
  {
    id: 'elevanted-pike-push-up-from-deficit-with-parallettes', name: 'Elevanted Pike Push-up from deficit with parallettes', url: '',
    aliases: ['Elevated pike push-up from deficit with parallettes', 'Feet-elevated deficit pike push-up', 'Parallette pike push-up, feet on a box'],
    bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Triceps', 'Upper trapezius', 'Serratus anterior', 'Upper chest'], equipment: ['Body weight', 'Parallettes', 'Box'],
    difficulty: 'Advanced', mechanics: 'Compound (vertical push, elbow extension)', plane: 'Sagittal',
    interp: 'authored with the feet on a box, the hands on two low parallettes a little wider than the shoulders and the hips piked so the trunk is steep; the head lowers between the parallettes below hand level (the deficit), then the arms press back up ("Elevanted" in the catalogue name is the source spelling of "Elevated")',
    muscles: { target: both('ant_deltoid', 'triceps'), synergist: both('lat_deltoid', 'upper_traps', 'serratus', 'pec'), stabilizer: ['core', ...both('forearm_flexors', 'hip_flexors', 'spinal_extensors')] },
    act: { ant_deltoid: [0.25, 0.95], triceps: [0.2, 0.9], lat_deltoid: [0.2, 0.7], upper_traps: [0.15, 0.65], serratus: [0.15, 0.65], pec: [0.12, 0.5], core: [0.2, 0.45], forearm_flexors: [0.2, 0.45], hip_flexors: [0.12, 0.3], spinal_extensors: [0.12, 0.3] },
    breathing: { pattern: 'Breathe in as you lower, breathe out as you press.', cadence: 'About 2 s down, short pause, about 1.4 s up' },
    prescription: { sets: '3-4', reps: '4-8', load: 'Body weight (most of it on the hands)', rest: '120 s', tempo: '2-0.4-1.4-0.6 (down-pause-up-pause, seconds)', progression: 'Higher box, deeper deficit, then wall handstand push-ups' },
    phases: [
      ['top', 'Top', 0.6, 'natural', 'Feet on a box, hands on the parallettes a little wider than the shoulders, hips piked high, arms straight, head between the arms.', 0.5],
      ['lower', 'Lower', 2.0, 'inhale', 'Bend the elbows back toward the feet and lower the head between the parallettes, below the hands.', 0.85],
      ['bottom', 'Bottom', 0.4, 'hold', 'Brief pause with the head below hand level, hips still high.', 1],
      ['press', 'Press', 1.4, 'exhale', 'Press back up to straight arms, pushing the floor away.', 0.9],
      ['reset', 'Top', 0.6, 'natural', 'Re-set at the top and repeat.', 0.5],
    ],
    mistakes: [['Hips dropping toward a push-up', 'Keep the hips high over the shoulders; the trunk stays steep.'], ['Elbows flaring straight out', 'Elbows track back at about 45 degrees.'], ['Head hitting the floor', 'Lower under control, only as deep as you can press out of.']],
    kin: [['Hip angle', 'Hips piked, trunk-to-leg angle about 80-100 degrees (clinical opinion)'], ['Elbow flexion', 'From nearly straight to about 100-120 degrees at the bottom (clinical opinion)'], ['Head position', 'Head lowers below the level of the hands between the parallettes (clinical opinion)'], ['Trunk angle', 'Steep, head down (clinical opinion; pike and handstand variants shift push-up load toward the shoulders, Marcolin 2015)', ['marcolin2015']], ['Tempo', 'About 2 s down, 0.4 s pause, 1.4 s up (clinical opinion)']],
    sources: ['marcolin2015', 'saeterbakken2013'],
    safety: { cautions: ['Advanced: master pike push-ups on the floor and with the feet elevated first.', 'Blood rushes to the head: come down slowly between sets.'], modify: ['Wrist discomfort: parallettes keep the wrists neutral; keep them.'], regressions: ['Feet on the floor pike push-up.', 'Feet-elevated pike push-up without the deficit.'], progressions: ['Higher box.', 'Wall handstand push-up.'] },
    notes: { ant_deltoid: 'Prime mover of the vertical press in the inverted position (Marcolin 2015).', triceps: 'Straighten the elbows to press out of the deficit.', serratus: 'Keeps the shoulder blades rotated up and against the ribs overhead.' },
    pathLabel: 'Head between the parallettes', pathPhase: 'lower', camera: CAM(10, 8),
    checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 60, max: 140 } },
  },
];

function write(id) {
  const s = SPECS.find((x) => x.id === id); if (!s) throw new Error(`no spec ${id}`);
  const m = make(s), f = path.join(META, `${s.id}.json`);
  fs.writeFileSync(f, JSON.stringify(require('../clean-meta')(m), null, 1) + '\n');
  return m;
}
if (require.main === module) {
  const only = new Set(process.argv.slice(2));
  for (const s of SPECS) { if (only.size && !only.has(s.id)) continue; write(s.id); console.log(`wrote build/meta/${s.id}.json`); }
}
module.exports = { SPECS, make, write };
