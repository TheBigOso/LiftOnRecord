// Long Lever Decline Sit-up: the decline sit-up
// with the arms held straight overhead beside the ears (a long lever: the arms' weight sits far from the hips, so the sit-up
// is harder). Lying on a 25-degree decline board (gear pack decline_bench), head toward the low end, knees bent about 90
// degrees, feet hooked under the ankle roller (planted contacts). The arms stay in line with the trunk, by the ears,
// through the whole rep while the head and shoulder blades curl up and the trunk sits up toward the thighs, then rolls
// back down under control. Trunk, board and timing from g3-benches.js declineSitup (arms 'none'); the arm channels are
// then set overhead and held (shoulder channels are relative to the trunk, so the arms ride with it). Bilateral. Meta
// cloned from decline-sit-up and edited (b8-31.js metaVariant).
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/g3-benches');
const H = require('./families/hips');
const K = require('./families/b8-31');
const ID = 'long-lever-decline-sit-up';
const URL = '';
K.metaVariant('decline-sit-up', ID, (m) => {
  const e = m.exercise;
  e.name = 'Long Lever Decline Sit-up';
  e.aliases = ['Decline sit-up with arms overhead', 'Long-lever decline sit-up', 'Overhead-arm decline sit-up'];
  e.reference = K.refBlock(URL, 'Long Lever Decline Sit-up (female)');
  e.sources = [K.gvSource(URL, 'Long Lever Decline Sit-up (female)'), ...e.sources.filter((s) => s.id !== 'movement-reference')];
  e.difficulty = 'Advanced';
  e.cues[0].text = 'Lie on the decline board head-down, knees bent about 90 degrees, feet flat on the board and hooked under the roller; arms straight overhead beside the ears.';
  e.cues[1].text = 'Breathe out, tuck the chin a little and curl the head, shoulder blades and arms up together; the arms stay by the ears.';
  e.cues[2].text = 'Keep curling and sit up toward the knees with the arms still overhead; the feet stay hooked under the roller.';
  e.cues[3].text = 'Pause sitting up, arms reaching up in line with the trunk.';
  e.mistakes[0] = { id: 'm1', mistake: 'Swinging the arms forward to throw yourself up', fix: 'Keep the arms locked beside the ears; if you cannot, use the regular decline sit-up.' };
  e.kinematics.splice(4, 0, { measure: 'Arms', setup: '', peak: '', norm: 'Held overhead in line with the trunk: lengthens the lever and raises the abdominal demand (clinical opinion)', sources: [] });
  e.muscles.stabilizer = [...e.muscles.stabilizer, 'ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l'];
  const a0 = m.activation.adductors_r || Object.values(m.activation)[0];
  for (const k of ['ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l']) m.activation[k] = a0.map(([t, v]) => [t, +Math.min(0.3, v + 0.05).toFixed(2)]);
  e.muscleNotes = Object.assign(e.muscleNotes || {}, { ant_deltoid_r: 'Holds the arm up overhead.', ant_deltoid_l: 'Holds the arm up overhead.', triceps_r: 'Keeps the elbow straight.', triceps_l: 'Keeps the elbow straight.' });
  e.safety.modify = ['Neck pain or too hard: cross the arms on the chest (regular decline sit-up).', 'Low-back discomfort: stop at a three-quarter sit-up or a crunch.'];
  e.safety.regressions = ['Decline sit-up with the hands behind the head.', 'Arms-overhead sit-up on the floor.', 'Lower decline angle.'];
  e.safety.progressions = ['Slow 3 s lowering.', 'Light plate held overhead.'];
});
const meta = require(`./meta/${ID}.json`);
const quiet = console.log, qe = console.error; console.log = () => {}; console.error = () => {};
const ex = G.declineSitup(meta, { arms: 'none' });
console.log = quiet; console.error = qe; process.exitCode = 0;
// arms overhead by the ears (trunk-relative channels), elbows straight, palms facing in
const ARM = { sc: { protract: 0, elevate: 14 }, shoulder: { plane: 66, elev: +(process.env.ELEV ?? 160), axial: 0 }, elbow: { flex: 4 }, wrist: { pron: 90, flex: 0, dev: 0 } };
for (const p of Object.values(ex.poses)) for (const s of ['r', 'l']) for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) p.ch[`${j}_${s}`] = clone(ARM[j]);
const SU = G.declineSetup({ angle: 25, ankX: -26, headRest: 'hands' });
const chk = G.boardChecks(ex, SU.db, { skipSink: /^(hand|thumb)_/ });
// arms clear of the head and the board, hands above the floor
let armHead = 1e9;
const tl = L.R.buildTimeline(ex), EQ = require('./families/equip');
for (let t = 0; t <= tl.duration; t += 0.05) { const W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); for (const s of ['r', 'l']) for (const id of ['head', `ear_${s}`]) armHead = Math.min(armHead, EQ.segmentClear(W, W[`elbow_${s}`].p, W[`wrist_${s}`].p, 3, { skip: /^(hand|thumb|forearm|upperarm|biceps|deltoid|traps)_/ }).d); }
G.setMeasure(ex, 'hipFlexion');
const set = H.setKin(ex), d = K.d, lie = ex.poses.lie, pk = ex.poses.topHold;
set('Arms', 'setup', `Overhead by the ears (shoulder elevation ${ARM.shoulder.elev}°, elbows ${ARM.elbow.flex}°)`); set('Arms', 'peak', 'Unchanged relative to the trunk');
set('Knee', 'setup', `${d(H.kneeOf(L.fk(lie, ex.contacts), 'r'))}, feet hooked under the roller`); set('Knee', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Lie 0.8 s'); set('Tempo', 'peak', '1.6 s up, 0.5 s hold, 2.1 s down, 1.4 s rest');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: chk.rep.slide, sink: chk.pr.sink, parts: chk.pr.parts, floor: r1(chk.pr.floor), armHead: r1(armHead), measure: ex.checks.measure, hip: [lie.ch.hip_r.flex, pk.ch.hip_r.flex] })}`);
G.fail(ID, chk.fails.concat([[armHead > -0.5, `forearms into the head ${armHead}`]]));
