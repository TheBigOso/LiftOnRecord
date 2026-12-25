// Inverted Legs Elevated Close grip Row:
// lying under a fixed bar set at about hip height, hands overhand and close together (narrower than the
// shoulders), heels up on a bench so the body is close to level, straight from the heels to the head. Pull the chest up to
// the bar with the elbows close to the body, squeeze, and lower to long arms. The hands stay fixed on the bar while the
// body turns about the heels (gear-g3-bars.js leanRow, style 'fixed'); the whole set-up is then raised by the bench height
// so the heels rest on the bench top. Bilateral, body weight. The bar is drawn as a low pull-up bar station.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b7-23');
const X = require('./families/gear-g3-bars');
const EQ = require('./families/equip');
const ENV = (k, d) => +(process.env[k] ?? d);

const m = F.meta({
  id: 'inverted-legs-elevated-close-grip-row', name: 'Inverted Legs Elevated Close grip Row', aliases: ['Feet-elevated close-grip inverted row', 'Close-grip body row, feet up', 'Elevated-feet narrow inverted row', 'Feet-on-bench inverted row (close grip)'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius) and biceps', secondary: ['Rear shoulders', 'Core'], equipment: ['Fixed bar (Smith machine, rack or low bar)', 'Bench'], difficulty: 'Intermediate',
  mechanics: 'Compound (horizontal pull, body weight, feet raised)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'biceps*'], synergist: ['post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Close grip and elbows tucked: the lats pull the elbows down past the ribs.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows; the close grip loads them more.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the bar.', core: 'Keeps the level body straight (Fenwick 2009: inverted rows load the trunk).', glute_max: 'Keeps the hips up level with the shoulders.', hamstrings: 'Hold the heels on the bench.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3-4', '6-10', 'About 1 s up, short squeeze, 2 s down', '2 times a week', 'Pause at the top, then a weight vest'],
  phases: [['setup', 'Hang, feet up', 0, 0.5, 'natural', 0.35, 'Lie under the bar, hands close together overhand, heels on the bench, body straight.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.9, 'Pull the chest to the bar, elbows close to the body.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.95, 'Squeeze the shoulder blades together, hips up.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.5, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.35, 'Reset the body line, then repeat.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes; hips in line with the shoulders and heels.'], ['Elbows flaring', 'Keep the elbows close to the ribs.'], ['Chin reaching for the bar', 'Pull the chest, not the chin, to the bar.'], ['Bench too far away', 'Set the bench so the heels rest securely and the body is straight.']],
  kin: [['Body angle', 'Close to level with the feet raised (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 100 degrees or more with the chest at the bar (clinical opinion)'], ['Grip', 'Overhand, hands narrower than the shoulders (clinical opinion)'], ['Feet', 'Heels on a bench (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bar is locked and the bench cannot slide.', 'Elbow discomfort with the close grip: widen the grip a little.'], modify: ['Feet on the floor.', 'Wider grip.'], regressions: ['Inverted row under table.', 'Inverted row between chairs.'], progressions: ['Pause at the top.', 'Weight vest.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the bar' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
const ID = 'inverted-legs-elevated-close-grip-row', BENCH = ENV('BH', 45);
const res = X.leanRow(m, {
  style: 'fixed', alphaT: ENV('AT', 16), alphaB: ENV('AB', -2), reachFlex: ENV('RF', 15), FS: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.19, 0.26, 0.33, 0.4, 0.47, 0.54, 0.61, 0.68, 0.75, 0.82, 0.89, 0.95, 1],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -12)), V.add(V.scale(n, ENV('HN', 16)), [0, 0, ENV('HZ', -9)]))),
  guess: [[60, 40, -30, 5, 150], [55, 50, -10, 20, 140]],
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), elbow: V.add(S, V.add(V.scale(ub, -20 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, 4 + 2 * f]))), wElbow: 0.3 * f }),
});
const { ex, alphaB, alphaT, contacts, poses, N, timing, Ht } = res;
const fails = res.fails.filter((f) => !/hands slide|body through the floor/.test(f));
// unwrap the free channels (shoulder axial, wrist pronation) key to key so the interpolation takes the short way
for (let i = 1; i <= N; i++) X.unwrapArms(poses[`r${i}`], poses[`r${i - 1}`]);
// raise the whole set-up by the bench height: roots and the planted heel targets
for (const p of Object.values(poses)) { p.root.pos[1] = r1(p.root.pos[1] + BENCH); if (p.ik) for (const k of Object.values(p.ik)) k.target = [k.target[0], r1(k.target[1] + BENCH), k.target[2]]; }
const HT = [Ht[0], Ht[1] + BENCH, Ht[2]];
const heelX = res.target.r[0];
const bar = EQ.pullupBar({ x: r1(HT[0]), height: r1(HT[1]), width: 120, id: 'bar' });
const bench = { id: 'bench', kind: 'box', center: [r1(heelX + 4), 0, 0], size: [36, BENCH, 40] };
ex.props = [bar.prop, bench, { id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }];
// loop: hands on the bar, heels planted, body clear of the bench and the bar, floor
const lp = { hand: 0, bar: { d: 1e9 }, bench: { d: 1e9 } };
const barA = [HT[0], HT[1], -55], barB = [HT[0], HT[1], 55];
const sw = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  for (const s of ['r', 'l']) lp.hand = Math.max(lp.hand, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? HT : [HT[0], HT[1], -HT[2]])));
  const b = EQ.segmentClear(W, barA, barB, 1.6, { skip: /^(hand|thumb)_/, n: 20 }); if (b.d < lp.bar.d) lp.bar = { d: r1(b.d), id: b.id, t: r1(t) };
  const c = X.boxClear(W, bench, /^(foot|toe|calf|shank)_/); if (c.d < lp.bench.d) lp.bench = { ...c, d: r1(c.d), t: r1(t) };
} });
if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
if (lp.hand > 1.0) fails.push(`hands off the bar ${r1(lp.hand)} cm`);
if (lp.bar.d < 0.5) fails.push(`body through the bar ${JSON.stringify(lp.bar)}`);
if (lp.bench.d < 0) fails.push(`body into the bench ${JSON.stringify(lp.bench)}`);
if (sw.floor < 5) fails.push(`body near the floor ${sw.floor}`);
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 3) };
const set = F.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° from level at the bottom, straight from heels to head`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the top; bar ${Math.round(HT[1])} cm high`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the chest at the bar (${lp.bar.d} cm clear)`);
set('Grip', 'setup', `Overhand, hands ${Math.round(2 * HT[2])} cm apart (shoulder joints about 40 cm)`); set('Grip', 'peak', 'Hands fixed on the bar; the body turns about the heels');
set('Feet', 'setup', `Heels on a ${BENCH} cm bench`); set('Feet', 'peak', 'Heels stay planted');
set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
F.write(ex);
console.log('  ', JSON.stringify({ alpha: [alphaB, alphaT], HT: HT.map(r1), heelX, gripErr: res.worst, lp, measure: ex.checks.measure, sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump } }));
X.report(ID, fails);
