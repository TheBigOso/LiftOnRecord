// Sled Reverse Hack Squat: squat facing a
// plate-loaded hack squat sled (prop kind 'sled', type hack_squat, turned round with rotY 180 so the carriage pad is on the
// chest): chest and belly on the pad, shoulders under the shoulder pads, hands on the carriage handles in front, trunk
// leaning forward about 35 degrees, feet hip width on the flat platform. The carriage only slides on its rails, so the trunk
// keeps its angle while the hips travel back and down parallel to the rails, the knees bending to about 95 degrees; then
// drive back up. Bilateral. Family build/families/b8-06.js reverseHack (gear-g3lower.js helpers).
const F = require('./families/b8-06');
const ID = 'sled-reverse-hack-squat';
F.meta({
  id: ID, name: 'Sled Reverse Hack Squat', base: 'sled-hack-squat', url: F.gv('videos', 5128, 'sled-reverse-hack-squat'),
  aliases: ['Reverse hack squat', 'Facing-in hack squat', 'Hack squat facing the pad'], difficulty: 'Intermediate',
  bodyPart: 'Thighs (quadriceps)', equipment: ['Hack squat machine (plate-loaded sled), used facing the pad'], measure: { name: 'kneeFlexion', min: 88, max: 105 },
  cues: ['Step in facing the pad: chest and belly on the pad, shoulders under the shoulder pads, hands on the handles. Feet about hip width on the platform; release the safety catches.',
    'Brace and sit the hips back and down: the carriage slides down the rails with you while the chest stays on the pad.',
    'Knees about 90 degrees, heels flat, back flat; no bounce.',
    'Drive the platform away through the whole foot and push the hips forward and up the rails; breathe out past the hardest part.',
    'Knees straight but not locked; re-brace. After the last rep turn the safety catches back in.'],
  mistakes: [['Rounding the lower back at the bottom', 'Stop the descent where the back starts to round.'], ['Heels lifting off the platform', 'Sit the hips back and push through the whole foot.'], ['Knees caving in on the way up', 'Push the knees out over the toes; lighter load.'], ['Chest coming off the pad', 'Keep the trunk on the pad and let the rails set the angle.']],
  kin: [['Knee flexion', 'To about 90-100 degrees of knee flexion (common coaching; Straub 2024 on squat depth)', ['straub2024']], ['Hip flexion', 'The forward trunk lets the hips sit back, loading the glutes and hamstrings more than a regular hack squat (clinical opinion)'], ['Back angle', 'Chest on the pad; the sled carries the trunk along rails at a fixed angle (machine design)'], ['Foot position', 'Feet about hip width, toes out a little (common coaching)'], ['Carriage travel', 'Fixed by the rails'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
  set: { 'exercise.safety.cautions': ['Set the safety catches before loading the sled, and learn where the release levers are.', 'Keep the back flat; stop the descent where it starts to round.', 'Knee pain: shorten the range.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], 'exercise.safety.regressions': ['Sled hack squat (regular).', 'Bodyweight box squat.'], 'exercise.safety.progressions': ['Pause at the bottom.', 'Slower lowering.'], 'camera.default': 'side' },
});
F.reverseHack(ID, { padBack: +(process.env.PB ?? 40), padLen: +(process.env.PL ?? 50), lean: +(process.env.LEAN ?? 35), beta: +(process.env.BETA ?? -2), kBot: 95, stance: 14, toe: 10 });
