// Kneeling Staggered Push-up: a knee
// push-up (knees on the mat, shins flat, body straight from the knees to the head) with the hands staggered: the right
// hand a hand length ahead of the shoulder, the left hand beside the lower chest. Lower as one piece until the chest is
// just above the floor, press up. Authored with the right hand forward; the player mirrors it for the other side.
// Palms planted (arm contacts, constant targets), knees on their mat points (b8-63 stagKneePush, a copy of b6-14
// makeKneePush with per-side hand x).
const L = require('./lib');
const H = require('./families/hips');
const X = require('./families/b6-14');
const F8 = require('./families/b8-63');

const ID = 'kneeling-staggered-push-up';
const meta = F8.pushSpec({
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], id: ID, name: 'Kneeling Staggered Push-up', url: '', knees: true,
  aliases: ['Staggered-hand knee push-up', 'Offset-hand kneeling push-up', 'Uneven-hand knee push-up'], laterality: 'Unilateral emphasis (authored with the right hand forward)', side: 'right',
  breathing: ['Breathe in as you lower, breathe out as you press up.', 'About 2 s down, 1 s up'],
  rx: ['3', '6-12 each hand position', '2-0-1-0', '2-3 times a week', 'Wider stagger, then the full staggered push-up on the toes'],
  phases: [
    ['setup', 'Knee plank, hands staggered', 0, 0.8, 'natural', 0.35, 'Knees on the mat, right hand a hand length ahead of the shoulder, left hand beside the lower chest, body straight from knees to head.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.7, 'Lower the chest toward the floor as one piece; the back elbow stays close to the ribs.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'inhale', 0.85, 'Chest just above the floor, hips in line.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 0.9, 'Push the floor away evenly with both hands until the arms are straight.'],
    ['reset', 'Top', 4.0, 4.8, 'natural', 0.35, 'Arms straight; finish the set, then switch the hands.'],
  ],
  kin: [['Hand position', 'One hand ahead of the shoulder, the other beside the lower chest (from the exercise name)'], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Body line', 'Knees in one straight line with the trunk throughout (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Body twisting toward the forward hand', 'Keep the hips and shoulders square to the floor.'], ['Hips piking up', 'Keep a straight line from the knees to the head.'], ['Back elbow flaring out', 'Keep the back elbow close to the ribs.'], ['Only working one side', 'Do the same reps with the other hand forward.']],
  safety: { regressions: ['Kneeling push-up with even hands.', 'Incline staggered push-up.'], progressions: ['Staggered push-up on the toes.', 'Archer push-up.'] },
});
const HAND_Z = 23, DX = 11, BOT_CHEST = 9;
const F = F8.stagKneePush({ handZ: HAND_Z, dx: DX, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(0);
const T = X.T5(meta);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand position', 'setup', `Right wrist ${DX} cm ahead and left wrist ${DX} cm behind the shoulder line, ${2 * HAND_Z} cm apart`); set('Hand position', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `${d(top.elbow)} right / ${d(top.elbowL)} left (arms straight)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} right (forward hand) / ${d(bot.elbowL)} left at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; knee-hip-shoulder bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)}; bend ${bot.bend.toFixed(1)}°`);
set('Tempo', 'setup', `Top ${T.hold} s`); set('Tempo', 'peak', `${T.down.toFixed(1)} s down, ${T.pause.toFixed(1)} s pause, ${T.up.toFixed(1)} s up`);
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Kneeling Staggered Push-up: wrote ${L.write(ex)} handX ${HAND_X}\n  top elbow ${top.elbow.toFixed(0)}/${top.elbowL.toFixed(0)} body ${top.bodyAng.toFixed(1)} bottom elbow ${bot.elbow.toFixed(0)}/${bot.elbowL.toFixed(0)} chest ${bot.chestY.toFixed(1)} kneeErr ${bot.kneeErr.toFixed(2)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 0.8) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
