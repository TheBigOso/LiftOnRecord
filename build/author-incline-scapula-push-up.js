// Incline Scapula Push-up:
// hands on the edge of a 45 cm bench, shoulder width, feet on the balls on the floor, body in one straight line, arms
// straight throughout. Only the shoulder blades move: the chest sinks between the arms as they draw together, then the
// hands push the bench away so the blades spread around the rib cage and the upper back rises. Bilateral. Palms planted on
// the bench top, feet planted (push.js makePush); each key solved with straight arms and the scapula channels set
// (b6-15 pushKeyer, as author-push-up-plus.js).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const { makePush } = require('./families/push');
const B15 = require('./families/b6-15');
const F8 = require('./families/b8-63');

const ID = 'incline-scapula-push-up';
const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110, HAND_X = 29, HAND_Z = 21, EDGE_IN = 4, ELBOW = 7;
const bench = { id: 'bench', kind: 'bench', center: [HAND_X - EDGE_IN + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
const meta = F8.spec({
  id: ID, name: 'Incline Scapula Push-up', url: '', camera: 'side',
  aliases: ['Incline scapular push-up', 'Hands-elevated scap push-up', 'Bench scapula push-up'], bodyPart: 'Chest', secondary: ['Shoulders (serratus anterior)', 'Upper back'],
  equipment: ['Body weight', 'Bench or box'], difficulty: 'Beginner', mechanics: 'Isolation (scapular protraction and retraction with straight arms)',
  muscles: { target: ['serratus*'], synergist: ['pec*', 'rhomboids_midtrap*'], stabilizer: ['core', 'triceps*', 'ant_deltoid*', 'glute_max*', 'quads*'] },
  level: { serratus: 0.7, pec: 0.3, rhomboids_midtrap: 0.35 },
  notes: { serratus: 'Main mover: spreads the shoulder blades around the ribs as the hands push the bench away; the push-up plus gave the highest serratus activity of the variants tested (Ludewig 2004).', pec: 'Pec minor and the lower chest help pull the blades forward.', rhomboids_midtrap: 'Draw the blades together as the chest sinks, under control.', core: 'Keeps the body in one line.', triceps: 'Hold the elbows straight.', ant_deltoid: 'Steadies the shoulder.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.' },
  breathing: ['Breathe in as the chest sinks, breathe out as you push the bench away.', 'About 1 s each way'],
  rx: ['2-3', '10-15', '1-1-1-1', '2-4 times a week', 'Lower surface, then the scapula push-up on the floor'],
  phases: [
    ['setup', 'Hands on the bench', 0, 0.6, 'natural', 0.3, 'Hands on the bench edge shoulder width, feet back on the balls, body straight, arms straight.'],
    ['sink', 'Sink', 0.6, 1.6, 'inhale', 0.45, 'Keep the arms straight and let the chest sink between the shoulders as the blades draw together.'],
    ['squeeze', 'Hold', 1.6, 1.9, 'hold', 0.5, 'Short hold with the blades together.'],
    ['push', 'Push away', 1.9, 3.0, 'exhale', 0.95, 'Push the bench away so the blades spread around the ribs and the upper back rises.'],
    ['top', 'Hold', 3.0, 3.6, 'natural', 0.7, 'Hold the spread, then repeat.'],
  ],
  mistakes: [['Bending the elbows', 'The arms stay straight; only the shoulder blades move.'], ['Hips sagging or piking', 'Keep the body one straight line.'], ['Shrugging toward the ears', 'Keep the shoulders down away from the ears.'], ['Head dropping', 'Keep the neck long.']],
  kin: [['Elbow flexion', 'Arms straight throughout (from the exercise name)'], ['Scapular travel', 'Full retraction to full protraction (clinical opinion; Ludewig 2004 for the push-up plus)', ['ludewig2004']], ['Upper back rise', 'Chest rises a few cm as the blades spread (clinical opinion)'], ['Body line', 'Head, trunk, hips and ankles in one straight line (clinical opinion)'], ['Tempo', 'About 1 s each way (clinical opinion)']],
  sources: ['ludewig2004'], planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], props: [bench],
  safety: { cautions: ['Make sure the bench or box is stable and cannot slide or tip.', 'Shoulder pain: make the range smaller.'], regressions: ['Wall scapula push-up.'], progressions: ['Scapula push-up on the floor.', 'Push-up plus.'] },
});
const F = makePush({ handY: BENCH_H, handZ: HAND_Z, ankleZ: 8, footTilt: 0, flarePole: [-1, 0.4, 0.45] });
const K = B15.pushKeyer(F);
const SC = { sink: { protract: -20, elevate: -1 }, mid: { protract: 4, elevate: 0 }, push: { protract: 26, elevate: 2 } };
const at = (sc) => K.key(HAND_X, { armD: L.reach(ELBOW), sc });
const lerpSc = (a, b, f) => ({ protract: r1(a.protract + (b.protract - a.protract) * f), elevate: r1(a.elevate + (b.elevate - a.elevate) * f) });
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const poses = { push: at(SC.push), mid: at(SC.mid), sink: at(SC.sink) }, keyframes = [];
const add = (t, n, p) => { if (p) poses[n] = p; keyframes.push({ t: +t.toFixed(3), pose: n }); };
add(0, 'push'); add(ph[0] * 0.5, 'p1', at(lerpSc(SC.push, SC.mid, 0.5))); add(ph[0], 'mid');
for (let i = 1; i < 4; i++) add(ph[0] + ((ph[1] - ph[0]) * i) / 4, `s${i}`, at(lerpSc(SC.mid, SC.sink, X.ease(i / 4))));
add(ph[1], 'sink'); add((ph[1] + ph[2]) / 2, 'sinkHold', at(lerpSc(SC.sink, SC.mid, 0.03))); add(ph[2], 'sink');
for (let i = 1; i < 6; i++) add(ph[2] + ((ph[3] - ph[2]) * i) / 6, `u${i}`, at(lerpSc(SC.sink, SC.push, X.ease(i / 6))));
add(ph[3], 'push'); add((ph[3] + D) / 2, 'pushHold', at(lerpSc(SC.push, SC.mid, 0.03))); add(D, 'push');
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex, bench), sS = F.stats(poses.sink), sP = F.stats(poses.push);
const Ws = L.fk(poses.sink, F.contacts), Wp = L.fk(poses.push, F.contacts);
const set = F8.trySet(ex);
set('Elbow flexion', 'setup', `≈${Math.round(sS.elbow)}° (arms straight)`); set('Elbow flexion', 'peak', `≈${Math.round(sP.elbow)}° (unchanged)`);
set('Scapular travel', 'setup', `Blades drawn together (protraction channel ${SC.sink.protract}°)`); set('Scapular travel', 'peak', `Spread around the ribs (protraction ${SC.push.protract}°)`);
set('Upper back rise', 'setup', `C7 ${r1(Ws.neck_c7.p[1])} cm high when sunk`); set('Upper back rise', 'peak', `+${r1(Wp.neck_c7.p[1] - Ws.neck_c7.p[1])} cm when spread`);
set('Body line', 'setup', `Trunk ≈${Math.round(sS.bodyAng)}° above horizontal; bend ${sS.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ≈${Math.round(sP.bodyAng)}°; bend ${sP.bend.toFixed(1)}°`);
set('Tempo', 'setup', `${ph[0]} s settle`); set('Tempo', 'peak', `${r1(ph[1] - ph[0])} s sink, ${r1(ph[2] - ph[1])} s hold, ${r1(ph[3] - ph[2])} s push, ${r1(D - ph[3])} s hold`);
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Incline Scapula Push-up: wrote ${L.write(ex)}\n  sink elbow ${sS.elbow.toFixed(1)} push elbow ${sP.elbow.toFixed(1)} rise ${(Wp.neck_c7.p[1] - Ws.neck_c7.p[1]).toFixed(1)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: Math.max(sw.arm, sw.leg), floor: sw.floor });
if (sw.prop < -0.5) { console.error('FAIL: body passes into the bench'); process.exitCode = 1; }
