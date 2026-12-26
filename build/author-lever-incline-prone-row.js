// Machine Incline Prone Row: chest-supported incline row
// machine: face down on a 40 degree incline pad (body set-up of author-lever-lying-t-bar-row.js), overhand grip on the
// horizontal handles of a plate-loaded iso-lateral lever (one arm per side, pivot ahead of the pad), a little wider than
// the shoulders (handles 8 cm outside each shoulder joint). From the arms hanging straight the handles are rowed up along
// the lever arc, elbows travelling up and back, a little out from the trunk, then lowered under control. Bilateral, right arm solved on
// the arc (sequential keys) and mirrored. Family build/families/b7-01.js proneRow.
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-incline-prone-row', name: 'Machine Incline Prone Row', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Chest-supported machine row, overhand grip', 'Incline lever row', 'Iso-lateral incline row, palms down'],
  set: {
    'exercise.equipment': ['Chest-supported incline row machine (incline chest pad, iso-lateral lever arms, horizontal handles)', 'Weight plates'],
    'exercise.muscles': { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'post_deltoid_r', 'post_deltoid_l'], synergist: ['biceps_r', 'biceps_l', 'infraspinatus_r', 'infraspinatus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'] },
    'exercise.muscleNotes.post_deltoid_r': 'Draws the upper arm back and out as the elbows travel back.', 'exercise.muscleNotes.post_deltoid_l': 'Draws the upper arm back and out as the elbows travel back.',
  },
  cues: ['Lie face down on the incline pad with the chest supported and the balls of the feet planted; take the horizontal handles overhand, a little wider than the shoulders, arms hanging straight.', 'Breathe out and row the handles up, elbows travelling up and back, a little out from the body.', null, null, null],
  kin: [
    ['Elbow flexion', 'From straight arms to well bent at the top (clinical opinion)'],
    ['Shoulder extension', 'Elbows travel from below the shoulders up and back beside the trunk (clinical opinion)'],
    ['Grip', 'Pronated: overhand on horizontal handles a little wider than the shoulders (clinical opinion)'],
    ['Lever', 'Each handle rides an arc about a pivot ahead of the pad (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const RR = B7.proneRow(meta, { maxOffArc: 1.2, NK: +(process.env.NK ?? 20), ease: (f) => Math.sin((f * Math.PI) / 2), ANG: 40, handles: 'pronated', GZ: +(process.env.GZ ?? 8), G0: [+(process.env.GU ?? -17), +(process.env.GV ?? 0), +(process.env.GZ ?? 8)], elbow0: [-0.2, -0.5, 0.85], g1: { plane: 85, elev: 55, axial: 0, pron: +(process.env.P1 ?? 170), flex: 8 }, g0: { plane: 75, elev: 75, axial: +(process.env.AX ?? 0), pron: +(process.env.P1 ?? 170), flex: 100 } });
B7.rowKin(RR, { grip: `Overhand handles ${Math.round(2 * RR.arc.G1[2])} cm apart` });
console.log(require('./families/gear-g3m').summary('Machine Incline Prone Row', RR));
