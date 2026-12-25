// Forward to Side to Rear Lunge:
// the three-direction lunge on one leg, hands on the hips. The right foot steps forward into a forward lunge (left heel
// rolling up onto the ball) and pushes back to standing; then steps out to the side into a side lunge (left leg straight,
// both heels down) and pushes back; then steps straight back into a reverse lunge (left knee bent over the left foot,
// right on its ball) and steps back in. Authored on the right leg (the player mirrors). One lunge-family engine
// (lunge.js makeFamily, toe-out 6) for all three, with the keys of author-forward-lunge.js, author-side-lunge.js and
// author-bodyweight-rear-lunge.js (the rear lunge mirrored so the right foot steps back), retimed into one loop.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const meta = require('./meta/forward-to-side-to-rear-lunge.json');

const F = makeFamily({ toe: 6, half: 9 });
const P = (s) => F.pose(Object.assign(clone(s), { arms: F.handsOnHips }));
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const poses = { stand: P(stand) }, keyframes = [{ t: 0, pose: 'stand' }];
const seg = (pfx, P0, K, t0, s0) => { for (const [n, p] of Object.entries(P0)) poses[`${pfx}${n}`] = p; for (const k of K) if (k.t > s0 - 1e-6) keyframes.push({ t: +(t0 + k.t - s0).toFixed(3), pose: k.pose === 'stand' || k.pose === 'land' ? 'stand' : `${pfx}${k.pose}` }); };

