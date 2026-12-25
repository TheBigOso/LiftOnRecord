// Kneeling Pseudo Planche Push-up: a
// knee push-up with the hands far back beside the waist, fingers turned out to the sides, and the shoulders leaning well
// ahead of the hands; the body lowers as one piece with the elbows tucked straight back along the ribs, keeping the forward
// lean, then presses up. Bilateral. Palms planted with the hands turned out (arm contacts, constant targets, handRot),
// knees on their mat points (b6-14 makeKneePush with the shoulders solved ahead of the wrists).
const L = require('./lib');
const H = require('./families/hips');
const X = require('./families/b6-14');
const F8 = require('./families/b8-63');

const ID = 'kneeling-pseudo-planche-push-up';
const meta = F8.pushSpec({
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], id: ID, name: 'Kneeling Pseudo Planche Push up', url: '', knees: true,
  aliases: ['Kneeling pseudo planche push-up', 'Knee pseudo planche push-up', 'Lean-forward knee push-up, hands by the hips'], difficulty: 'Intermediate',
  secondary: ['Shoulders (front delts)', 'Upper Arms'],
  muscles: { target: ['ant_deltoid*', 'pec*', 'triceps*'], synergist: ['serratus*', 'biceps*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*', 'glute_max*'] },
  notes: { ant_deltoid: 'Main mover: the forward lean puts the load on the front of the shoulders.', pec: 'Presses the body up.', triceps: 'Straightens the elbows.', serratus: 'Holds the shoulder blades forward around the ribs.', biceps: 'Steadies the elbow with the hands turned out and back.', core: 'Keeps the body in one line from the knees.', obliques: 'Resist the trunk twisting.', forearm_flexors: 'Steady the wrists, which are bent back a long way.', glute_max: 'Keeps the hips from piking.' },
  breathing: ['Breathe in as you lower, breathe out as you press up.', 'About 2 s down, 1 s up'],
  rx: ['3', '5-10', '2-0-1-0', '2-3 times a week', 'More lean, then the pseudo planche push-up on the toes'],
  phases: [
    ['setup', 'Lean forward', 0, 0.8, 'natural', 0.45, 'Knees on the mat, hands beside the waist with the fingers turned out, shoulders leaning well ahead of the hands.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.75, 'Keep the lean and lower as one piece, elbows straight back along the ribs.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'inhale', 0.9, 'Chest just above the floor, shoulders still ahead of the hands.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 0.95, 'Push the floor away, keeping the shoulders forward.'],
    ['reset', 'Top', 4.0, 4.8, 'natural', 0.45, 'Arms straight, lean held; go again.'],
  ],
  kin: [['Hand position', 'Hands beside the waist, fingers turned out or back (clinical opinion)'], ['Forward lean', 'Shoulders well ahead of the wrists throughout (from the exercise name)'], ['Elbow flexion', 'Arms straight but not locked at the top; elbows tucked along the ribs at the bottom (clinical opinion)'], ['Body line', 'Knees in one straight line with the trunk throughout (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Losing the lean on the way down', 'Keep the shoulders ahead of the hands the whole rep.'], ['Elbows flaring out', 'Elbows go straight back along the ribs.'], ['Hips piking up', 'Keep a straight line from the knees to the head.'], ['Wrists aching', 'Lean less, or warm the wrists up first.']],
  safety: { cautions: ['Wrists: the lean bends the wrists back a long way; build up gradually and stop with wrist pain.', 'Front of the shoulder: lean less if it hurts.'], regressions: ['Kneeling push-up.', 'Kneeling planche lean hold.'], progressions: ['Pseudo planche push-up on the toes.'] },
});
const HAND_Z = 22, LEAN = 16, BOT_CHEST = 10;
const handRot = { r: X.handYaw('r', -75), l: X.handYaw('l', -75) };
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.35, 0.15], handRot });
const HAND_X = F.handXFor(LEAN);
const T = X.T5(meta);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand position', 'setup', `Wrists ${2 * HAND_Z} cm apart, fingers turned out about 75° from forward; knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists`); set('Hand position', 'peak', 'Unchanged (hands planted)');
set('Forward lean', 'setup', `Shoulders ${Math.round(top.shAhead)} cm ahead of the wrists`); set('Forward lean', 'peak', `${Math.round(bot.shAhead)} cm ahead at the bottom`);
set('Elbow flexion', 'setup', `${d(top.elbow)} (arms straight)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor); elbow tuck ${d(bot.flare)}`);
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)}; bend ${bot.bend.toFixed(1)}°`);
set('Tempo', 'setup', `Top ${T.hold} s`); set('Tempo', 'peak', `${T.down.toFixed(1)} s down, ${T.pause.toFixed(1)} s pause, ${T.up.toFixed(1)} s up`);
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Kneeling Pseudo Planche Push-up: wrote ${L.write(ex)} handX ${HAND_X}\n  top elbow ${top.elbow.toFixed(0)} shAhead ${top.shAhead.toFixed(1)} wristExt ${top.wristExt.toFixed(0)} bottom elbow ${bot.elbow.toFixed(0)} shAhead ${bot.shAhead.toFixed(1)} flare ${bot.flare.toFixed(0)} kneeErr ${bot.kneeErr.toFixed(2)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 0.8) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
