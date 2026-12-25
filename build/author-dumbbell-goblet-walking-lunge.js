// Dumbbell Goblet Walking Lunge:
// one dumbbell held upright against the chest, both hands cupping the top plate, elbows down (b3-legs gobletArms, as in
// the goblet split squat); step forward with the right foot into a lunge (back heel rolls up
// onto the ball), rise and bring the back foot through to stand beside the front foot, then lunge with the left leg and
// step through again. Two steps forward per loop (the loop restarts at the start mark). Bilateral (one clip). Built on the
// walking lunge author (same step, roll and split keys) with the goblet hold.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const B = require('./families/b3-legs');
const G = require('./families/b6-03');
const X = require('./families/b8-47');
const both = (...a) => a.flatMap((m) => [`${m}_r`, `${m}_l`]);
const meta = X.derive({
  base: 'kettlebell-front-rack-walking-lunge', id: 'dumbbell-goblet-walking-lunge', name: 'Dumbbell Goblet Walking Lunge', url: '',
  aliases: ['Goblet walking lunge', 'Front-loaded dumbbell walking lunge', 'Dumbbell goblet travelling lunge', 'Goblet lunge walk'], equipment: ['Dumbbell (one)'],
  muscles: { stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', ...both('biceps', 'forearm_flexors', 'rhomboids_midtrap')] },
  act: { forearm_flexors_r: [0.15, 0.3], forearm_flexors_l: [0.15, 0.3] },
  notes: { core: 'The dumbbell held at the chest keeps the trunk upright and braced (clinical opinion).', biceps_r: 'Hold the elbows bent under the dumbbell.', biceps_l: 'Hold the elbows bent under the dumbbell.', forearm_flexors_r: 'Grip the top plate.', forearm_flexors_l: 'Grip the top plate.', rhomboids_midtrap_r: 'Keep the upper back from rounding under the front load (clinical opinion).', rhomboids_midtrap_l: 'Keep the upper back from rounding under the front load (clinical opinion).' },
  phaseLabels: ['Stand, dumbbell at the chest'],
  cues: ['Stand tall, one dumbbell held upright against the chest, both hands cupping the top plate, elbows down.', null, null, null, 'Rise, step through and keep walking; set the dumbbell down after the last step.'],
  mistakes: [['Letting the dumbbell drift away from the chest', 'Keep the elbows down and the dumbbell against the sternum.'], ['Trunk folding forward', 'Keep the chest tall behind the dumbbell.'], ['Narrow, tightrope steps', 'Keep the feet about hip width apart side to side.'], ['Back knee slamming into the floor', 'Lower under control.']],
  dropKin: ['Rack'], kin: { Dumbbell: { norm: 'Held upright at the sternum, elbows down (clinical opinion).', sources: [] } },
  safety: { cautions: ['Use a dumbbell you can hold at the chest for the whole set; set it down between sets rather than dropping it.', 'Clear a straight path of several metres.', 'Stop if sharp knee or hip pain occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Balance: shorter steps.', 'Elbow or wrist discomfort: hold the dumbbell by the handle at the chest.'], regressions: ['Bodyweight walking lunge.', 'Goblet forward lunge (step back each time).'], progressions: ['Heavier dumbbell.', 'Pause 1 s at the bottom of each step.'] },
  prescription: { progression: 'Heavier dumbbell; add a pause at the bottom' },
});

const F = makeFamily({ toe: 6, half: 9 });
const STEP = 80;
const OFF = B.GOBLET_OFFSET;
const arms = (p) => { const q = B.gobletArms(p, { at: [25, 5, 5.4], elbow: [14, -16, 17], tilt: 0.45 }); delete q.__armCost; return G.posElev(q); };
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const other = (s) => (s === 'r' ? 'l' : 'r');
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const zSign = (s) => (s === 'r' ? 1 : -1);
const poses = {}, keyframes = [];
const key = (t, name, pose) => { poses[name] = pose; keyframes.push({ t: r1(t * 100) / 100, pose: name }); };

// One lunge stepping with fs from feet-together at x0, then the back leg steps through to x0 + STEP. Starts at t0.
function lunge(fs, x0, t0, tag) {
  const bs = other(fs), BACK = r1(x0 + BALL_SHIFT), X1 = x0 + STEP;
  const S = F.split(fs, X1, BACK, { backKneeY: 14 }); // back knee 14 cm up: the rig v2 legs (thigh 40.6, shank 42.9) would bend it past 105 at 13
  const on = (planted, pf, swing, x, knee, pitch = -4) => F.rootY({ root: [x, 85, -1.5 * zSign(fs) * (planted === bs ? 1 : -1)], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { [planted]: pf, [planted === fs ? bs : fs]: swing } }, knee, planted);
  const flat = (x, extra = {}) => Object.assign({ c: 'flat', x }, extra);
  const reach = on(bs, flat(x0), flat(x0 + 52, { lift: 5, w: 0 }), x0 + 16, 14, -6);
  const heel = Object.assign(clone(S.top), { root: [r1(S.top.root[0] - 3), S.top.root[1], S.top.root[2]], feet: { [fs]: flat(X1, { lift: 0.6, w: 0 }), [bs]: { c: 'ball', x: BACK } } });
  const roll = (f, pitch, rx, rl) => P(mixRoot(reach, heel, f, { [bs]: { c: 'roll', pitch, ballX: x0 + F.BALL_X }, [fs]: flat(rx, { lift: rl, w: 0 }) }));
  key(t0 + 0.2, `${tag}lift`, P(on(bs, flat(x0), flat(x0 + 10, { lift: 6, w: 0 }), x0 + 2, 8)));
  key(t0 + 0.4, `${tag}reach`, P(reach));
  key(t0 + 0.465, `${tag}up16`, roll(0.25, 16, x0 + 59, 3.8)); key(t0 + 0.53, `${tag}up32`, roll(0.5, 32, x0 + 66, 2.7)); key(t0 + 0.595, `${tag}up48`, roll(0.75, 48, x0 + 73, 1.6));
  key(t0 + 0.66, `${tag}heel`, P(heel));
  key(t0 + 0.8, `${tag}top`, P(S.top)); key(t0 + 1.05, `${tag}d33`, P(S.at(0.33))); key(t0 + 1.3, `${tag}d66`, P(S.at(0.66))); key(t0 + 1.5, `${tag}bottom`, P(S.bottom));
  key(t0 + 1.6, `${tag}settle`, P(S.at(0.99))); key(t0 + 1.7, `${tag}bottom2`, P(S.bottom)); key(t0 + 1.95, `${tag}r50`, P(S.at(0.5))); key(t0 + 2.2, `${tag}top2`, P(S.top));
  // step through: the back foot leaves from its ball and swings forward beside the front foot
  key(t0 + 2.35, `${tag}unload`, P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], S.top.root[2]], feet: { [fs]: flat(X1), [bs]: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })));
  key(t0 + 2.7, `${tag}through`, P(on(fs, flat(X1), flat(x0 + 45, { lift: 8, w: 0 }), X1 - 6, 12, -6)));
  key(t0 + 3.0, `${tag}preLand`, P(on(fs, flat(X1), flat(X1, { lift: 0.8, w: 0 }), X1 - 1, 6)));
  key(t0 + 3.15, `${tag}land`, P(F.stand({ r: flat(X1), l: flat(X1) }, { knee: 4, x: X1 })));
}
key(0, 'stand0', P(F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 })));
key(0.8, 'stand0b', poses.stand0);
lunge('r', 0, 0.8, 'R');
key(4.4, 'stand1', P(F.stand({ r: { c: 'flat', x: STEP }, l: { c: 'flat', x: STEP } }, { knee: 4, x: STEP })));
lunge('l', STEP, 4.4, 'L');
key(8.0, 'stand2', P(F.stand({ r: { c: 'flat', x: 2 * STEP }, l: { c: 'flat', x: 2 * STEP } }, { knee: 4, x: 2 * STEP })));
// remove exact duplicate keys at the same time (land at t0 + 3.15 vs stand at t0 + 3.6 are distinct)
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
ex.props = [B.heldProp('r', 'goblet', OFF)];
const db = B.dbLoop(ex, [{ side: 'r', grip: 'goblet', offset: OFF }], ['chest', 'pecs', 'abdomen', 'ribcage', 'thigh', 'quad', 'head', 'jaw']);
const rep = F.report(ex), Wb = F.fk(poses.Rbottom);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm per step`);
set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`); set('Tempo', 'peak', 'Each step: 0.8 s step, 0.7 s down, 0.2 s pause, 0.5 s up, about 1 s step through');
set('Travel', 'peak', `${2 * STEP} cm forward per loop`);
set('Dumbbell', 'setup', 'Upright at the sternum, hands cupping the top plate'); set('Dumbbell', 'peak', `Stays at the chest, ≥${db.dbClear} cm from the body and thighs (rig shapes)`);

console.log(`Dumbbell Goblet Walking Lunge: ${keyframes.length} keys, wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(db)}`);
if (db.dbFloor < 0 || db.dbClear < -0.5) { console.error('FAIL: dumbbell passes through the body or the floor'); process.exitCode = 1; }
const lim = G.limits(ex); if (Object.keys(lim).length) { console.error('FAIL: joint limits ' + JSON.stringify(lim)); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
