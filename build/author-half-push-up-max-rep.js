// Half Push-up Max Rep. High plank,
// hands a little wider than the shoulders, palms flat, on the balls of the feet, body in one straight line. Quick
// half-range reps: lower halfway (chest halfway between the top and a full push-up's bottom: the top half of a push-up) and press straight back up,
// three reps per loop at about 1 s each (the set goes to max reps). Bilateral. Every key is solved with family push.js
// (planted palms and feet, straight body line); the half depth is the midpoint of the full push-up's chest travel.
const L = require('./lib');
const { r1, clone } = L;
const { makePush } = require('./families/push');
const H = require('./families/hips');
const meta = require('./meta/half-push-up-max-rep.json');

const HAND_X = 46, HAND_Z = 25;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const top = F.key(HAND_X, { armD: L.reach(8), u: 0 }).pose, cTop = F.chestMinY(L.fk(top, F.contacts));
const cHalf = r1((cTop + 11) / 2); // halfway between the top and a full push-up's bottom (chest 11 cm above the floor)
const keyAt = (f) => F.key(HAND_X, { chestY: cTop + (cHalf - cTop) * f, u: 0.5 * f }).pose;
const poses = { top, mid: keyAt(0.5), half: keyAt(1) };
const list = [[0, 'top']];
for (const k of [1, 2, 3]) {
  const pd = meta.timeline.phases.find((p) => p.id === `down${k}`), pu = meta.timeline.phases.find((p) => p.id === `up${k}`);
  list.push([pd.start, 'top'], [(pd.start + pd.end) / 2, 'mid'], [pd.end, 'half'], [(pu.start + pu.end) / 2, 'mid'], [pu.end, 'top']);
}
list.push([meta.timeline.duration, 'top']);
const keyframes = list.filter((k, i) => i === 0 || k[0] !== list[i - 1][0] || k[1] !== list[i - 1][1]).map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), st = F.stats(top), sh = F.stats(poses.half);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(st.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(sh.elbow)} at half depth (chest ${r1(sh.chestY)} cm above the floor; full push-up goes to about 11 cm)`);
set('Body line', 'setup', `Trunk ${d(st.bodyAng)} above horizontal; trunk-to-leg bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(sh.bodyAng)} above horizontal; bend ${sh.bend.toFixed(1)}°`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(st.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Tempo', 'setup', 'Top 0.3 s'); set('Tempo', 'peak', '3 half reps of 0.5 s down and 0.5 s up per loop');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(...Object.values(poses).map((p) => F.stats(p).trunkFromVert)) - 3), max: Math.ceil(Math.max(...Object.values(poses).map((p) => F.stats(p).trunkFromVert)) + 3) };
console.log(`Half Push-up Max Rep: wrote ${L.write(ex)}\n  top elbow ${st.elbow.toFixed(0)} chest ${st.chestY.toFixed(1)} half elbow ${sh.elbow.toFixed(0)} chest ${sh.chestY.toFixed(1)} flare ${sh.flare.toFixed(0)} wristExt ${sh.wristExt.toFixed(0)}\n  sweep ${JSON.stringify(sw)}`);
if (sw.arm > 0.05 || sw.leg > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (sw.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
