// EZ Bar-Up Down Twist: standing
// tall, feet a little wider than the hips (planted), overhand grip on the outer cambers of an EZ curl bar (44 cm between the
// grip points), straight arms holding the bar in front of the chest. The trunk turns about 40 degrees to the right while
// the straight arms lift the bar on a diagonal to above head height (about 130 degrees), returns to the middle at chest
// height, turns 40 degrees to the left while the bar sweeps down to about hip height (40 degrees), and returns to the
// middle. Arms solved on the cambers for each elevation (b8-40.js ezFront); the turn is spine rotation with the arm
// channels held, so the bar turns with the chest at a constant grip width. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-curls');
const H = require('./families/hips');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const FB = require('./families/b8-40');
const { G } = FB;
const meta = require('./meta/ez-bar-up-down-twist.json');
const GW = G.EZ.width, ROT = 40, A_MID = 80, A_UP = 130, A_DOWN = 40;
const bar = G.ezProp({ width: GW, grip: 'outer' });
const { contacts, base } = C.standing({}, { sc: { protract: 2, elevate: 0 } });
const arm = FB.ezFront(base, contacts, GW);
const poses = {}, errs = {};
const put = (name, a, rot) => { const q = arm(a); errs[name] = r1(q.__err); delete q.__err; delete q.__kink; poses[name] = FB.twist(q, rot); };
arm(15); arm(45);
put('mid', A_MID, 0);
for (const f of [0.33, 0.66, 1]) put(`u${Math.round(f * 100)}`, A_MID + (A_UP - A_MID) * f, -ROT * f);
arm(A_MID);
for (const f of [0.33, 0.66, 1]) put(`d${Math.round(f * 100)}`, A_MID + (A_DOWN - A_MID) * f, ROT * f);
FB.fillRot(poses);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const kf = [{ t: 0, pose: 'mid' }, { t: ph.setup[1], pose: 'mid' }];
const out = (pre, a, b) => { ['33', '66'].forEach((k, i) => kf.push({ t: FB.eased(a, b, (i + 1) / 3), pose: `${pre}${k}` })); kf.push({ t: b, pose: `${pre}100` }); };
const back = (pre, a, b) => { ['66', '33'].forEach((k, i) => kf.push({ t: FB.eased(a, b, (i + 1) / 3), pose: `${pre}${k}` })); kf.push({ t: b, pose: 'mid' }); };
out('u', ph.right[0], ph.right[1] - 0.2); kf.push({ t: ph.right[1], pose: 'u100' }); back('u', ph.back1[0], ph.back1[1]);
out('d', ph.left[0], ph.left[1] - 0.2); kf.push({ t: ph.left[1], pose: 'd100' }); back('d', ph.back2[0], ph.back2[1] - 0.1); kf.push({ t: D, pose: 'mid' });
const ex = H.module_(meta, contacts, poses, kf);
ex.props = [bar];
const sw = FB.ezSweep(ex, bar);
const Wm = L.fk(poses.mid, contacts), Wu = L.fk(poses.u100, contacts), Wd = L.fk(poses.d100, contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk rotation', 'setup', 'Facing forward'); set('Trunk rotation', 'peak', `${ROT}° to each side (spine rotation), hips and feet still`);
set('Bar path', 'setup', `Bar at chest height (${r1(G.ezAt(Wm).c[1])} cm), straight arms, ${GW} cm between the grip points`); set('Bar path', 'peak', `High on the right ${r1(G.ezAt(Wu).c[1])} cm, low on the left ${r1(G.ezAt(Wd).c[1])} cm; grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.right[1] - ph.right[0])} s up-right, ${r1(ph.back1[1] - ph.back1[0])} s back, ${r1(ph.left[1] - ph.left[0])} s down-left, ${r1(ph.back2[1] - ph.back2[0])} s back`);
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  errs ${JSON.stringify(errs)} trunk ${r1(pk)}\n  sweep ${JSON.stringify(sw)}`);
K.fail(meta.exercise.id, [[sw.width[1] - sw.width[0] <= 1.0, 'grip width varies'], [Math.max(...Object.values(errs)) <= 0.6, 'hands off the bar'], [sw.kink <= 4, 'hands off the cambers'], [sw.clear.d >= 0, `bar into the body ${JSON.stringify(sw.clear)}`], [sw.slide <= 0.05, 'feet slide'], [sw.floor >= -0.5, 'floor']]);
