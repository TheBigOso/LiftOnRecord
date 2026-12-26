// Kettlebell Swing Clean Grip Front Squat:
// one kettlebell held in both hands by the horns in front of the
// chest (the two-hand grip used for swings, bell hanging below the handle against the sternum, elbows down; b7-10 goblet,
// solved once and carried with the trunk), feet about shoulder width, toes out 15 degrees. 2 s down to thighs about
// parallel with the trunk upright, short pause, 1.2 s up. Both feet planted. Bilateral. Squat family (squat.js) as
// author-kettlebell-double-rack-squat.js with the horn hold in place of the double rack (build/families/b8-11.js).
const L = require('./lib');
const F = require('./families/squat');
const B = require('./families/b8-11');
const T = B.T;
const meta = B.meta('kettlebell-double-rack-squat', {
  id: 'kettlebell-swing-clean-grip-front-squat', name: 'Kettlebell Swing Clean Grip Front Squat',
  aliases: ['Kettlebell horn-grip front squat', 'Kettlebell goblet front squat', 'Two-hand kettlebell front squat'],
  exercise: { equipment: ['Kettlebell'], difficulty: 'Beginner', secondaryBodyParts: ['Hips (glutes)', 'Core', 'Upper back', 'Forearms (grip)'] },
  cues: [
    'Hold one kettlebell by the horns with both hands, bell against the chest, elbows down; feet about shoulder width, toes slightly out.',
    'Breathe in and sit down between the heels, knees over the toes, chest tall behind the bell.',
    'Reach thighs about parallel or a bit below; the elbows stay inside the knees.',
    'Breathe out and drive up through the whole foot, bell close to the chest.',
    'Stand tall and squeeze the glutes.',
  ],
  mistakes: [
    ['Bell drifting away from the chest', 'Keep the elbows down and the bell tight to the sternum.'],
    ['Chest dropping at the bottom', 'Keep the bell over the mid-foot and the eyes forward.'],
    ['Heels lifting', 'Sit down between the heels and keep the whole foot on the floor.'],
    ['Knees caving in', 'Push the knees out over the toes.'],
  ],
  safety: { modify: ['Wrist discomfort: hold the bell by the bell body instead.', 'Depth: squat to a box.'], regressions: ['Bodyweight squat.', 'Box squat with the bell.'], progressions: ['Heavier bell.', 'Double kettlebell rack squat.'] },
  prescription: { progression: 'Heavier bell, a 2 s pause at the bottom, then a double kettlebell rack squat. The kettlebell load is user-chosen: pick a weight that leaves about 2-3 reps in reserve (RPE 7-8) at the end of each set.' },
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
});
const STANCE = 19.5, TOE = 15;
const GB = T.goblet(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose);
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 116, pitchBottom: -30, backBottom: -16, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 0 }, arms: 'none', armsFn: GB.apply, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
ex.props = [T.kbGoblet()];
T.finishRef(ex);
const sc = T.holdScan(ex, [{ type: 'goblet' }]);
const set = T.setKin(ex), Wt = L.fk(poses.stand, contacts);
set('Stance width', 'setup', `${2 * STANCE} cm, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);

ex.exercise.kinematics.forEach((k) => { if (k.measure === 'Dumbbells' || k.measure === 'Kettlebells') { k.measure = 'Kettlebell hold'; k.norm = 'Bell held close to the sternum, elbows down (clinical opinion)'; } });
set('Kettlebell hold', 'setup', 'Kettlebell by the horns against the sternum, elbows down'); set('Kettlebell hold', 'peak', `Unchanged: the hold rides with the trunk (bell ≥${sc.bells[0].body.d} cm from the chest and thighs)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
ex.checks.measure = { name: 'kneeFlexion', min: r.knee[1] - 10, max: r.knee[1] + 6 };
delete r.Wb; delete r.Wt;
console.log(`Kettlebell Swing Clean Grip Front Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-swing-clean-grip-front-squat', sc, { slide: r.feet });
