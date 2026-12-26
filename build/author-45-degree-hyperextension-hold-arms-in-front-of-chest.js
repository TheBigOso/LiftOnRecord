// 45 degree Hyperextension Hold (arms in front of chest):
// 45-degree back extension bench (gear pack hyperextension_bench), soles on the foot plate under the
// heel roller, legs straight, thighs on the hip pad just below the hip crease, arms crossed on the chest. One controlled
// hinge down and back up to set the position, then an isometric hold with the body in one line along the bench (6 s
// shown). Built by g3-benches.hyper45 (same body, pad fit and arm pose as
// author-45-degrees-hyperextension-arms-in-front-of-chest.js); the hold is the long top phase. Bilateral.
const F = require('./families/b7-29');
const GB3 = require('./families/g3-benches');

const meta = F.meta({
  id: '45-degree-hyperextension-hold-arms-in-front-of-chest', name: '45 degree Hyperextension Hold (arms in front of chest)', url: '',
  aliases: ['45-degree back extension hold, arms crossed', 'Isometric Roman chair hold', 'Back extension iso-hold'],
  bodyPart: 'Hips (glutes)', secondary: ['Lower back (erector spinae)', 'Thighs (hamstrings)'], equipment: ['Hyperextension bench (45 degree)'],
  difficulty: 'Beginner', mechanics: 'Isometric (hip and spine extensors)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['spinal_extensors*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*'], stabilizer: ['core', 'calves*', 'rhomboids_midtrap*'] },
  notes: { 'spinal_extensors*': 'Hold the trunk in line with the legs; back-extension holds load the erector spinae isometrically (Callaghan 1998 on extensor loading).', 'glute_max*': 'Hold the hips extended against the tilt of the bench (clinical opinion).', 'hamstrings*': 'Help hold the hips extended.', 'adductors*': 'Adductor magnus assists hip extension.', core: 'Keeps the ribs down so the low back does not arch past the line.', 'calves*': 'Press the soles into the foot plate.', 'rhomboids_midtrap*': 'Hold the shoulder blades set with the arms crossed.' },
  breathing: ['Breathe steadily through the hold; do not hold your breath.', 'Short breaths in and out through the 6 s hold'],
  rx: ['2-4', '1 hold of 20-45 s per set (6 s shown)', 'one rep to set, then hold', '2-3 times a week', 'Longer holds, then a plate held at the chest'],
  phases: [['setup', 'Body in line', 0, 0.5, 'natural', 0.6, 'Feet on the plate, heels under the roller, pad just below the hip crease, arms crossed on the chest, body in one line.'],
    ['lower', 'Hinge down', 0.5, 2.3, 'inhale', 0.4, 'Hinge down slowly at the hips, back long.'],
    ['bottom', 'Bottom', 2.3, 2.6, 'hold', 0.4, 'Brief pause at the bottom.'],
    ['raise', 'Raise', 2.6, 4.0, 'exhale', 0.9, 'Raise the trunk back to the leg line with the glutes and back.'],
    ['hold', 'Hold', 4.0, 10.0, 'natural', 1, 'Hold the body in one line along the bench: no arching past the line, ribs down, glutes tight; breathe.']],
  mistakes: [['Arching past the leg line', 'Hold the body straight from heels to head.'], ['Sagging during the hold', 'Squeeze the glutes and keep the chest up; end the set when the line breaks.'], ['Holding the breath', 'Keep breathing steadily.']],
  kin: [['Hip flexion', 'Body in line during the hold; the setting rep hinges to about 70-80 degrees (clinical opinion)'], ['Lumbar flexion', 'Neutral in the hold, no hyperextension (McGill 1998)', ['mcgill1998']], ['Trunk to the leg line', 'In line during the hold (clinical opinion)'], ['Hip pad', 'Pad below the hip crease so the pelvis is free to rotate (clinical opinion)'], ['Arms', 'Crossed on the chest (clinical opinion)']],
  sources: ['callaghan1998', 'mcgill1998'],
  safety: { cautions: ['Low back pain: shorten the hold or skip the setting rep.', 'Set the pad so the hips are free to hinge.'], modify: ['Hands behind the head makes it harder; arms crossed is easier.'], regressions: ['Prone floor back extension hold (Lying Hyperextension Hold).'], progressions: ['Longer holds.', 'Plate held at the chest.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'],
});
const ex = GB3.hyper45(meta, { arms: 'cross' });
F.finish(ex, F.CA.scan(ex), { pad: 3 });
