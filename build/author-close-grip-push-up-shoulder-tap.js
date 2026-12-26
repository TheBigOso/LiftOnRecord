// Close Grip Push-up Shoulder Tap: a
// full close-grip push-up (high plank on the balls of the feet, hands under the chest, closer than shoulder width, elbows
// tucked along the ribs), and at the top of each rep one hand lifts and taps the opposite shoulder while the body shifts a
// little onto the other hand, then plants again; right hand after the first rep, left after the second. Push-up keys from
// b4-floorpush makePushG (palms and feet planted); the tap from b7-25 pushLift (as author-kneeling-shoulder-tap-push-up.js
// on the toes); the left tap is the exact mirror of the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'close-grip-push-up-shoulder-tap';
const T = { hold: 0.3, down: 1.4, pause: 0.1, up: 1.0, D: 2.85 }, A = 1.4, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Close Grip Push-up Shoulder Tap', url: '',
  aliases: ['Close-grip push-up with shoulder taps', 'Narrow push-up shoulder tap', 'Triceps push-up to shoulder tap'], laterality: 'Bilateral, alternating taps',
  bodyPart: 'Upper Arms', secondary: ['Chest', 'Shoulders', 'Core'],
  muscles: { target: ['triceps*', 'pec*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*', 'quads*'] },
  breathing: ['Breathe in as you lower, out as you press; steady breathing through the tap.', 'About 2.8 s per push-up plus 1.4 s per tap'],
  rx: ['3', '6-10 (each with a tap)', '1.5-0-1-tap', '2-3 times a week', 'Slower taps with a longer one-arm hold'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.4, 'High plank with the hands close together under the chest, on the balls of the feet, body in one line.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower as one piece, elbows tucked back along the ribs.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['tapR', 'Right hand taps the left shoulder', ph[2], ph[3], 'natural', 0.65, 'Shift onto the left hand, tap the left shoulder with the right hand, plant it again; hips stay level.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['tapL', 'Left hand taps the right shoulder', ph[5], ph[6], 'natural', 0.65, 'Now tap the right shoulder with the left hand.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips rocking or twisting on the tap', 'Brace hard and set the feet a little wider; shift only slightly.'], ['Elbows flaring out', 'Keep the elbows tucked back along the ribs.'], ['Hips sagging', 'Squeeze the glutes and keep one line.'], ['Rushing the tap', 'Plant the hand fully before the next rep.']],
  kin: [['Hand width', 'Closer than shoulder width, hands under the chest (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Elbow tuck (upper arm from the trunk)', 'Elbows tucked, about 20-30 degrees from the body at the bottom (clinical opinion)'], ['Body line', 'Head, trunk, hips and ankles in one straight line with the trunk throughout (clinical opinion)'], ['Wrist extension', 'Palms flat; the wrist is bent back about 90 degrees with the forearm vertical (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  safety: { regressions: ['Close-grip push-up without taps.', 'Kneeling shoulder tap push-up.'], progressions: ['Feet together (narrower base).', 'Diamond push-up with shoulder taps.'] },
});
const HAND_X = 44, HAND_Z = 12, BOT_CHEST = 12;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 11, footTilt: -8, flarePole: [-1, 0.25, 0.12] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const tapAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([-t[1], t[0], 0]); return V.add(W.shoulder_l.p, V.add(V.add(V.scale(n, -2), V.scale(t, 10)), [0, 0, 12])); };
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, up: 12, act: (W) => ({ att: true, at: tapAt(W), wrist: { pron: 150, flex: 0, dev: 0 }, guess: [125, 110, 20] }) });
// at low elevation the shoulder plane and axial rotation trade off: pick the axial that keeps the plane inside the rig
// limit (140) for the cross-body tap
{ const Wl = L.fk(lift.lift, F.contacts), at = tapAt(Wl); let best = null;
  for (const ax of [-60, -40, -20, 0, 20, 40, 60]) for (const pl of [90, 110, 130]) { const q = L.armToTarget(lift.lift, at, { wrist: { pron: 150, flex: 0, dev: 0 }, axial: ax, axialW: 0.05, guess: [pl, 60, ax] }); const s = q.ch.shoulder_r, e = V.len(V.sub(L.fk(q, F.contacts).wrist_r.p, at)); const c = e + Math.max(0, s.plane - 138) + Math.max(0, -60 - s.plane) + Math.max(0, Math.abs(s.axial) - 85); if (!best || c < best.c) best = { c, q, e }; }
  lift.act = best.q; console.log('  tap pick', JSON.stringify(best.q.ch.shoulder_r), best.e.toFixed(2)); }
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s shoulder tap; two reps per loop (right hand, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tapAt(Wt))));
console.log(`Close Grip Push-up Shoulder Tap: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr} liftErrs ${JSON.stringify(Object.fromEntries(Object.entries(lift).map(([k, v]) => [k, v.__e])))}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: tap misses the shoulder'); process.exitCode = 1; }
