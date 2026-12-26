// Inverted Shrug (on parallel bars):
// hanging under low parallel bars in the inverted-row position, one hand on each bar with a neutral grip, arms straight,
// body straight from the heels (on the floor) to the head. Keeping the elbows straight, squeeze the shoulder blades
// together so the chest rises a few centimetres toward the bars (scapular retraction), hold, then let the shoulder blades
// spread apart again (protraction) so the chest sinks. The hands stay fixed on the bars while the heel-to-head line turns
// about the heels (gear-g3-bars.js leanRow, style 'fixed', as author-parallel-bars-bent-knee-inverted-row.js). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const C = require('./families/b8-25');
const X = require('./families/gear-g3-bars');
const EQ = require('./families/equip');
const GB = require('./families/gear-benches');
const ENV = (k, d) => +(process.env[k] ?? d);
const ID = 'inverted-shrug-on-parallel-bars';
const m = C.spec({
  id: ID, name: 'Inverted Shrug (on parallel bars)', url: '', bodyPart: 'Back',
  aliases: ['Inverted row scapular retraction', 'Scap row on parallel bars', 'Inverted scapular shrug', 'Body-row shrug'], secondary: ['Rear shoulders'], equipment: ['Parallel bars (low)'],
  mechanics: 'Isolation (scapular retraction, body weight)', laterality: 'Bilateral, symmetric',
  muscles: { target: ['rhomboids_midtrap*'], synergist: ['post_deltoid*', 'lats*', 'upper_traps*'], stabilizer: ['glute_max*', 'core', 'hamstrings*', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { rhomboids_midtrap: 'Main target: squeeze the shoulder blades together (retraction) with straight arms (Oyama et al. 2010).', post_deltoid: 'Holds the arm line.', lats: 'Keeps the shoulders down.', upper_traps: 'Helps the retraction; do not shrug toward the ears.', glute_max: 'Keeps the hips up in line.', core: 'Holds the body straight (Fenwick et al. 2009).', hamstrings: 'Help hold the hips up from the heels.', spinal_extensors: 'Keep the spine long.', forearm_flexors: 'Grip the bars.' },
  breathing: ['Breathe out as you squeeze, breathe in as you release.', 'About 1 s squeeze, 1 s hold, 1.5 s release'],
  rx: ['2-3', '10-15', '1-1-2-0', '2-3 times a week', 'Lower bars (body closer to level), then full inverted rows'],
  phases: [['setup', 'Hang between the bars', 0, 0.6, 'natural', 0.3, 'Lie between the bars, one hand on each, palms facing in, arms straight, heels on the floor, body straight.'],
    ['pull', 'Squeeze', 0.6, 1.6, 'exhale', 0.85, 'Keep the elbows straight and pinch the shoulder blades together so the chest rises.'],
    ['top', 'Hold', 1.6, 2.6, 'hold', 0.9, 'Hold the squeeze, shoulders down away from the ears.'],
    ['lower', 'Release', 2.6, 4.1, 'inhale', 0.4, 'Let the shoulder blades spread slowly; the chest sinks between the arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.3, 'Body straight, arms long.']],
  mistakes: [['Bending the elbows', 'Keep the arms straight: this is a shoulder blade movement, not a row.'], ['Hips sagging', 'Squeeze the glutes: heels, hips and shoulders in one line.'], ['Shrugging toward the ears', 'Squeeze back and down.'], ['Craning the neck', 'Keep the head in line with the body.']],
  kin: [['Body angle', 'Heel-to-head line about 20-30 degrees from level (clinical opinion; inverted rows in Fenwick et al. 2009)', ['fenwick2009']], ['Elbow flexion', 'Elbows straight throughout (clinical opinion)'], ['Shoulder blades', 'Protracted at the bottom, retracted at the top (Oyama et al. 2010)', ['oyama2010']], ['Grip', 'Neutral (palms facing in), one hand on each bar (clinical opinion)'], ['Tempo', 'About 1 s squeeze, 1 s hold, 1.5 s release (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Make sure the bars are stable and at a height you can reach from the floor.'], modify: ['Bend the knees with the feet flat.', 'Use higher bars (body more upright).'], regressions: ['Standing band pull-apart.', 'Bent-knee version.'], progressions: ['Parallel bars inverted row.', 'Feet raised on a box.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
const SH_FLEX = ENV('RF', 6), AT = ENV('AT', 30);
const res = X.leanRow(m, {
  body: { knee: 3, ankle: -20, heelX: 120 }, style: 'fixed', alphaT: AT, reachFlex: SH_FLEX,
  FS: [0, 0.1, 0.25, 0.45, 0.65, 0.85, 1],
  // grip at the top: straight arms (elbow about 8 degrees) from the retracted shoulder, square to the body, bar spacing outside the shoulders
  topHand: (W, u, n) => { const d = L.reach(ENV('TF', 65)) + 6.5, a = ENV('TU', 4) * Math.PI / 180; return V.add(W.shoulder_r.p, V.scale(V.norm(V.add(V.scale(u, Math.sin(a)), V.add(V.scale(n, Math.cos(a)), [0, 0, ENV('HZ', 0.1)]))), d)); },
  sc: (f) => ({ protract: r1(14 - 32 * f), elevate: r1(2 - 4 * f) }),
  arm: (f, W, ub, nb, S) => ({ thumb: ub, palm: [0, 0, -1], elbow: V.add(S, V.add(V.scale(nb, 20), [0, 0, 6])), wElbow: 0.15 }),
});
const { ex, alphaB, alphaT, contacts, poses, N, timing, Ht, Ws } = res;
for (let i = 1; i <= N; i++) X.unwrapArms(poses[`r${i}`], poses[`r${i - 1}`]);
const fails = res.fails.filter((f) => !/hands slide/.test(f));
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
const eb = X.elbowDeg(Wb), et = X.elbowDeg(Wt);
if (Math.max(eb, et) > 30) fails.push(`elbows bend too much ${eb}/${et}`);
const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 3) };
const rise = Wt.spine_t6.p[1] - Wb.spine_t6.p[1];
const set = F.setKin(ex);
set('Body angle', 'setup', `Heel-to-head line ≈${Math.round(alphaB)}° from level`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° (chest ${r1(rise)} cm higher); bars ${Math.round(Ht[1])} cm high`);
set('Elbow flexion', 'setup', `≈${eb}° (arms straight)`); set('Elbow flexion', 'peak', `≈${et}° (still straight)`);
set('Shoulder blades', 'setup', 'Protracted (spread apart)'); set('Shoulder blades', 'peak', 'Retracted (squeezed together) and slightly depressed');
set('Grip', 'setup', `Neutral, hands ${Math.round(2 * Ht[2])} cm apart (bar spacing)`); set('Grip', 'peak', 'Hands fixed on the bars');
set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s squeeze, ${r1(timing.t2 - timing.t1)} s hold, ${r1(timing.t3 - timing.t2)} s release`);
F.write(ex);
console.log('  ', JSON.stringify({ alpha: [alphaB, alphaT], elbow: [eb, et], rise: r1(rise), Ht: Ht.map(r1), LEN, gripErr: res.worst, clr, hand2: r1(lp.hand2), floor: r1(lp.floor), measure: ex.checks.measure, sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump } }));
X.report(ID, fails);
