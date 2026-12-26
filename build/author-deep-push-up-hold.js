// Deep Push-up Hold: the deep
// (deficit) push-up of author-deep-push-up.js with an isometric hold at the bottom: each hand on a low block (15 cm), a
// little wider than the shoulders, on the balls of the feet, body in one line. Lower until the chest sinks between the
// blocks below hand level, hold there for about 4 s, then press up. Bilateral. Palms planted on the block tops (arm
// contacts, constant targets), feet planted (leg contacts); keys from b4-floorpush makePushG via b6-14 pushAuthor.
const L = require('./lib');
const B = require('./families/b4-floorpush');
const X = require('./families/b6-14');
const S = require('./families/b7-25');

const ID = 'deep-push-up-hold';
const BLOCK_H = 15, BLOCK = [22, 16], HAND_X = 46, HAND_Z = 33, BOT_CHEST = -3;
const blocks = ['r', 'l'].map((s) => ({ id: `block_${s}`, kind: 'box', center: [HAND_X + 3, 0, s === 'r' ? HAND_Z : -HAND_Z], size: [BLOCK[0], BLOCK_H, BLOCK[1]] }));
const meta = S.pushSpec({
  id: ID, name: 'Deep Push-up Hold', url: '', equipment: ['Body weight', 'Box'], props: blocks,
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], mechanics: 'Compound (closed-chain horizontal press with an isometric hold in the stretch)',
  aliases: ['Deficit push-up hold', 'Bottom push-up hold on blocks', 'Isometric deep push-up'],
  breathing: ['Breathe in as you lower, keep breathing slowly through the hold, breathe out as you press up.', '4 s hold at the bottom'],
  rx: ['3', '3-6 reps with a 4-10 s hold', '2-4-1-0', '2-3 times a week', 'Longer holds, then deep push-ups with a weight vest'],
  phases: [
    ['setup', 'High plank on the blocks', 0, 0.8, 'natural', 0.4, 'Hands on two low blocks a little wider than the shoulders, on the balls of the feet, body in one line.'],
    ['lower', 'Lower deep', 0.8, 2.8, 'inhale', 0.8, 'Lower as one piece until the chest sinks between the blocks.'],
    ['hold', 'Hold at the bottom', 2.8, 6.8, 'natural', 0.95, 'Hold the bottom position; keep the body straight and breathe.'],
    ['press', 'Press up', 6.8, 8.0, 'exhale', 0.9, 'Push the blocks away until the arms are straight.'],
    ['reset', 'Top', 8.0, 8.8, 'natural', 0.4, 'Arms straight; reset and go again.'],
  ],
  mistakes: [['Hips sagging in the hold', 'Squeeze the glutes and brace.'], ['Shrugging into the ears', 'Keep the shoulders down and the neck long.'], ['Holding the breath', 'Breathe slowly through the hold.'], ['Sinking further than the shoulders allow', 'Stop where you can still press up with control.']],
  safety: { cautions: ['The deep stretch loads the front of the shoulder: build the depth and hold time gradually.'], regressions: ['Floor push-up hold just above the floor.', 'Kneeling deep push-up hold.'], progressions: ['Longer holds.', 'Weight vest.'] },
});
const F = B.makePushG({ handY: BLOCK_H, handZ: HAND_Z, ankleZ: 8, footTilt: -6, flarePole: [-1, 0.4, 0.55] });
const T = X.T5(meta);
X.pushAuthor(meta, F, { handX: HAND_X, botChest: BOT_CHEST, T, props: [], sweepProps: blocks.map((prop) => ({ prop, skip: /^(hand|thumb)_/ })),
  kin: (set, top, bot) => {
    X.pushKin(set, top, bot, { T, botNote: `chest ${-BOT_CHEST} cm below the block tops`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart on ${BLOCK_H} cm blocks (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
    set('Tempo', 'peak', `${T.down.toFixed(1)} s down, ${T.pause.toFixed(1)} s hold at the bottom, ${T.up.toFixed(1)} s up`);
  } });
