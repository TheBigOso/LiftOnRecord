// Bodyweight Slow To Explosive Squats:
// feet about shoulder width, toes out 15 degrees, arms reaching forward at shoulder height. A slow 3.4 s descent
// to thighs about parallel, a short pause, then an explosive drive back up in about 0.45 s, staying on the floor (the
// fast concentric is the point; no jump). Both feet planted. Bilateral. Squat solve: family squat.js (as
// author-bodyweight-squat.js) with the tempo changed.
const F = require('./families/b7-29');
const { L, H } = F;
const SQ = require('./families/squat');

const meta = F.meta({
  id: 'bodyweight-slow-to-explosive-squats', name: 'Bodyweight Slow To Explosive Squats', url: '',
  aliases: ['Slow eccentric, fast concentric squat', 'Tempo squat with explosive rise', 'Slow-down fast-up air squat'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (quadriceps, adductors)', 'Core'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['glute_max*', 'quads*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'ant_deltoid*'] },
  notes: { 'glute_max*': 'Extend the hips out of the bottom; the fast rise asks for a quick, hard glute contraction (clinical opinion; squat EMG, Contreras 2015).', 'quads*': 'Control the slow descent eccentrically and drive the knees straight on the way up (Straub 2024).', 'adductors*': 'Adductor magnus assists hip extension from depth (clinical opinion).', 'hamstrings*': 'Assist hip extension (clinical opinion).', 'calves*': 'Finish the drive through the feet.', core: 'Braces the trunk for the fast change of direction.', 'spinal_extensors*': 'Hold the back flat as the trunk leans forward.', 'ant_deltoid*': 'Hold the arms out in front as a counterbalance.' },
  breathing: ['Breathe in slowly on the way down; breathe out hard as you drive up.', '3-4 s down, short pause, under 0.5 s up'],
  rx: ['3-4', '6-10', '3.4-0.4-0.45 (down, pause, up)', '2-3 times a week', 'Longer descent, then hold a light dumbbell, then add a small jump at the top'],
  phases: [['setup', 'Stand tall', 0, 0.6, 'natural', 0.2, 'Feet about shoulder width, toes slightly out, arms forward at shoulder height.'],
    ['down', 'Slow descent', 0.6, 4.0, 'inhale', 0.7, 'Sit back and down slowly for about 3-4 seconds, knees tracking over the toes, chest proud.'],
    ['pause', 'Pause', 4.0, 4.4, 'hold', 0.8, 'Pause briefly with the thighs about parallel; stay tight.'],
    ['drive', 'Explode up', 4.4, 4.85, 'exhale', 1, 'Drive up as fast as you can through the whole foot, hips and shoulders rising together.'],
    ['reset', 'Reset', 4.85, 6.0, 'natural', 0.2, 'Stand tall, reset the breath and repeat.']],
  mistakes: [['Rushing the descent', 'Count 3-4 seconds down; control every centimetre.'], ['Knees caving in on the fast rise', 'Push the knees out over the toes.'], ['Leaning forward or lifting the heels', 'Keep the weight over the mid-foot; chest up.']],
  kin: [['Knee flexion', 'About 100-115 degrees at parallel (Zawadka 2020)', ['zawadka2020']], ['Hip flexion', 'About 90-100 degrees at parallel (clinical opinion; Straub 2024)', ['straub2024']], ['Trunk inclination', 'About 30-40 degrees forward at depth (clinical opinion)'], ['Tempo', 'Slow eccentric (3-4 s) and a fast concentric (under 0.5 s) (clinical opinion)']],
  sources: ['zawadka2020', 'straub2024', 'contreras2015'],
  safety: { cautions: ['Keep the fast rise smooth; stop the set when speed drops a lot.'], modify: ['Squat to a box or bench if depth is hard to control.'], regressions: ['Bodyweight squat at a normal tempo.', 'Box squat.'], progressions: ['Add a small jump at the top.', 'Hold a light dumbbell at the chest.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});

const STANCE = 18.5;
const r = SQ.author({
  stance: STANCE, toe: 15, kneeTop: 3, kneeBottom: 112, pitchBottom: -38, backBottom: -20, kneeOut: 1,
  spine: { l5: -3, t12: -2, t6: 1 }, arms: 'forward', lead: 1.5, settle: 0.3,
  depths: { stand: 0, l15: 0.15, l35: 0.35, l55: 0.55, l75: 0.75, l90: 0.9, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.2, pose: 'l15' }, { t: 1.85, pose: 'l35' }, { t: 2.5, pose: 'l55' }, { t: 3.1, pose: 'l75' }, { t: 3.6, pose: 'l90' }, { t: 4.0, pose: 'bottom' },
    { t: 4.2, pose: 'bottomSettle' }, { t: 4.4, pose: 'bottom' }, { t: 4.62, pose: 'rise50' }, { t: 4.85, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
const ex = r.ex, rep = r.report;
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(SQ.kneeOf(rep.Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${rep.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(rep.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rep.hipBottom)}°`);
set('Trunk inclination', 'setup', `≈${Math.round(rep.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(rep.trunkBottom)}° forward`);
set('Tempo', 'setup', `Stand 0.6 s; stance ${2 * STANCE} cm, toes out 15°`); set('Tempo', 'peak', '3.4 s down, 0.4 s pause, 0.45 s up');
F.finish(ex, F.CA.scan(ex), { measure: 'kneeFlexion' });
