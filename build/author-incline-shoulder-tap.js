// Incline Shoulder Tap: a high plank
// with the hands on the edge of a 45 cm bench (shoulder width, arms straight) and the feet on the balls on the floor a little
// wider than the hips. The right hand lifts and taps the left shoulder while the body shifts a little onto the left hand,
// then returns; then the left hand taps the right shoulder. Hips stay level. Bilateral, alternating. Plank keys from push.js
// makePush on the bench; the tap from b7-25 pushLift (body shift, free arm fitted FK, wrist to the shoulder); the left tap
// is the exact mirror of the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');
const { makePush } = require('./families/push');
const F8 = require('./families/b8-63');

const ID = 'incline-shoulder-tap';
const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110, HAND_X = 29, HAND_Z = 21, EDGE_IN = 4;
const bench = { id: 'bench', kind: 'bench', center: [HAND_X - EDGE_IN + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
const meta = F8.spec({
  id: ID, name: 'Incline Shoulder Tap', url: '', camera: 'threeQuarter',
  aliases: ['Hands-elevated shoulder taps', 'Bench plank shoulder tap', 'Incline plank shoulder taps'], bodyPart: 'Chest', secondary: ['Waist (abdominals, obliques)', 'Shoulders'],
  equipment: ['Body weight', 'Bench or box'], difficulty: 'Beginner', mechanics: 'Isometric (anti-rotation plank) with alternating arm lifts', plane: 'Transverse', laterality: 'Bilateral, alternating',
  muscles: { target: ['core', 'obliques*'], synergist: ['serratus*', 'ant_deltoid*', 'pec*', 'triceps*'], stabilizer: ['glute_max*', 'glute_med*', 'rhomboids_midtrap*', 'quads*'] },
  level: { core: 0.6, obliques: 0.62, serratus: 0.45 },
  notes: { core: 'Holds the plank line while one hand is off the bench.', obliques: 'Resist the trunk turning toward the lifted hand.', serratus: 'The support arm holds the shoulder blade on the ribs.', ant_deltoid: 'The support shoulder carries more of the body while the other hand taps.', pec: 'Steadies the support shoulder.', triceps: 'Keeps the support elbow straight.', glute_max: 'Keeps the hips from sagging.', glute_med: 'Keeps the pelvis level.', rhomboids_midtrap: 'Steady the shoulder blades.', quads: 'Keep the legs straight.' },
  breathing: ['Breathe steadily; breathe out on each tap.', 'One breath per tap'],
  rx: ['2-3', '8-12 taps each side', 'Controlled, about 1.5 s per tap', '2-4 times a week', 'Lower surface, then shoulder taps on the floor'],
  phases: [
    ['setup', 'Incline plank', 0, 0.6, 'natural', 0.4, 'Hands on the bench edge shoulder width, arms straight, feet back on the balls a little wider than the hips, body straight.'],
    ['tapR', 'Right hand to the left shoulder', 0.6, 2.4, 'exhale', 0.85, 'Shift a touch onto the left hand, tap the left shoulder with the right hand, then put it back; hips stay level.', 0.5],
    ['tapL', 'Left hand to the right shoulder', 2.4, 4.2, 'exhale', 0.85, 'Now tap the right shoulder with the left hand and put it back.', 0.5],
    ['reset', 'Plank', 4.2, 4.6, 'natural', 0.4, 'Both hands on the bench; repeat.'],
  ],
  mistakes: [['Hips swaying side to side', 'Brace and widen the feet; shift only a little.'], ['Hips sagging', 'Squeeze the glutes; keep one line from head to heels.'], ['Rushing the taps', 'Tap with control and plant the hand fully each time.'], ['Shrugging on the support arm', 'Push the bench away with the support hand.']],
  kin: [['Body line', 'Straight from the head to the heels (clinical opinion)'], ['Tap', 'Hand to the opposite shoulder (from the exercise name)'], ['Pelvis', 'Level, minimal shift (clinical opinion)'], ['Tempo', 'About 1.8 s per tap (clinical opinion)']],
  sources: [], planted: ['leg_r', 'leg_l'], props: [bench],
  safety: { cautions: ['Make sure the bench or box is stable and cannot slide or tip.', 'Wrist pain: grip the edge of the bench.'], regressions: ['Higher surface or a wall.', 'Kneeling shoulder tap.'], progressions: ['Shoulder taps on the floor.', 'Feet closer together.'] },
});
const F = makePush({ handY: BENCH_H, handZ: HAND_Z, ankleZ: 12, footTilt: 0, flarePole: [-1, 0.4, 0.45] });
const top = F.key(HAND_X, { armD: L.reach(8), u: 0 }).pose;
const tapAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([-t[1], t[0], 0]); return V.add(W.shoulder_l.p, V.add(V.add(V.scale(n, -2), V.scale(t, 10)), [0, 0, 12])); };
const lift = S.pushLift(F, top, { shift: 1.4, roll: -1.2, up: 12, drop: 0.3, act: (W) => ({ att: true, at: tapAt(W), wrist: { pron: 150, flex: 0, dev: 0 } }) });
const poses = { top };
for (const k of ['shift', 'rel', 'lift', 'act']) { poses[`${k}R`] = lift[k]; poses[`${k}L`] = S.mirrorPose(lift[k]); }
for (const p of Object.values(poses)) delete p.__e;
const keyframes = [];
const add = (t, pose) => keyframes.push({ t: +t.toFixed(3), pose });
add(0, 'top'); add(0.6, 'top');
const act = (t0, t1, s) => { const d = t1 - t0; for (const [f, n] of [[0.12, 'shift'], [0.22, 'rel'], [0.36, 'lift'], [0.52, 'act'], [0.64, 'act'], [0.78, 'lift'], [0.88, 'rel'], [0.95, 'shift']]) add(t0 + d * f, `${n}${s}`); add(t1, 'top'); };
act(0.6, 2.4, 'R'); act(2.4, 4.2, 'L'); add(4.6, 'top');
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex, bench), st = F.stats(top);
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tapAt(Wt))));
const set = F8.trySet(ex);
set('Body line', 'setup', `Trunk ≈${Math.round(st.bodyAng)}° above horizontal; bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', 'Held through the taps');
set('Tap', 'setup', `Hands on the bench ${2 * HAND_Z} cm apart`); set('Tap', 'peak', `Right wrist on top of the left shoulder (missed by ${tapErr} cm)`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', `Shifts ${lift.shift.root.pos[2] ? Math.abs(r1(lift.shift.root.pos[2] - top.root.pos[2])) : 0} cm toward the support hand`);
set('Tempo', 'setup', 'Plank 0.6 s'); set('Tempo', 'peak', '1.8 s per tap, right then left');
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'trunkFlexion');
const ps = F8.plantSlide(ex, F.contacts); console.log("  plantSlide", JSON.stringify(ps)); if (ps.slide > 0.15) { console.error("FAIL: planted contact slides"); process.exitCode = 1; }
console.log(`Incline Shoulder Tap: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr} errs ${JSON.stringify(Object.fromEntries(Object.entries(lift).map(([k, v]) => [k, v.__e])))}`);
X.finishChecks(ex, ID, { slide: Math.max(sw.leg), floor: sw.floor });
if (sw.prop < -0.5) { console.error('FAIL: body passes into the bench', JSON.stringify(sw.propAt)); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: tap misses the shoulder'); process.exitCode = 1; }
