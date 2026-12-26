// Rounded Back Extension:
// a 45-degree back extension done with a rounded back to bias the spinal erectors over the hips. Soles on the
// foot plate under the heel roller, legs straight, thighs on the pad just below the hip crease, arms crossed on the chest.
// The trunk lowers by curling the spine down (chin and chest tucking toward the pad) with only a moderate hip bend, then
// uncurls back up, vertebra by vertebra, to a straight line with the legs (no arching past it). Built by g3-benches.hyper45
// (same body and pad fit as author-45-degrees-hyperextension-arms-in-front-of-chest.js) with large lumbar and lower
// thoracic flexion and a smaller hip range. Bilateral. Meta from b8-54.meta.
const M = require('./families/b8-54');
const ID = 'rounded-back-extension';
const meta = M.meta({
  id: ID, name: 'Rounded Back Extension', url: '',
  aliases: ['Rounded-back hyperextension', 'Spinal flexion back extension', 'Segmental 45-degree back extension'], bodyPart: 'Hips', secondary: ['Back (spinal erectors)', 'Thighs (hamstrings)'], equipment: ['45-degree back extension bench'],
  difficulty: 'Intermediate', mechanics: 'Compound (spinal extension with hip extension)', camera: 'side',
  muscles: { target: ['spinal_extensors*'], synergist: ['glute_max*', 'hamstrings*'], stabilizer: ['core', 'calves*', 'rhomboids_midtrap*'], lengthened: ['spinal_extensors*', 'hamstrings*'] },
  notes: { spinal_extensors: 'Prime movers: uncurl the spine from the rounded bottom position; the rounded style shifts work from the hips to the back extensors (clinical opinion).', glute_max: 'Finishes the rise by extending the hips.', hamstrings: 'Help extend the hips.', core: 'Controls the curl down.' },
  breathing: ['Breathe in as you curl down, breathe out as you uncurl up.', 'About 2 s down, short pause, about 2 s up'],
  rx: ['2-3', '10-15', '2-0.5-2-0.5', '2 times a week', 'Hold a plate at the chest, or pause at the bottom'],
  phases: [
    ['setup', 'Top', 0, 0.8, 'natural', 0.3, 'Thighs on the pad just below the hip crease, heels under the roller, body in one line, arms crossed on the chest.'],
    ['lower', 'Curl down', 0.8, 2.8, 'inhale', 0.6, 'Tuck the chin and curl the back down over the pad, one segment at a time.'],
    ['bottom', 'Bottom', 2.8, 3.3, 'hold', 0.8, 'Back fully rounded, hips only moderately bent.'],
    ['raise', 'Uncurl up', 3.3, 5.3, 'exhale', 1, 'Uncurl from the low back up, vertebra by vertebra, until the body is straight again.'],
    ['top', 'Top', 5.3, 6.0, 'natural', 0.3, 'Straight line from the head to the heels; do not arch past it.'],
  ],
  mistakes: [['Arching past straight at the top', 'Stop when the body is in one line.'], ['Hinging only at the hips', 'Let the spine curl down and uncurl up.'], ['Jerking up', 'Slow and controlled through the whole range.'], ['Pad too high', 'Set the pad below the hip crease.']],
  kin: [['Hip flexion', 'Moderate hip bend at the bottom; most of the range comes from the spine (clinical opinion)', []], ['Lumbar flexion', 'Rounded at the bottom; neutral at the top, no hyperextension (McGill 1998)', ['mcgill1998']], ['Trunk to the leg line', 'Back to the leg line at the top (clinical opinion)', []], ['Hip pad', 'Pad below the hip crease so the pelvis is free to rotate (clinical opinion)', []], ['Arms', 'Arms crossed on the chest (clinical opinion)', []]],
  sources: ['mcgill1998'],
  safety: { cautions: ['Back pain or a history of disc problems: use the flat-back version or skip the rounded style.', 'Move slowly; no bouncing at the bottom.'], regressions: ['Smaller range.', 'Flat-back 45-degree extension.'], progressions: ['Hold a plate at the chest.', 'Pause 2 s at the bottom.'] },
  planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});
module.exports = { ex: require('./families/g3-benches').hyper45(meta, { arms: 'cross', spine: [22, 24], hmax: 50, hipGap: 26 }) };
