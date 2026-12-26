// Kettlebell Single Front Squat:
// one kettlebell racked at the right shoulder (grip 'rack': handle in
// the palm, bell on the back of the forearm, elbow tucked; b7-10 rackRight, solved once and carried with the trunk), the
// left hand on the hip. Feet about shoulder width, toes out 15 degrees. 2 s down to thighs about parallel with the trunk
// upright and square (the offset load is resisted, not leaned into), short pause, 1.2 s up. Both feet planted.
// Unilateral load, authored on the right (the player mirrors). Squat family (squat.js) as
// author-kettlebell-double-rack-squat.js with one racked bell (build/families/b8-11.js).
const L = require('./lib');
const F = require('./families/squat');
const B = require('./families/b8-11');
const T = B.T;
const meta = B.meta('kettlebell-double-rack-squat', {
  id: 'kettlebell-single-front-squat', name: 'Kettlebell Single Front Squat',
  aliases: ['Single kettlebell front squat', 'One-arm kettlebell rack squat', 'Single-bell racked squat'],
  exercise: { equipment: ['Kettlebell'], laterality: 'Unilateral load (bilateral legs)', authoredSide: 'right', difficulty: 'Beginner', secondaryBodyParts: ['Hips (glutes)', 'Core (obliques)', 'Upper back'] },
  cues: [
    'Clean one kettlebell to the right rack: bell on the back of the forearm, elbow tucked, left hand on the hip; feet about shoulder width.',
    'Breathe in and sit down between the heels, knees over the toes, chest tall and square.',
    'Reach thighs about parallel or a bit below without leaning toward the bell.',
    'Breathe out and drive up through both feet evenly.',
    'Stand tall, reset the rack; switch sides after the set.',
  ],
  mistakes: [
    ['Leaning toward the bell', 'Brace the obliques and keep the shoulders level.'],
    ['Elbow flaring and the bell sliding off the forearm', 'Keep the elbow tucked to the ribs.'],
    ['Heels lifting', 'Sit down between the heels and keep the whole foot on the floor.'],
    ['Knees caving in', 'Push the knees out over the toes.'],
  ],
  safety: { modify: ['Wrist discomfort: hold the bell by the horns in front of the chest.', 'Depth: squat to a box.'], regressions: ['Kettlebell goblet squat.', 'Bodyweight squat.'], progressions: ['Heavier bell.', 'Double kettlebell rack squat.'] },
  prescription: { progression: 'Heavier bell, a 2 s pause at the bottom, then a double kettlebell rack squat. The kettlebell load is user-chosen: pick a weight that leaves about 2-3 reps in reserve (RPE 7-8) at the end of each set.' },
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_l', 'obliques_r', 'ant_deltoid_r', 'biceps_r', 'rhomboids_midtrap_r'] },
});
const STANCE = 19.5, TOE = 15;
const RACK = T.rackRight(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose, { left: 'hip' });
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 116, pitchBottom: -28, backBottom: -15, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 1 }, arms: 'none', armsFn: RACK.apply, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
ex.props = [T.kbRack('r')];
T.finishRef(ex);
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }]);
const set = T.setKin(ex), Wt = L.fk(poses.stand, contacts);
set('Stance width', 'setup', `${2 * STANCE} cm, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward, shoulders level`);
ex.exercise.kinematics.forEach((k) => { if (k.measure === 'Dumbbells' || k.measure === 'Kettlebells') { k.measure = 'Rack'; k.norm = 'Bell on the back of the forearm, fist in front of the shoulder, elbow tucked (clinical opinion)'; } });
set('Rack', 'setup', 'Right fist in front of the shoulder, bell on the back of the forearm, left hand on the hip'); set('Rack', 'peak', `Unchanged: the rack rides with the trunk (bell ≥${sc.bells[0].body.d} cm from the body)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
ex.checks.measure = { name: 'kneeFlexion', min: r.knee[1] - 10, max: r.knee[1] + 6 };
delete r.Wb; delete r.Wt;
console.log(`Kettlebell Single Front Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-single-front-squat', sc, { slide: r.feet });
