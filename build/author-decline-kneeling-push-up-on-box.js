// Decline Kneeling Push-Up on Box: a knee
// push-up with the knees and shins resting on a low box (about 30 cm) and the hands on the floor a little wider than the
// shoulders, so the body slopes down from the knees to the head; lower as one piece about the knees, elbows tucked about
// 45 degrees, until the chest is just above the floor, then press up. Bilateral. Built with b6-14 makeKneePush (palms
// planted, ankles planted, knees kept on their points) with the hands BOX_H below the knees, then the whole module is
// lifted by BOX_H so the hands are on the floor and the knees and shins rest on the box top.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');

const ID = 'decline-kneeling-push-up-on-box';
const BOX_H = +(process.env.BOX_H ?? 30);
const meta = S.pushSpec({
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], id: ID, name: 'Decline Kneeling Push-Up on Box', url: '', knees: true,
  aliases: ['Knees-elevated push-up', 'Decline knee push-up', 'Kneeling push-up with knees on a box'],
  equipment: ['Body weight', 'Box or step (about 30 cm)'],
  breathing: ['Breathe in as you lower, breathe out as you press up.', 'About 2 s down, 1 s up'],
  rx: ['3', '8-15', '2-0-1-0', '2-3 times a week', 'More reps, then a higher box, then full push-ups and decline push-ups'],
  phases: [
    ['setup', 'Knees on the box', 0, 0.8, 'natural', 0.35, 'Knees and shins on the box, hands on the floor a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees from the body.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'inhale', 0.9, 'Chest just above the floor; hips stay in line, head neutral.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 0.95, 'Push the floor away until the arms are straight.'],
    ['reset', 'Top', 4.0, 4.8, 'natural', 0.35, 'Arms straight, shoulders over the hands; go again.'],
  ],
  mistakes: [['Hips piking up', 'Keep a straight line from the knees to the head.'], ['Head dropping toward the floor first', 'Keep the neck long; the chest leads.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Knees sliding off the box edge', 'Rest the knees just behind the front edge on a padded, stable box.']],
  safety: { cautions: ['Use a stable, non-slip box and pad it for the knees.'], regressions: ['Kneeling push-up on the floor.', 'Incline push-up.'], progressions: ['Full push-up.', 'Decline push-up (feet on the box).'] },
});
const HAND_Z = 24, BOT_CHEST = 9;
const F = X.makeKneePush({ handY: -BOX_H, handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(+(process.env.SHA ?? 3));
const T = X.T5(meta);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw0 = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
// lift everything by BOX_H: hands on the floor, knees and shins on the box
for (const p of Object.values(ex.poses)) { p.root.pos[1] = +(p.root.pos[1] + BOX_H).toFixed(3); for (const k of Object.values(p.ik || {})) if (k.target) k.target[1] = +(k.target[1] + BOX_H).toFixed(3); }
const kneeFront = Math.max(F.K.r[0], F.K.l[0]) + 5, toeBack = Math.min(...['r', 'l'].map((s) => F.AT[s][0])) - 22;
const box = { id: 'box', kind: 'box', center: [r1((kneeFront + toeBack) / 2), 0, 0], size: [r1(kneeFront - toeBack), BOX_H, 50] };
ex.props = [box];
const sw = F.sweep(ex, [{ prop: box, skip: /^(foot|toe)_/ }]);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor; knees on a ${BOX_H} cm box`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm); knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists and ${BOX_H} cm higher` });

const pk = X.fitMeasure(ex, 'trunkFlexion');
const W0 = L.fk(ex.poses.top, F.contacts);
const kneeY = Math.min(H.bottomOf(W0, 'shank_r'), H.bottomOf(W0, 'shank_l'));
console.log(`Decline Kneeling Push-Up on Box: wrote ${L.write(ex)} handX ${HAND_X} box ${JSON.stringify(box)}\n  top body ${top.bodyAng.toFixed(1)} elbow ${top.elbow.toFixed(0)} | bottom elbow ${bot.elbow.toFixed(0)} chest ${bot.chestY.toFixed(1)} body ${bot.bodyAng.toFixed(1)}\n  sweep0 ${JSON.stringify(sw0)}\n  sweep ${JSON.stringify(sw)} shinBottom ${r1(kneeY)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: sw0.slide, floor: sw.floor });
if (sw0.knee > 1.5) { console.error('FAIL: knee leaves its box point'); process.exitCode = 1; }
if (sw.prop < -1) { console.error('FAIL: body into the box'); process.exitCode = 1; }
