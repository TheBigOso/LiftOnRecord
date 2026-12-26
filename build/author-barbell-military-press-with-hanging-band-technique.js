// Barbell Military Press (with hanging band technique):
// the standing strict barbell press with kettlebells hung from the bar ends in band loops (the "hanging band technique"):
// the bells sway and the lifter must keep the bar steady. Standing tall, feet about hip width, knees soft, glutes and trunk
// braced (planted leg contacts). Overhand grip just outside the shoulders (58 cm between the handle centres). The bar
// starts at the front of the shoulders, is pressed past the face (head back a little) to straight arms overhead with the
// bar over the shoulders and the head coming back through; 0.4 s at the top, 2 s down. Both arms solved onto the bar at
// every key on one continuous branch (as author-barbell-half-kneeling-shoulders-press.js, on a standing base). The bands
// and bells are drawn by the bar's own mesh (src/gear/b8-09-hang.js, params.shape 'hang_b809'); in this drawing they hang
// straight down and do not swing. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const BB = require('./families/barbell');
const P5 = require('./families/b5-bbpress');
const F = require('./families/b6-01');
const S5 = require('./families/b5-bbsquat');
const B8 = require('./families/b8-09');
const F3 = require('./families/b3-shoulders');
const meta = B8.cloneMeta('barbell-half-kneeling-shoulders-press', 'barbell-military-press-with-hanging-band-technique', {
  name: 'Barbell Military Press (with hanging band technique)', aliases: ['Hanging band technique overhead press', 'HBT military press', 'Barbell press with kettlebells hung from bands'],
  ref: B8.gv(22564, 'barbell-military-press-with-hanging-band-technique', 'Barbell Military Press (with hanging band technique)'),
  equipment: ['Barbell', 'Resistance bands (two)', 'Kettlebells (two, hung from the bar)'], laterality: 'Bilateral', authoredSide: 'bilateral', difficulty: 'Advanced',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'spinal_extensors*', 'infraspinatus*', 'forearm_flexors*'] },
  effort: [0.4, 0.9, 1, 0.6, 0.4],
  notes: { ant_deltoid: 'Main mover of the press.', lat_deltoid: 'Abducts and lifts the arm overhead.', triceps: 'Straighten the elbows.', upper_traps: 'Rotate the shoulder blades up near the top.', serratus: 'Rotates the shoulder blades up.', pec: 'The upper chest helps early in the press.', core: 'Braces against the swaying bells; standing presses demand more trunk muscle activity than seated ones (Saeterbakken 2013).', obliques: 'Stop the trunk tipping as the bells sway.', glute_max: 'Hold the hips locked.', spinal_extensors: 'Hold the trunk tall.', infraspinatus: 'Rotator cuff: steadies the shoulders against the unstable load (clinical opinion).', forearm_flexors: 'Grip the bar hard.' },
  cues: ['Hang a kettlebell in a band loop from each end of the bar. Stand tall, feet about hip width, knees soft, glutes and abs braced; bar at the front of the shoulders, hands just outside them, forearms vertical. Let the bells settle.',
    'Pull the chin back a little and press the bar straight up past the face, slowly enough to keep the bells quiet; head comes through once the bar passes the forehead.',
    'Arms straight, bar over the shoulders and mid-foot, ribs down; hold the bar level while the bells settle.',
    'Lower under control to the front of the shoulders, chin back again as the bar passes.',
    'Re-brace and let the bells stop swinging before the next rep.'],
  mistakes: [['Rushing the press so the bells swing', 'Press smoothly and pause until the bells settle.'], ['Leaning back to finish the press', 'Squeeze the glutes, ribs down.'], ['Letting the bar tilt', 'Grip hard and press both hands evenly.'], ['Pressing the bar out in front', 'Bring the head through so the bar finishes over the shoulders.']],
  renameKin: [['Stance', 'Hanging bells']],
  kin: [['Hanging bells', 'Kettlebells hung in band loops from the sleeves make the load unstable; unstable loads raise stabiliser demand (clinical opinion)'], ['Bar path', 'Close to the face, finishing over the shoulders; standing presses demand more trunk muscle activity than seated ones (Saeterbakken 2013)']],
  rx: ['3-4', '5-8', '1.4-0.4-2-0.6 (up-top-down-reset, seconds)', '1-2 times a week', 'Heavier bells, then a longer pause at the top'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Use light bells first; a swinging load can pull the bar out of line.', 'Keep others clear of the hanging bells.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder discomfort: shorten the range or use a landmine press.'], regressions: ['Barbell press without the bands.', 'Dumbbell shoulder press.'], progressions: ['Heavier bells.', 'Pause at the top.'] },
});

