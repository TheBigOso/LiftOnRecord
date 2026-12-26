// Machine Pronated Grip Seated Scapula Retraction Shrug (plate loaded):
// seated on a plate-loaded iso-lateral row machine (prop kind 'lever_machine', type seated_row re-fitted),
// chest on the pad, feet flat, palms down on horizontal handles with the arms long. The elbows stay straight: only the
// shoulder blades move, from reaching forward (protracted) to squeezed together (retracted), drawing the handles back a few
// cm along the lever arc, then they slide forward again. Bilateral. Family build/families/b8-05.js (scapRow).
const B = require('./families/b8-05');
const G3 = require('./families/gear-g3m');
const { r1 } = require('./lib');
const m = B.meta({
  id: 'lever-pronated-grip-seated-scapula-retraction-shrug-plate-loaded', name: 'Machine Pronated Grip Seated Scapula Retraction Shrug (plate loaded)', base: 'cable-seated-wide-grip-row',
  url: '',
  aliases: ['Machine scapular retraction', 'Seated row machine scap squeeze', 'Plate-loaded scapula row, overhand'],
  equipment: ['Plate-loaded seated row machine (iso-lateral lever arms, chest pad, horizontal handles)', 'Weight plates'],
  measure: { name: 'hipFlexion', min: 70, max: 100 },
  muscles: { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['lats_r', 'lats_l', 'post_deltoid_r', 'post_deltoid_l', 'infraspinatus_r', 'infraspinatus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'core', 'upper_traps_r', 'upper_traps_l'], lengthened: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'] },
  cautions: ['Plate load is user-chosen: this is a short-range move, so start light.', 'Let the levers come back onto their stops before letting go.'],
  modify: ['Neck or shoulder discomfort: smaller range, slower tempo.'], regressions: ['No plates (lever only).', 'Standing scapula row with a band.'], progressions: ['Heavier plates.', 'Hold the squeeze for 3 s.'],
  cues: ['Sit with the chest on the pad, feet flat; take the handles palms down with the arms long and let the shoulder blades slide forward.', 'Breathe out and squeeze the shoulder blades back and together, elbows staying straight.', 'Hold the squeeze, shoulders down and away from the ears.', 'Breathe in and let the shoulder blades slide forward again under control.', 'Feel the stretch between the shoulder blades, then squeeze again.'],
  mistakes: [['Bending the elbows', 'Keep the arms straight; only the shoulder blades move.'], ['Shrugging up', 'Squeeze back, not up toward the ears.'], ['Leaning back off the pad', 'Keep the chest on the pad.'], ['Rushing the reps', 'Pause in the squeeze each rep.']],
  kin: [['Shoulder blade retraction and protraction', 'Clavicle retraction and protraction of about 15-20 degrees each way in scapular drills (Oyama 2010)', ['oyama2010']], ['Elbow flexion', 'Elbows stay straight (clinical opinion)'], ['Handle travel', 'A few cm, from the shoulder blade movement alone (clinical opinion)'], ['Trunk', 'Chest supported, upright and still (Fenwick 2009)', ['fenwick2009']], ['Tempo', 'About 1 s back, 1 s hold, 1.5-2 s forward (clinical opinion)']],
  guides: [{ id: 'shPath', kind: 'path', joint: 'shoulder_r', from: 0.5, to: 1.7, label: 'Shoulders draw back' }],
});
B.dropAct(m, ['biceps_r', 'biceps_l']);
const R = B.scapRow(m, { reach: 50, dy: -6, dz: 8, p0: -20, p1: 22 });
const { set } = R, d = G3.deg;
set('Shoulder blade retraction', 'setup', `Protracted (clavicle ${R.P1}°)`); set('Shoulder blade retraction', 'peak', `Retracted (clavicle ${R.P0}°)`);
set('Elbow flexion', 'setup', `${d(R.poses.top.ch.elbow_r.flex)} (arms long)`); set('Elbow flexion', 'peak', 'Unchanged');
set('Handle travel', 'setup', `Lever pivot ${R.M.P.pivot[1]} cm high`); set('Handle travel', 'peak', `${R.travel} cm back; levers turn ${Math.abs(R.A1)}°, hands within ${G3.offArcOf(R.rep)} cm of the arc`);
set('Trunk', 'setup', 'Upright, chest on the pad'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s protracted'); set('Tempo', 'peak', '1.2 s back, 0.4 s hold, 2 s forward');
G3.fillDash(R.ex);
console.log(`${m.exercise.name}: wrote ${require('./lib').write(R.ex)}\n  pivot ${R.M.P.pivot} A1 ${R.A1} travel ${R.travel} gErr ${R.gErr}\n  ${JSON.stringify({ floor: R.rep.floor, slide: R.rep.slide, arms: R.rep.arms, clear: R.rep.clear })}`);
