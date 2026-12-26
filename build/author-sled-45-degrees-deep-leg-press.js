// Sled 45 degrees Deep Leg Press: bilateral press on a 45-degree
// plate-loaded leg press sled (prop kind 'sled', type leg_press, src/gear/g3lower-sled.js). Seated with the hips on the seat
// and the back on the pad, hands on the side handles. Feet a little wider than the hips and a little higher on the plate, toes out: the carriage slides on 45-degree rails and follows the balls of the feet, from nearly straight knees down to about 115 degrees of knee bend (thighs close to the chest, pelvis still on the seat) and back up.
// Family gear-g3lower.js legPressAuthor, b8-05.js (meta).
const B = require('./families/b8-05');
const G = require('./families/gear-g3lower');
B.meta({
  id: 'sled-45-degrees-deep-leg-press', name: "Sled 45 degrees Deep Leg Press", base: 'sled-glute-dominant-leg-press', camera: false,
  url: '',
  aliases: ["Deep 45-degree leg press","Full-range sled leg press","Deep incline leg press"], bodyPart: 'Hips',
  equipment: ['45-degree leg press (plate-loaded sled)', 'Weight plates'],
  measure: { name: 'kneeFlexion', min: 100, max: 125 },
  muscles: {"target":["quads_r","quads_l","glute_max_r","glute_max_l"],"synergist":["adductors_r","adductors_l","hamstrings_r","hamstrings_l"],"stabilizer":["core","forearm_flexors_r","forearm_flexors_l"],"lengthened":["glute_max_r","glute_max_l"]},
  cues: ["Sit with the hips and back flat on the pads, hold the side handles; feet a little wider than the hips, toes out. Press the sled out and release the stops.","Breathe in and let the sled come down slowly into a deep bend, knees tracking out over the toes.","Go as deep as you can with the pelvis still on the seat; the thighs come close to the chest.","Breathe out and drive the plate away through the heels and mid-foot.","Legs nearly straight, knees soft; re-set the stops after the last rep."],
  mistakes: [["Pelvis rolling off the seat at the bottom","Stop just above the depth where the lower back curls."],["Bouncing out of the bottom","Control the turnaround; pause briefly."],["Knees caving in","Push the knees out over the toes."],["Heels lifting","Keep the whole foot on the plate."]],
  kin: [['Knee flexion', 'Knee forces rise with knee flexion in the leg press (Escamilla 1998)', ['escamilla1998']], ['Hip flexion', 'Hips flex at the bottom while the pelvis stays on the seat (common coaching)'], ['Ankle', 'Heel stays down on the plate; the ankle bends with the knee (common coaching)'], ['Seat and back', 'Hips and back stay on the pads through the rep (machine design)'], ['Plate travel', 'The sled slides on straight rails at 45 degrees (machine design)'], ['Foot position', "Feet a little wider than the hips, toes out, for room to bend deeply (common coaching)"], ['Tempo', 'Controlled, about 2 s toward you and 1-1.5 s press (clinical opinion)']],
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [105,125], label: 'Knee bend at the bottom' }],
});
G.legPressAuthor('sled-45-degrees-deep-leg-press', { mode: 'sled', seat: { x: -30, y: 42, d: 40, w: 46, t: 8 }, back: { x: -48, y: 44, h: 70, w: 46, t: 9, angle: 70 }, dirDeg: 45, plateTilt: 30, h: -6, stance: 15, toe: 12, kTop: 12, kBot: 115, plate: { w: 76, h: 60, t: 4 } });
