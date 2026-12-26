// Incline Explosive Push-up with Bench:
// incline plank with the hands on the edge of a 45 cm bench a little wider than the shoulders, feet on the balls on the
// floor. Lower the chest toward the bench edge under control, then push explosively so the hands leave the bench for a
// moment, land softly on the same spot with the elbows giving, and reset. Built as author-plyo-push-up.js with the hands
// raised to the bench (b4-floorpush makePushG handY), as author-incline-push-up.js places them. Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const meta = require('./families/b8-25').spec({
  id: 'incline-explosive-push-up-with-bench', name: 'Incline Explosive Push-up with Bench', url: '', bodyPart: 'Chest',
  aliases: ['Incline plyo push-up', 'Bench plyometric push-up', 'Hands-elevated explosive push-up'], secondary: ['Upper arms', 'Shoulders'], equipment: ['Body weight', 'Bench'], difficulty: 'Intermediate',
  mechanics: 'Compound (explosive horizontal push, hands elevated)',
  muscles: { target: ['pec*', 'triceps*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['core', 'glute_max*', 'quads*'] },
  notes: { pec: 'Drives the explosive push off the bench (García-Massó et al. 2011 for push-up power).', triceps: 'Straightens the elbows fast for the take-off.', ant_deltoid: 'Helps the press.', serratus: 'Pushes the shoulder blades around the ribs at the top.', core: 'Keeps the body rigid in the air and on landing.' },
  breathing: ['Breathe in on the way down, breathe out hard on the push.', 'About 0.9 s down, explosive push, soft landing'],
  rx: ['3-4', '5-8', 'Explosive', '1-2 times a week', 'Lower bench, then floor plyo push-ups'],
  phases: [
    ['setup', 'Incline plank', 0, 0.7, 'natural', 0.4, 'Hands on the bench edge a little wider than the shoulders, feet on the floor, body in one line.'],
    ['lower', 'Lower', 0.7, 1.6, 'inhale', 0.6, 'Lower the chest toward the bench edge under control.'],
    ['explode', 'Explode', 1.6, 1.9, 'exhale', 1.0, 'Push hard so the hands leave the bench.'],
    ['flight', 'Flight', 1.9, 2.2, 'hold', 0.4, 'Stay rigid in the air.'],
    ['land', 'Land', 2.2, 2.7, 'natural', 0.8, 'Land softly on the bench with the elbows giving.'],
    ['reset', 'Reset', 2.7, 3.6, 'natural', 0.3, 'Press back to the top and reset.'],
  ],
  mistakes: [['Hips sagging in the air', 'Brace: the body moves as one piece.'], ['Landing with locked elbows', 'Let the elbows bend as you catch.'], ['Hands landing off the edge', 'Push straight up from the bench and land on the same spot.'], ['Flaring the elbows', 'Elbows about 30-45 degrees from the body.']],
  kin: [['Elbow flexion', 'Bottom about 90 degrees (clinical opinion)'], ['Hand clearance in flight', 'Hands leave the bench briefly (García-Massó et al. 2011)', ['garciamasso2011']], ['Body line', 'Rigid plank line on the incline (clinical opinion)'], ['Force', 'Not modelled (kinematics only)'], ['Hand width', 'A little wider than the shoulders (clinical opinion)'], ['Tempo', 'Controlled down, explosive up (clinical opinion)']],
  sources: ['garciamasso2011'],
  safety: { cautions: ['Use a stable bench that will not slide.', 'Wrist or shoulder pain: go back to slow incline push-ups.'], modify: ['Higher surface for less load.'], regressions: ['Incline push-up.', 'Incline push-up with a fast push, hands stay down.'], progressions: ['Plyo push-up on the floor.', 'Clap push-up.'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'trunkFlexion', camera: 'threeQuarter',
});


const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110, EDGE_IN = 4;
const HAND_X = 29, HAND_Z = 25, BOT_CHEST = BENCH_H + +(process.env.BC ?? 10);
const RISE = 7;     // chest rise above the top position at the apex of the flight (cm)
const LIFT = 6;     // wrists this far above their planted height at the apex
const F = B.makePushG({ handY: BENCH_H, handZ: HAND_Z, ankleZ: 8, footTilt: 0, flarePole: [-1, 0.4, 0.45] });
const ph = meta.timeline.phases, P = ph.map((p) => p.end); // setup, lower, explode, flight, land, reset ends
const top = F.topKey(HAND_X, { topElbow: 8 }).pose, cTop = F.chestMinY(L.fk(top, F.contacts)), cBot = BOT_CHEST;
const at = (c, u) => F.key(HAND_X, { chestY: c, u }).pose;
const fly = (c, lift, u = 0) => F.freeArms(at(c, u), HAND_X, lift);
const ease = (f) => f * f * (3 - 2 * f);
const poses = { top }, keyframes = [];
const add = (t, name, pose) => { if (pose) poses[name] = pose; keyframes.push({ t: +t.toFixed(3), pose: name }); };
add(0, 'top'); add(P[0], 'top');
// lowering (controlled)
for (let i = 1; i <= 5; i++) { const f = ease(i / 5); add(P[0] + ((P[1] - P[0]) * i) / 5, i === 5 ? 'bottom' : `down${i}`, at(cTop + (cBot - cTop) * f, f)); }
// explode: fast extension back to straight arms (accelerating), take-off on the straight-arm pose
add(P[1] + 0.12, 'push1', at(cBot + (cTop - cBot) * 0.3, 0.75));
add(P[1] + 0.22, 'push2', at(cBot + (cTop - cBot) * 0.75, 0.35));
add(P[2], 'takeoff', clone(top));
// flight: FK arms, ballistic chest height (parabola through take-off, apex and touch-down)
const Tf = P[3] - P[2] - 0.04, tAp = P[2] + Tf / 2, h = (t) => { const x = (t - P[2]) / Tf; return 4 * RISE * x * (1 - x); };
const ts = [P[2] + 0.06, tAp - 0.03, tAp + 0.04, P[3] - 0.04];
ts.forEach((t, i) => { const x = (t - P[2]) / Tf, lift = LIFT * Math.min(1, 4 * x * (1 - x) * 1.05); add(t, `fly${i + 1}`, fly(cTop + h(t), +lift.toFixed(2), 0)); });
add(P[3], 'land', clone(top)); // planted again on the straight-arm pose
// absorb into a half push-up, then back to the top
add(P[3] + 0.22, 'absorb1', at(cTop + (cBot - cTop) * 0.3, 0.3));
add(P[4], 'absorb2', at(cTop + (cBot - cTop) * 0.42, 0.42));
add(P[4] + 0.35, 'rise1', at(cTop + (cBot - cTop) * 0.2, 0.2));
add(P[4] + 0.6, 'top'); add(meta.timeline.duration, 'top');

const ex = H.module_(meta, F.contacts, poses, keyframes);
const bench = { id: 'bench', kind: 'bench', center: [HAND_X - EDGE_IN + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
ex.props = [bench];
const sw = F.sweep(ex, [{ prop: bench, skip: /^(hand|thumb|forearm)_/ }], 1440), st = F.stats(top), sb = F.stats(poses.bottom);
const Wa = L.fk(poses.fly2, F.contacts);
const apexChest = F.chestMinY(Wa), apexWrist = Math.min(Wa.wrist_r.p[1], Wa.wrist_l.p[1]) - B.PALM - BENCH_H;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(st.elbow)} at the top (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(sb.elbow)} at the bottom (chest ${BOT_CHEST - BENCH_H} cm above the bench top)`);
set('Hand clearance', 'setup', 'Palms planted on the bench'); set('Hand clearance', 'peak', `Wrists about ${r1(apexWrist)} cm up and the chest ${r1(apexChest - cTop)} cm above its top position at the apex; about ${r1(P[3] - P[2])} s from take-off to touch-down`);
set('Body line', 'setup', `Trunk ${d(st.bodyAng)} above horizontal; bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', `Rigid through the flight (pivoting on the toes); trunk ${d(F.stats(poses.fly2).bodyAng)} at the apex`);
set('Force', 'setup', '–'); set('Force', 'peak', 'Not modelled (kinematics only)');
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(st.shW)} cm)`); set('Hand width', 'peak', 'Hands land on the same spot');
set('Tempo', 'setup', `Top ${P[0]} s`); set('Tempo', 'peak', `${r1(P[1] - P[0])} s down, ${r1(P[2] - P[1])} s explosive push, ${r1(P[3] - P[2])} s in the air, ${r1(P[4] - P[3])} s landing, ${r1(meta.timeline.duration - P[4])} s reset`);
require('./families/b6-14').fitMeasure(ex, 'trunkFlexion', 3);
console.log(`Incline Explosive Push-up: wrote ${L.write(ex)}\n  top elbow ${st.elbow.toFixed(0)} chest ${cTop.toFixed(1)}; bottom elbow ${sb.elbow.toFixed(0)} flare ${sb.flare.toFixed(0)}; apex chest +${(apexChest - cTop).toFixed(1)} wrist ${apexWrist.toFixed(1)}\n  sweep ${JSON.stringify(sw)}`);
if (sw.arm > 0.05 || sw.leg > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (sw.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
if (sw.prop < -0.5) { console.error('FAIL: body into the bench ' + sw.prop); process.exitCode = 1; }
