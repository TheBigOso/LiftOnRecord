// Barbell Front Raise And Pullover:
// lying along a flat bench, feet planted, a light barbell held with an
// overhand grip about shoulder width on straight arms (small fixed elbow bend). The bar starts low over the hips, is raised
// in a long arc on straight arms over the chest (the lying front raise) and carried on past the head into the pullover
// until the arms are about in line with the body, pauses in the stretch, and is brought back the same way over the chest
// to the hips. Both hands are solved onto grip points on the arc about the shoulders (gear-bars armTo, mirrored), as
// author-ez-bar-lying-straight-arms-pullover.js (b3-chest benchBase) with a straight bar and the arc extended toward the
// hips. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const G = require('./families/gear-bars');
const BB = require('./families/barbell');
const B = require('./families/b8-11');
const T = B.T;
const PH = [['setup', 'Bar over the hips', 0, 0.8, 'inhale'], ['raise', 'Front raise to over the chest', 0.8, 2.2, 'exhale'], ['pullover', 'On past the head', 2.2, 3.8, 'inhale'], ['stretch', 'Stretch', 3.8, 4.2, 'hold'],
  ['pull', 'Pull back over the chest', 4.2, 5.6, 'exhale'], ['lower', 'Lower to the hips', 5.6, 6.8, 'inhale'], ['reset', 'Reset', 6.8, 7.4, 'natural']];
