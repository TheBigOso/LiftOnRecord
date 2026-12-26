// Incline Diamond Push-up: hands
// together on the near edge of a 45 cm bench with the thumbs and index fingers touching in a diamond (fingers turned in
// about 40 degrees), feet on the balls on the floor, body in one line; lower the chest toward the hands with the elbows
// travelling back along the ribs, then press away. Bilateral. Built as author-incline-close-grip-push-up.js (b4-floorpush
// makePushG via b6-14) with the diamond hand placement of author-diamond-push-up.js. Palms planted on the bench top.
const L = require('./lib');
const B = require('./families/b4-floorpush');
const X = require('./families/b6-14');
const M = require('./families/b8-26');
const meta = M.metaFrom('incline-close-grip-push-up', {
  id: 'incline-diamond-push-up', name: 'Incline Diamond Push-up', url: '',
  aliases: ['Incline diamond press-up', 'Hands-elevated diamond push-up', 'Bench diamond push-up'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders (front)', 'Core'],
  labels: { setup: 'Diamond hands on the bench', lower: 'Lower to the hands', bottom: 'Chest near the hands' },
  cues: {
    setup: 'Hands together on the bench edge, thumbs and index fingers touching in a diamond, arms straight, body in one line on the balls of the feet.',
    lower: 'Breathe in and lower the chest toward the hands, elbows travelling back close to the ribs.',
    bottom: 'Chest just above the hands, elbows pointing back.',
    press: 'Breathe out and push the bench away until the arms are straight.',
    reset: 'Hold the plank line at the top and go again.',
  },
  mistakes: [['Elbows flaring straight out', 'Keep the elbows travelling back along the ribs.'], ['Hips sagging or piking', 'Squeeze the glutes and brace: one line from the head to the heels.'], ['Wrist pain from the turned-in hands', 'Open the hands slightly or use a higher bench.'], ['Half reps', 'Lower until the chest is close to the hands.']],
  kin: { 'Hand width': 'Hands together, thumbs and index fingers touching (diamond) under the lower chest (clinical opinion)' },
  safety: { regressions: ['Wall diamond push-up (Diamond Push-up against Wall).', 'Higher bench.'], progressions: ['Diamond Push-up on the floor.'] },
});

const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110;
const HAND_X = 30;     // wrists about under the lower chest at the top
const HAND_Z = 12.5;   // wrist |z|: with the palms turned in, the fingertips meet on the midline (diamond)
const YAW = 40;        // fingers turned in (deg)
const EDGE_IN = 6;     // the bench's near edge sits this far behind the wrist joint
const BOT_CHEST = 5;   // bottom: chest this many cm above the bench top
const F = B.makePushG({ handY: BENCH_H, handZ: HAND_Z, ankleZ: 8, footTilt: 0, flarePole: [-1, 0.3, 0.6] });
F.contacts[0].handRot = X.handYaw('r', YAW); F.contacts[1].handRot = X.handYaw('l', YAW);
const bench = { id: 'bench', kind: 'bench', center: [HAND_X - EDGE_IN + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
const T = X.T5(meta);
const out = X.pushAuthor(meta, F, { handX: HAND_X, botChest: BOT_CHEST, T, props: [bench], sweepProps: [{ prop: bench, skip: /^(hand|thumb)_/ }],
  kin: (set, top, bot) => {
    X.pushKin(set, top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the bench top`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart, fingers turned in ${YAW}° so the thumbs and index fingers meet (shoulder joints ${Math.round(s.shW)} cm apart)` });
    set('Load on the hands', 'setup', `Hands ${BENCH_H} cm up: the body is inclined ${Math.round(top.bodyAng)}° above horizontal`); set('Load on the hands', 'peak', `${Math.round(bot.bodyAng)}° at the bottom`);
  } });
const tl = L.R.buildTimeline(out.ex); let tipZ = 1e9;
for (let i = 0; i <= 100; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 100) * tl.duration), out.ex.contacts); tipZ = Math.min(tipZ, W.handtip_r.p[2]); }
console.log(`  right fingertip z min ${tipZ.toFixed(2)}`);
if (tipZ < -0.6) { console.error('FAIL: hands overlap'); process.exitCode = 1; }
