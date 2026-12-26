// Cable Front Seated Row:
// 
// seated on a box facing a low pulley, feet braced on a foot plate (planted leg contacts). A straight bar held overhand,
// hands a little wider than the shoulders. From a full reach (arms long, shoulder blades forward, trunk about 12 degrees
// forward) the trunk comes upright as the bar is rowed to the lower chest, the elbows travelling back and a little out
// (about 40 degrees from the sides), shoulder blades drawn together; then the arms reach forward again. Bilateral (right
// arm solved, left mirrored). Family b7-03.js seatedBarRow (after author-cable-seated-wide-grip-row.js).
const B7 = require('./families/b7-03');
const ID = 'cable-front-seated-row';
const meta = B7.meta(B7.rowSpec({
  id: ID, name: 'Cable Front Seated Row', url: B7.gv(ID, 18091), aliases: ['Seated cable row to the chest, straight bar', 'Seated straight-bar cable row', 'Medium-grip seated cable row'],
  equipment: ['Cable machine (low pulley)', 'Straight bar', 'Box or bench seat', 'Foot plate'],
  muscles: { target: ['rhomboids_midtrap*', 'lats*'], synergist: ['post_deltoid*', 'biceps*', 'forearm_flexors*', 'infraspinatus*'], stabilizer: ['spinal_extensors*', 'core', 'upper_traps*'], lengthened: ['rhomboids_midtrap*', 'lats*'] },
  notes: { rhomboids_midtrap: 'Draw the shoulder blades together as the bar reaches the chest.', lats: 'Pull the upper arms back.', post_deltoid: 'Takes the elbows back and a little out.', biceps: 'Bend the elbows.', forearm_flexors: 'Hold the bar.', infraspinatus: 'Steadies the shoulder.', spinal_extensors: 'Hold the trunk tall.', core: 'Braces the trunk.', upper_traps: 'Stay quiet: no shrugging.' },
  phases: B7.rowPhases('Sit tall facing the low pulley, feet on the plate, knees soft; hold the bar overhand a little wider than the shoulders, arms long.',
    'Breathe out; sit tall and row the bar to the front of the lower chest, elbows back and a little out.', 'Shoulder blades together, chest up, shoulders down.',
    'Breathe in and let the arms reach forward under control.', 'Brief stretch at full reach with a long spine, then row again.'),
}));
module.exports = B7.seatedBarRow(meta, { HALF: +(process.env.HALF ?? 26), BAR: 120, lean: [12, -2], chest: 'chest', G: [+(process.env.GX ?? 6), +(process.env.GY ?? 20)], D1: [+(process.env.PL ?? -40), +(process.env.EL ?? 50)] });
