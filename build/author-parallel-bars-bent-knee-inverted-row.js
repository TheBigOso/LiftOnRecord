// Parallel Bars Bent Knee Inverted Row:
// lying on the back between low parallel bars (gear pack dip_station with long, low bars), one hand on each
// bar with a neutral grip (palms facing in), knees bent about 75 degrees with the feet flat on the floor and the body
// straight from the knees to the head. Pull the chest up between the bars, squeeze the shoulder blades, and lower to long
// arms. The hands stay fixed on the bars while the knee-to-head line turns about the planted feet (gear-g3-bars.js
// leanRow, style 'fixed', with bent knees: the feet stay flat and the ankles flex as the shins tilt). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const X = require('./families/gear-g3-bars');
const EQ = require('./families/equip');
const GB = require('./families/gear-benches');
const ENV = (k, d) => +(process.env[k] ?? d);

const m = F.meta({
  id: 'parallel-bars-bent-knee-inverted-row', name: 'Parallel Bars Bent Knee Inverted Row', aliases: ['Bent-knee inverted row on parallel bars', 'Parallel bar body row (knees bent)', 'Neutral-grip inverted row, feet flat', 'Dip bar inverted row'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius) and biceps', secondary: ['Rear shoulders', 'Glutes'], equipment: ['Parallel bars (low)'],
  mechanics: 'Compound (horizontal pull, body weight, knees bent)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['glute_max*', 'core', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the elbows down and back beside the ribs.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows; the neutral grip shares the work with the brachialis.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the bars.', glute_max: 'Keeps the hips up in line with the knees and shoulders (a bridge hold).', core: 'Keeps the body straight (Fenwick 2009: inverted rows load the trunk).', hamstrings: 'Help hold the hips up from the planted feet.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '8-12', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Straighter legs, then feet raised'],
  phases: [['setup', 'Hang between the bars', 0, 0.5, 'natural', 0.3, 'Lie between the bars, one hand on each with the palms facing in, knees bent, feet flat, hips up in line.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.85, 'Pull the chest up between the bars, elbows close to the body.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.9, 'Squeeze the shoulder blades together, hips up.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.45, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.3, 'Reset the hips in line, then repeat.']],
  mistakes: [['Hips dropping', 'Squeeze the glutes: knees, hips and shoulders in one line.'], ['Elbows flaring', 'Keep the elbows close to the ribs.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Feet sliding', 'Keep the whole foot planted.']],
  kin: [['Body angle', 'Knee-to-head line from about level to about 30 degrees up at the top (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 90 degrees or more (clinical opinion)'], ['Grip', 'Neutral (palms facing in), one hand on each bar (clinical opinion)'], ['Knees and feet', 'Knees bent, feet flat and planted (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bars are stable and at a height you can reach from the floor.'], modify: ['Bars higher (more upright body).', 'Smaller range.'], regressions: ['Inverted row between chairs.', 'Band seated row.'], progressions: ['Straight legs (heels down).', 'Inverted legs elevated close grip row.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises between the bars' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
const ID = 'parallel-bars-bent-knee-inverted-row', KNEE = ENV('KN', 75), AT = ENV('AT', 30);
const res = X.leanRow(m, {
  body: { knee: KNEE, ankle: ENV('ANK', 15), heelX: 120 }, style: 'fixed', alphaT: AT, alphaB: ENV('AB', 9), reachFlex: ENV('RF', 15),
  FS: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.13, 0.17, 0.22, 0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -10)), V.add(V.scale(n, ENV('HN', 15)), [0, 0, ENV('HZ', 7)]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: ub, palm: [0, 0, -1], elbow: V.add(S, V.add(V.scale(ub, -18 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, 6 + 2 * f]))), wElbow: 0.3 * f }),
});
const { ex, alphaB, alphaT, contacts, poses, N, timing, Ht, Ws } = res;
for (let i = 1; i <= N; i++) X.unwrapArms(poses[`r${i}`], poses[`r${i - 1}`]);
const fails = res.fails.filter((f) => !/hands slide/.test(f));
// low parallel bars through the grip points, long enough that the cross members sit beyond the head and the toes
let headX = 1e9, toeX = -1e9; for (const W of Ws) { headX = Math.min(headX, W.head_c1.p[0] - 14); toeX = Math.max(toeX, W.toe_r.p[0] + 6); }
const x0 = Math.min(headX, Ht[0] - 20) - 8, x1 = toeX + 12, LEN = r1(x1 - x0);
const ds = GB.dipStation({ x: r1((x0 + x1) / 2), params: { barH: r1(Ht[1]), gap: r1(2 * Ht[2]), barLen: LEN } });
ex.props = [ds.prop, { id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }];
let clr = { d: 1e9 };
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 120; i++) { const t = (i / 120) * res.D, W = L.R.evalPose(L.rig, tl.pose(t), contacts); const c = GB.bodyClear(W, ds, { skip: /^(hand|thumb)_/ }); if (c.d < clr.d) clr = Object.assign(c, { t: r1(t) }); }
if (clr.d < -0.5) fails.push(`body into the bars ${JSON.stringify(clr)}`);
const lp = res.lp;
const sw = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { for (const s of ['r', 'l']) lp.hand2 = Math.max(lp.hand2 || 0, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]]))); } });
if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
if (lp.hand2 > 1.0) fails.push(`hands off the bars ${r1(lp.hand2)} cm`);
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 3) };
const set = F.setKin(ex);
set('Body angle', 'setup', `Knee-to-head line ≈${Math.round(alphaB)}° from level at the bottom`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° up at the top; bars ${Math.round(Ht[1])} cm high`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the chest between the bars`);
set('Grip', 'setup', `Neutral, hands ${Math.round(2 * Ht[2])} cm apart (bar spacing)`); set('Grip', 'peak', 'Hands fixed on the bars');
set('Knees and feet', 'setup', `Knees ≈${Math.round(180 - V.angle(V.sub(Wb.hip_r.p, Wb.knee_r.p), V.sub(Wb.ankle_r.p, Wb.knee_r.p)))}° bent, feet flat`); set('Knees and feet', 'peak', `Knees ≈${Math.round(180 - V.angle(V.sub(Wt.hip_r.p, Wt.knee_r.p), V.sub(Wt.ankle_r.p, Wt.knee_r.p)))}°; feet stay planted, shins tilt`);
set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
F.write(ex);
console.log('  ', JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), LEN, gripErr: res.worst, clr, hand2: r1(lp.hand2), floor: r1(lp.floor), measure: ex.checks.measure, sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump, kneeR: sw.kneeR, dorsiR: sw.dorsiR } }));
X.report(ID, fails);
