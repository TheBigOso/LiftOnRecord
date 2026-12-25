// Kneeling Push-up: knee plank on a mat
// (knees behind the hips, shins flat, insteps down), hands a little wider than the shoulders, body straight from the knees
// to the head; lower as one piece about the knees with the elbows tucked about 45 degrees until the chest is just above the
// floor, then press up. Bilateral. Palms planted (arm contacts, constant targets); legs planted at the ankles with
// world-fixed feet, the knee kept on its mat point (b6-14 makeKneePush, as the close-grip version on the knees).
const L = require('./lib');
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');

const ID = 'kneeling-push-up';
const meta = S.pushSpec({
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], id: ID, name: 'Kneeling Push-up', url: '', knees: true,
  aliases: ['Knee push-up', 'Modified push-up', 'Push-up on knees'],
  breathing: ['Breathe in as you lower, breathe out as you press up.', 'About 2 s down, 1 s up'],
  rx: ['3', '8-15', '2-0-1-0', '2-3 times a week', 'More reps, then incline push-ups and full push-ups'],
  phases: [
    ['setup', 'Knee plank', 0, 0.8, 'natural', 0.35, 'Knees on the mat behind the hips, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.7, 'Lower the chest toward the floor as one piece, elbows about 45 degrees from the body.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'inhale', 0.85, 'Chest just above the floor; hips stay in line.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['reset', 'Top', 4.0, 4.8, 'natural', 0.35, 'Arms straight, shoulders over the hands; go again.'],
  ],
  mistakes: [['Hips piking up', 'Keep a straight line from the knees to the head.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Head dropping', 'Look at the floor just ahead of the hands.'], ['Half reps', 'Lower until the chest is close to the floor.']],
  safety: { regressions: ['Incline push-up with the hands on a bench.', 'Wall push-up.'], progressions: ['Full push-up.', 'Kneeling push-up with a pause at the bottom.'] },
});
const HAND_Z = 24, SH_AHEAD = 0, BOT_CHEST = 9;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(SH_AHEAD);
const T = X.T5(meta);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width; knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists` });

const pk = X.fitMeasure(ex, 'trunkFlexion');
const f1 = (s) => `elbow ${s.elbow.toFixed(0)} flare ${s.flare.toFixed(0)} chest ${s.chestY.toFixed(1)} shAhead ${s.shAhead.toFixed(1)} body ${s.bodyAng.toFixed(1)} bend ${s.bend.toFixed(1)} knee ${s.knee.toFixed(0)} kneeErr ${s.kneeErr.toFixed(2)}`;
console.log(`Kneeling Push-up: wrote ${L.write(ex)} handX ${HAND_X}\n  top: ${f1(top)}\n  bottom: ${f1(bot)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 0.6) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
