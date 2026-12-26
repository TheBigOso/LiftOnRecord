// Bodyweight Calf Raise on a Stepbox:
// standing tall with the balls of both feet on the edge of a 20 cm step box, heels hanging off, arms relaxed at
// the sides. From level, both heels lower below the step into a calf stretch, pause, then rise onto the balls of the feet
// as high as possible, pause and return to level. Each foot pivots about a fixed point on the step edge under the ball of
// the foot (b7-19-calf.js, after author-single-leg-calf-raise-off-step.js). Bilateral, no hand support.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const Y = require('./families/b7-19');
const C = require('./families/b7-19-calf');

const ID = 'bodyweight-calf-raise-on-a-stepbox';
const meta = Y.meta({
  id: ID, name: 'Bodyweight Calf Raise on a Stepbox', aliases: ['Step calf raise', 'Deficit calf raise on a step', 'Standing heel raise off a box'],
  ref: ['', '', 'Bodyweight Calf Raise on a Stepbox', false],
  bodyPart: 'Calves', secondary: [], equipment: ['Step box'], difficulty: 'Beginner', mechanics: 'Isolation (ankle plantarflexion)', plane: 'Sagittal',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['core', 'glute_med*', 'quads*'], lengthened: ['calves*'] },
  notes: { calves: 'Gastrocnemius and soleus lift the heels; with straight knees the gastrocnemius works hard, and the deficit adds a stretch at the bottom.', core: 'Keeps the body tall and balanced.', glute_med: 'Steadies the hips.', quads: 'Keep the knees straight.' },
  breathing: ['Breathe in as the heels lower, breathe out as you rise.', 'About 1.2 s down, 1.3 s up'],
  rx: ['3', '12-20', '2-1-1-1', '2-3 times a week', 'Pause longer at the bottom, then single-leg or hold dumbbells'],
  phases: [
    ['setup', 'Feet level on the step', 0, 0.6, 'natural', 0.25, 'Stand tall with the balls of both feet on the edge of a step, heels off, arms at the sides.'],
    ['lower', 'Heels down below the step', 0.6, 1.8, 'inhale', 0.5, 'Breathe in and lower both heels below the step under control.'],
    ['stretch', 'Stretch', 1.8, 2.4, 'hold', 0.45, 'Pause in the stretch at the bottom; knees straight but not locked.'],
    ['rise', 'Rise onto the balls of the feet', 2.4, 3.7, 'exhale', 0.95, 'Breathe out and rise as high as possible onto the balls of the feet.'],
    ['return', 'Pause, back to level', 3.7, 6.4, 'natural', 0.6, 'Pause at the top, then lower back to level.'],
  ],
  mistakes: [['Bouncing out of the bottom', 'Pause in the stretch, then rise.'], ['Bending the knees to lift', 'Keep the knees straight but soft.'], ['Rolling onto the outer edges of the feet', 'Press through the big toes.'], ['Leaning forward', 'Stay tall, hips over the feet.']],
  kin: [['Ankle', 'From about 15-20 degrees of dorsiflexion at the bottom to about 30-40 degrees of plantarflexion at the top (clinical opinion)', ['kinoshita2023']], ['Heel travel', 'About 10-15 cm from the bottom of the stretch to the top (clinical opinion)'], ['Knee', 'Straight but not locked (clinical opinion)'], ['Support', 'Balls of both feet on the step edge, no hand support (clinical opinion)'], ['Tempo', 'About 1.2 s down, 0.6 s stretch, 1.3 s up, 0.6 s pause (clinical opinion)']],
  sources: ['kinoshita2023'],
  safety: { cautions: ['Use a stable step that cannot slide; stand near a wall or rail you can touch if you lose balance.', 'Achilles tendon pain: skip the deficit and work from level (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Smaller drop below the step', 'Light fingertip support on a wall'], regressions: ['Calf raise on the floor'], progressions: ['Single-leg calf raise off a step', 'Hold dumbbells'] },
  camera: 'side', planted: [],
});
const { ex, info, check } = C.stepCalf(meta, { legs: 'both', support: 'none' });
const set = H.setKin(ex), { W0, Wt, Wl, heel } = info;
set('Ankle', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° plantarflexion with the feet level`); set('Ankle', 'peak', `≈${Math.round(H.dorsiOf(Wl, 'r'))}° dorsiflexion at the bottom (heels ${r1(-heel[0])} cm below the step), ≈${Math.round(-H.dorsiOf(Wt, 'r'))}° plantarflexion at the top`);
set('Heel travel', 'setup', 'Level with the step'); set('Heel travel', 'peak', `${r1(heel[1] - heel[0])} cm from the bottom of the stretch to the top`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Support', 'setup', 'Balls of both feet on a 20 cm step, arms at the sides'); set('Support', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Level 0.6 s'); set('Tempo', 'peak', '1.2 s down, 0.4 s stretch, 1.3 s up, 0.6 s pause, 1.3 s back to level');
check();
