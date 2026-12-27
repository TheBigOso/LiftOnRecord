// Dumbbell Reverse grip Biceps Curl:
// standing, a dumbbell in each hand with an overhand (pronated) grip, palms facing back against the front of the thighs.
// Both arms curl together, knuckles leading and elbows by the sides, to about 125 degrees; short pause, slow 2.4 s lower.
// Bilateral. Built like author-dumbbell-biceps-curl.js (b3-curls standing) with the forearms pronated (pron channel about
// 165-175 as in author-band-standing-reverse-curl.js), a little more abduction at the bottom to keep the plates off the thighs.
const L = require('./lib');
const C = require('./families/b3-curls');
const meta = require('./meta/dumbbell-revers-grip-biceps-curl.json');
const E = (k, d) => +(process.env[k] ?? d);
const BOT = { plane: E('BP', 25), elev: E('BE', 13), flex: 8, pron: 165 };
const TOP = { plane: 85, elev: 16, flex: 124, pron: 174 };
const SQZ = Object.assign({}, TOP, { flex: 126, elev: 17 });
const at = (f, a = BOT, b = TOP) => { const m = C.mixArm(a, b, f); m.flex = a.flex + (b.flex - a.flex) * f; return m; };
const both = (a) => ({ r: a, l: a });
const { contacts, poses } = C.standing({ bottom: both(BOT), up50: both(at(0.5)), top: both(TOP), squeeze: both(SQZ), down66: both(at(0.66)), down33: both(at(0.33)) });
const ph = (id) => C.phase(meta, id);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph('lift').start, pose: 'bottom' }, { t: 1.2, pose: 'up50' }, { t: ph('top').start, pose: 'top' }, { t: ph('top').end, pose: 'squeeze' },
  { t: 2.9, pose: 'down66' }, { t: 3.7, pose: 'down33' }, { t: ph('lower').end, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ex = C.assemble(meta, { contacts, poses, keyframes });
const rep = C.loopCheck(ex), Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.squeeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.bottom, poses.squeeze, 'r', ['Arms straight 0.6 s', '1.2 s up, 0.3 s pause, 2.4 s down, 0.9 s at the bottom']);
C.setKin(ex, 'Forearm rotation', 'setup', `${poses.bottom.ch.wrist_r.pron}° (pronated: palm facing back)`); C.setKin(ex, 'Forearm rotation', 'peak', `${poses.squeeze.ch.wrist_r.pron}° (pronated: knuckles up)`);
console.log(`Dumbbell Reverse grip Biceps Curl: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (rep.body.d < 0 || rep.dbFloor < 0) { console.error('FAIL: dumbbell passes into the body or the floor'); process.exitCode = 1; }
