// Kneeling Wide Hand Push Up:
// knee plank on a mat (knees behind the hips, shins flat, insteps down) with the hands placed well wider than the
// shoulders (wrists 70 cm apart); lower as one piece about the knees with the elbows out to the sides until the chest is
// just above the floor, then press up. Bilateral. Palms planted (arm contacts, constant targets); legs planted at the
// ankles with world-fixed feet, the knee kept on its mat point (b6-14 makeKneePush, as
// author-close-grip-push-up-on-knees.js).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b8-62');
const { PUSH, X } = C;

const ID = 'kneeling-wide-hand-push-up';
const meta = F.meta({
  id: ID, name: 'Kneeling Wide Hand Push Up', url: '',
  aliases: ['Wide push-up on knees', 'Wide knee push-up', 'Kneeling wide-grip push-up'], bodyPart: 'Chest', secondary: ['Shoulders (front deltoid)', 'Arms (triceps)', 'Core'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Compound (horizontal shoulder adduction, elbow extension)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter', props: [C.MAT],
  muscles: { target: F.both('pec'), synergist: F.both('ant_deltoid', 'triceps'), stabilizer: ['core', ...F.both('serratus', 'obliques', 'glute_max')], lengthened: [] },
  notes: Object.assign({}, PUSH.notes, F.notes2({ pec: 'Prime mover; the wide hands shift more of the work to the chest (Kim 2016).' })),
  breathing: { pattern: 'Breathe in on the way down, breathe out as you press up.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '3', reps: '10-15', tempo: '2-0-1-1', rest: '60 s', load: 'Bodyweight', progression: 'More reps, then the full wide hand push-up' },
  phases: PUSH.phases({ top: 'On the knees, hands well wider than the shoulders, body straight from the head to the knees.', down: 'Lower as one piece, elbows out to the sides.', bottom: 'Chest just above the floor.' }),
  mistakes: [['Hips piking up', 'Keep a straight line from the head to the knees.'], ['Knees too close to the hands', 'Knees well behind the hips.'], ['Hands so wide the range shrinks', 'About one and a half shoulder widths apart.'], ['Head dropping first', 'Lead with the chest.']],
  kin: PUSH.kin('About 1.5-2 times shoulder width (Kim 2016)').map((r) => (r[0] === 'Hand width' ? [r[0], r[1], ['kim2016']] : r[0] === 'Body line' ? ['Body line', 'Straight line from the head to the knees (clinical opinion)', []] : r)),
  safety: { cautions: ['Wide hands load the front of the shoulder: narrow them if it pinches (clinical opinion).', 'Knee discomfort: pad the knees.'], modify: ['Hands on a bench.'], regressions: ['Wall push-up.', 'Incline push-up.'], progressions: ['Wide hand push-up.'] },
  act: F.act2({ pec: [0.2, 0.7], ant_deltoid: [0.15, 0.5], triceps: [0.1, 0.45], core: [0.15, 0.3], serratus: [0.15, 0.3], obliques: [0.1, 0.2], glute_max: [0.05, 0.15] }),
  cite: ['kim2016', 'marcolin2015'],
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 130], label: 'Elbows out to the sides' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
});
const HAND_Z = 35, BOT_CHEST = 10;
const Fk = X.makeKneePush({ handZ: HAND_Z, flarePole: [-0.4, 0.3, 1] });
const HAND_X = Fk.handXFor(1);
const T = X.T5(meta);
const { poses, keyframes } = Fk.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, Fk.contacts, poses, keyframes);
const sw = Fk.sweep(ex), top = Fk.stats(poses.top), bot = Fk.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width; knees ${Math.round(HAND_X - Fk.K.r[0])} cm behind the wrists` });
const pk = X.fitMeasure(ex, 'trunkFlexion');
const f1 = (s) => `elbow ${s.elbow.toFixed(0)} flare ${s.flare.toFixed(0)} chest ${s.chestY.toFixed(1)} shAhead ${s.shAhead.toFixed(1)} body ${s.bodyAng.toFixed(1)} bend ${s.bend.toFixed(1)} knee ${s.knee.toFixed(0)} kneeErr ${s.kneeErr.toFixed(2)}`;
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} handX ${HAND_X}\n  top: ${f1(top)}\n  bottom: ${f1(bot)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 0.6) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
