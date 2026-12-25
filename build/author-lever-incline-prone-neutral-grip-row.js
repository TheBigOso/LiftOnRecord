// Machine Incline Prone Neutral Grip Row: chest-supported
// incline row machine: face down on a 40 degree incline pad (body set-up of author-lever-lying-t-bar-row.js: chest on the
// pad, chin over its top edge, balls of the feet planted behind), hands on the vertical (neutral) handles of a plate-loaded
// iso-lateral lever (one arm per side, pivot ahead of the pad). From the arms hanging straight the handles are
// rowed up along the lever arc to beside the lower chest, elbows close to the body, and lowered under control.
// Bilateral, right arm solved on the arc (sequential keys) and mirrored. Family build/families/b7-01.js proneRow.
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-incline-prone-neutral-grip-row', name: 'Machine Incline Prone Neutral Grip Row', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Chest-supported machine row, neutral grip', 'Incline lever row, hammer grip', 'Iso-lateral incline row, palms facing'],
  set: { 'exercise.equipment': ['Chest-supported incline row machine (incline chest pad, iso-lateral lever arms, vertical handles)', 'Weight plates'] },
  cues: ['Lie face down on the incline pad with the chest supported and the balls of the feet planted; take the vertical handles with the palms facing each other, arms hanging straight.', null, null, null, null],
  kin: [
    ['Elbow flexion', 'From straight arms to well bent at the lower ribs (clinical opinion)'],
    ['Shoulder extension', 'Elbows travel from below the shoulders to beside the trunk (clinical opinion)'],
    ['Grip', 'Neutral: palms facing each other on vertical handles about shoulder width apart (clinical opinion)'],
    ['Lever', 'Each handle rides an arc about a pivot ahead of the pad (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const RR = B7.proneRow(meta, { ANG: 40, handles: 'neutral', GZ: 3 });
B7.rowKin(RR, { grip: `Neutral handles ${Math.round(2 * RR.arc.G0[2])} cm apart` });
console.log(require('./families/gear-g3m').summary('Machine Incline Prone Neutral Grip Row', RR));
