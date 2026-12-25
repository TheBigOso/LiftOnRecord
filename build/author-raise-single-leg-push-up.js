// Raise Single Leg Push-up: a
// push-up with one leg held raised. High plank, hands a little wider than the shoulders, lift the straight left leg off
// the floor (hip extended, glute squeezed, toes pointed) and keep it up while lowering the body as one piece until the
// chest is a few centimetres above the floor, then press up. Authored with the left leg raised (the player mirrors it;
// switch legs between sets). Palms planted (arm contacts), right foot planted (leg contact); the raised leg is FK. Push
// family (push.js makePush, as author-push-up.js) with the left leg lifted off its contact in every key.
const L = require('./lib');
const { r1 } = L;
const { makePush } = require('./families/push');
const P = require('./families/b8-64');
const ID = 'raise-single-leg-push-up';
const meta = P.derive('push-up', ID, {
  url: '', name: 'Raise Single Leg Push-up',
  aliases: ['Single-leg push-up', 'One-leg push-up', 'Push-up with leg raised'], difficulty: 'Intermediate', laterality: 'Unilateral leg (left leg raised; the player mirrors)', authoredSide: 'right',
  mechanics: 'Compound (elbow extension and horizontal shoulder flexion with a hip-extension hold)',
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*', 'glute_max_l'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max_r', 'glute_med_r', 'quads*', 'spinal_extensors*'] },
  cueText: { c1: 'High plank: hands a little wider than the shoulders; lift the straight left leg off the floor, hips level.', c2: 'Breathe in and bend the elbows back at about 45 degrees, lowering the whole body as one piece, leg still up.', c3: 'Chest a few centimetres above the floor, hips square, left leg still raised.', c4: 'Breathe out and push the floor away until the arms are straight.', c5: 'Keep the leg up and the hips level; switch legs next set.' },
  kinNorm: { 'Body line': 'Head, trunk, hips and the supporting ankle in one straight line; raised leg in line or a little higher (clinical opinion)' },
  addKin: { measure: 'Raised leg', setup: '', peak: '', norm: 'Straight leg lifted off the floor and held, hips level (clinical opinion)', sources: [] },
  dropKin: ['Load on the hands'],
  addMistake: [{ id: 'm6', mistake: 'Hips rotating open toward the raised leg', fix: 'Keep both hip bones facing the floor; lift the leg only a little.' }],
  noteFor: (k) => (k === 'glute_max_l' ? 'Holds the raised leg up (hip extension) (clinical opinion).' : k === 'glute_med_r' ? 'Keeps the pelvis level on one foot (clinical opinion).' : 'Helps hold the body line (clinical opinion).'),
});
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11, LIFT = +(process.env.LIFT || 16);
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const T = { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 5.0 };
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
for (const p of Object.values(poses)) { p.ik.leg_l.weight = 0; p.ch.hip_l = { flex: r1(p.ch.hip_r.flex - LIFT), abd: r1(p.ch.hip_l.abd ?? 0), rot: 0 }; p.ch.knee_l = { flex: 3 }; p.ch.ankle_l = { dorsi: -28 }; }
const ex = P.M.module_(meta, F.contacts, poses, keyframes);
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r'];
P.setMeasure(ex, 'trunkFlexion', 4);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const Wt = L.fk(poses.top, F.contacts), Wb = L.fk(poses.bottom, F.contacts);
const d = (v) => `≈${Math.round(v)}°`, set = P.M.setKin(ex);
set('Elbow flexion', 'setup', `${d(top.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Elbow tuck', 'setup', `${d(top.flare)} (arms near vertical)`); set('Elbow tuck', 'peak', d(bot.flare));
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(top.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; trunk-to-leg bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)} above horizontal; bend ${bot.bend.toFixed(1)}°`);
set('Wrist extension', 'setup', d(top.wristExt)); set('Wrist extension', 'peak', `${d(bot.wristExt)} at the bottom`);
set('Raised leg', 'setup', `Left hip ${LIFT}° more extended than the right, left foot ${Math.round(Wt.ankle_l.p[1] - Wt.ankle_r.p[1])} cm above the right`); set('Raised leg', 'peak', `Held up (left foot ${Math.round(Math.min(Wb.ankle_l.p[1], Wb.toe_l.p[1]))} cm off the floor at the bottom)`);
set('Tempo', 'setup', 'Top 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s at the top');
console.log(`Raise Single Leg Push-up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} lim ${JSON.stringify(P.limits(poses))} footUp ${r1(Math.min(Wb.toe_l.p[1], Wt.toe_l.p[1]))}`);
P.fail(ID, [sw.arm > 0.05 && 'hands slide', sw.floor < -0.5 && 'below the floor', P.limits(poses).length && 'limits']);
