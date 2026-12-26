// Single Leg Calf Raise from Deficit with Chair Supported:
// standing on the ball of the right foot on the edge of a step box (heel hanging off), left knee
// bent with the foot lifted behind, both hands resting on the top of a chair backrest in front for balance (planted hand
// contacts). From level, the heel lowers below the step into a calf stretch, pauses, then the foot rolls up onto the ball
// as high as possible, pauses and returns to level; the foot pivots about a fixed point under the ball of the foot
// (b7-19-calf.js, after author-single-leg-calf-raise-off-step.js, with a chair instead of a wall). Authored right.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const Y = require('./families/b7-19');
const C = require('./families/b7-19-calf');

const ID = 'single-leg-calf-raise-from-deficit-with-chair-supported';
const meta = Y.meta({
  id: ID, name: 'Single Leg Calf Raise from Deficit with Chair Supported', aliases: ['Chair-supported single-leg deficit calf raise', 'One-leg step calf raise holding a chair', 'Single-leg heel raise off a step with chair support'],
  ref: ['', '', 'Single Leg Calf Raise from Deficit with Chair Supported', false],
  bodyPart: 'Calves', secondary: [], equipment: ['Step box', 'Chair'], difficulty: 'Intermediate', mechanics: 'Isolation (ankle plantarflexion)', plane: 'Sagittal',
  laterality: 'Unilateral', side: 'right',
  muscles: { target: ['calves_r'], synergist: [], stabilizer: ['glute_med_r', 'quads_r', 'core', 'hamstrings_l'], lengthened: ['calves_r'] },
  notes: { calves_r: 'Gastrocnemius and soleus lift the whole body on one foot; the deficit adds a loaded stretch at the bottom.', glute_med_r: 'Keeps the hips level on one leg.', quads_r: 'Keeps the standing knee straight.', core: 'Keeps the body tall.', hamstrings_l: 'Hold the free foot up behind.' },
  breathing: ['Breathe in as the heel lowers, breathe out as you rise.', 'About 1.2 s down, 1.3 s up'],
  rx: ['3', '8-15 per leg', '2-1-1-1', '2-3 times a week', 'Lighter hand support, longer pauses, then hold a dumbbell'],
  phases: [
    ['setup', 'Foot level on the step', 0, 0.6, 'natural', 0.25, 'Ball of the right foot on the step edge, heel off, left foot lifted behind; hands resting on the top of a chair backrest in front.'],
    ['lower', 'Heel down below the step', 0.6, 1.8, 'inhale', 0.5, 'Breathe in and lower the heel below the step under control.'],
    ['stretch', 'Stretch', 1.8, 2.4, 'hold', 0.45, 'Pause in the stretch; the hands only balance, they do not pull.'],
    ['rise', 'Rise onto the ball of the foot', 2.4, 3.7, 'exhale', 0.95, 'Breathe out and rise as high as possible onto the ball of the foot.'],
    ['return', 'Pause, back to level', 3.7, 6.4, 'natural', 0.6, 'Pause at the top, then lower back to level; switch legs after the set.'],
  ],
  mistakes: [['Pushing up with the arms', 'Rest the hands lightly on the chair for balance only.'], ['Bouncing out of the stretch', 'Pause at the bottom, then rise.'], ['Bending the standing knee', 'Keep it straight but soft.'], ['Rolling outward', 'Press through the big toe.']],
  kin: [['Ankle', 'From about 15-20 degrees of dorsiflexion at the bottom to about 30-40 degrees of plantarflexion at the top (clinical opinion)', ['kinoshita2023']], ['Heel travel', 'About 10-15 cm from the bottom of the stretch to the top (clinical opinion)'], ['Knee', 'Standing knee straight but not locked (clinical opinion)'], ['Support', 'Both hands resting on a chair backrest (clinical opinion)'], ['Tempo', 'About 1.2 s down, 0.6 s stretch, 1.3 s up, 0.6 s pause (clinical opinion)']],
  sources: ['kinoshita2023'],
  safety: { cautions: ['Use a sturdy chair that cannot tip or slide, and a stable step.', 'Achilles tendon pain: skip the deficit and work from level (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Smaller drop below the step', 'Both feet'], regressions: ['Bodyweight calf raise on a stepbox'], progressions: ['Fingertip support only', 'Hold a dumbbell'] },
  camera: 'side', planted: ['arm_l', 'arm_r'],
});
const { ex, info, check } = C.stepCalf(meta, { legs: 'right', support: 'chair', STEP: 10, handFwd: 28, handDrop: 36, LEAN: 8 });
const set = H.setKin(ex), { W0, Wt, Wl, heel, chairInfo } = info;
set('Ankle', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° plantarflexion with the foot level`); set('Ankle', 'peak', `≈${Math.round(H.dorsiOf(Wl, 'r'))}° dorsiflexion at the bottom (heel ${r1(-heel[0])} cm below the step), ≈${Math.round(-H.dorsiOf(Wt, 'r'))}° plantarflexion at the top`);
set('Heel travel', 'setup', 'Level with the step'); set('Heel travel', 'peak', `${r1(heel[1] - heel[0])} cm from the bottom of the stretch to the top`);
set('Knee', 'setup', `Standing knee ≈${Math.round(H.kneeOf(W0, 'r'))}°, free knee ≈${Math.round(H.kneeOf(W0, 'l'))}°`); set('Knee', 'peak', `Standing knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Support', 'setup', `Ball of the foot on a ${info.STEP} cm step, both hands on a chair backrest ${Math.round(chairInfo.top)} cm high`); set('Support', 'peak', 'Unchanged; the hands stay planted');
set('Tempo', 'setup', 'Level 0.6 s'); set('Tempo', 'peak', '1.2 s down, 0.4 s stretch, 1.3 s up, 0.6 s pause, 1.3 s back to level');
check();
