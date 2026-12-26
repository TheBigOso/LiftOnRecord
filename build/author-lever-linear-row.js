// Machine Linear Row: seated, chest against the pad
// of a plate-loaded linear row machine (prop kind 'lever_machine', type seated_row, iso-lateral arms hanging from a pivot
// far above, so the handles travel on an almost straight, level line), feet flat. Palms facing in on vertical handles: from
// the arms long in front at chest height, the handles are rowed straight back to beside the lower ribs, elbows close to the
// body, then return. Bilateral, right arm solved on the arc and mirrored. Family build/families/b8-06.js seatedRow
// (gear-g3m.js arcPress).
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-linear-row', name: 'Machine Linear Row', base: 'lever-lying-t-bar-row', url: F.gv('videos', 24317, 'lever-linear-row-male'),
  aliases: ['Linear row machine', 'Plate-loaded chest-supported row (linear path)', 'Seated linear lever row'],
  equipment: ['Plate-loaded linear row machine (chest pad, iso-lateral arms, vertical handles)', 'Weight plates'],
  set: F.ROW_SET('Plate'),
  cues: ['Sit with the chest against the pad and the feet flat; reach forward and take both handles, palms facing in, arms long.', 'Breathe out and row the handles straight back to beside the lower ribs, elbows close to the body.', 'Squeeze the shoulder blades together with the chest still on the pad.', 'Breathe in and let the handles travel forward until the arms are long.', 'Let the shoulder blades reach forward at the end without leaving the pad.'],
  mistakes: [['Leaning back to pull', 'Keep the chest on the pad; lighten the plates.'], ['Shrugging the handles back', 'Drive the elbows back, shoulders down.'], ['Short range', 'Let the arms go long each rep.'], ['Flaring the elbows', 'Keep the elbows close to the trunk for this neutral-grip row.']],
  kin: F.ROW_KIN('Neutral: palms facing in on vertical handles (clinical opinion)', 'The handles travel on a nearly straight, level path (long lever arms; machine design)'),
});
F.seatedRow(meta, { radius: 150, side: 1, y0: -18, y1: -12, x1: 54 });
