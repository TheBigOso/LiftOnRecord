// Barbell Pin Good Morning:
// a good morning started from a dead stop on the safety pins. Inside a power rack with the pins set at
// the bottom of the hinge, the lifter sets up bent over under the bar: bar on the upper traps (high bar, hands just
// outside the shoulders), feet hip width, knees soft, back flat, trunk tipped forward about 60 degrees. Brace, drive the
// hips forward and stand tall; then push the hips back and lower the bar with a flat back until it settles on the pins
// again for a dead stop. Both feet planted. Body: b3-back hinge balanced over mid-foot (as in
// author-safety-bar-good-morning.js); bar and arms: b5-bbsquat backBar (bar fixed in the spine_t6 frame, arms solved once,
// so the grip width stays constant); power rack and pins as in author-barbell-rack-pull.js. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H4 = require('./families/b4-hinges');
const H = require('./families/hips');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const S5 = require('./families/b5-bbsquat');
const M = require('./families/b6-14');
const M8 = require('./families/b8-15');
const ID = 'barbell-pin-good-morning';
const W_ = [0.55, 0.6, 0.35, 0.3, 0.8, 0.55];   // work level at t = 0 and at each phase end (start on the pins)
const meta = M8.derive({
  id: ID, base: 'safety-bar-good-morning', name: 'Barbell Pin Good Morning', url: M8.gv(16198, ID), retime: [0.8, 2.4, 2.9, 4.8, 5.8],
  aliases: ['Good morning from pins', 'Dead-stop good morning', 'Pin-start barbell good morning'],
  equipment: ['Barbell', 'Power rack with safety pins'], bodyPart: 'Hips (hamstrings, glutes, lower back)', difficulty: 'Intermediate',
  phaseLabels: ['Brace under the bar on the pins', 'Hips through to standing', 'Stand tall', 'Hinge back down to the pins', 'Dead stop on the pins'],
  cues: ['Set the pins at the bottom of your hinge. Bent over under the bar: bar on the upper traps, hands just outside the shoulders, feet hip width, soft knees, flat back. Brace hard.', 'Drive the hips forward and stand tall; the bar lifts off the pins, back stays flat.', 'Stand tall, glutes tight, ribs down.', 'Push the hips back and tip the trunk forward with a flat back until the bar settles on the pins.', 'Dead stop: let the bar rest on the pins without losing the brace or the flat back.'],
  mistakes: [['Rounding the back off the pins', 'Brace and pull the chest up into the bar before the hips drive.'], ['Squatting the bar up', 'Knees stay soft; the hips do the work.'], ['Bar on the neck', 'Bar on the muscle of the upper traps.'], ['Crashing onto the pins', 'Lower under control; the bar touches down.']],
  kin: { 'Hip flexion': { norm: 'Trunk tipped forward to the pin height at the bottom; hip flexion about 70-90 degrees with soft knees (Vigotsky 2015)' } },
  safety: { cautions: ['Set the pins so the bar touches them at your bottom position; never set them lower than you can reach with a flat back.', 'Start light: the good morning loads the low back through a long lever.', 'Low-back pain: stop and get advice.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Tight hamstrings: raise the pins and bend the knees a little more.'], regressions: ['Barbell good morning with a dowel.', 'Barbell Romanian deadlift.'], progressions: ['Lower pins.', 'Heavier bar.', 'Pause at the top.'] },
  breathing: { pattern: 'Brace on the pins before each rep, breathe out as you reach standing, breathe in at the top and hold it on the way down.', cadence: 'About 1.6 s up, 0.5 s top, 1.9 s down, 1 s dead stop' },
  edit: (m) => {
    m.camera.default = 'threeQuarter';   // the side view puts the near plate over the trunk
    const ends = [0, ...m.timeline.phases.map((p) => p.end)];
    for (const id of Object.keys(m.activation)) { const vs = m.activation[id].map((x) => x[1]), lo = Math.min(...vs), hi = Math.max(...vs); m.activation[id] = ends.map((t, i) => [t, +(lo + (hi - lo) * W_[i]).toFixed(3)]); }
  },
});
const F = makeFamily({ toe: 6, half: 12 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const bar = S5.backBar(S5.HIGH_BAR);
const PITCH = +(process.env.P ?? -60), KNEE_TOP = 5, KNEE = +(process.env.K ?? 18);
const at = (f) => { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return B.hinge(F, { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.5)), feet, spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: 0 }, kg: 30, grip: BB.GRIP, midfoot: 5, arms: bar.armsFn }).pose; };
const T = M8.T_(meta), D = meta.timeline.duration;
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
// up: from the pins (h_N) to standing (h0) over the 'lower' phase id (relabelled "hips through"); down over 'rise'
const upK = H4.easedKeys('h', FS, T.lower[0], T.lower[1], true), dnK = H4.easedKeys('h', FS, T.rise[0], T.rise[1]);
const keyframes = [{ t: 0, pose: `h${N}` }, ...upK, { t: T.bottom[1], pose: 'h0' }, ...dnK, { t: D, pose: `h${N}` }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
const SAFE_Y = r1(bb.c[1] - EQ.BAR.shaftR - 2), RACK_X = r1(bb.c[0] - 30);
const rk = EQ.rack({ x: RACK_X, depth: 120, height: 230, width: 120, hookY: Math.round(bt.c[1] - 6), safetyY: SAFE_Y });
ex.props = [BB.barbellProp(), rk.prop];
const SKIP = /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/;
const sw = BB.sweep(ex, { skip: SKIP, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W, pz, t, o) => { const b = EQ.barAt(W, BB.GRIP).c; o.pinGap = Math.min(o.pinGap ?? 1e9, b[1] - EQ.BAR.shaftR - (SAFE_Y + 2)); } });
const rest = BB.sweep(ex, {}, 150).barBody;
const lim = S5.limits(ex);
const pk = M.fitMeasure(ex, 'hipFlexion');
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', `${d(poses[`h${N}`].ch.hip_r.flex)} on the pins (joint channel), trunk ${d(90 - B.trunkLean(Wb))} above horizontal`); set('Hip flexion', 'peak', `${d(poses.h0.ch.hip_r.flex)} standing`);
set('Knee flexion', 'setup', d(B.kneeOf(Wb, 'r'))); set('Knee flexion', 'peak', d(B.kneeOf(Wt, 'r')));
set('Trunk inclination', 'setup', `Back flat; bar on the pins (pin top ${r1(SAFE_Y + 2)} cm)`); set('Trunk inclination', 'peak', 'Upright');
set('Tempo', 'setup', `Brace ${T.setup[1]} s on the pins`); set('Tempo', 'peak', `${r1(T.lower[1] - T.lower[0])} s up, ${r1(T.bottom[1] - T.bottom[0])} s at the top, ${r1(T.rise[1] - T.rise[0])} s down, ${r1(D - T.rise[1])} s dead stop`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} rest ${rest} grip ${bar.st.worst.toFixed(2)} limits ${JSON.stringify(lim)} hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex} peak ${r1(pk)} safety ${SAFE_Y} rack ${RACK_X}`);
const bad = [];
if (sw.widthRange > 1.0 || bar.st.worst > 0.5) bad.push('grip width');
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5 || sw.pinGap < -0.2) bad.push('bar through the floor, body or pins');
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('feet move');
if (Object.keys(lim).length) bad.push('joint limits');
M8.fail(ID, bad);
