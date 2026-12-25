// Barbell Split Jerk:
// bar on the front of the shoulders (overhand, 58 cm between the handle centres), feet hip width. Short upright
// dip, explosive drive onto the balls of the feet that launches the bar, then the feet split (right foot forward flat,
// left foot back on its ball) while the arms punch the bar to lockout overhead; hold the split with the bar locked over
// the back of the neck, recover (front foot steps back, back foot steps up) to stand with the bar overhead, then lower it
// to the shoulders. The feet leave the floor briefly in the drive. Body keys (split stance, flight, recovery steps) from
// author-dumbbell-split-jerk.js; both arms solved onto the bar at every key on one continuous branch with the b6-02.js
// oly() kit (rack, mid-press and overhead arm specs, as in author-barbell-clean-and-jerk.js). Authored right foot forward.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const M8 = require('./families/b8-15');
const ID = 'barbell-split-jerk';
const meta = M8.derive({
  id: ID, base: 'dumbbell-split-jerk', name: 'Barbell Split Jerk', url: M8.gv(11628, ID),
  aliases: ['Split jerk', 'Jerk (split catch)', 'Barbell lunge jerk'], equipment: ['Barbell'], difficulty: 'Advanced',
  phaseLabels: ['Bar in the front rack', null, null, null, null, null, null, null],
  cues: ['Bar on the front of the shoulders, hands just outside them, elbows a little in front of the bar, feet hip width.', 'Dip straight down a few inches, knees forward, trunk vertical, heels down.', 'Drive up hard through the whole foot, then split: front foot forward, back foot back, and punch yourself under the bar.', 'Land in the split with the arms locked: front shin near vertical, back knee soft, back heel up, bar over the back of the neck.', 'Hold the lockout, bar over the shoulders and hips.', 'Step the front foot back a third, then the back foot up, arms still locked.', 'Stand tall with the bar overhead.', 'Lower the bar under control to the shoulders, softening the knees.'],
  mistakes: [['Leaning forward in the dip', 'Dip straight down with the weight over the whole foot.'], ['Pressing the bar out instead of driving under it', 'Finish the drive, then punch under fast; the arms lock as the feet land.'], ['Short split with the feet in line', 'Front foot a full step forward, back foot back, feet hip width apart sideways.'], ['Soft elbows in the catch', 'Lock the elbows hard and push up into the bar.']],
  kin: { Lockout: { norm: 'Arms straight overhead, bar over the back of the neck and between the feet (clinical opinion)' } },
  safety: { cautions: ['Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Learn the jerk with a dowel or empty bar under coaching; use bumper plates and a clear platform.', 'Shoulder pain overhead or limited overhead mobility: use the push press or a landmine press instead.', 'If a lockout fails, push the bar forward and step back out from under it.'], modify: ['Balance or knee issues: power jerk or push press (feet stay planted).', 'Shorter split if the back knee or hip complains.'], regressions: ['Push press.', 'Dumbbell split jerk.', 'Split-stance hold with the bar overhead.'], progressions: ['Heavier bar.', 'Clean and split jerk.', 'Jerk from behind the neck.'] },
  replace: [[/dumbbells/g, 'bar'], [/dumbbell load/g, 'barbell load'], [/Dumbbells/g, 'Bar']],
});
const O = W6.oly({ GW: +(process.env.GW ?? 58), env: process.env, toe: 6, half: 11 });
const { F, sc, ARM, K, poses, errs, seq, P } = O;
const T = M8.T_(meta), D = meta.timeline.duration;
const FX = +(process.env.FX ?? 34), BX = +(process.env.BX ?? -50), SP = +(process.env.SP ?? -8);
const flat = (x = 0, o = {}) => Object.assign({ c: 'flat', x }, o);
const ball = (x, o = {}) => Object.assign({ c: 'ball', x }, o);
const roll = (pitch) => ({ c: 'roll', pitch, ballX: F.BALL_X });
const Bd = {
  rack: { feet: { r: flat(), l: flat() }, knee: 5, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
  dip: { feet: { r: flat(), l: flat() }, knee: 24, pitch: -1, sc: sc(4, 8), neck: [0, 0] },
  drive: { feet: { r: roll(20), l: roll(20) }, knee: 5, pitch: 1, sc: sc(2, 14), neck: [-8, -10] },
  split: { feet: { r: flat(FX), l: ball(BX) }, knee: 58, pitch: SP, sc: sc(0, 24), neck: [-2, -2] },
  settle: { feet: { r: flat(FX), l: ball(BX) }, knee: 62, pitch: SP, sc: sc(0, 24), neck: [-2, -2] },
  rec1a: { feet: { r: flat(FX * 0.5, { lift: 5, w: 0 }), l: ball(BX) }, knee: 22, side: 'l', pitch: 0, x: r1(BX * 0.45), sc: sc(0, 24), neck: [-2, -2] },
  rec1: { feet: { r: flat(0), l: ball(BX) }, knee: 28, pitch: 0, x: r1(BX * 0.3), sc: sc(0, 24), neck: [-2, -2] },
  rec2u: { feet: { r: flat(0), l: ball(BX + 3, { lift: 3, w: 0 }) }, knee: 18, pitch: 0, x: r1(BX * 0.18), sc: sc(0, 24), neck: [-2, -2] },
  rec2a: { feet: { r: flat(0), l: flat(BX * 0.5, { lift: 6, w: 0 }) }, knee: 8, pitch: 0, x: -2, sc: sc(0, 24), neck: [-2, -2] },
  top: { feet: { r: flat(), l: flat() }, knee: 5, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
  lr1: { feet: { r: flat(), l: flat() }, knee: 10, pitch: 0, sc: sc(2, 14), neck: [-8, -10] },
  rack2: { feet: { r: flat(), l: flat() }, knee: 12, pitch: -1, sc: sc(4, 8), neck: [0, 0] },
};
const KBK = +(process.env.KB ?? 45);
for (const [n, kf] of [['split', 0], ['settle', 4]]) {
  const c = Bd[n], cost = (x, y) => { const W = L.fk(F.build({ root: [x, y, 0], pitch: c.pitch, spine: { l5: 0, t12: 0, t6: 0 }, feet: c.feet }), F.contacts); return (P.kneeOf(W, 'r') - c.knee) ** 2 + (P.kneeOf(W, 'l') - KBK - kf * 0.6) ** 2; };
  let best = { c: 1e9 };
  for (let x = -25; x <= 15; x += 1) for (let y = 60; y <= 95; y += 0.5) { const v = cost(x, y); if (v < best.c) best = { c: v, x, y }; }
  Object.assign(c, { x: best.x, rootY: best.y });
}
const pDrive = P.body(F, clone(Bd.drive));
Bd.fly = { feet: { r: flat(FX * 0.5, { lift: 5, w: 0 }), l: flat(BX * 0.5, { lift: 9, w: 0 }) }, rootY: r1(pDrive.root.pos[1] - 7), x: r1(Bd.split.x * 0.5), pitch: 0, sc: sc(1, 18), neck: [-6, -8] };
Bd.land = { feet: { r: flat(FX, { lift: 1.5, w: 0 }), l: ball(BX, { lift: 2, w: 0 }) }, rootY: r1(Bd.split.rootY + 3), x: Bd.split.x, pitch: SP, sc: sc(0, 22), neck: [-3, -3] };
// in-between keys: the kit lerps body configs with P.lerpCfg, which rebuilds the body from the knee angle; for keys given
// by root height (fly, land, split, settle) lerp the root height too (this process only)
{ const base = P.lerpCfg, rootY = (c) => (c.rootY != null ? c.rootY : P.body(F, clone(c)).root.pos[1]);
  // a foot that is free (weight 0) at either end stays free in between, lifted, so no planted foot is dragged
  const lift0 = (ft) => ft.lift ?? (ft.c === 'roll' ? 3 : 0);
  P.lerpCfg = (A, B2, f) => {
    const o = base(A, B2, f), lr = (a, b) => r1(a + (b - a) * f);
    if (A.rootY != null || B2.rootY != null) { o.rootY = lr(rootY(A), rootY(B2)); o.x = lr(A.__x ?? A.x ?? 0, B2.__x ?? B2.x ?? 0); }
    for (const sd of ['r', 'l']) { const fa = A.feet[sd], fb = B2.feet[sd]; if (fa.w === 0 || fb.w === 0) o.feet[sd] = { c: fa.c === 'ball' || fb.c === 'ball' ? 'ball' : 'flat', x: lr(fa.x ?? 0, fb.x ?? 0), lift: Math.max(1.5, lr(lift0(fa), lift0(fb))), w: 0 }; }
    return o;
  }; }
let k = O.addK('rack', O.solve(Bd.rack, ARM.rack, false));
O.state.guess = k.guess.slice(); k = O.addK('rack', O.solve(Bd.rack, ARM.rack, true));
k = O.link(k, 'dip', Bd.dip, ARM.rack, 3, T.dip[0], T.dip[1]);
k = O.link(k, 'drive', Bd.drive, ARM.pmid, [0.2, 0.4, 0.6, 0.8], T.drive[0], T.drive[0] + 0.16, true);
k = O.link(k, 'fly', Bd.fly, ARM.pmid, [0.25, 0.5, 0.75], T.drive[0] + 0.16, T.drive[0] + 0.26);
k = O.link(k, 'land', Bd.land, ARM.ptop, [0.25, 0.5, 0.75], T.drive[0] + 0.26, T.drive[1] - 0.06);
k = O.link(k, 'split', Bd.split, ARM.ptop, [0.5], T.drive[1] - 0.06, T.drive[1]);
k = O.link(k, 'settle', Bd.settle, ARM.ptop, [0.5], T.catch[0], T.catch[1]);
const up = seq.slice(); seq.length = 0;
k = O.link(k, 'rec1a', Bd.rec1a, ARM.ptop, [0.5], T.recover[0], T.recover[0] + 0.25);
k = O.link(k, 'rec1', Bd.rec1, ARM.ptop, 1, T.recover[0] + 0.25, T.recover[0] + 0.5);
k = O.link(k, 'rec2u', Bd.rec2u, ARM.ptop, 0, T.recover[0] + 0.5, T.recover[0] + 0.6);
k = O.link(k, 'rec2a', Bd.rec2a, ARM.ptop, 0, T.recover[0] + 0.6, T.recover[0] + 0.77);
k = O.link(k, 'top', Bd.top, ARM.ptop, 1, T.recover[0] + 0.77, T.recover[1]);
const rec = seq.slice(); seq.length = 0;
const tL = T.lower[0];
k = O.link(K.top, 'lr1', Bd.lr1, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.72, 0.84, 0.93], tL, tL + 0.45, true);
k = O.link(k, 'rack2', Bd.rack2, ARM.rack, [0.07, 0.15, 0.25, 0.37, 0.5, 0.63, 0.76, 0.88], tL + 0.45, tL + 0.95);
k = O.link(k, 'rackE', Bd.rack, ARM.rack, 2, tL + 0.95, T.lower[1]);
const down = seq.slice();
const keyframes = [{ t: 0, pose: 'rackE' }, { t: T.setup[1], pose: 'rackE' }];
for (const x of up) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: T.hold[1], pose: 'settle' });
for (const x of rec) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: T.lockout[1], pose: 'top' });
for (const x of down) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: D, pose: 'rackE' });
delete poses.rack;
for (const kf of keyframes) if (kf.pose === 'rack') kf.pose = 'rackE';
{ const used = new Set(keyframes.map((k) => k.pose)); for (const n of Object.keys(poses)) if (!used.has(n)) delete poses[n]; }
// forearm rotation: the solves keep one continuous branch, which can sit a whole turn up; shift every pose by the same
// whole turns so the channel lies in the schema range (as in author-push-press.js)
{ const all = Object.values(poses).flatMap((p) => ['wrist_r', 'wrist_l'].map((j) => p.ch[j].pron)), turns = Math.round((Math.min(...all) + Math.max(...all)) / 2 / 360);
  if (turns) for (const p of Object.values(poses)) for (const j of ['wrist_r', 'wrist_l']) p.ch[j].pron = r1(p.ch[j].pron - 360 * turns); }
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const SKIP = /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_/;
const sw = BB.sweep(ex, { skip: SKIP, probe: M8.headProbe }, 1000);
const rest = BB.sweep(ex, {}, 300);
const lr = F.report(ex), jump = P.jumps(ex);
M8.fit(ex, 'kneeFlexion', 4);
const Wn = (n) => L.fk(poses[n], F.contacts), Wd = Wn('dip'), Ws = Wn('settle'), Wt = Wn('top');
const set = H.setKin(ex);
set('Dip', 'setup', 'Bar on the shoulders, knees soft'); set('Dip', 'peak', `≈${Math.round(P.kneeOf(Wd, 'r'))}° at the bottom of the dip, trunk upright (≈${Math.round(P.trunkLean(Wd))}°)`);
set('Split', 'setup', `Front foot ${FX} cm forward, back foot ${-BX} cm back (ankle positions), back heel up`);
set('Split', 'peak', `Front knee ≈${Math.round(P.kneeOf(Ws, 'r'))}° flexion (≈${180 - Math.round(P.kneeOf(Ws, 'r'))}° included), back knee ≈${Math.round(P.kneeOf(Ws, 'l'))}° (≈${180 - Math.round(P.kneeOf(Ws, 'l'))}° included)`);
set('Lockout', 'setup', `Bar on the shoulders, ${O.GW} cm overhand grip`); set('Lockout', 'peak', `Elbows ≈${Math.round(B.elbowOf(Wt, 'r'))}° overhead; grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Tempo', 'setup', `${r1(T.dip[1] - T.dip[0])} s dip`); set('Tempo', 'peak', `${r1(T.drive[1] - T.drive[0])} s drive and split, ${r1(T.hold[1] - T.catch[0])} s catch and hold, ${r1(T.recover[1] - T.recover[0])} s recovery, ${r1(T.lower[1] - T.lower[0])} s back to the shoulders`);
const maxErr = Math.max(...Object.values(errs));
console.log(`Barbell Split Jerk: wrote ${L.write(ex)}\n  maxErr ${maxErr} at ${Object.entries(errs).sort((a, b) => b[1] - a[1])[0]}\n  sweep ${JSON.stringify(sw)}\n  rest ${rest.barBody} legs ${JSON.stringify(lr)} jump ${JSON.stringify(jump)} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
// the fly -> land switch (bent mid-press arm to the overhead branch) moves the hands by up to about 1.6 cm for a few ms
// between keys (as the ext -> pull switch in author-barbell-clean-and-jerk.js); verify samples 57.6-58.3 cm
if (sw.widthRange > 2.0 || maxErr > 0.6) bad.push('grip width');
if (sw.barFloor < -0.1 || sw.barBody < -0.3 || rest.barBody < -2 || sw.head < 0) bad.push('bar through the body');
if (lr.slide > 0.05 || sw.slide > 0.05) bad.push('feet slide');
M8.fail(ID, bad);
