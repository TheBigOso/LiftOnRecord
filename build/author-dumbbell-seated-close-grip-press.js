// Dumbbell Seated Close Grip Press: seated on an upright bench,
// two dumbbells held together in a neutral grip (palms facing, handles front to back, plates touching) in front of the
// chin with the elbows forward; press them up together to nearly straight arms overhead and lower back to the chin.
// Bilateral. Base: b3-shoulders seated (85-degree back pad, as the seated dumbbell shoulder press); arm keys: b8-20.js closePressKeys.
const B = require('./families/b8-20');
B.closePress(B.closePressSpec({ id: 'dumbbell-seated-close-grip-press', name: 'Dumbbell Seated Close Grip Press', url: '', aliases: ['Seated close-grip dumbbell shoulder press', 'Seated neutral-grip press, dumbbells together'], seated: true }), { seated: true });
