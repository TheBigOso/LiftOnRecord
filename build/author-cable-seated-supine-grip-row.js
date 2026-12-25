// Cable Seated Supine grip Row:
// seated on a box facing a low pulley, feet braced on a foot plate (planted leg
// contacts, knees bent about 25 degrees). A straight bar held underhand (palms up), hands about shoulder width. From a
// full reach (arms long, shoulder blades forward, trunk about 14 degrees forward) the trunk comes upright as the bar is
// rowed to the navel, the elbows staying close to the sides and travelling well back, shoulder blades drawn together;
// then the arms reach forward again. Bilateral (right arm solved, left mirrored). Family b7-03.js seatedBarRow (after
// author-cable-seated-wide-grip-row.js).
const B7 = require('./families/b7-03');
const ID = 'cable-seated-supine-grip-row';
const meta = B7.meta(B7.rowSpec({
  id: ID, name: 'Cable Seated Supine grip Row', url: B7.gv(ID, 13819), aliases: ['Seated cable row, underhand grip', 'Reverse-grip seated cable row', 'Supinated seated row'],
  equipment: ['Cable machine (low pulley)', 'Straight bar', 'Box or bench seat', 'Foot plate'],
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'core', 'upper_traps*'], lengthened: ['lats*', 'rhomboids_midtrap*'] },
  notes: { lats: 'Pull the upper arms back close to the sides; the underhand grip keeps the elbows in.', rhomboids_midtrap: 'Draw the shoulder blades together at the finish.', biceps: 'Work hard with the palms up.', post_deltoid: 'Helps extend the shoulders.', forearm_flexors: 'Hold the bar.', spinal_extensors: 'Hold the trunk tall.', core: 'Braces the trunk.', upper_traps: 'Stay quiet: no shrugging.' },
  phases: B7.rowPhases('Sit tall facing the low pulley, feet on the plate, knees soft; hold the bar underhand, hands about shoulder width, arms long.',
    'Breathe out; sit tall and row the bar to the navel, elbows close to the sides.', 'Shoulder blades together, elbows behind the trunk, chest up.',
    'Breathe in and let the arms reach forward under control.', 'Brief stretch at full reach with a long spine, then row again.'),
}));
module.exports = B7.seatedBarRow(meta, { HALF: +(process.env.HALF ?? 21), BAR: 120, under: true, G: [+(process.env.GX ?? 5), +(process.env.GY ?? 30)], D1: [+(process.env.PL ?? -60), +(process.env.EL ?? 30)] });
