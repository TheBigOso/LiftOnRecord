// Pseudo Planche Push-up: a push-up
// from a planche lean. Hands planted beside the lower ribs / waist with the fingers turned out and back, on the toes, body
// in one line, shoulders protracted and leaning well ahead of the hands. Keeping the lean, bend the elbows straight back
// along the body and lower the chest toward the floor, then press back up to straight arms. Bilateral. Palms planted
// (arm contacts with the hands turned out), feet planted on the toes (leg contacts). Push family (push.js makePush) with
// the hands placed far back so the shoulders stay ahead of them.
const L = require('./lib');
const { r1 } = L;
const { makePush } = require('./families/push');
const P = require('./families/b8-64');
const ID = 'pseudo-planche-push-up';
const meta = P.derive('push-up', ID, {
  url: '', name: 'Pseudo Planche Push-up',
  aliases: ['Planche lean push-up', 'PPPU', 'Pseudo planche press-up'], bodyPart: 'Chest, front shoulders and waist (core)', difficulty: 'Advanced',
  mechanics: 'Compound (elbow extension and shoulder flexion from a forward lean)',
  muscles: { target: ['ant_deltoid*', 'pec*', 'triceps*'], synergist: ['serratus*', 'biceps*', 'core'], stabilizer: ['obliques*', 'forearm_flexors*', 'glute_max*', 'quads*', 'spinal_extensors*'] },
  cueText: { c1: 'Plank with the hands beside the waist, fingers turned out and back, on the toes; lean forward until the shoulders are well past the hands.', c2: 'Breathe in and bend the elbows straight back along the ribs, keeping the lean and the straight body.', c3: 'Chest just above the floor, shoulders still ahead of the hands, elbows tucked.', c4: 'Breathe out and press back to straight arms without losing the lean.', c5: 'At the top, push the shoulder blades apart, keep the lean, repeat.' },
  kinNorm: { 'Elbow tuck': 'Elbows tucked close to the body, pointing back (clinical opinion)', 'Hand width': 'About shoulder width, hands beside the waist, fingers turned out and back (clinical opinion)', 'Wrist extension': 'High wrist load with the shoulders ahead of the hands (clinical opinion)' },
  addKin: { measure: 'Shoulder lean', setup: '', peak: '', norm: 'Shoulders well ahead of the hands throughout (clinical opinion)', sources: [] },
  dropKin: ['Load on the hands'],
  mistakes: [{ id: 'm1', mistake: 'Losing the lean as you lower', fix: 'Keep the shoulders ahead of the hands the whole rep.' }, { id: 'm2', mistake: 'Hips piking up', fix: 'Squeeze the glutes and keep one straight line.' }, { id: 'm3', mistake: 'Elbows flaring out', fix: 'Elbows go straight back along the ribs.' }, { id: 'm4', mistake: 'Half reps', fix: 'Lower until the chest is just above the floor.' }],
  safety: { cautions: ['Very demanding on the wrists and shoulders: build up with planche leans and regular push-ups first (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Use parallettes or push-up handles to ease the wrists.', 'Smaller lean.'], regressions: ['Lean planche hold.', 'Push-up.', 'Knee pseudo planche push-up.'], progressions: ['Deeper lean.', 'Feet-elevated pseudo planche push-up.', 'Tuck planche push-up.'] },
  noteFor: (k) => (/biceps/.test(k) ? 'Loaded along the arm in the lean (clinical opinion).' : /forearm/.test(k) ? 'Grip the floor through the fingers (clinical opinion).' : 'Helps hold the straight body (clinical opinion).'),
});
meta.exercise.muscleNotes = Object.assign(meta.exercise.muscleNotes || {}, { ant_deltoid_r: 'Main mover with the shoulders ahead of the hands (clinical opinion).', ant_deltoid_l: 'Main mover with the shoulders ahead of the hands (clinical opinion).', core: 'Holds the straight, hollow body in the lean (clinical opinion).' });
const HAND_X = +(process.env.HX || 26), HAND_Z = 21, YAW = +(process.env.YAW || -110), BOT_CHEST = 9;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 6, footTilt: -16, flarePole: [-1, 0.35, 0.18] });
F.contacts[0].handRot = P.handYaw('r', YAW); F.contacts[1].handRot = P.handYaw('l', YAW);
const T = { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 5.0 };
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 4, botChest: BOT_CHEST, T });
const ex = P.M.module_(meta, F.contacts, poses, keyframes);
P.setMeasure(ex, 'trunkFlexion', 4);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const d = (v) => `≈${Math.round(v)}°`, set = P.M.setKin(ex);
set('Elbow flexion', 'setup', `${d(top.elbow)} (straight)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Elbow tuck', 'setup', `${d(top.flare)}`); set('Elbow tuck', 'peak', `${d(bot.flare)} at the bottom`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart, fingers turned ${-YAW}° out and back`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; trunk-to-leg bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)}; bend ${bot.bend.toFixed(1)}°`);
set('Wrist extension', 'setup', d(top.wristExt)); set('Wrist extension', 'peak', `${d(bot.wristExt)} at the bottom`);
set('Shoulder lean', 'setup', `Shoulders ${r1(top.shAhead)} cm ahead of the wrists`); set('Shoulder lean', 'peak', `${r1(bot.shAhead)} cm ahead at the bottom`);
set('Tempo', 'setup', 'Top 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s at the top');
console.log(`Pseudo Planche Push-up: wrote ${L.write(ex)}\n  top ${JSON.stringify(top)}\n  bot ${JSON.stringify(bot)}\n  sweep ${JSON.stringify(sw)} lim ${JSON.stringify(P.limits(poses))}`);
P.fail(ID, [(sw.arm > 0.05 || sw.leg > 0.05) && 'planted contact slides', sw.floor < -0.5 && 'below the floor', P.limits(poses).length && 'limits']);
