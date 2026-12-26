// Band standing twisting crunch.
// Standing facing a pull-up bar, feet hip width, knees soft (planted leg contacts). A band is
// looped over the bar; both hands hold it by the forehead, elbows forward and down. The spine curls down while the trunk
// turns to the right, bringing the left elbow toward the right hip; the hands stay fixed to the head; then the trunk uncurls and turns back.
// authoredSide 'right' (the player mirrors for the other side). Built with b8-36 twistCrunch.
const B8 = require('./families/b8-36');
const { r1 } = require('./lib');
const ID = 'band-standing-twisting-crunch';
const meta = B8.meta({
  id: ID, name: 'Band standing twisting crunch', url: '',
  aliases: ['Standing band oblique crunch', 'Band standing cross crunch', 'Standing band crunch with twist'],
  bodyPart: 'Waist', secondary: ['Obliques'], equipment: ['Resistance band', 'Pull-up bar (anchor)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk flexion with rotation)', plane: 'Multiplanar', laterality: 'Unilateral (turn to the right; mirrored for the left)', side: 'right',
  muscles: B8.CRUNCH.muscles, notes: B8.CRUNCH.notes,
  breathing: ['Breathe out as you curl down and turn, in as you come back up.', 'About 1.2 s down, short squeeze, about 1.8 s up'],
  rx: ['3', '10-15 each side', '1 s down, 1 s squeeze, 2 s up', '2-3 times a week', 'Heavier band, then a longer squeeze'],
  phases: [['setup', 'Tall', 0, 0.5, 'inhale', 0.3, 'Stand facing the bar, knees soft, hands holding the band by the forehead, elbows forward.'],
    ['crunch', 'Curl and turn', 0.5, 1.7, 'exhale', 1, 'Curl the ribs toward the pelvis and turn the chest to the right, left elbow toward the right hip.'],
    ['squeeze', 'Squeeze', 1.7, 2.1, 'hold', 1, 'Squeeze the waist; the hands stay by the head.'],
    ['return', 'Uncurl', 2.1, 3.9, 'inhale', 0.6, 'Uncurl and turn back to the front against the band.'],
    ['reset', 'Reset', 3.9, 4.4, 'natural', 0.3, 'Tall again, band still taut; switch sides after the set.']],
  mistakes: [['Pulling with the arms', 'Keep the hands fixed by the head; move the trunk.'], ['Twisting without curling', 'Curl and turn together.'], ['Bending the knees to drop down', 'Keep the knees soft and still.'], ['Letting the band yank you upright', 'Come back up slowly.']],
  kin: B8.CRUNCH.kin, sources: ['mcgill1998', 'escamilla2006'],
  safety: { cautions: ['Low-back pain with loaded twisting: shorten the range (clinical opinion).'], modify: ['Lighter band.', 'Smaller turn.'], regressions: ['Band standing crunch.'], progressions: ['Heavier band.', 'Pause 2 s at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
B8.twistCrunch(meta, { kneel: false, rot: 30, barDX: 105 });
