// Barbell Reverse Grip Bench Press on Floor:
// lying on the floor, knees bent and feet flat (planted leg contacts), underhand (supinated) grip 52 cm between
// the handle centres, palms toward the face, thumbs out. From straight arms over the chest the bar lowers with the elbows
// tucked about 30 degrees from the trunk until the backs of the upper arms rest on the floor (the bottom depth is solved so
// the arm shapes just touch the floor), pauses, then presses back up over the shoulders. Bilateral. Families b4-floorpush.js
// (lieFloor, armMinY), b6-01.js pressPath (hand orientation as an option), barbell.js sweep.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b6-01');
const FB = require('./families/b8-40');
const FP = require('./families/b4-floorpush');
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const H = require('./families/hips');
const K = require('./families/b7-11');
const meta = require('./meta/barbell-reverse-grip-bench-press-on-floor.json');
const GW = 52, PALM = V.norm([-1, 0.7, 0]), THUMB = [0, 0, 1];
const SEEDS = [];
for (const pr of [-150, -100, -60, -20, 20]) for (const [pl, el, ax] of [[0, 55, 0], [20, 70, -60], [10, 80, 60], [30, 60, 30]]) SEEDS.push([pl, el, ax, 100, pr]);
const base = FB.floorBase();
const opt = { base, angle: 0, GW, bottomDX: 18, flare: 30, dip: 5, foreW: 1.0, wristBot: -20, wristTop: -10, palm: PALM, thumb: THUMB, seeds: SEEDS, dirW: 0.6, pron: -20 };
const armY = (touch) => { const P = F.pressPath(meta, Object.assign({}, opt, { touch, n: 3 })); return FP.armMinY(L.fk(P.poses.bottom, P.contacts)); };
const TOUCH = r1(FP.bisect((t) => armY(t) - 0.1, 2.5, 5, 8));
const P = F.pressPath(meta, Object.assign({}, opt, { touch: TOUCH, settleDY: 0.2 }));
const { poses, keyframes, contacts, W0, S, cb, ct, T, foot } = P;
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
let thumbOut = 1, armFloor = 1e9;
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { thumbOut = Math.min(thumbOut, L.Q.rot(W.wrist_r.q, [0, 0, 1])[2]); armFloor = Math.min(armFloor, FP.armMinY(W)); } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} with the upper arms on the floor`);
set('Elbow flare', 'setup', 'Arms vertical over the shoulders'); set('Elbow flare', 'peak', `${d(C.elbowFlare(Wb))} from the trunk at the bottom`);
set('Range of motion', 'setup', `Bar ${r1(ct[1])} cm above the floor at the top; underhand grip ${GW} cm between the handle centres`); set('Range of motion', 'peak', `${r1(cb[1])} cm at the bottom: ${r1(ct[1] - cb[1])} cm of travel`);
set('Upper arm on the floor', 'setup', '–'); set('Upper arm on the floor', 'peak', `Arm shapes ${r1(FP.armMinY(Wb))} cm above the floor (resting)`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause on the floor, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  touch ${TOUCH} bar bottom ${cb} top ${ct} elbow ${BB.elbowOf(Wb, 'r').toFixed(0)} flare ${C.elbowFlare(Wb).toFixed(0)} armFloor ${armFloor.toFixed(2)} thumbOut ${thumbOut.toFixed(2)}\n  sweep ${JSON.stringify(sw)} gripErr ${P.gripWorst().toFixed(2)}`);
K.fail(meta.exercise.id, [[sw.widthRange <= 1.0 && P.gripWorst() <= 0.5, 'hands off the bar'], [sw.barFloor >= 0 && sw.barBody >= 0, `bar through the body or floor ${sw.barFloor} ${sw.barBody}`], [sw.slide <= 0.05, 'feet slide'], [sw.floor > -0.5 && armFloor > -0.5, `body below the floor ${sw.floor} ${armFloor}`], [thumbOut >= 0.3, 'not underhand']]);
