// Safety Bar Split Squat: a safety
// squat bar on the upper back (padded yoke on the upper traps, cambered sleeves, the two handles over the shoulders held
// in front of the chest with the elbows down); a long split stance, right foot forward and flat, left heel up on the ball
// of the foot. The pelvis drops straight down until the front knee is about 90 degrees and the back knee is just above the
// floor, trunk upright, then rises. Both feet planted the whole loop. Authored right leg forward (the player mirrors for
// the left). Built from author-barbell-low-split-squat.js (split squat, lunge.js) with the safety bar body-mounted on T6
// (gear plug-in src/gear/b7-11-bars.js) and the arms solved once onto its handles and carried by the trunk (b8-55 ssbBack).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const BB = require('./families/barbell');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/safety-bar-split-squat.json');
const S7 = require('./families/gear-b7-11');
const SS = require('./families/b8-55');
const KB = JSON.parse(process.env.KB || '[96, 13]');

const F = makeFamily({ toe: 6, half: 9 });
const FRONT = +(process.env.FR ?? 42), BACK = +(process.env.BA ?? -46);   // ankle centres 92 cm apart (a little over one leg length, Song 2023): room for the deep bottom
const base = (pitch) => ({ root: [5, 80, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FRONT }, l: { c: 'ball', x: BACK } } });
// top: soft front knee (about 22 degrees), back knee about 33 degrees (reachable with both feet planted), keeps the back hip inside its extension range
const top = F.solveRoot(base(-14), { knee: 22, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 33) * 0.5]] });
// bottom: front knee about 104 degrees, back knee joint centre 12 cm above the floor (the kneecap a few cm off it)
const bot = F.solveRoot(base(-10), { knee: KB[0], side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - KB[1]) * 0.5]] });
const SB = SS.ssbBack(F.pose(top), { contacts: F.contacts });
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bot.root[i] - v) * f)); s.pitch = r1(top.pitch + (bot.pitch - top.pitch) * f); s.arms = SB.arms; return F.pose(s); };
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), r50: at(0.5) };
poses.settle = at(0.99);
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [S7.ssbProp(SB.OFF)], contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', `${FRONT - BACK} cm between ankle centres, feet 18 cm apart sideways`); set('Step length', 'peak', 'Unchanged');
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'l'))}°`); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset');

const EQ = require('./families/equip');
const lp = { bar: { d: 1e9 }, minY: 1e9, hand: 0 };
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 300; i++) { const t = (i / 300) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const c = S7.ssbClear(W, SB.OFF); if (c.d < lp.bar.d) lp.bar = { d: r1(c.d), id: c.id, t: r1(t) }; lp.minY = Math.min(lp.minY, S7.ssbMinY(W, SB.OFF)); for (const [sd, sg] of [['r', 1], ['l', -1]]) lp.hand = Math.max(lp.hand, V.len(V.sub(EQ.gripPoint(W, sd, 'handle').p, S7.ssbGrip(W, SB.OFF, sg).p))); } }
const lim = S5.limits(ex);
console.log(`Safety Bar Split Squat: top ${JSON.stringify(top.root)} bottom ${JSON.stringify(bot.root)} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(SB.OFF)} armErr ${SB.armErr} loop ${JSON.stringify(lp)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (SB.armErr > 0.6 || lp.hand > 0.8) bad.push('hands off the handles');
if (lp.minY < 0 || lp.bar.d < -0.5) bad.push(`bar through the floor or the body ${JSON.stringify(lp.bar)}`);
if (Object.keys(lim).length) bad.push('joint limits');
{ const m = ex.checks.measure; if (rep.kneeR[1] < m.min || rep.kneeR[1] > m.max) bad.push(`peak knee ${rep.kneeR[1]} outside ${m.min}-${m.max}`); }
if (rep.slide > 0.05) bad.push('planted foot slides');
if (bad.length) { console.error(`FAIL safety-bar-split-squat: ${bad.join('; ')}`); process.exitCode = 1; }
