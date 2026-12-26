// Chest Tap Push-up: a full push-up
// (high plank on the balls of the feet, hands a little wider than the shoulders, body in one line); at the top of each rep
// one hand lifts and taps the middle of the chest while the body shifts slightly onto the other hand, then plants again;
// right hand after the first rep, left after the second. Push-up keys from b4-floorpush makePushG (palms and feet planted);
// the tap from b7-25 pushLift (body shift, free arm fitted FK, then the wrist under the sternum); left tap = exact mirror.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'chest-tap-push-up';
const T = { hold: 0.3, down: 1.4, pause: 0.1, up: 1.0, D: 2.85 }, A = 1.4, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Chest Tap Push-up', url: '',
  aliases: ['Push-up with chest tap', 'Push-up to sternum tap', 'Alternating chest tap push-up'], laterality: 'Bilateral, alternating taps',
  breathing: ['Breathe in as you lower, out as you press; steady breathing through the tap.', 'About 2.8 s per push-up plus 1.4 s per tap'],
  rx: ['3', '6-12 (each with a tap)', '1.5-0-1-tap', '2-3 times a week', 'Slower taps with a longer one-arm hold, then shoulder-tap and plyometric push-ups'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.4, 'High plank: hands a little wider than the shoulders, on the balls of the feet, body in one line.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower as one piece until the chest is just above the floor.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['tapR', 'Right hand taps the chest', ph[2], ph[3], 'natural', 0.65, 'Shift onto the left hand, tap the middle of the chest with the right hand, plant it again; hips stay level.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['tapL', 'Left hand taps the chest', ph[5], ph[6], 'natural', 0.65, 'Now tap the chest with the left hand.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips rocking or twisting on the tap', 'Brace and widen the feet; shift only slightly.'], ['Hips sagging', 'Squeeze the glutes and keep one line.'], ['Rushing the tap', 'Plant the hand fully before the next rep.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Push-up without taps.', 'Kneeling version.'], progressions: ['Feet wider together (narrower base).', 'Plyometric push-up.'] },
});
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 10, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const tgt = (W) => { const m = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5); return [r1(m[0] - 10), r1(F.chestMinY(W) - 4.5), -1.5]; };
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, drop: 1.0, up: 12, act: (W) => ({ att: true, at: tgt(W), wrist: { pron: 175, flex: 10, dev: 0 } }) });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s chest tap; two reps per loop (right hand, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tgt(Wt))));
console.log(`Chest Tap Push-up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr} wristY ${r1(Wt.wrist_r.p[1])} chest ${r1(F.chestMinY(Wt))}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: tap misses the chest'); process.exitCode = 1; }
