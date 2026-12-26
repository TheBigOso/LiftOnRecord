// Machine Reverse Vertical Hack Squat: squat facing
// a plate-loaded vertical hack squat (modelled with the hack squat sled turned round, prop kind 'sled', type hack_squat,
// rotY 180): chest on the carriage pad, shoulders under the shoulder pads, hands on the handles in front, the trunk only
// about 18 degrees forward of vertical on steep, nearly vertical rails, feet hip width on the flat platform. The trunk keeps
// its angle while the hips slide down and a little back, knees bending to about 95 degrees, hips about 85; then drive back
// up. Bilateral. Family build/families/b8-06.js reverseHack (gear-g3lower.js helpers).
const F = require('./families/b8-06');
const ID = 'lever-reverse-vertical-hack-squat';
F.meta({
  id: ID, name: 'Machine Reverse Vertical Hack Squat', base: 'sled-hack-squat', url: F.gv('videos', 13736, 'lever-reverse-vertical-hack-squat'),
  aliases: ['Reverse vertical hack squat', 'Facing-in vertical hack squat', 'Vertical hack squat facing the pad'], difficulty: 'Intermediate',
  bodyPart: 'Hips (glutes)', equipment: ['Vertical hack squat machine (plate-loaded), used facing the pad'], measure: { name: 'kneeFlexion', min: 88, max: 105 },
  cues: ['Step in facing the pad: chest on the pad, shoulders under the shoulder pads, hands on the handles. Feet about hip width on the platform; release the safety catches.',
    'Brace and sit straight down and a little back: the carriage rides down the steep rails with you, chest on the pad.',
    'Knees about 90 degrees, heels flat, back flat; no bounce.',
    'Drive through the whole foot and squeeze the glutes to push the carriage back up; breathe out past the hardest part.',
    'Knees straight but not locked; re-brace. After the last rep turn the safety catches back in.'],
  mistakes: [['Rounding the lower back at the bottom', 'Stop the descent where the back starts to round.'], ['Heels lifting off the platform', 'Feet a little further back on the platform; push through the whole foot.'], ['Knees caving in on the way up', 'Push the knees out over the toes; lighter load.'], ['Chest coming off the pad', 'Keep the trunk on the pad and let the rails set the angle.']],
  kin: [['Knee flexion', 'To about 90-100 degrees of knee flexion (common coaching; Straub 2024 on squat depth)', ['straub2024']], ['Hip flexion', 'Hips and knees bend together; facing the pad lets the hips sit back a little (clinical opinion)'], ['Back angle', 'Chest on the pad; steep rails keep the trunk nearly upright (machine design)'], ['Foot position', 'Feet about hip width, toes out a little (common coaching)'], ['Carriage travel', 'Fixed by the rails'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
  set: { 'exercise.safety.cautions': ['Set the safety catches before loading, and learn where the release levers are.', 'Keep the back flat; stop the descent where it starts to round.', 'Knee pain: shorten the range.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], 'exercise.safety.regressions': ['Sled hack squat (regular).', 'Bodyweight box squat.'], 'exercise.safety.progressions': ['Pause at the bottom.', 'Slower lowering.'], 'camera.default': 'side' },
});
F.reverseHack(ID, { padBack: +(process.env.PB ?? 36), padLen: +(process.env.PL ?? 46), lean: +(process.env.LEAN ?? 18), beta: +(process.env.BETA ?? 8), kBot: 95, stance: 14, toe: 10 });
