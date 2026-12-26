// Side to Side Push-up: a wide-hand
// push-up on the balls of the feet in which the body travels toward one hand as it lowers (that arm bends deeply, the other
// arm stays longer and more extended), presses back to the centre, then lowers toward the other hand. Push-up keys from
// b4-floorpush makePushG (palms and feet planted); every lowering key is moved sideways by an eased shift and refitted to
// the planted hands and feet (b7-25 liftRight without a free hand). Rep 1 goes to the right hand, rep 2 to the left.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'side-to-side-push-up';
const T = { hold: 0.3, down: 1.5, pause: 0.2, up: 1.1, D: 3.2 };
const ph = [T.hold, T.hold + T.down + T.pause, T.D, T.D + T.hold + T.down + T.pause, 2 * T.D].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Side to Side Push-up', url: '',
  aliases: ['Side-to-side push-up', 'Lateral shift push-up', 'Traveling-chest push-up'], laterality: 'Bilateral, alternating sides', plane: 'Multiplanar',
  breathing: ['Breathe in as you lower toward one hand, out as you press back to the centre.', 'About 3.2 s per rep, alternating sides'],
  rx: ['3', '6-10 (alternating sides)', '1.5-0.2-1.1-0', '2 times a week', 'Bigger shift and a slower lowering, then archer push-ups'],
  phases: [
    ['setup', 'Wide high plank', 0, ph[0], 'natural', 0.4, 'High plank with the hands wider than the shoulders, on the balls of the feet, body in one line.'],
    ['lowerR', 'Lower toward the right hand', ph[0], ph[1], 'inhale', 0.85, 'Lower and shift the chest toward the right hand; the right elbow bends more.'],
    ['pressR', 'Press back to the centre', ph[1], ph[2], 'exhale', 0.95, 'Press up and back to the middle.'],
    ['lowerL', 'Lower toward the left hand', ph[2], ph[3], 'inhale', 0.85, 'Now lower toward the left hand.'],
    ['pressL', 'Press back to the centre', ph[3], ph[4], 'exhale', 0.95, 'Press back to the middle; go again.'],
  ],
  mistakes: [['Hips swinging instead of the chest moving', 'Keep the hips square and in line; the shift comes from the shoulders.'], ['Hips sagging', 'Squeeze the glutes and brace.'], ['Shortening the range', 'Bring the chest close to the floor on each side.'], ['Elbows flaring straight out', 'Keep the elbows angled back.']],
  safety: { regressions: ['Kneeling side to side push-up.', 'Wide push-up without the shift.'], progressions: ['Archer push-up.', 'Pause at the bottom of each side.'] },
});
const HAND_X = 44, HAND_Z = 33, BOT_CHEST = 11, SHIFT = +(process.env.SH || 5), DROP = +(process.env.DR || 1.5), LF = +(process.env.LF || -5);
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 12, footTilt: -8, flarePole: [-1, 0.25, 0.75] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const cTop = rep.cTop, cBot = rep.cBot;
const uOf = (p) => { const c = F.chestMinY(L.fk(p, F.contacts)); return Math.max(0, Math.min(1, (cTop - c) / (cTop - cBot))); };
const ease = (f) => f * f * (3 - 2 * f);
const poses = { top: rep.poses.top };
for (const [k, p] of Object.entries(rep.poses)) {
  if (k === 'top') continue;
  const u = ease(uOf(p));
  for (const [sd, sg] of [['R', -1], ['L', 1]]) { const q = clone(p); for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) q.ch[j] = Object.assign({}, q.ch[j], { latFlex: r1(sg * LF * u) }); poses[`${k}${sd}`] = S.liftRight(F, q, { shift: sg * SHIFT * u, roll: 0, drop: +(DROP * u).toFixed(2) }); }
}
const keyframes = [];
for (const [sd, off] of [['R', 0], ['L', T.D]]) for (const k of rep.keyframes) { if (off && k.t === 0) continue; keyframes.push({ t: +(off + k.t).toFixed(3), pose: k.pose === 'top' ? 'top' : `${k.pose}${sd}` }); }
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottomR);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor, shoulders shifted about 11 cm toward the right hand (hips 5 cm, spine side-bent)`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
const Wb = L.fk(poses.bottomR, F.contacts);
H.setKin(ex)('Elbow flexion', 'peak', `Right ${Math.round(L.fk && require('./lib').R.measures(Wb).elbowR)}°, left ${Math.round(require('./lib').R.measures(Wb).elbowL)}° at the bottom toward the right hand`);
H.setKin(ex)('Tempo', 'peak', `${T.down} s down toward one hand, ${T.pause} s pause, ${T.up} s up; alternate sides`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Side to Side Push-up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} bottomR elbows ${r1(require('./lib').R.measures(Wb).elbowR)}/${r1(require('./lib').R.measures(Wb).elbowL)} chest ${r1(F.chestMinY(Wb))}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, F.contacts); console.log(k, r1(W.shoulder_r.p[2]+W.shoulder_l.p[2]), r1(W.pelvis.p[2]), r1(V.len(V.sub(W.ankle_r.p, F.AR)) * 100) / 100, r1(V.len(V.sub(W.ankle_l.p, F.AL)) * 100) / 100, p.ch.knee_r.flex, p.ch.knee_l.flex); }
