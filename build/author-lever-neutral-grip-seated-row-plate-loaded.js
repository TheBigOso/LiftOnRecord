// Machine Neutral Grip Seated Row (plate loaded): seated on
// a plate-loaded iso-lateral row machine (prop kind 'lever_machine', type seated_row re-fitted: arms hanging from a pivot
// high above and ahead, chest pad), feet flat, chest on the pad. Palms facing in on the vertical handles: from the arms
// reaching forward both handles are rowed back along the lever arc to beside the lower ribs, elbows close to the body,
// shoulder blades squeezed, then returned. Bilateral, right arm solved on the arc and mirrored. Family b8-05.js (row).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-neutral-grip-seated-row-plate-loaded', name: 'Machine Neutral Grip Seated Row (plate loaded)', base: 'cable-dual-handle-seated-neutral-grip-row',
  url: '',
  aliases: ['Plate-loaded seated row, neutral grip', 'Iso-lateral seated row (palms in)', 'Machine neutral-grip row'],
  equipment: ['Plate-loaded seated row machine (iso-lateral lever arms, chest pad, vertical handles)', 'Weight plates'],
  measure: { name: 'hipFlexion', min: 70, max: 100 },
  cautions: ['Plate load is user-chosen: start light and keep the chest on the pad.', 'Let the levers come back onto their stops before letting go.'],
  modify: ['Shoulder discomfort: shorten the range at the back.'], regressions: ['Lighter plates.', 'Seated cable row with two handles.'], progressions: ['Heavier plates.', 'Pause 2 s in the squeeze.'],
  cues: ['Sit with the chest on the pad and the feet flat; reach forward and take both vertical handles, palms facing in.', 'Breathe out and row both handles back to beside the lower ribs, elbows close to the body.', 'Squeeze the shoulder blades together with the chest still on the pad.', 'Breathe in and let the handles go forward along their arc until the arms are long.', 'Let the shoulder blades reach forward at the end, chest on the pad, then row again.'],
  mistakes: [['Leaning back off the pad', 'Keep the chest on the pad; the arms and shoulder blades do the work.'], ['Shrugging as you row', 'Drive the elbows back with the shoulders down.'], ['Short range', 'Let the arms go long each rep.'], ['Elbows flaring out', 'Keep the elbows close to the sides with the palms in.']],
  kin: B.ROWKIN('Neutral: palms facing in on vertical handles (clinical opinion)'),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Handles to the lower ribs' }],
});
const R = B.row(m, { grip: 'neutral', dz: 3, g0: [10, -20], g1: [58, -10] });
B.rowKin(R, { grip: 'Palms facing in on vertical handles' });
console.log(require('./families/gear-g3m').summary(m.exercise.name, R));
