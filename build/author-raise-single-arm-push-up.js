// Raise Single Arm Push up:
// a full push-up (high plank on the balls of the feet, hands a little wider than the shoulders, body
// in one line); at the top of each rep the body shifts slightly onto one hand and the other arm reaches straight forward to
// about shoulder height (thumb up), holds, and is planted again; right arm after the first rep, left after the second.
// Push-up keys from b4-floorpush makePushG (palms and feet planted); the raise from b7-25 pushLift (body shift, free arm
// fitted FK, then the wrist out in front of the shoulder); the left raise is the exact mirror. Meta from b8-54.meta.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');
const M = require('./families/b8-54');

const ID = 'raise-single-arm-push-up';
const T = { hold: 0.3, down: 1.4, pause: 0.1, up: 1.0, D: 2.85 }, A = 1.8, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = M.pushMeta({
  id: ID, name: 'Raise Single Arm Push up', url: '',
  aliases: ['Push-up with arm raise', 'Push-up to single-arm reach', 'Alternating arm reach push-up'], bodyPart: 'Chest', secondary: ['Upper Arms', 'Shoulders', 'Waist'],
  difficulty: 'Intermediate', mechanics: 'Compound (closed-chain horizontal press) with an anti-rotation hold', laterality: 'Bilateral, alternating arm raises', camera: 'threeQuarter',
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*', 'obliques*'], stabilizer: ['core', 'rhomboids_midtrap*', 'glute_max*', 'quads*', 'lat_deltoid*'] },
  notes: { pec: 'Main mover: presses the body away from the floor.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press and lifts the reaching arm.', serratus: 'Holds the shoulder blade on the ribs, hardest on the one supporting hand.', obliques: 'Resist the trunk twisting while one hand is off the floor (clinical opinion).', core: 'Keeps the body in one line.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.', lat_deltoid: 'Steadies the shoulder of the reaching arm.' },
  breathing: ['Breathe in as you lower, out as you press; breathe steadily through the reach.', 'About 2.8 s per push-up plus 1.8 s per arm raise'],
  rx: ['3', '6-10 (each with an arm raise)', '1.5-0-1-raise', '2-3 times a week', 'Longer one-arm holds, then a wider reach out to the side'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.4, 'High plank: hands a little wider than the shoulders, on the balls of the feet, feet a little apart, body in one line.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower as one piece until the chest is just above the floor, elbows about 45 degrees from the body.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['raiseR', 'Right arm raise', ph[2], ph[3], 'natural', 0.7, 'Shift slightly onto the left hand and reach the right arm straight forward to shoulder height, thumb up; hold, then plant it.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['raiseL', 'Left arm raise', ph[5], ph[6], 'natural', 0.7, 'Now reach the left arm forward, hold, and plant it.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips twisting toward the raised arm', 'Brace and keep both hip bones facing the floor; widen the feet.'], ['Hips sagging', 'Squeeze the glutes and keep one line.'], ['Rushing the reach', 'Hold the arm out a moment, then plant the hand fully.'], ['Elbows flaring wide in the push-up', 'Keep them about 45 degrees from the body.']],
  kin: M.PUSH_KIN(false).concat([['Arm raise', 'Reaching arm straight forward at about shoulder height (clinical opinion)', []]]),
  sources: ['kim2016', 'marcolin2015'],
  safety: { cautions: ['Wrist pain: use push-up handles or fists, or raise the hands on a bench.', 'Shoulder pain: keep the elbows tucked and shorten the range.'], regressions: ['Push-up without the raise.', 'Kneeling version.', 'High plank arm raises only.'], progressions: ['Feet closer together (narrower base).', 'Hold the raise 3 s.'] },
});
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 10, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const tgt = (W) => V.add(W.shoulder_r.p, [r1(L.reach(8) * 0.97), r1(L.reach(8) * 0.12), 4]);
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, drop: 1.0, up: 12, act: (W) => ({ att: true, at: tgt(W), wrist: { pron: 90, flex: 0, dev: 0 } }) });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph, 0.25);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm)` });
const Wt = L.fk(poses.actR, F.contacts), err = r1(V.len(V.sub(Wt.wrist_r.p, tgt(Wt))));
H.setKin(ex)('Arm raise', 'setup', 'Hand planted'); H.setKin(ex)('Arm raise', 'peak', `Straight forward, wrist ${r1(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm above the shoulder joint`);
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s arm raise; two reps per loop (right arm, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`${ID}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} raiseErr ${err} wristY ${r1(Wt.wrist_r.p[1])} elbow ${Wt && poses.actR.ch.elbow_r.flex}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (err > 3) { console.error('FAIL: raise misses'); process.exitCode = 1; }
