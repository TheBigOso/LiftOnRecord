// Shoulder Tap Push-up: a full push-up
// (high plank on the balls of the feet, hands a little wider than the shoulders, body in one line); at the top of each rep
// one hand lifts and taps the opposite shoulder while the body shifts slightly onto the other hand, then plants again;
// right hand after the first rep, left after the second. Push-up keys from b4-floorpush makePushG (palms and feet planted);
// the tap from b7-25 pushLift (as author-kneeling-shoulder-tap-push-up.js); the left tap is the exact mirror of the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'shoulder-tap-push-up';
const T = { hold: 0.3, down: 1.4, pause: 0.1, up: 1.0, D: 2.85 }, A = 1.5, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Shoulder Tap Push-up', url: '',
  aliases: ['Push-up with shoulder taps', 'Push-up to shoulder tap', 'Alternating shoulder tap push-up'], laterality: 'Bilateral, alternating taps',
  breathing: ['Breathe in as you lower, out as you press; breathe steadily through the tap.', 'About 2.8 s per push-up plus 1.5 s per tap'],
  rx: ['3', '6-12 (each with a tap)', '1.5-0-1-tap', '2-3 times a week', 'Slower taps with a longer one-arm hold, then feet closer together'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.4, 'High plank: hands a little wider than the shoulders, on the balls of the feet, body in one line.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower as one piece until the chest is just above the floor.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['tapR', 'Right hand taps the left shoulder', ph[2], ph[3], 'natural', 0.65, 'Shift onto the left hand, tap the left shoulder with the right hand, plant it again; hips stay level.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['tapL', 'Left hand taps the right shoulder', ph[5], ph[6], 'natural', 0.65, 'Now tap the right shoulder with the left hand.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips rocking or twisting on the tap', 'Brace and widen the feet; shift only slightly.'], ['Hips sagging', 'Squeeze the glutes and keep one line.'], ['Rushing the tap', 'Plant the hand fully before the next rep.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Kneeling shoulder tap push-up.', 'Push-up without taps.'], progressions: ['Feet closer together (narrower base).', 'Slower taps with a pause.'] },
});
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 12, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
// tap point: wrist on top of the left shoulder (dorsal side of the trunk), a little toward the head (kneeling tap push-up)
const tapAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([-t[1], t[0], 0]); return V.add(W.shoulder_l.p, V.add(V.add(V.scale(n, -2), V.scale(t, 10)), [0, 0, 12])); };
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, drop: 1.0, up: 12, act: (W) => ({ att: true, at: tapAt(W), wrist: { pron: 150, flex: 0, dev: 0 } }) });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s shoulder tap; two reps per loop (right hand, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tapAt(Wt))));
console.log(`Shoulder Tap Push-up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: tap misses the shoulder'); process.exitCode = 1; }
