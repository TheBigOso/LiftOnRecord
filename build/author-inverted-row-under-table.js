// Inverted Row under Table:
// lying on the back under a sturdy table, chest under the long edge, hands holding the edge overhand a little wider than
// the shoulders, heels on the floor and the body straight from the heels to the head. Pull the chest up to the edge,
// squeezing the shoulder blades, and lower to long arms. The head stays under the tabletop. The hands stay fixed on the
// edge while the body turns about the heels (gear-g3-bars.js leanRow, style 'fixed'); the table is a box top on four
// box legs. Bilateral, body weight.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const X = require('./families/gear-g3-bars');
const EQ = require('./families/equip');
const ENV = (k, d) => +(process.env[k] ?? d);

const m = F.meta({
  id: 'inverted-row-under-table', name: 'Inverted Row under Table', aliases: ['Table row', 'Under-table inverted row', 'Home inverted row (table)', 'Bodyweight table row'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius) and biceps', secondary: ['Rear shoulders', 'Core'], equipment: ['Sturdy table'],
  mechanics: 'Compound (horizontal pull, body weight)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the elbows down and back to bring the chest to the edge.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the table edge.', core: 'Keeps the body straight (Fenwick 2009: inverted rows challenge the trunk muscles).', glute_max: 'Keeps the hips from sagging.', hamstrings: 'Help hold the body line from the heels.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '6-12', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Feet further under the table, then feet raised on a chair'],
  phases: [['setup', 'Hang under the table', 0, 0.5, 'natural', 0.3, 'Lie under a sturdy table, chest under the edge, hands on the edge overhand, heels down, body straight.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.85, 'Pull the chest up to the edge, elbows about 45 degrees from the body.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.9, 'Squeeze the shoulder blades together; head stays under the table.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.45, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.3, 'Reset the body line, then repeat.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes; one straight line from the heels to the head.'], ['Head hitting the table', 'Keep the chest under the edge; pull the chest, not the face, to the edge.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Using a light table', 'Use a heavy, stable table that cannot tip.']],
  kin: [['Body angle', 'Body straight, shallow angle under a table (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 90 degrees or more with the chest at the edge (clinical opinion)'], ['Grip', 'Overhand on the edge, a little wider than the shoulders (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Use a heavy table that cannot tip or slide; test it first.', 'Keep the head clear of the tabletop.'], modify: ['Bend the knees, feet flat.', 'Smaller range.'], regressions: ['Inverted row between chairs with bent knees.', 'Band seated row.'], progressions: ['Feet raised on a chair.', 'Inverted legs elevated close grip row.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the edge' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
const ID = 'inverted-row-under-table';
const res = X.leanRow(m, {
  style: 'fixed', alphaT: ENV('AT', 18), reachFlex: ENV('RF', 18), FS: [0, 0.07, 0.14, 0.22, 0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -6)), V.add(V.scale(n, ENV('HN', 26)), [0, 0, ENV('HZ', 9)]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), elbow: V.add(S, V.add(V.scale(ub, -16 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, 10 + 4 * f]))), wElbow: 0.3 * f }),
});
const { ex, alphaB, alphaT, contacts, poses, N, timing, Ht, Ws } = res;
const fails = res.fails.filter((f) => !/hands slide/.test(f));
// table: 3 cm top whose long edge runs through the grip points; the top extends over the head; four legs
const TOP_T = 3, DEPTH = 80, WIDTH = 140, edgeX = Ht[0] + 1.5, topY = r1(Ht[1] - TOP_T / 2);
const top = { id: 'table_top', kind: 'box', center: [r1(edgeX - DEPTH / 2), topY, 0], size: [DEPTH, TOP_T, WIDTH] };
const legs = [[edgeX - 4, WIDTH / 2 - 4], [edgeX - 4, -(WIDTH / 2 - 4)], [edgeX - DEPTH + 4, WIDTH / 2 - 4], [edgeX - DEPTH + 4, -(WIDTH / 2 - 4)]].map(([x, z], i) => ({ id: `table_leg${i}`, kind: 'box', center: [r1(x), 0, r1(z)], size: [5, topY, 5] }));
ex.props = [top, ...legs, { id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }];
let clr = { d: 1e9 };
for (const [i, W] of Ws.entries()) for (const b of [top, ...legs]) { const c = X.boxClear(W, b, /^(hand|thumb|forearm)_/); if (c.d < clr.d) clr = { ...c, d: r1(c.d), box: b.id, t: r1((i / 120) * res.D) }; }
if (clr.d < 0.5) fails.push(`body into the table (${JSON.stringify(clr)})`);
const lp = res.lp;
const sw = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { for (const s of ['r', 'l']) lp.hand2 = Math.max(lp.hand2 || 0, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]]))); } });
if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
if (lp.hand2 > 1.0) fails.push(`hands off the edge ${r1(lp.hand2)} cm`);
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 3) };
const set = F.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor, heels down, straight from heels to head`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the top; table edge ${Math.round(topY + TOP_T)} cm high; head ${clr.d} cm or more clear of the table`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the chest at the edge`);
set('Grip', 'setup', `Overhand on the edge, hands ${Math.round(2 * Ht[2])} cm apart`); set('Grip', 'peak', 'Hands fixed on the edge; the body turns about the heels');
set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
F.write(ex);
console.log('  ', JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), topY, gripErr: res.worst, clr, hand2: r1(lp.hand2), floor: r1(lp.floor), measure: ex.checks.measure, sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump } }));
X.report(ID, fails);
