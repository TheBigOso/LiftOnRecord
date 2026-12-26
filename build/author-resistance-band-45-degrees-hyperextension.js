// Resistance Band 45 degrees Hyperextension:
// a 45-degree back extension with a band. Soles on the foot plate under
// the heel roller, legs straight, thighs on the hip pad just below the hip crease; the band is anchored low on the floor
// in front of the bench (under where the head hangs at the bottom) and both ends are held crossed on the chest, so the
// band resists the rise. The trunk hinges down at the hips to nearly vertical and rises back to the leg line against the
// band. Body, bench fit and arms from g3-benches hyper45 (as author-45-degrees-hyperextension-arms-in-front-of-chest.js);
// the band (two strands from the floor anchor to the hands) is checked clear of the body. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const BC = require('./families/b5-bandcore');
const B8 = require('./families/b8-36');
const ID = 'resistance-band-45-degrees-hyperextension';
const meta = B8.meta({
  id: ID, name: 'Resistance Band 45 degrees Hyperextension', url: '',
  aliases: ['Banded 45-degree back extension', 'Band 45 hyperextension', 'Resistance band roman chair back extension'],
  bodyPart: 'Hips', secondary: ['Back (spinal erectors)', 'Thighs (hamstrings)'], equipment: ['45-degree hyperextension bench', 'Resistance band'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip extension with spinal extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['spinal_extensors*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*'], stabilizer: ['core', 'calves*', 'rhomboids_midtrap*', 'forearm_flexors*'], lengthened: ['hamstrings*', 'spinal_extensors*'] },
  notes: { spinal_extensors: 'Extend the spine back to neutral against the band.', glute_max: 'Extend the hips to raise the trunk.', hamstrings: 'Assist hip extension and are stretched at the bottom.', adductors: 'The adductor magnus helps extend the hips.', core: 'Braces the trunk.', calves: 'Press the heels into the roller.', rhomboids_midtrap: 'Hold the shoulders back.', forearm_flexors: 'Hold the band ends on the chest.' },
  breathing: ['Breathe in as you hinge down, out as you rise against the band.', 'About 2 s down, short pause, about 1.8 s up'],
  rx: ['3', '10-15', '2 s down, pause, 2 s up', '2 times a week', 'Heavier band, then hold a plate as well'],
  phases: [['setup', 'Body in line', 0, 0.6, 'natural', 0.4, 'Feet on the plate, thighs on the pad below the hip crease; band ends crossed on the chest, body in one line.'],
    ['lower', 'Hinge down', 0.6, 2.6, 'inhale', 0.6, 'Hinge at the hips and lower the trunk toward the floor, the band slackening.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.7, 'Pause near vertical with the hamstrings stretched.'],
    ['raise', 'Raise', 2.9, 4.7, 'exhale', 1, 'Squeeze the glutes and rise back to the leg line against the band.'],
    ['top', 'Top', 4.7, 5.4, 'natural', 0.8, 'Body in one line; do not arch past it.']],
  mistakes: [['Arching past the leg line at the top', 'Stop when the body is in line.'], ['Pad too high (on the belly)', 'Set the pad just below the hip crease.'], ['Jerking up against the band', 'Rise smoothly over about 2 s.'], ['Letting the hands drift off the chest', 'Keep the band ends pinned to the chest.']],
  kin: [['Hip flexion', 'Hinge to about 70-90 degrees at the bottom (clinical opinion)'], ['Lumbar flexion', 'Some rounding at the bottom; neutral at the top, no hyperextension (McGill 1998)', ['mcgill1998']], ['Trunk to the leg line', 'Back to the leg line at the top (clinical opinion)'], ['Hip pad', 'Pad below the hip crease so the pelvis is free to rotate (clinical opinion)'], ['Arms', 'Band ends crossed on the chest (common coaching)'], ['Band', 'Anchored low in front: tension is highest at the top, where gravity loads the back least (Andersen 2010)', ['andersen2010']]],
  sources: ['mcgill1998', 'andersen2010'],
  safety: { cautions: ['Low-back pain: shorten the range (clinical opinion).', 'Anchor the band securely on the floor so it cannot slip toward the face.'], modify: ['Lighter band.'], regressions: ['45 degrees hyperextension without the band.'], progressions: ['Heavier band.', 'Pause 2 s at the top.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});
const ex = require('./families/g3-benches').hyper45(meta, { arms: 'cross', armsText: 'Crossed on the chest, holding the band ends' });
// band anchor on the floor in front of the bench, under where the head hangs at the bottom
const tl = L.R.buildTimeline(ex); let headLow = null, hX = -1e9;
for (let i = 0; i <= 100; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 100), ex.contacts); if (W.head_c1.p[0] > hX) { hX = W.head_c1.p[0]; headLow = W.head_c1.p; } }
const ANCHOR = [r1(hX + +(process.env.AXD ?? 22)), 2, 0];
ex.props.push(BC.band('band', { joint: 'wrist_r', with: 'wrist_l' }, ANCHOR));
const band = B5.scanBands(ex, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/ });
const set = H.setKin(ex);
set('Band', 'setup', `Anchored on the floor ${r1(ANCHOR[0] - hX)} cm beyond the head's farthest point; ${band.bandLen[1]} cm at the top`); set('Band', 'peak', `${band.bandLen[0]} cm at the bottom; at least ${r1(band.band.d)} cm from the body`);
console.log(`  band ${JSON.stringify(band.band)} len ${band.bandLen} anchor ${ANCHOR}; rewrote ${L.write(ex)}`);
if (band.band.d < 0) { console.error(`FAIL ${ID}: band through the body`); process.exitCode = 1; }
