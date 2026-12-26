// Diamond Push-up (on knees):
// kneeling push-up with the hands together under the chest, thumbs and index fingers touching to form a diamond. Knees on
// the mat (planted), feet resting behind; body straight from knees to head. Lower the chest toward the hands with the
// elbows tucked back along the ribs, press back up. Built like author-close-grip-push-up-on-knees.js (b6-14 kneeling push
// family) with the diamond hand set of author-diamond-push-up.js (wrists 25 cm apart, fingers turned in 40 degrees).
// Bilateral.
const L = require('./lib');
const H = require('./families/hips');
const X = require('./families/b6-14');
const { derive } = require('./families/b8-60');
const meta = derive('close-grip-push-up-on-knees', {
  id: 'diamond-push-up-on-knees', name: 'Diamond Push-up (on knees)', url: '',
  aliases: ['Kneeling diamond push-up', 'Diamond knee push-up', 'Modified diamond push-up', 'Triangle push-up on knees'],
  cues: [['setup', 'Kneel on the mat, hands under the chest with thumbs and index fingers touching in a diamond; body straight from knees to head.'], ['lower', 'Breathe in and lower the chest toward the hands, elbows tucked back along the ribs.'], ['bottom', 'Chest just above the hands; keep the hips in line.'], ['press', 'Breathe out and press back up to straight arms.'], ['reset', 'Brace and repeat.']],
  mistakes: [['Elbows flaring out wide', 'Keep the elbows pointing back along the sides.'], ['Hips piking or sagging', 'Keep one straight line from knees to head.'], ['Hands drifting forward of the chest', 'Keep the diamond under the lower chest.'], ['Wrist discomfort', 'Spread the fingers and press through the whole hand; widen slightly if needed.']],
}, (m) => {
  const k = m.exercise.kinematics.find((x) => x.measure === 'Hand width'); if (k) k.norm = 'Hands together under the chest, thumbs and index fingers touching (diamond); narrower than a close-grip push-up (clinical opinion)';
});
const HAND_Z = 12.5, YAW = 40, SH_AHEAD = -4, BOT_CHEST = 11;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.8] });
F.contacts[0].handRot = X.handYaw('r', YAW); F.contacts[1].handRot = X.handYaw('l', YAW);
const HAND_X = F.handXFor(SH_AHEAD);
const T = X.T5(meta);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart, fingers turned in ${YAW}° so the thumbs and index fingers meet (shoulder joints ${Math.round(s.shW)} cm apart); knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists` });

const pk = X.fitMeasure(ex, 'trunkFlexion');
const tl = L.R.buildTimeline(ex); let tipZ = 1e9;
for (let i = 0; i <= 100; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 100) * tl.duration), ex.contacts); tipZ = Math.min(tipZ, W.handtip_r.p[2]); }
console.log(`Diamond Push-up (on knees): wrote ${L.write(ex)} handX ${HAND_X}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} elbow ${top.elbow.toFixed(0)}-${bot.elbow.toFixed(0)} tipZ ${tipZ.toFixed(2)}`);
X.finishChecks(ex, 'diamond-push-up-on-knees', sw);
if (sw.knee > 0.6) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
if (tipZ < -0.6) { console.error('FAIL: hands overlap'); process.exitCode = 1; }
