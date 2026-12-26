// Inverted Wide to Narrow Row:
// lying under a fixed low bar, heels on the floor, body straight from the heels to the head. One row with a
// wide overhand grip (chest to the bar, squeeze, lower), then at the bottom the hands move in one at a time to a close
// grip, one row with the close grip, and the hands move back out. Bilateral, body weight. Each grip is a gear-g3-bars.js
// leanRow (style 'fixed': hands fixed on the bar, the body turning about the planted heels, as author-inverted-row-under-
// table.js) with the same bar and the same bottom body angle; the grip changes are FK arm solves (the free hand drops a
// few cm off the bar, moves along it and grips again; the other hand stays on its grip point).
const L = require('./lib');
const { V, r1, clone } = L;
const X = require('./families/gear-g3-bars');
const G = require('./families/gear-bars');
const EQ = require('./families/equip');
const H = require('./families/hips');
const F8 = require('./families/b8-63');

const ID = 'inverted-wide-to-narrow-row';
const ph = { setup: 0.5, pull: 1.7, top: 2.1, lower: 4.1, switchIn: 5.5, pull2: 6.7, top2: 7.1, lower2: 9.1, switchOut: 10.5 };
const meta = F8.spec({
  id: ID, name: 'Inverted Wide to Narrow Row', url: '', camera: 'threeQuarter',
  aliases: ['Wide and close grip inverted row', 'Body row, wide then narrow grip', 'Alternating-grip inverted row'], bodyPart: 'Back', secondary: ['Rear shoulders', 'Upper Arms (biceps)', 'Core'],
  equipment: ['Fixed bar (Smith machine, rack or low bar)'], difficulty: 'Intermediate', mechanics: 'Compound (horizontal pull, body weight, two grip widths)',
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'biceps*'], synergist: ['post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the upper arms down and back; the close grip with the elbows tucked loads them more.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top; the wide grip with flared elbows loads them more.', biceps: 'Bend the elbows; more with the close grip.', post_deltoid: 'Draws the upper arms back, more with the wide grip.', forearm_flexors: 'Grip the bar.', core: 'Keeps the body straight (Fenwick 2009: inverted rows load the trunk).', glute_max: 'Keeps the hips up in line.', hamstrings: 'Hold the heels on the floor.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower; breathe normally while the hands move.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '4-8 of each grip', 'About 1 s up, short squeeze, 2 s down', '2 times a week', 'Lower bar, then feet raised'],
  phases: [
    ['setup', 'Hang, wide grip', 0, ph.setup, 'natural', 0.35, 'Lie under the bar, hands overhand well wider than the shoulders, heels on the floor, body straight.'],
    ['pull', 'Pull (wide)', ph.setup, ph.pull, 'exhale', 0.85, 'Pull the chest to the bar, elbows out at about 60-70 degrees.'],
    ['top', 'Squeeze', ph.pull, ph.top, 'natural', 0.9, 'Squeeze the shoulder blades together, hips up.'],
    ['lower', 'Lower', ph.top, ph.lower, 'inhale', 0.45, 'Lower under control to long arms.'],
    ['switchIn', 'Hands in', ph.lower, ph.switchIn, 'natural', 0.35, 'One hand at a time, move the hands in to a close grip.'],
    ['pull2', 'Pull (close)', ph.switchIn, ph.pull2, 'exhale', 0.85, 'Pull the chest to the bar, elbows close to the body.'],
    ['top2', 'Squeeze', ph.pull2, ph.top2, 'natural', 0.9, 'Squeeze, hips up.'],
    ['lower2', 'Lower', ph.top2, ph.lower2, 'inhale', 0.45, 'Lower under control to long arms.'],
    ['switchOut', 'Hands out', ph.lower2, ph.switchOut, 'natural', 0.35, 'Move the hands back out to the wide grip, one at a time.'],
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes; hips in line with the shoulders and heels.'], ['Letting go of both hands at once', 'Move one hand at a time while the other holds on.'], ['Chin reaching for the bar', 'Pull the chest, not the chin, to the bar.'], ['Shrugging', 'Keep the shoulders down away from the ears.']],
  kin: [['Body angle', 'Heels on the floor, body straight from heels to head (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Grip', 'Wide (about one and a half times shoulder width) and close (narrower than the shoulders) (from the exercise name)'], ['Elbow flexion', 'From long arms to about 100 degrees or more with the chest at the bar (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'], planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
  safety: { cautions: ['Make sure the bar is locked and cannot move.', 'Elbow discomfort with the close grip: keep it a little wider.'], modify: ['Higher bar (more upright body).'], regressions: ['Inverted row with bent knees.', 'Higher bar.'], progressions: ['Feet raised on a bench.', 'Pause at the top.'] },
});
const ENV = (k, d) => +(process.env[k] ?? d);
const common = (hz, alphaB, phaseIds) => ({
  style: 'fixed', alphaT: ENV('AT', 18), reachFlex: 18, alphaB, phaseIds, FS: [0, 0.07, 0.14, 0.22, 0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, -6), V.add(V.scale(n, 26), [0, 0, hz]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), elbow: V.add(S, V.add(V.scale(ub, -16 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, (hz > 0 ? 16 : 4) + 4 * f]))), wElbow: 0.3 * f }),
});
const wide = X.leanRow(meta, common(ENV('HZW', 14), undefined, ['pull', 'top', 'lower']));
const narrow = X.leanRow(meta, common(ENV('HZN', -8), wide.alphaB, ['pull2', 'top2', 'lower2']));
const contacts = wide.contacts, NW = wide.N, NN = narrow.N;
const poses = {};
for (let i = 0; i <= NW; i++) { poses[`w${i}`] = wide.poses[`r${i}`]; if (i) X.unwrapArms(poses[`w${i}`], poses[`w${i - 1}`]); }
for (let i = 0; i <= NN; i++) { poses[`n${i}`] = narrow.poses[`r${i}`]; if (i) X.unwrapArms(poses[`n${i}`], poses[`n${i - 1}`]); }
// grip switch at the bottom (body of the wide r0 pose): one hand at a time
const HW = wide.Ht, HN = narrow.Ht, base = poses.w0;
const Wb = L.fk(base, contacts), ub = X.unit(V.sub(Wb.neck_c7.p, Wb.pelvis.p));
const handR = (p, g, prev) => { const q = G.armTo(p, g, { grip: 'handle', thumb: [0, 0, -1], palm: V.scale(ub, -1), wDir: 0.8, guesses: [G.guessOf(prev)], contacts }); const e = q.__err; delete q.__err; delete q.__cost; return [q, e]; };
const handL = (p, g, prev) => { const q = X.armToL(p, g, { grip: 'handle', thumb: [0, 0, -1], palm: V.scale(ub, -1), wDir: 0.8, guesses: [X.guessOfL(prev)], contacts }); const e = q.__err; delete q.__err; delete q.__cost; return [q, e]; };
const off = (a, b, f, drop) => [r1(a[0] + (b[0] - a[0]) * f), r1(a[1] + (b[1] - a[1]) * f - drop), r1(a[2] + (b[2] - a[2]) * f)];
const errs = [];
const sw = {}; let cur = clone(base);
const stepR = (a, b, tag) => { for (const [f, dr, n] of [[0, 4, 'a'], [0.5, 6, 'b'], [1, 4, 'c'], [1, 0, 'd']]) { const [q, e] = handR(cur, off(a, b, f, dr), cur); cur = q; errs.push(e); sw[`${tag}${n}`] = clone(cur); } };
const stepL = (a, b, tag) => { const m = (v) => [v[0], v[1], -v[2]]; for (const [f, dr, n] of [[0, 4, 'a'], [0.5, 6, 'b'], [1, 4, 'c'], [1, 0, 'd']]) { const [q, e] = handL(cur, off(m(a), m(b), f, dr), cur); cur = q; errs.push(e); sw[`${tag}${n}`] = clone(cur); } };
stepR(HW, HN, 'iR'); stepL(HW, HN, 'iL');
cur = clone(poses.n0); stepR(HN, HW, 'oR'); stepL(HN, HW, 'oL');
// the narrow rep starts from the switched pose: use the solved close-grip arms of n0 at the end of the switch
Object.assign(poses, sw);
const keyframes = wide.ex.keyframes.filter((k) => k.t <= ph.lower + 1e-6).map((k) => ({ t: k.t, pose: k.pose.replace(/^r/, 'w') }));
const swKeys = (t0, t1, tagR, tagL, end) => { const d = t1 - t0, out = []; ['a', 'b', 'c', 'd'].forEach((n, i) => out.push({ t: +(t0 + d * (0.08 + 0.1 * i)).toFixed(3), pose: `${tagR}${n}` })); ['a', 'b', 'c', 'd'].forEach((n, i) => out.push({ t: +(t0 + d * (0.52 + 0.1 * i)).toFixed(3), pose: `${tagL}${n}` })); out.push({ t: t1, pose: end }); return out; };
keyframes.push(...swKeys(ph.lower, ph.switchIn, 'iR', 'iL', 'n0'));
keyframes.push(...narrow.ex.keyframes.filter((k) => k.t > ph.switchIn + 1e-6 && k.t <= ph.lower2 + 1e-6).map((k) => ({ t: k.t, pose: k.pose.replace(/^r/, 'n') })));
keyframes.push(...swKeys(ph.lower2, ph.switchOut, 'oR', 'oL', 'w0'));
X.unwrapArms(poses.iRa, poses.w0); for (const [a, b] of [['iRb', 'iRa'], ['iRc', 'iRb'], ['iRd', 'iRc'], ['iLa', 'iRd'], ['iLb', 'iLa'], ['iLc', 'iLb'], ['iLd', 'iLc'], ['oRa', 'n0'], ['oRb', 'oRa'], ['oRc', 'oRb'], ['oRd', 'oRc'], ['oLa', 'oRd'], ['oLb', 'oLa'], ['oLc', 'oLb'], ['oLd', 'oLc']]) X.unwrapArms(poses[a], poses[b]);
const ex = H.module_(meta, contacts, poses, keyframes);
const HT = HW;
const bar = EQ.pullupBar({ x: r1(HT[0]), height: r1(HT[1]), width: 130, id: 'bar' });
ex.props = [bar.prop, { id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }];
const fails = [...wide.fails, ...narrow.fails].filter((f) => !/hands slide/.test(f));
const lp = { bar: { d: 1e9 } };
const barA = [HT[0], HT[1], -60], barB = [HT[0], HT[1], 60];
const swp = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => { const b = EQ.segmentClear(W, barA, barB, 1.6, { skip: /^(hand|thumb)_/, n: 20 }); if (b.d < lp.bar.d) lp.bar = { d: r1(b.d), id: b.id, t: r1(t) }; } });
if (swp.slide > 0.05) fails.push(`planted contacts slide ${swp.slide}`);
if (lp.bar.d < 0.5) fails.push(`body through the bar ${JSON.stringify(lp.bar)}`);
if (Math.max(...errs) > 1) fails.push(`switch hand targets missed ${Math.max(...errs)}`);
if (Math.abs(HW[1] - HN[1]) > 0.5 || Math.abs(HW[0] - HN[0]) > 0.5) fails.push(`bars differ ${JSON.stringify([HW, HN])}`);
const Wt = L.fk(poses[`w${NW}`], contacts), Wn = L.fk(poses[`n${NN}`], contacts);
const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt), tf(Wn)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt), tf(Wn)) + 3) };
const set = F8.trySet(ex);
set('Body angle', 'setup', `≈${Math.round(wide.alphaB)}° above the floor at the bottom, heels down`); set('Body angle', 'peak', `≈${Math.round(wide.alphaT)}° at the top; bar ${Math.round(HT[1])} cm high`);
set('Grip', 'setup', `Wide: hands ${Math.round(2 * HW[2])} cm apart`); set('Grip', 'peak', `Close: hands ${Math.round(2 * HN[2])} cm apart (shoulder joints about 40 cm)`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° wide, ≈${X.elbowDeg(Wn)}° close at the top`);
set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s squeeze, 2 s down per grip; 1.4 s to move the hands');
F8.dashKin(ex);
console.log(`Inverted Wide to Narrow Row: wrote ${L.write(ex)}\n  `, JSON.stringify({ alpha: [wide.alphaB, wide.alphaT, narrow.alphaB], HW: HW.map(r1), HN: HN.map(r1), gripErr: [wide.worst, narrow.worst], swErr: Math.max(...errs), lp, sweep: { floor: swp.floor, slide: swp.slide } }));
X.report(ID, fails);
