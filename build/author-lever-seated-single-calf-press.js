// Machine Seated Single Calf Press: the lever seated
// calf press done one leg at a time on the seated lever leg press (seat 46 cm, back pad 20 degrees back from vertical; prop
// kind 'sled', type leg_press in lever mode). The right leg is nearly straight (knee held at about 12 degrees) with the ball
// of the foot on the bottom edge of the footplate; the left foot rests flat on the floor in front of the seat; hands on
// the side handles. The knee stays still: the right ankle alone swings the plate, from a calf stretch (foot 15 degrees past
// flat on the plate) to pointed toes (30 degrees the other way); for each ankle angle the lever angle is solved so the
// knee angle stays the same. Authored right (the player mirrors). Meta cloned from lever-seated-calf-press and edited
// (b8-31.js metaVariant); machine and body from gear-g3lower.js legPressAuthor (calf mode, legs 'r').
const L = require('./lib');
const K = require('./families/b8-31');
const X8 = require('./families/b6-08');
const ID = 'lever-seated-single-calf-press';
const URL = '';
K.metaVariant('lever-seated-calf-press', ID, (m) => {
  const e = m.exercise;
  e.name = 'Machine Seated Single Calf Press';
  e.aliases = ['Single-leg seated calf press', 'One-leg lever calf press', 'Unilateral calf press on the leg press'];
  e.reference = K.refBlock(URL, 'Machine Seated Single Calf Press (female)');
  e.sources = [K.gvSource(URL, 'Machine Seated Single Calf Press (female)'), ...e.sources.filter((s) => s.id !== 'movement-reference')];
  e.laterality = 'Unilateral'; e.authoredSide = 'right';
  e.equipment = ['Seated leg press (plate-loaded lever)'];
  e.cues[0].text = 'Sit with the hips and back on the pads, hold the handles. Press the plate out with the right leg nearly straight, then slide the right foot down so only its ball is on the bottom edge of the plate, heel off. Rest the left foot flat on the floor.';
  e.cues[1].text = 'Keep the right knee still and let the plate push the toes back toward you, heel travelling past the plate edge for a full calf stretch.';
  e.cues[3].text = 'Breathe out and press the plate away by pointing the right toes as far as they go; the knee does not move.';
  e.cues[4].text = 'Squeeze the calf for a moment with the toes pointed, then go again; switch legs after the set.';
  e.mistakes.push({ id: 'm4', mistake: 'Pushing with the resting foot or twisting the hips', fix: 'Keep the left foot relaxed on the floor and the hips square on the seat; lighten the load.' });
  e.muscles = { target: ['calves_r'], synergist: [], stabilizer: ['quads_r', 'forearm_flexors_r', 'forearm_flexors_l', 'core', 'obliques_l'] };
  const act = m.activation; m.activation = { calves_r: act.calves_r, quads_r: act.quads_r, forearm_flexors_r: act.forearm_flexors_r, forearm_flexors_l: act.forearm_flexors_l, core: act.core, obliques_l: act.core.map(([t, v]) => [t, +(v * 0.8).toFixed(2)]) };
  const mn = e.muscleNotes || {}; e.muscleNotes = { calves_r: mn.calves_r || 'Point the foot against the plate (gastrocnemius with the knee nearly straight, soleus).', quads_r: mn.quads_r || 'Hold the knee angle still.', forearm_flexors_r: 'Grip the handle.', forearm_flexors_l: 'Grip the handle.', core: 'Keeps the hips square on the seat.', obliques_l: 'Resist the trunk twisting against the one-leg push.' };
  e.prescription.sets = '2-4 per leg'; e.prescription.rest = 'Work the other leg in between; 1 minute between rounds';
  e.prescription.load = 'Machine load is user-chosen: about half the two-leg load or less, so every rep reaches the full range.';
  e.safety.regressions = ['Two-leg seated calf press.', 'Single-leg standing calf raise holding a support.'];
  m.camera.presets.threeQuarter = { yaw: -40, pitch: 15, label: '3/4' }; // QA: the default view had the plate-horn post across the working foot
});
const G = require('./families/gear-g3lower');
const { ex } = G.legPressAuthor(ID, { mode: 'lever', legs: 'r', seat: { x: -10, y: 46, d: 40, w: 46, t: 8 }, back: { x: -28, y: 48, h: 68, w: 44, t: 9, angle: 20 }, dirDeg: 10, plateTilt: 22, h: 0, footOff: -30, radius: 95, stance: 12, toe: 6, calf: { knee: 12, dorsi: 15, plantar: 30 }, freeFoot: [44, 18],
  edit: (e) => { const fp = e.exercise.kinematics.find((k) => k.measure === 'Foot position'); if (fp) fp.setup = 'Right foot: ball on the bottom edge of the plate, toes out 6°; left foot flat on the floor'; } });
ex.checks.measure = { name: 'kneeFlexion', min: 0, max: 1e6 };
const pk = X8.measurePeak(ex); ex.checks.measure = { name: 'kneeFlexion', min: Math.max(0, Math.floor(pk - 5)), max: Math.ceil(pk + 5) };
console.log(`  measure ${JSON.stringify(ex.checks.measure)} -> ${L.write(ex)}`);