/* forward lunge (author-forward-lunge.js) */
{
  const STEP = 80, BACK = r1(BALL_SHIFT);
  const S = F.split('r', STEP, BACK, { backKneeY: 14 });
  const onLeft = (rf, x, knee, pitch = -4, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
  const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
  const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
  const SP = { reach: onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -6), heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
    unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6), rollDown: onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -8) };
  const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
  const PP = { lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)), reach: P(SP.reach), up16: roll(SP.reach, SP.heel, 0.25, 16, 59, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 66, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 73, 1.6),
    heel: P(SP.heel), top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)), unload: P(SP.unload),
    dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 74, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 70, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 66, 4.3),
    rollDown: P(SP.rollDown), swingBack: P(onLeft({ c: 'flat', x: 36, lift: 7, w: 0 }, 6, 12, -6)), preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)) };
  const K = [[0.8, 'stand'], [1.0, 'lift'], [1.2, 'reach'], [1.265, 'up16'], [1.33, 'up32'], [1.395, 'up48'], [1.46, 'heel'], [1.6, 'top'], [1.95, 'd33'], [2.3, 'd66'], [2.6, 'bottom'], [2.75, 'settle'], [2.9, 'bottom'], [3.3, 'r50'], [3.65, 'top'],
    [3.8, 'unload'], [3.85, 'dn48'], [3.9, 'dn32'], [3.95, 'dn16'], [4.0, 'rollDown'], [4.15, 'swingBack'], [4.35, 'preLand'], [4.5, 'land']].map(([t, pose]) => ({ t, pose }));
  seg('f_', PP, K, 0.6, 0.8);
}
/* side lunge (author-side-lunge.js, arms on the hips) */
{
  const OUT = 66, flat = (x, z, extra = {}) => Object.assign({ c: 'flat', x, z }, extra);
  const wide = { r: flat(0, OUT), l: flat(0, -9) };
  const onLeft = (rf, z, knee, pitch = -3) => F.rootY({ root: [0, 85, z], pitch, spine: { l5: 0, t12: 0, t6: 0 }, feet: { l: flat(0, -9), r: rf } }, knee, 'l');
  const wideTop = F.rootY({ root: [-2, 85, r1((OUT - 9) / 2)], pitch: -4, spine: { l5: 0, t12: 0, t6: 0 }, feet: wide }, 11, 'r');
  const BOTTOM_X = -30, KN = +(process.env.KN || 70);
  const depth = (f) => {
    const x = r1(wideTop.root[0] + (BOTTOM_X - wideTop.root[0]) * f), pitch = r1(-4 - 30 * f), spine = { l5: r1(-2 * f), t12: 0, t6: r1(2 * f) };
    const at = (z) => F.rootY({ root: [x, 84, z], pitch, spine, feet: wide }, 10, 'l');
    let lo = wideTop.root[2], hi = OUT, best = null;
    for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2, sp = at(z); best = sp; if (F.kneeOf(F.fk(F.build(sp)), 'r') < 8 + KN * f) lo = z; else hi = z; }
    best.root[2] = r1(best.root[2]); return best;
  };
  const bottom = depth(1);
  const PP = { lift: P(onLeft(flat(0, 22, { lift: 6, w: 0 }), -1.5, 8)), swingOut: P(onLeft(flat(0, 50, { lift: 6, w: 0 }), 4, 10)),
    preLand: P(Object.assign(clone(wideTop), { root: [wideTop.root[0], wideTop.root[1], r1(wideTop.root[2] * 0.6)], feet: { l: flat(0, -9), r: flat(0, OUT, { lift: 0.8, w: 0 }) } })),
    wide: P(wideTop), d15: P(depth(0.15)), r20: P(depth(0.2)), d33: P(depth(0.33)), d66: P(depth(0.66)), bottom: P(bottom), settle: P(Object.assign(clone(bottom), { root: [bottom.root[0], r1(bottom.root[1] - 0.3), bottom.root[2]] })), r50: P(depth(0.5)),
    unload: P(Object.assign(clone(wideTop), { root: [wideTop.root[0], wideTop.root[1], r1(wideTop.root[2] * 0.5)], feet: { l: flat(0, -9), r: flat(0, OUT - 3, { lift: 2, w: 0 }) } })),
    swingIn: P(onLeft(flat(0, 34, { lift: 6, w: 0 }), 1, 10)), preLand2: P(onLeft(flat(0, 9, { lift: 0.8, w: 0 }), -1, 6)) };
  const K = [[0.8, 'stand'], [0.95, 'lift'], [1.12, 'swingOut'], [1.28, 'preLand'], [1.4, 'wide'], [1.62, 'd15'], [1.85, 'd33'], [2.2, 'd66'], [2.6, 'bottom'], [2.75, 'settle'], [2.9, 'bottom'], [3.3, 'r50'], [3.55, 'r20'], [3.75, 'wide'],
    [3.9, 'unload'], [4.08, 'swingIn'], [4.25, 'preLand2'], [4.4, 'land']].map(([t, pose]) => ({ t, pose }));
  seg('s_', PP, K, 4.4, 0.8);
}
/* reverse lunge (author-bodyweight-rear-lunge.js mirrored: the right foot steps back, the left stays planted) */
{
  const BACK = -80;
  const S = F.split('l', 0, BACK);
  const swing = (rf, x, knee, z = -1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
  const PP = { lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)), reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, -1, -10)),
    touch: P(Object.assign(clone(S.top), { feet: { l: { c: 'flat', x: 0 }, r: { c: 'ball', x: BACK, w: 0 } } })),
    top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
    unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { l: { c: 'flat', x: 0 }, r: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
    swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, -1.5, -8)), preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)) };
  const K = [[0.8, 'stand'], [1.0, 'lift'], [1.25, 'reach'], [1.45, 'touch'], [1.6, 'top'], [1.95, 'd33'], [2.3, 'd66'], [2.6, 'bottom'], [2.75, 'settle'], [2.9, 'bottom'], [3.3, 'r50'], [3.65, 'top'],
    [3.85, 'unload'], [4.1, 'swingIn'], [4.35, 'preLand'], [4.5, 'land']].map(([t, pose]) => ({ t, pose }));
  seg('r_', PP, K, 8.2, 0.8);
}
keyframes.push({ t: meta.timeline.duration, pose: 'stand' });
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
for (let i = 1; i < keyframes.length; i++) if (keyframes[i].t <= keyframes[i - 1].t) throw new Error(`keyframe order at ${i}: ${JSON.stringify(keyframes.slice(i - 1, i + 1))}`);
const rep = F.report(ex), Wf = F.fk(poses.f_bottom), Ws = F.fk(poses.s_bottom), Wr = F.fk(poses.r_bottom), W0 = F.fk(poses.stand);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (!k) throw new Error(p); k[f] = v; };
set('Forward lunge', 'setup', 'Feet together (hip width)'); set('Forward lunge', 'peak', `80 cm step forward; front knee ≈${Math.round(F.kneeOf(Wf, 'r'))}°, back knee ≈${Math.round(F.kneeOf(Wf, 'l'))}°`);
set('Side lunge', 'setup', 'Feet together'); set('Side lunge', 'peak', `75 cm between ankle centres; stepping knee ≈${Math.round(F.kneeOf(Ws, 'r'))}°, other leg ≈${Math.round(F.kneeOf(Ws, 'l'))}°`);
set('Rear lunge', 'setup', 'Feet together'); set('Rear lunge', 'peak', `80 cm step back; front (left) knee ≈${Math.round(F.kneeOf(Wr, 'l'))}°, back knee ≈${Math.round(F.kneeOf(Wr, 'r'))}°`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(W0))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wf))}° forward, ≈${Math.round(F.trunkLean(Ws))}° side, ≈${Math.round(F.trunkLean(Wr))}° rear`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', 'Each lunge: step 0.8 s, 1 s down, 0.3 s pause, 0.75 s up, step back about 0.85 s');

const pk = Math.max(F.kneeOf(Wf, 'r'), F.kneeOf(Ws, 'r'), F.kneeOf(Wr, 'l'));
require('./families/b6-14').fitMeasure(ex, 'kneeFlexion', 4);
require('./families/b6-14').wrapPoses(poses);
console.log(`Forward to Side to Rear Lunge: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} pk ${r1(pk)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
require('./families/b6-14').finishChecks(ex, 'forward-to-side-to-rear-lunge', null);
