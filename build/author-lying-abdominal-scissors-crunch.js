// Lying Abdominal Scissors Crunch.
// Supine on a mat, legs long, fingertips behind the head with the elbows wide. Curl the head and shoulders up
// and lift both straight legs, then, holding the curl, scissor the legs vertically: one leg rises toward vertical as the
// other lowers toward the mat, eight switches; bring the legs together and lower everything. The pelvis stays down.
// Crunch keys as author-twisting-crunch.js (b7-37 crunchKey); legs by core-a setLeg.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const M = require('./families/b4-core2');
const K = require('./families/b7-37');
const meta = require('./meta/lying-abdominal-scissors-crunch.json');

const lie = M.lie({ kneeFlex: 0, headRest: 'hands' });
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const REF0 = K.cradleSeed(lie);
const rest = K.crunchKey(lie, { floor: true }, REF0, NECK0);
const CURL = { l5: 1, t12: 18, t6: 14, neck: 24 };
const half = K.crunchKey(lie, { l5: 0.5, t12: 9, t6: 7, neck: 16 }, K.armsOf(rest), NECK0);
const up = K.crunchKey(lie, CURL, K.armsOf(half), NECK0);
const LEG = { knee: 2, dorsi: -30 };
const legs = (p, r, l) => C.setLeg(C.setLeg(p, 'r', Object.assign({ deg: r }, LEG)), 'l', Object.assign({ deg: l }, LEG));
const HI = 62, LO = 18;
const poses = { rest, half: legs(half, 22, 22), set: legs(up, 40, 40), rUp: legs(up, HI, LO), lUp: legs(up, LO, HI) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const kl = [['rest', 0], ['rest', T.curl.start], ['half', (T.curl.start + T.curl.end) / 2], ['set', T.curl.end]];
const n = 8, dt = (T.scissor.end - T.scissor.start) / (n + 1);
for (let i = 1; i <= n; i++) kl.push([i % 2 ? 'rUp' : 'lUp', T.scissor.start + i * dt]);
kl.push(['set', T.scissor.end], ['half', (T.lower.start + T.lower.end) / 2], ['rest', T.lower.end], ['rest', T.rest.end]);
const ex = C.buildModule(meta, poses, K.keysFrom(kl), []);
K.finish('lying-abdominal-scissors-crunch', ex, { fns: { upper: (W) => C.upperFromFloor(W), heel: (W) => C.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), pelvis: (W) => C.minOf(W, ['buttock_r', 'pelvis']) } });
