// Machine Bent Over Low Row: bent well over with the chest
// supported on a low-angled pad (25 degrees from horizontal; body set-up of author-lever-lying-t-bar-row.js: chest on the
// pad, chin over its top edge, balls of the feet planted behind), hands on the vertical (neutral) handles of a plate-loaded
// iso-lateral lever (one arm per side). From the arms hanging straight the handles are rowed low, back toward the hips,
// elbows close to the body, and lowered under control. Bilateral, right arm solved on the arc (sequential keys) and
// mirrored. Family build/families/b7-01.js proneRow. The machine's standing frame is drawn as the chest pad on a bench
// base; a standing machine without a chest pad would need the hinge held by the athlete.
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-bent-over-low-row', name: 'Machine Bent Over Low Row', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Chest-supported bent-over machine row to the hips', 'Lever low row, bent over', 'Iso-lateral bent-over row, neutral grip'],
  set: { 'exercise.equipment': ['Chest-supported bent-over row machine (low chest pad, iso-lateral lever arms, vertical handles)', 'Weight plates'], 'checks.measure': { name: 'hipFlexion', min: 15, max: 80 } },
  cues: ['Bend well over with the chest on the low pad and the balls of the feet planted; take the vertical handles with the palms facing each other, arms hanging straight.', 'Breathe out and row the handles low, back toward the hips, elbows sliding past the sides close to the body.', 'Squeeze the shoulder blades together with the chest still on the pad.', null, null],
  kin: [
    ['Elbow flexion', 'From straight arms to bent with the hands beside the hips (clinical opinion)'],
    ['Shoulder extension', 'Elbows travel from below the shoulders back past the trunk (clinical opinion)'],
    ['Grip', 'Neutral: palms facing each other on vertical handles about shoulder width apart (clinical opinion)'],
    ['Lever', 'Each handle rides an arc about a pivot ahead of the pad (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with unsupported bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const RR = B7.proneRow(meta, { ANG: +(process.env.ANG ?? 25), handles: 'neutral', GZ: 3, G0: [-26, 4, 3], elbow0: [-0.75, -0.6, 0.25], NK: 14, FOOT: [+(process.env.FX ?? -40), 26], S_ALONG: +(process.env.SA ?? 23) });
B7.rowKin(RR, { grip: `Neutral handles ${Math.round(2 * RR.arc.G0[2])} cm apart` });
console.log(require('./families/gear-g3m').summary('Machine Bent Over Low Row', RR));