const DUR = 7.4;
const meta = B.meta('ez-bar-lying-straight-arms-pullover', {
  id: 'barbell-front-raise-and-pullover', name: 'Barbell Front Raise And Pullover', phases: PH, duration: DUR,
  aliases: ['Lying barbell front raise to pullover', 'Barbell lying straight-arm raise and pullover', 'Bench barbell raise-pullover'],
  exercise: { equipment: ['Barbell (light)', 'Flat bench'], bodyPart: 'Chest and back (lats)', secondaryBodyParts: ['Shoulders (front deltoids)', 'Upper arms (triceps long head)', 'Core'] },
  cues: ['Lie along a flat bench, feet planted; hold a light bar over the hips with an overhand grip about shoulder width, arms straight.',
    'Breathe out and raise the bar on straight arms in an arc up over the chest.',
    'Breathe in and keep going: lower the bar behind the head until the arms are about in line with the body.',
    'Pause in the stretch, ribs down, lower back on the bench.',
    'Breathe out and pull the bar back over the chest, arms straight.',
    'Lower it back over the hips under control.',
    'Reset and repeat.'],
  mistakes: [['Bending the elbows into a press', 'Keep a small, fixed elbow bend the whole way.'], ['Arching the low back in the stretch', 'Ribs down, lower back on the bench; stop where the arch starts.'], ['Dropping the bar fast behind the head', 'Lower slowly and stop with the arms about level with the body.'], ['Bar crashing onto the hips', 'Stop a hand-width above the body.']],
  safety: { cautions: ['Use a light bar: long straight-arm lever.', 'Stop if a pinching feeling in the shoulder or sharp pain occurs.'], modify: ['Shoulder mobility limits: stop the pullover above head height.'], regressions: ['Dumbbell pullover.', 'Lying dumbbell front raise.'], progressions: ['Small plates on the bar.', 'Slow 3 s pullover.'] },
  prescription: { sets: '2-3', reps: '8-12', load: 'User-chosen light barbell or empty bar', progression: 'Add reps, then small plates' },
  breathing: { pattern: 'Breathe out on the raise, in as the bar goes behind the head, out as it comes back over the chest.', cadence: 'About 1.4 s raise, 1.6 s pullover, 1.4 s back' },
  kinematics: [['Shoulder flexion', 'From about 20 degrees (bar over the hips) to about 170 degrees behind the head (clinical opinion)'], ['Elbow flexion', 'Small and fixed (clinical opinion)'], ['Grip', 'Overhand, about shoulder width, constant (clinical opinion)'], ['Tempo', 'Slow and controlled (clinical opinion)']],
  muscles: { target: B.both(['pec', 'lats', 'ant_deltoid']), synergist: B.both(['triceps', 'serratus']), stabilizer: ['core', ...B.both(['obliques', 'forearm_flexors', 'rhomboids_midtrap'])] },
  activation: B.act(Object.assign({ core: [0.25, 0.45, [[0.8, 6.8]]] }, ...['r', 'l'].map((s) => ({ [`ant_deltoid_${s}`]: [0.2, 0.75, [[0.9, 2.3], [5.6, 6.6]]], [`pec_${s}`]: [0.2, 0.7, [[1.4, 2.4], [3.8, 5.4]]], [`lats_${s}`]: [0.15, 0.75, [[3.0, 5.3]]],
    [`triceps_${s}`]: [0.15, 0.45, [[3.0, 5.3]]], [`serratus_${s}`]: [0.15, 0.5, [[1.8, 4.5]]], [`obliques_${s}`]: [0.15, 0.35, [[3.0, 5.0]]], [`forearm_flexors_${s}`]: [0.3, 0.4, [[0.8, 6.8]]], [`rhomboids_midtrap_${s}`]: [0.1, 0.3, [[3.5, 5.0]]] }))), DUR),
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 3.8, label: 'One long arc: hips, chest, behind the head' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arms straight' }],
});
const { B: BEN, base, contacts, foot } = C.benchBase(0, { hipX: 2 });
const GW = +(process.env.GW ?? 50), FLEX = 8, BOT = +(process.env.BOT ?? 92), FR = +(process.env.FR ?? -62);
const reach = (() => { const q = clone(base); q.ch.elbow_r = { flex: FLEX }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; })();
let guess = null, worst = 0;
// th: arm angle from vertical, + toward the head, - toward the feet
function key(thDeg) {
  const th = thDeg * R.DEG, dir = [-Math.sin(th), Math.cos(th), 0], f = Math.max(0, thDeg) / BOT;
  const p = clone(base); p.ch.sc_r = p.ch.sc_l = { protract: r1(-6 + 10 * (1 - f)), elevate: r1(-2 + 24 * f) };
  const Sx = L.fk(p, contacts).shoulder_r.p;
  const dz = GW / 2 - Sx[2], g = V.add([Sx[0], Sx[1], GW / 2], V.scale(dir, Math.sqrt(Math.max(1, reach * reach - dz * dz))));
  const P = [Math.cos(th), Math.sin(th), 0];
  const q = G.armTo(p, g, { grip: 'bar', thumb: [0, 0, -1], palm: P, wDir: 1, guesses: guess ? [guess] : undefined, extra: [(W, qq) => [(qq.ch.elbow_r.flex - FLEX) * 0.5]], mirror: true, contacts });
  worst = Math.max(worst, q.__err); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  return q;
}
const N = 14, poses = {}, ths = [];
for (let i = 0; i <= N; i++) ths.push(r1(BOT - (BOT - FR) * i / N));
ths.forEach((th, i) => { poses[`k${i}`] = key(th); }); // solved from behind the head down to the hips
poses.stretch = key(BOT + 2);
const iV = ths.findIndex((t) => t <= 0); // first key at or past vertical
// times: hips (k N) -> vertical by 2.2 -> behind the head (k0) by 3.8; back the same way
const tAt = (th, a, b, t0, t1) => +(t0 + (t1 - t0) * (th - a) / (b - a)).toFixed(3);
const kf = [{ t: 0, pose: `k${N}` }, { t: 0.8, pose: `k${N}` }];
for (let i = N - 1; i >= 0; i--) { const th = ths[i]; kf.push({ t: th <= 0 ? tAt(th, FR, 0, 0.8, 2.2) : tAt(th, 0, BOT, 2.2, 3.8), pose: `k${i}` }); }
kf.push({ t: 4.0, pose: 'stretch' }, { t: 4.2, pose: 'k0' });
for (let i = 1; i <= N; i++) { const th = ths[i]; kf.push({ t: th >= 0 ? tAt(th, BOT, 0, 4.2, 5.6) : tAt(th, 0, FR, 5.6, 6.8), pose: `k${i}` }); }
kf.push({ t: DUR, pose: `k${N}` });
const bench = { id: 'bench', kind: 'bench', center: BEN.prop.center, size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 };
const bar = BB.barbellProp({ plateD: 32 });
const ex = T.finishRef(T.modOf(meta, contacts, poses, kf, [bench, bar]));
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/ });
const fl = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
const Wt = L.fk(poses[`k${N}`], contacts), Wb = L.fk(poses.k0, contacts), set = T.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder flexion', 'setup', `Arms ${d(fl(Wt))} from vertical toward the hips`); set('Shoulder flexion', 'peak', `${d(fl(Wb))} from vertical behind the head`);
set('Elbow flexion', 'setup', d(poses[`k${N}`].ch.elbow_r.flex)); set('Elbow flexion', 'peak', `${d(poses.k0.ch.elbow_r.flex)} (held nearly straight)`);
set('Grip', 'setup', `Overhand, ${r1(sw.width[0])} cm between the grip points`); set('Grip', 'peak', `Constant (${sw.width.map(r1).join('-')} cm); bar ≥${r1(sw.barBody)} cm from the body, ≥${r1(sw.barFloor)} cm above the floor`);
set('Tempo', 'setup', 'Over the hips 0.8 s'); set('Tempo', 'peak', '1.4 s raise, 1.6 s pullover, 0.4 s stretch, 1.4 s back over the chest, 1.2 s to the hips');
const tf = V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`  gripErr ${worst.toFixed(2)} sweep ${JSON.stringify(sw)}`);
const extra = [sw.width[1] - sw.width[0] > 1.2 && 'grip width varies', worst > 1 && 'hands off the bar', sw.barBody < 0 && `bar into the body ${JSON.stringify(sw.barBodyAt)}`, sw.barFloor < 0 && 'bar through the floor'];
B.done(ex, 'Barbell Front Raise And Pullover', { planted: ['leg_r', 'leg_l'], extra });
