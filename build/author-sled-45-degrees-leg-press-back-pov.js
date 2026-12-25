// Sled 45 degrees Leg Press (Back POV):
// the standard bilateral 45-degree sled leg press (prop kind 'sled',
// type leg_press, sled mode). Seated with the hips on the seat and the back on the 55-degree pad, hands on the side
// handles; feet hip width in the middle of the plate, toes out a little. The carriage slides down its 45-degree rails until
// the knees are bent about 95 degrees and is pressed back to nearly straight legs. Bilateral. Family gear-g3lower.js
// (legPressAuthor); meta from the glute-dominant sled press (b7-01 metaFrom) with the standard foot placement.
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'sled-45-degrees-leg-press-back-pov', name: 'Sled 45 degrees Leg Press (Back POV)', base: 'sled-glute-dominant-leg-press',
  url: '',
  aliases: ['45-degree leg press', 'Sled leg press', 'Incline sled leg press', 'Plate-loaded 45-degree leg press'],
  cues: ['Sit with the hips and back flat on the pads and hold the side handles. Feet hip width in the middle of the plate, toes out a little; press the sled out to nearly straight legs and release the stops.',
    'Breathe in and let the sled come down under control, knees tracking over the toes.',
    'Stop with the knees bent about 90 degrees, before the lower back starts to curl off the pad.',
    'Breathe out and press the whole foot into the plate back to nearly straight legs.',
    'Knees soft at the top; re-set the stops after the last rep.'],
  phaseLabels: [null, null, 'Bottom: knee about 95°'],
  mistakes: [['Lower back curling off the pad at the bottom', 'Stop the descent a little earlier.'], ['Heels lifting off the plate', 'Keep the whole foot flat and press through the mid-foot and heel.'], ['Knees caving in', 'Push the knees out in line with the toes.'], ['Locking the knees hard at the top', 'Stop just short of a hard lockout.']],
  set: {
    'exercise.bodyPart': 'Thighs (quadriceps)', 'exercise.secondaryBodyParts': ['Hips (glutes)'],
    'exercise.difficulty': 'Beginner',
    'exercise.muscleNotes.quads_r': 'Prime mover: straightens the knee as the sled is pressed away; closed-chain knee extension (Escamilla et al. 1998).',
    'exercise.muscleNotes.quads_l': 'Prime mover: straightens the knee as the sled is pressed away; closed-chain knee extension (Escamilla et al. 1998).',
    'exercise.muscleNotes.glute_max_r': 'Extends the hip from the bent position at the bottom (clinical opinion).',
    'exercise.muscleNotes.glute_max_l': 'Extends the hip from the bent position at the bottom (clinical opinion).',
    'exercise.safety.progressions': ['Single-leg 45-degree press.', 'Pause at the bottom.', 'Slower lowering (3 s).'],
    'exercise.safety.regressions': ['Lighter load, shorter range.', 'Body-weight box squat.'],
  },
  kin: [
    ['Knee flexion', 'From nearly straight to about 90 degrees; knee forces rise with knee flexion in the leg press (Escamilla 1998)', ['escamilla1998']],
    ['Hip flexion', 'Hips flex with the knees while the pelvis stays on the seat (common coaching)'],
    ['Ankle', 'Heels stay down on the plate; the ankle bends with the knee (common coaching)'],
    ['Seat and back', 'Hips and back stay on the pads through the rep (machine design)'],
    ['Plate travel', 'The carriage slides along fixed 45-degree rails (machine design)'],
    ['Foot position', 'Feet hip width in the middle of the plate: the standard placement, between the quad-biased low stance and the glute-biased high stance (common coaching)'],
    ['Tempo', 'Controlled, about 2 s down and 1-1.5 s press (clinical opinion)'],
  ],
});
const G = require('./families/gear-g3lower');
G.legPressAuthor('sled-45-degrees-leg-press-back-pov', { mode: 'sled', seat: { x: -30, y: 42, d: 40, w: 46, t: 8 }, back: { x: -48, y: 44, h: 70, w: 46, t: 9, angle: 55 }, dirDeg: 45, plateTilt: 30, h: -2, stance: 13, toe: 8, kTop: 10, kBot: 95, plate: { w: 76, h: 60, t: 4 } });
