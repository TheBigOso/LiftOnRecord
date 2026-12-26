// Sled 45 degrees Narrow Stance Leg Press: bilateral press on a 45-degree
// plate-loaded leg press sled (prop kind 'sled', type leg_press, src/gear/g3lower-sled.js). Seated with the hips on the seat
// and the back on the pad, hands on the side handles. Feet close together (about 10 cm apart) low in the middle of the plate, toes forward: the carriage slides on 45-degree rails and follows the balls of the feet, from nearly straight knees down to about 95 degrees and back up.
// Family gear-g3lower.js legPressAuthor, b8-05.js (meta).
const B = require('./families/b8-05');
const G = require('./families/gear-g3lower');
B.meta({
  id: 'sled-45-degrees-narrow-stance-leg-press', name: "Sled 45 degrees Narrow Stance Leg Press", base: 'sled-glute-dominant-leg-press', camera: false,
  url: '',
  aliases: ["Narrow-stance 45-degree leg press","Close-feet sled leg press","Narrow leg press"], bodyPart: 'Thighs',
  equipment: ['45-degree leg press (plate-loaded sled)', 'Weight plates'],
  measure: { name: 'kneeFlexion', min: 80, max: 110 },
  muscles: {"target":["quads_r","quads_l"],"synergist":["glute_max_r","glute_max_l","adductors_r","adductors_l","hamstrings_r","hamstrings_l"],"stabilizer":["core","forearm_flexors_r","forearm_flexors_l"]},
  cues: ["Sit with the hips and back flat on the pads, hold the side handles; feet close together low in the middle of the plate, toes forward. Press the sled out and release the stops.","Breathe in and let the sled come down under control, knees travelling straight forward over the toes.","Stop with the knees at about 90 degrees, before the lower back starts to curl off the pad.","Breathe out and press the plate away through the whole foot.","Legs nearly straight, knees soft; re-set the stops after the last rep."],
  mistakes: [["Heels lifting off the plate","Press through the whole foot; shorten the range if needed."],["Knees drifting apart or together","Keep the knees in line with the feet."],["Lower back curling off the pad","Stop the descent earlier."],["Locking the knees hard at the top","Stop just short of straight."]],
  kin: [['Knee flexion', 'Knee forces rise with knee flexion in the leg press (Escamilla 1998)', ['escamilla1998']], ['Hip flexion', 'Hips flex at the bottom while the pelvis stays on the seat (common coaching)'], ['Ankle', 'Heel stays down on the plate; the ankle bends with the knee (common coaching)'], ['Seat and back', 'Hips and back stay on the pads through the rep (machine design)'], ['Plate travel', 'The sled slides on straight rails at 45 degrees (machine design)'], ['Foot position', "Feet close together and low on the plate, which shifts the work toward the quadriceps (common coaching)"], ['Tempo', 'Controlled, about 2 s toward you and 1-1.5 s press (clinical opinion)']],
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85,105], label: 'Knee bend at the bottom' }],
});
G.legPressAuthor('sled-45-degrees-narrow-stance-leg-press', { mode: 'sled', seat: { x: -30, y: 42, d: 40, w: 46, t: 8 }, back: { x: -48, y: 44, h: 70, w: 46, t: 9, angle: 55 }, dirDeg: 45, plateTilt: 30, h: 2, stance: 5.5, toe: 3, kTop: 10, kBot: 95, plate: { w: 76, h: 60, t: 4 } });
