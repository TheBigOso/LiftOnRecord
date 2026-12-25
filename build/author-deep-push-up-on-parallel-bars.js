// Deep Push-up on Parallel Bars: a
// deficit push-up on a pair of low parallel bars (parallettes, rail top 20 cm) set a little wider than the shoulders and
// running front to back; the hands grip the rails with the fingers wrapped over toward the inside, on the balls of the
// feet, body in one line. The chest sinks between the rails below hand level for a long stretch across the chest, then
// presses up. Bilateral. Palms planted on the rail tops (arm contacts, constant targets, hands turned 90 degrees so the
// fingers cross the rail), feet planted (leg contacts). Parallettes drawn from box props (rail, two uprights, two feet per
// bar). Keys from b4-floorpush makePushG via b6-14 pushAuthor, as author-deep-push-up.js.
const L = require('./lib');
const B = require('./families/b4-floorpush');
const X = require('./families/b6-14');
const S = require('./families/b7-25');

const ID = 'deep-push-up-on-parallel-bars';
const RAIL_TOP = 20, RAIL = 3.5, LEN = 50, HAND_X = 46, HAND_Z = 32, BOT_CHEST = -4;
const bars = [];
for (const s of ['r', 'l']) {
  const z = s === 'r' ? HAND_Z : -HAND_Z, xc = HAND_X + 1;
  bars.push({ id: `rail_${s}`, kind: 'box', center: [xc, RAIL_TOP - RAIL, z], size: [LEN, RAIL, RAIL] });
  for (const [k, dx] of [['front', LEN / 2 - 3], ['back', -LEN / 2 + 3]]) {
    bars.push({ id: `post_${k}_${s}`, kind: 'box', center: [xc + dx, 2, z], size: [RAIL, RAIL_TOP - RAIL - 2, RAIL] });
    bars.push({ id: `foot_${k}_${s}`, kind: 'box', center: [xc + dx, 0, z], size: [5, 2, 22] });
  }
}
const meta = S.pushSpec({
  id: ID, name: 'Deep Push-up on Parallel Bars', url: '', equipment: ['Body weight', 'Parallettes'], props: bars,
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], aliases: ['Parallette deep push-up', 'Deficit push-up on parallettes', 'Low parallel bar push-up'],
  breathing: ['Breathe in as you lower between the bars, breathe out as you press up.', 'About 2 s down, 1 s up'],
  rx: ['3', '6-12', '2-1-1-0', '2-3 times a week', 'Pause at the bottom, then a weight vest'],
  phases: [
    ['setup', 'High plank on the parallettes', 0, 0.8, 'natural', 0.4, 'Grip the parallettes a little wider than the shoulders, on the balls of the feet, body in one line.'],
    ['lower', 'Lower deep', 0.8, 2.8, 'inhale', 0.8, 'Lower as one piece until the chest sinks between the bars.'],
    ['bottom', 'Bottom', 2.8, 3.3, 'inhale', 0.95, 'Chest below the hands; shoulders down, body straight.'],
    ['press', 'Press up', 3.3, 4.5, 'exhale', 0.9, 'Push the bars away until the arms are straight.'],
    ['reset', 'Top', 4.5, 5.2, 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes and brace.'], ['Shrugging at the bottom', 'Keep the shoulders down and the neck long.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Sinking further than the shoulders allow', 'Stop where you can still press up with control.']],
  safety: { cautions: ['The deep stretch loads the front of the shoulder: build the depth gradually.'], regressions: ['Floor push-up on the parallettes (no deficit).', 'Kneeling version.'], progressions: ['Pause at the bottom.', 'Weight vest.'] },
});
const F = B.makePushG({ handY: RAIL_TOP, handZ: HAND_Z, ankleZ: 8, footTilt: -6, flarePole: [-1, 0.4, 0.55] });
F.contacts[0].handRot = X.handYaw('r', 90); F.contacts[1].handRot = X.handYaw('l', 90);   // fingers across the rail
const T = X.T5(meta);
X.pushAuthor(meta, F, { handX: HAND_X, botChest: BOT_CHEST, T, props: [], sweepProps: bars.map((prop) => ({ prop, skip: /^(hand|thumb)_/ })),
  kin: (set, top, bot) => {
    X.pushKin(set, top, bot, { T, botNote: `chest ${-BOT_CHEST} cm below the rails`, handNote: (s) => `Hands ${2 * HAND_Z} cm apart on ${RAIL_TOP} cm parallettes (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
  } });
