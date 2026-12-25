// Iron Cross Plank:
// high plank on the balls of the feet with the hands planted very wide, well outside the shoulders (arms
// spread like a cross), elbows soft, body in one line from the head to the heels. Hold, breathing steadily, with a small
// brace (shoulder blades pressed apart) each breath. Bilateral, isometric. Plank solved with the push-up family
// (push.js makePush key, palms and feet planted).
const L = require('./lib');
const { V, r1 } = L;
const { makePush } = require('./families/push');
const C = require('./families/core-a');
const F = require('./families/b7-22');

const ID = 'iron-cross-plank';
const meta = F.meta({
  id: ID, name: 'Iron Cross Plank', url: '',
  aliases: ['Wide-arm plank', 'Extra-wide hand plank', 'Cross plank'], bodyPart: 'Back and core', secondary: ['Abdominals', 'Shoulders (deltoids, serratus)', 'Chest'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Isometric (anti-extension hold with wide arms)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['core', ...F.both('serratus', 'lats', 'ant_deltoid')], synergist: F.both('pec', 'obliques', 'rhomboids_midtrap', 'triceps'), stabilizer: F.both('glute_max', 'quads', 'spinal_extensors'), lengthened: [] },
  notes: Object.assign(F.notes2({ serratus: 'Holds the shoulder blades on the ribs with the arms spread (clinical opinion).', lats: 'Pull the body toward the wide hands and steady the trunk (clinical opinion).', ant_deltoid: 'Holds the arms out in front and to the side (clinical opinion).', pec: 'Draws the wide hands toward each other isometrically (clinical opinion).', obliques: 'Resist sagging and twisting (Escamilla 2016).', rhomboids_midtrap: 'Steady the shoulder blades (clinical opinion).', triceps: 'Keep the elbows soft but firm (clinical opinion).', glute_max: 'Keeps the hips level (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', spinal_extensors: 'Hold the back flat (clinical opinion).' }), { core: 'Holds the body in one line (Escamilla 2016).' }),
  breathing: { pattern: 'Breathe steadily through the hold; brace a little on each breath out.', cadence: 'Hold 20-45 s' },
  rx: { sets: '3', reps: '1 hold of 20-45 s', tempo: 'Isometric', rest: '45-60 s', load: 'Bodyweight', progression: 'Longer holds, then hands wider' },
  phases: [
    { id: 'setup', label: 'Wide plank', end: 1.0, cue: 'Hands very wide, well outside the shoulders, on the balls of the feet, body in one line.', w: 0.8 },
    { id: 'brace', label: 'Brace', end: 2.2, breath: 'exhale', cue: 'Press the floor away and spread the shoulder blades; ribs down, glutes tight.', w: 1 },
    { id: 'hold', label: 'Hold', end: 4.0, breath: 'natural', cue: 'Hold the line and breathe.', w: 0.9 },
    { id: 'brace2', label: 'Brace', end: 5.2, breath: 'exhale', cue: 'Brace again as you breathe out.', w: 1 },
    { id: 'hold2', label: 'Hold', end: 6.4, breath: 'natural', cue: 'Keep the hips level with the shoulders.', w: 0.9 },
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes and pull the ribs down.'], ['Hips piking up', 'Lower them into one line with the shoulders.'], ['Shoulders sinking between the arms', 'Push the floor away and spread the shoulder blades.'], ['Locked elbows', 'Keep a soft bend.']],
  kin: [['Hands', 'Very wide, well outside the shoulders (from the exercise name)', []], ['Body line', 'Head, trunk, hips and heels in one line (clinical opinion)', []], ['Shoulder blades', 'Protracted (pressed apart) on each brace (clinical opinion)', []], ['Tempo', 'Isometric hold, steady breathing (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Shoulder pain with the wide hands: bring them in to shoulder width (clinical opinion).', 'Wrist pain: hold on the forearms or fists.'] }, { modify: ['Kneeling wide-arm plank.'], regressions: ['High plank at shoulder width.'], progressions: ['Wide plank with alternating shoulder taps.', 'Feet together, hands wider.'] }),
  act: F.act2({ core: [0.4, 0.55], serratus: [0.35, 0.5], lats: [0.2, 0.3], ant_deltoid: [0.3, 0.4], pec: [0.2, 0.3], obliques: [0.25, 0.35], rhomboids_midtrap: [0.15, 0.2], triceps: [0.2, 0.25], glute_max: [0.2, 0.3], quads: [0.2, 0.25], spinal_extensors: [0.1, 0.15] }),
  cite: ['escamilla2016'],
  guides: [],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const HAND_X = 44, HZ = +(process.env.HZ || 42);
const P = makePush({ handY: 0, handZ: HZ, ankleZ: 10, footTilt: -8, flarePole: [-1, 0.5, 0.3] });
const plank = P.key(HAND_X, { armD: L.reach(10), u: 0 }).pose;
const brace = P.key(HAND_X, { armD: L.reach(7), u: -0.3 }).pose;
const poses = { plank, brace };
const keyframes = F.kf([['plank', 0], ['plank', 1.0], ['brace', 1.8], ['brace', 2.2], ['plank', 3.0], ['plank', 4.0], ['brace', 4.8], ['brace', 5.2], ['plank', 6.0], ['plank', 6.4]]);
const ex = C.buildModule(meta, poses, keyframes, P.contacts);
F.setMeasure(ex, 'shoulderLineIncl', 3);
ex.checks.measure.min = Math.min(ex.checks.measure.min, -3);
const rep = C.scan(ex, { toe: (W) => Math.min(W.toe_r.p[1], W.toe_l.p[1]) });
const st = P.stats(plank), sb = P.stats(brace), set = H_set(ex);
function H_set(e) { return require('./families/hips').setKin(e); }
set('Hands', 'setup', `Wrists ${2 * HZ} cm apart (shoulder joints ${Math.round(st.shW)} cm): about ${(2 * HZ / st.shW).toFixed(1)} times shoulder width`); set('Hands', 'peak', `Planted; elbows ${F.deg(st.elbow)}`);
set('Body line', 'setup', `Trunk ${F.deg(st.bodyAng)} above horizontal, trunk-to-leg bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', 'Held');
set('Shoulder blades', 'setup', `Protract ${plank.ch.sc_r.protract}`); set('Shoulder blades', 'peak', `Protract ${brace.ch.sc_r.protract} on the brace`);
set('Tempo', 'setup', 'Hold'); set('Tempo', 'peak', 'Brace on each breath out (about every 3 s)');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} elbow ${st.elbow.toFixed(0)} bend ${st.bend.toFixed(1)} measure ${JSON.stringify(ex.checks.measure)}`);
F.gate(ID, [rep.slide > 0.05 && 'contacts slide', rep.floor < -0.5 && `below the floor ${JSON.stringify(rep.floorAt)}`, rep.limits.length && `limits ${rep.limits}`]);
