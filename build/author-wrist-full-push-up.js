// Wrist Full Push-up. A full push-up
// (on the balls of the feet, body in one straight line) with the hands turned around: palms flat under the shoulders,
// fingers pointing back toward the feet, which loads the wrists and forearms. Lower as one piece with the elbows
// tracking back along the ribs until the chest is a few cm above the floor, then press up. Bilateral. The hands sit under the lower chest
// (shoulders about 22 cm ahead of the wrists) so the forearm is near vertical at the bottom and wrist extension stays
// under 90 degrees. Family push.js;
// the planted palms' world orientation is turned 180 degrees about the vertical (fingers back) and the elbow poles point
// back. Interpretation from the name (reverse-hand "wrist" push-up); the reference page could not be read.
const L = require('./lib');
const { Q, r1, clone } = L;
const { makePush } = require('./families/push');
const H = require('./families/hips');
const meta = require('./meta/wrist-full-push-up.json');

const HAND_X = +(process.env.HX ?? 24), HAND_Z = 20, BOT_CHEST = 12;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.3, 0.12] });
const turn = Q.axis([0, 1, 0], 180);
for (const c of F.contacts.slice(0, 2)) c.handRot = Q.norm(Q.mul(turn, c.handRot)).map((v) => +v.toFixed(6));
const T = { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 5.0 };
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(top.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Hand position', 'setup', `Palms flat, fingers back; wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(top.shW)} cm)`); set('Hand position', 'peak', 'Unchanged (hands planted)');
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; trunk-to-leg bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)} above horizontal; bend ${bot.bend.toFixed(1)}°`);
set('Wrist extension', 'setup', d(top.wristExt)); set('Wrist extension', 'peak', `${d(bot.wristExt)} at the bottom`);
set('Tempo', 'setup', 'Top 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s at the top');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(top.trunkFromVert, bot.trunkFromVert) - 3), max: Math.ceil(Math.max(top.trunkFromVert, bot.trunkFromVert) + 3) };
const f1 = (s) => `elbow ${s.elbow.toFixed(0)} flare ${s.flare.toFixed(0)} wristExt ${s.wristExt.toFixed(0)} chest ${s.chestY.toFixed(1)} shAhead ${s.shAhead.toFixed(1)} elbowAhead ${s.elbowAhead.toFixed(1)} body ${s.bodyAng.toFixed(1)} bend ${s.bend.toFixed(1)}`;
console.log(`Wrist Full Push-up: wrote ${L.write(ex)}\n  top: ${f1(top)}\n  bottom: ${f1(bot)}\n  sweep ${JSON.stringify(sw)}`);
if (sw.arm > 0.05 || sw.leg > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (sw.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
