// Machine Stack Seated Low Row: seated, chest
// against the pad of a selectorized low row (prop kind 'lever_machine', type seated_row, iso-lateral arms on a pivot above,
// weight stack in front), feet flat. Palms facing in on vertical handles set low: from the arms long in front and below
// the chest, the handles are rowed back and slightly up to beside the waist, elbows close to the body, then return.
// Bilateral, right arm solved on the arc and mirrored. Family build/families/b8-06.js seatedRow (gear-g3m.js arcPress).
// GYM-242: the start grip is set lower and nearer (x1, y1) and the radius shorter, which puts the lever pivot about 30 cm
// ahead of the chest pad, so the handles travel back and slightly up and the lever arms stay in front of the arms.
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-stack-seated-low-row', name: 'Machine Stack Seated Low Row', base: 'lever-lying-t-bar-row', url: F.gv('videos', 23995, 'lever-stack-seated-low-row-male'),
  aliases: ['Selectorized low row', 'Seated low row machine (weight stack)', 'Machine low row'],
  equipment: ['Selectorized low row machine (weight stack, chest pad, iso-lateral arms, vertical handles)'],
  set: Object.assign(F.ROW_SET('Stack'), { 'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can row for the target reps with the chest on the pad and 1-3 reps in reserve.' }),
  cues: ['Set the seat so the handles sit below chest height; sit with the chest against the pad and the feet flat, take both handles, palms facing in, arms long.', 'Breathe out and row the handles back and slightly up to beside the waist, elbows close to the body.', 'Squeeze the shoulder blades back and down with the chest still on the pad.', 'Breathe in and let the handles travel forward until the arms are long.', 'Let the shoulder blades reach forward at the end without leaving the pad.'],
  mistakes: [['Leaning back to pull', 'Keep the chest on the pad; lighten the stack.'], ['Shrugging as you row', 'Pull the elbows back and down toward the hips.'], ['Short range', 'Let the arms go long each rep.'], ['Letting the stack slam', 'Return the handles under control.']],
  kin: F.ROW_KIN('Neutral: palms facing in on low vertical handles (clinical opinion)', 'The handles ride an arc back and slightly up toward the waist (machine design)'),
});
F.seatedRow(meta, { load: 'stack', radius: 100, side: 1, x0: 10, y0: -32, x1: 41, y1: -40, padDy: 12 });
