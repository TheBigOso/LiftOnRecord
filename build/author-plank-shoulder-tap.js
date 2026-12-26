// Plank Shoulder Tap: a high plank on
// the balls of the feet (hands under the shoulders, arms straight, feet about hip width, body in one line); the right hand
// lifts and taps the left shoulder while the body shifts slightly onto the left hand, plants again, then the left hand taps
// the right shoulder. The hips stay level and square. The plank is the top key of b4-floorpush makePushG (palms and feet
// planted); the tap is b7-25 pushLift (as author-shoulder-tap-push-up.js); the left tap is the exact mirror of the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'plank-shoulder-tap';
const A = 1.6, ph = [0.4, 0.4 + A, 0.4 + 2 * A, 0.6 + 2 * A].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Plank Shoulder Tap', url: '', bodyPart: 'Waist',
  secondary: ['Shoulders', 'Chest'], mechanics: 'Isometric (anti-rotation plank with alternating arm reach)', difficulty: 'Beginner',
  aliases: ['High plank shoulder tap', 'Shoulder taps', 'Plank with alternating shoulder taps'], laterality: 'Bilateral, alternating taps', plane: 'Transverse',
  muscles: { target: ['core', 'obliques*'], synergist: ['ant_deltoid*', 'serratus*', 'pec*', 'triceps*'], stabilizer: ['glute_max*', 'glute_med*', 'quads*', 'rhomboids_midtrap*'] },
  notes: { core: 'Holds the body in one line and resists the hips dropping toward the lifted hand.', obliques: 'Stop the trunk and pelvis rotating when one hand leaves the floor.', ant_deltoid: 'Holds the support shoulder over the hand.', serratus: 'Keeps the shoulder blade on the ribs.', pec: 'Helps hold the support arm.', triceps: 'Keeps the support elbow straight.', glute_max: 'Keeps the hips from sagging.', glute_med: 'Keeps the pelvis level.', quads: 'Keep the legs straight.', rhomboids_midtrap: 'Steady the shoulder blades.' },
  kin: [['Hand width', 'Hands under the shoulders (clinical opinion)'], ['Body line', 'Head, trunk, hips and ankles in one straight line (clinical opinion)'], ['Tap', 'Hand to the opposite shoulder with the hips level (clinical opinion)'], ['Pelvis', 'Hips stay level and square; widen the feet to make it easier (clinical opinion)'], ['Tempo', 'Slow, controlled taps (clinical opinion)']],
  sources: [],
  breathing: ['Breathe steadily; exhale on each tap.', 'About 1.6 s per tap'],
  rx: ['3', '10-20 taps (alternating)', 'Slow, 1 s hold per tap', '2-3 times a week', 'Feet closer together, then a pause on each tap'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.45, 'High plank: hands under the shoulders, on the balls of the feet, body in one line.'],
    ['tapR', 'Right hand taps the left shoulder', ph[0], ph[1], 'exhale', 0.85, 'Shift onto the left hand, tap the left shoulder with the right hand and plant it again; hips stay level.'],
    ['tapL', 'Left hand taps the right shoulder', ph[1], ph[2], 'exhale', 0.85, 'Now tap the right shoulder with the left hand.'],
    ['reset', 'Plank', ph[2], ph[3], 'natural', 0.45, 'Both hands down; go again.'],
  ],
  mistakes: [['Hips rocking side to side', 'Widen the feet and brace; shift only slightly.'], ['Hips piking up or sagging', 'Squeeze the glutes and keep one line.'], ['Rushing the taps', 'Move slowly and plant the hand fully each time.'], ['Shoulders creeping past the hands', 'Keep the shoulders stacked over the wrists.']],
  safety: { regressions: ['Kneeling shoulder tap.', 'Feet wider apart.'], progressions: ['Shoulder tap push-up.', 'Feet together.'] },
});
const HAND_X = 40, HAND_Z = 20;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 14, footTilt: -8, flarePole: [-1, 0.3, 0.6] });
const top = F.topKey(HAND_X, { topElbow: 6 }).pose;
const tapAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([-t[1], t[0], 0]); return V.add(W.shoulder_l.p, V.add(V.add(V.scale(n, -2), V.scale(t, 10)), [0, 0, 12])); };
const lift = S.pushLift(F, top, { shift: 0.8, roll: -0.8, drop: 0.8, up: 12, act: (W) => ({ att: true, at: tapAt(W), wrist: { pron: 150, flex: 0, dev: 0 } }) });
const poses = { top };
for (const k of ['shift', 'rel', 'lift', 'act']) { poses[`${k}R`] = lift[k]; poses[`${k}L`] = S.mirrorPose(lift[k]); }
for (const p of Object.values(poses)) delete p.__e;
const keyframes = [{ t: 0, pose: 'top' }, { t: ph[0], pose: 'top' }];
const seq = [[0.14, 'shift'], [0.22, 'rel'], [0.36, 'lift'], [0.5, 'act'], [0.64, 'act'], [0.76, 'lift'], [0.84, 'rel'], [0.92, 'shift'], [1, null]];
for (const [t0, s] of [[ph[0], 'R'], [ph[1], 'L']]) for (const [f, n] of seq) keyframes.push({ t: +(t0 + A * f).toFixed(3), pose: n ? `${n}${s}` : 'top' });
keyframes.push({ t: ph[3], pose: 'top' });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), st = F.stats(top);
const set = H.setKin(ex);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(st.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (support hand planted)');
set('Body line', 'setup', `Trunk ${Math.round(st.bodyAng)}° above horizontal; trunk-to-leg bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', 'Held');
set('Tap', 'setup', 'Both hands planted'); set('Tap', 'peak', 'Right wrist on top of the left shoulder, then the mirror');
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', 'Shifts about 1 cm toward the support hand, rolls under 1°');
set('Tempo', 'setup', `Plank ${ph[0]} s`); set('Tempo', 'peak', `${A} s per tap with a short hold`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tapAt(Wt))));
console.log(`Plank Shoulder Tap: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: tap misses the shoulder'); process.exitCode = 1; }