const GW = 58, PAD = 3.5;
const base = F3.standing({ stance: 12, knee: 5 });
const contacts = base.contacts, P0 = base.pose;
const lerp = (a, b, f) => a + (b - a) * f;
const headBack = (f) => Math.sin(Math.PI * Math.min(1, f / 0.8)); // head back while the bar passes the face, through at the top
const body = (f) => {
  const p = clone(P0), g = F.smooth(f), h = headBack(f);
  p.ch.sc_r = { protract: r1(lerp(6, 2, g)), elevate: r1(lerp(4, 22, g)) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-7 * h) }; p.ch.head_c1 = { rot: 0, flex: r1(-9 * h) };
  return p;
};
const PRON = +(process.env.PRON ?? 150), EW = +(process.env.EW ?? 0.1), TOPD = +(process.env.TOPD ?? -0.4);
const SEEDS = [[30, 30, -80, 125, 135], [20, 40, -60, 120, 135], [40, 20, -100, 130, 135], [0, 15, -50, 130, 120], [50, 45, -90, 115, 150]];
function bar(W, p, f) {
  const S = W.shoulder_r.p, zm = W.neck_c7.p[2];
  const Rg = BB.reachG(p, 5) - TOPD, dz = GW / 2 - (S[2] - zm), dx = 1.5;
  const top = [S[0] + dx, S[1] + Math.sqrt(Rg * Rg - dz * dz - dx * dx), zm];
  const bot = [S[0] + +(process.env.BX ?? 13), S[1] + +(process.env.BY ?? 7), zm];
  const c = [lerp(bot[0], top[0], F.smooth(f)), lerp(bot[1], top[1], f), zm];
  return F.clearFront(W, c, GW / 2 - 8, f < 0.85 ? 1.5 : 0.5);
}
const spec = {
  body, bar,
  // elbow hint: forward, down and out at the bottom, turning smoothly onto the shoulder-to-bar line (straight arm) at the top
  elbow: (W, f, c) => { const S = W.shoulder_r.p, g = [c[0], c[1], c[2] + GW / 2], dir = V.norm(V.add(V.scale(V.norm([0.35, -0.75, 0.55]), 1 - F.smooth(f)), V.scale(V.norm(V.sub(g, S)), F.smooth(f)))); return V.add(S, V.scale(dir, L.UA)); },
  elbowW: () => 0.5,
  palm: () => V.norm([1, +(process.env.PY ?? 0.35), 0]), thumb: [0, 0, -1], dirW: 0.5,
  wrist: (f) => lerp(-25, -10, f),
  // forearm rotation held near one value so the straight-arm top (where humeral rotation and pronation trade freely) stays
  // on the same branch as the bent-arm keys
  extra: (f) => { const r = F.smooth(Math.max(0, (f - 0.7) / 0.3)); return [(W, q) => [(q.ch.wrist_r.pron - PRON) * 0.06, (q.ch.elbow_r.flex - 5) * EW * r]]; },
};
const path = F.segment(spec, contacts, GW, { n: 12, seeds: SEEDS });
const n = path.length - 1, poses = { bottom: path[0].pose, top: path[n].pose };
const kf = [{ t: 0, pose: 'bottom' }, { t: 0.8, pose: 'bottom' }];
for (let i = 1; i < n; i++) { poses[`k${i}`] = path[i].pose; kf.push({ t: +(0.8 + 1.4 * path[i].f).toFixed(3), pose: `k${i}` }); }
kf.push({ t: 2.2, pose: 'top' }, { t: 2.6, pose: 'top' });
for (let i = n - 1; i >= 1; i--) kf.push({ t: +(2.6 + 2.0 * (1 - path[i].f)).toFixed(3), pose: `k${i}` });
kf.push({ t: 4.6, pose: 'bottom' }, { t: 5.2, pose: 'bottom' });
const ex = H.module_(meta, contacts, poses, kf);
const Wk = L.fk(P0, contacts);
const HB = { at: 95, drop: 42, bell: 20 };
ex.props = [Object.assign(BB.barbellProp(), { plates: 0, params: Object.assign({ shape: 'hang_b809', bandColor: '#2f6fb3' }, HB) })];
let head = { d: 1e9 };
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_|^deltoid_/, probe: (W) => { const c = P5.clearHead(W); if (c.d < head.d) head = c; } });
const rest = BB.sweep(ex, {}, 150);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hanging bells', 'setup', `A ${HB.bell} cm kettlebell ${HB.drop} cm below each sleeve, ${HB.at} cm from the bar centre; standing tall, knees ${d(H.kneeOf(Wb, 'r'))}`); set('Hanging bells', 'peak', 'Bells rise with the bar; the bar stays level');
set('Shoulder elevation', 'setup', `${d(K.humElev(Wb))} with the bar at the front of the shoulders`); set('Shoulder elevation', 'peak', `${d(K.humElev(Wt))} overhead`);
set('Elbow flexion', 'setup', d(BB.elbowOf(Wb, 'r'))); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wt, 'r'))} (arms straight)`);
set('Bar path', 'setup', `Front of the shoulders, ${GW} cm overhand grip`); set('Bar path', 'peak', `Over the shoulder joints at the top (${r1(EQ_c(Wt)[0] - Wt.shoulder_r.p[0])} cm in front of them); ${r1(head.d)} cm or more from the face on the way up`);
set('Tempo', 'setup', 'Brace 0.8 s at the shoulders'); set('Tempo', 'peak', '1.4 s up, 0.4 s at the top, 2.0 s down, 0.6 s reset');
function EQ_c(W) { return require('./families/equip').barAt(W, BB.GRIP).c; }
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 }; // the kneeling base stays put
const lim = S5.limits(ex), rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
console.log(`Barbell Military Press (hanging band technique): wrote ${L.write(ex)}\n  standing\n  ${JSON.stringify(rep)}\n  sweep ${JSON.stringify(sw)} restOnDelts ${rest.barBody} head ${JSON.stringify(head)} gripErr ${path.worst.toFixed(2)} keys ${n + 1} limits ${JSON.stringify(lim)}\n  bottom elbow ${BB.elbowOf(Wb, 'r').toFixed(0)} top elbow ${BB.elbowOf(Wt, 'r').toFixed(0)}`);
const bad = [];
if (sw.widthRange > 1.0 || path.worst > 0.5) bad.push('grip width');
if (sw.barFloor < 0 || sw.barBody < 0 || head.d < 0 || rest.barBody < -1.5) bad.push('bar collision');
if (rep.slide > 0.05) bad.push('planted contacts slide');
if (Object.keys(lim).length) bad.push('joint limits');
if (bad.length) { console.error(`FAIL barbell-military-press-with-hanging-band-technique: ${bad.join('; ')}`); process.exitCode = 1; }
