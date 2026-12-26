// Table Top Bridge Pulse:
// reverse tabletop: sitting with the knees bent about 90 degrees and the feet flat (planted), hands on the floor behind
// and outside the shoulders with the fingers toward the feet (planted), hips lifted until the trunk and thighs are about
// level. From the top, drop the hips about 10 cm and drive them straight back up in short, quick pulses, squeezing the
// glutes at the top of each. The shoulders stay over the hands (trunk pivots about the shoulders). Built with b8-57
// tableTop (crab set-up of author-crab-knee-to-elbow.js).
const B = require('./families/b8-57');
const { L, H, r1, deg, keys } = B;

const meta = B.bm({
  id: 'table-top-bridge-pulse', name: 'Table Top Bridge Pulse', url: '',
  aliases: ['Reverse tabletop hip pulse', 'Tabletop bridge pulses', 'Crab bridge pulse'], secondary: ['Thighs (hamstrings)', 'Shoulders (rear deltoids)', 'Arms (triceps)', 'Core'],
  mechanics: 'Isolation (hip extension), short-range pulses in a reverse tabletop', camera: 'threeQuarter', props: [B.MAT(-5, 190, 100)],
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['triceps*', 'post_deltoid*', 'rhomboids_midtrap*', 'core', 'quads*'] },
  notes: { 'glute_max*': 'Drive the hips up into the tabletop each pulse (clinical opinion; bridge patterns load the gluteus maximus, Neto 2020).', 'hamstrings*': 'Assist hip extension with the knees bent (Lehecka 2017).', 'spinal_extensors*': 'Hold the trunk level (clinical opinion).', 'triceps*': 'Keep the elbows straight under body weight (clinical opinion).', 'post_deltoid*': 'Hold the arms back behind the body (clinical opinion).', 'rhomboids_midtrap*': 'Keep the chest open and the shoulders back (clinical opinion).', core: 'Holds the ribs down (clinical opinion).', 'quads*': 'Hold the knees at 90 degrees (clinical opinion).' },
  breathing: ['Breathe steadily; short exhale on each lift.', 'About 0.6 s per pulse'],
  rx: ['2-3', '15-25 pulses', 'Quick, controlled pulses', '2-3 times a week', 'Longer sets, then a single-leg tabletop pulse'],
  phases: [['setup', 'Tabletop', 0, 0.8, 'natural', 0.5, 'Sit with knees bent and feet flat, hands behind you with the fingers toward the feet; lift the hips until the trunk is level.'],
    ['pulse1', 'Pulse', 0.8, 1.4, 'exhale', 1, 'Drop the hips a little and drive them back up; squeeze.'],
    ['pulse2', 'Pulse', 1.4, 2.0, 'exhale', 1, 'Again: short and quick, shoulders over the hands.'],
    ['pulse3', 'Pulse', 2.0, 2.6, 'exhale', 1, 'Keep the knees over the ankles.'],
    ['pulse4', 'Pulse', 2.6, 3.2, 'exhale', 1, 'Squeeze the glutes at the top of each pulse.'],
    ['hold', 'Hold', 3.2, 3.8, 'natural', 0.7, 'Hold the tabletop and breathe.']],
  mistakes: [['Sitting back down between pulses', 'Keep the range short; the hips stay well off the floor.'], ['Shrugging the shoulders to the ears', 'Press the floor away and open the chest.'], ['Feet too close or too far', 'Knees about 90 degrees, shins vertical at the top.']],
  kin: [['Hip height', 'Trunk and thighs about level at the top (clinical opinion)'], ['Pulse range', 'Hips drop about 8 to 12 cm (clinical opinion)'], ['Knee flexion', 'About 90 degrees (clinical opinion)'], ['Tempo', 'About 0.6 s per pulse (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020'],
  safety: { cautions: ['Wrist discomfort: turn the fingers slightly out, or use fists.'], modify: ['Smaller range.'], regressions: ['Glute bridge pulses on the floor.'], progressions: ['Single-leg tabletop pulse.'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
});

const T = B.tableTop({ trunk: 0 });
const TOP = -1, LOW = 13;
const poses = { top: T.at(TOP), mid: T.at((TOP + LOW) / 2), low: T.at(LOW), topH: T.at(TOP - 0.6) };
const seq = [['top', 0], ['top', 0.8]];
for (let i = 0; i < 4; i++) { const t0 = 0.8 + i * 0.6; seq.push(['mid', t0 + 0.13], ['low', t0 + 0.26], ['mid', t0 + 0.42], ['top', t0 + 0.54], ['topH', t0 + 0.6]); }
seq.push(['top', 3.5], ['top', 3.8]);
const Wt = L.fk(poses.top, T.contacts), Wl = L.fk(poses.low, T.contacts);
B.run(meta, T.contacts, poses, keys(seq), {
  kin: {
    'Hip height': [`Pelvis ${r1(Wt.pelvis.p[1])} cm up; hips ${deg(poses.top.ch.hip_r.flex)} flexed`, 'Returns to the top each pulse'],
    'Pulse range': [`Trunk ${TOP}° from level at the top`, `Hips drop ${r1(Wt.pelvis.p[1] - Wl.pelvis.p[1])} cm (trunk ${LOW}°, hips ${deg(poses.low.ch.hip_r.flex)})`],
    'Knee flexion': [deg(H.kneeOf(Wt, 'r')), deg(H.kneeOf(Wl, 'r'))],
    'Tempo': ['Tabletop 0.8 s', '0.6 s per pulse, four pulses'],
  },
});
