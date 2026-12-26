// Squat (arms overhead):
// a bodyweight overhead squat. Feet about shoulder width, toes out 15 degrees, both arms straight
// overhead a little wider than the shoulders, palms forward. Sit down to about thighs-parallel keeping the chest up and the
// arms in line with the trunk (they open a little further behind the ears as the trunk leans), heels down, pause, stand.
// Squat solve from build/families/squat.js author (feet planted, knees tracking the toes) with an overhead arm function
// applied on every key. Bilateral. Meta from b8-54.meta.
const L = require('./lib');
const F = require('./families/squat');
const K = require('./families/b7-28');
const M = require('./families/b8-54');
const ID = 'squat-arms-overhead';
const meta = M.meta({
  id: ID, name: 'Squat (arms overhead)', url: '',
  aliases: ['Bodyweight overhead squat', 'Overhead reach squat', 'Arms-up air squat'], bodyPart: 'Thighs', secondary: ['Hips', 'Shoulders', 'Back'], difficulty: 'Intermediate',
  mechanics: 'Compound (squat) with an overhead arm hold', camera: 'threeQuarter',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*', 'spinal_extensors*'], stabilizer: ['core', 'glute_med*', 'upper_traps*', 'serratus*', 'lat_deltoid*', 'ant_deltoid*'] },
  notes: { quads: 'Straighten the knees to stand up.', glute_max: 'Extend the hips out of the bottom.', spinal_extensors: 'Hold the trunk upright so the arms can stay overhead.', upper_traps: 'Rotate the shoulder blades up to hold the arms overhead.', serratus: 'Holds the shoulder blades rotated up and on the ribs.', core: 'Keeps the ribs down so the low back does not arch.' },
  breathing: ['Breathe in at the top and as you lower, breathe out as you stand.', 'About 2 s down, short pause, about 1.2 s up'],
  rx: ['2-3', '8-12', '2-0.4-1.2-1', '2-3 times a week', 'Hold a light stick overhead, then deeper squats'],
  phases: [
    ['setup', 'Stand, arms overhead', 0, 0.8, 'natural', 0.3, 'Feet shoulder width, toes slightly out; arms straight overhead, a little wider than the shoulders, ribs down.'],
    ['lower', 'Lower', 0.8, 2.8, 'inhale', 0.75, 'Sit the hips down and back, knees following the toes, chest up, arms staying overhead in line with the trunk.'],
    ['bottom', 'Bottom', 2.8, 3.2, 'hold', 0.9, 'Thighs about parallel, heels down, arms still overhead.'],
    ['rise', 'Stand', 3.2, 4.4, 'exhale', 0.85, 'Drive through the whole foot to stand tall, arms overhead.'],
    ['reset', 'Top', 4.4, 5.6, 'natural', 0.3, 'Stand tall, then repeat.'],
  ],
  mistakes: [['Arms drifting forward', 'Keep the biceps by the ears; squat only as deep as the arms can stay up.'], ['Heels lifting', 'Sit back and keep the weight over the mid-foot.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Low back arching', 'Ribs down, brace the abs.']],
  kin: [['Stance width (ankle centres)', 'About shoulder width (Zawadka 2020 protocol)', ['zawadka2020']], ['Knee flexion', 'About 100-120 degrees at thighs-parallel (clinical opinion; Zawadka 2020)', ['zawadka2020']], ['Hip flexion', 'Not specified for this depth', []], ['Trunk inclination', 'More upright than an arms-forward squat; more lean moves demand from knee to hip (Straub 2024)', ['straub2024']], ['Arms', 'Straight overhead, in line with the trunk (clinical opinion)', []], ['Tempo', '2 s down, about 1.2 s up (clinical opinion)', []]],
  sources: ['zawadka2020', 'straub2024'],
  safety: { cautions: ['Shoulder pain overhead: hold the arms forward instead.', 'Knee pain: squat to a shallower depth.'], regressions: ['Arms-forward bodyweight squat.', 'Squat to a box.'], progressions: ['Light stick or bar overhead.', 'Pause 2 s at the bottom.'] },
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const STANCE = 18.5;
const arms = (p, f) => {
  for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: 72, elev: L.r1(166 + 8 * f), axial: -10 }; p.ch[`elbow_${s}`] = { flex: 5 }; p.ch[`wrist_${s}`] = { pron: 10, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = { protract: 6, elevate: 24 }; }
  return p;
};
const { ex, report: r } = F.author({
  stance: STANCE, toe: 15, kneeTop: 3, kneeBottom: 112, pitchBottom: -30, backBottom: -16, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 0 }, armsFn: arms, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: K.kfAt(meta, [['setup', 0, 'stand'], ['setup', 1, 'stand'], ['lower', 0.25, 'l25'], ['lower', 0.5, 'l50'], ['lower', 0.75, 'l75'], ['lower', 1, 'bottom'], ['bottom', 0.5, 'bottomSettle'], ['bottom', 1, 'bottom'], ['rise', 0.5, 'rise50'], ['rise', 1, 'stand']]),
}, meta);
K.kinFill(ex, {
  'Stance width': [`${2 * STANCE} cm between ankle centres, toes out 15°`, 'Feet stay flat'], 'Knee flexion': [`≈${Math.round(F.kneeOf(r.Wt, 'r'))}°`, `≈${r.knee[1]}°`], 'Hip flexion': [`≈${Math.round(r.hipTop)}°`, `≈${Math.round(r.hipBottom)}° (joint channel)`],
  'Trunk inclination': [`≈${Math.round(r.trunkTop)}°`, `≈${Math.round(r.trunkBottom)}° forward`], Arms: ['Straight overhead, shoulder elevation 166°', 'Opened to 174° as the trunk leans'], Tempo: ['Stand 0.8 s', '2 s down, 0.4 s pause, 1.2 s up'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = [];
if (r.floor < -0.5) fails.push(`below the floor ${JSON.stringify(r.floorAt)}`);
const lim = require('./families/core-a').scan(ex).limits; if (lim.length) fails.push(`limits ${lim.slice(0, 3)}`);
delete r.Wb; delete r.Wt;
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}`);
K.report(ID, fails);
