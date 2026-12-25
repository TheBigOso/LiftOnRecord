// Batch 8, package b8-08 (cable work): small shared bits for the b8-08 authors. Builds on build/families/b7-06.js (K:
// meta writer, key / timeline / loop-check engine, cable props), b3-shoulders.js (F: standing, seated), b5-cablepull.js
// (B: pullKeys helpers) and equip.js (EQ), without changing any of them.
//  - REF: the package list (id -> [name, url]), so each author only names its id.
//  - meta(spec): K.writeMeta with name and url filled from REF and the usual cable defaults (rx, camera).
//  - curlKeys(base, contacts, opt): elbow-pinned curl keys (upper arm channels held, elbow flexion swept, palm turning
//    with the forearm), right arm set directly and mirrored when opt.mirror.
//  - run(id, ex, opt): K.check plus a one-line summary.
const L = require('../lib');
const { V, r1, clone } = L;
const K = require('./b7-06');

const REF = {
  'cable-standing-close-grip-row': ['Cable Standing Close Grip Row', ''],
  'cable-rope-crossover-seated-row': ['Cable Rope Crossover Seated Row', ''],
  'cable-tuck-reverse-crunch': ['Cable Tuck Reverse Crunch', ''],
  'cable-standing-inner-curl': ['Cable Standing Inner Curl', ''],
  'cable-prone-single-leg-curl-version-3': ['Cable Prone Single Leg Curl (VERSION 3)', ''],
  'cable-lying-curl': ['Cable Lying Curl', ''],
  'cable-overhead-curl': ['Cable Overhead Curl', ''],
  'cable-seated-overhead-curl': ['Cable Seated Overhead Curl', ''],
  'cable-squatting-curl': ['Cable Squatting Curl', ''],
  'cable-standing-supinated-face-pull-with-rope': ['Cable Standing Supinated Face Pull (with rope)', ''],
  'cable-judo-flip': ['Cable Judo Flip', ''],
  'cable-triceps-pushdown-on-floor': ['Cable Triceps Pushdown on Floor', ''],
  'cable-forward-raise': ['Cable Forward Raise', ''],
  'cable-seated-front-press': ['Cable Seated Front Press', ''],
  'cable-front-shoulder-raise': ['Cable Front Shoulder Raise', ''],
  'cable-lateral-pulldown-with-mag-grip': ['Cable Lateral Pulldown with Mag Grip', ''],
  'cable-reverse-grip-pushdown': ['Cable Reverse grip Pushdown', ''],
  'cable-jack-hammer-pushdown': ['Cable Jack Hammer Pushdown', ''],
  'cable-seated-horizontal-shrug': ['Cable Seated Horizontal Shrug', ''],
  'cable-lying-incline-single-leg-kickback': ['Cable Lying Incline Single Leg Kickback', ''],
  'cable-kneeling-pull-through': ['Cable Kneeling Pull Through', ''],
  'cable-kneeling-woodchop-version-3': ['Cable Kneeling Woodchop (VERSION 3)', ''],
  'cable-leaning-lateral-raise': ['Cable Leaning Lateral Raise', ''],
  'cable-twisting-overhead-press': ['Cable Twisting Overhead Press', ''],
};

function meta(spec) {
  const [name, url] = REF[spec.id];
  return K.writeMeta(Object.assign({ name, url, difficulty: 'Beginner' }, spec, { rx: spec.rx || ['2-4', '10-15', '2-0.4-2-0.5 (lift-pause-lower-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'] }));
}

// Curl palm: perpendicular to the forearm in the arm's swing plane. dirUA: unit upper-arm direction (shoulder to elbow);
// fwd: unit direction the forearm swings toward as the elbow bends (perpendicular to dirUA); flex in degrees.
// The palm faces the swing direction (supinated curl): forearm dir = cos(f) dirUA + sin(f) fwd; palm = -sin(f) dirUA + cos(f) fwd.
const curlPalm = (dirUA, fwd, flex) => { const a = flex * Math.PI / 180; return V.add(V.scale(dirUA, -Math.sin(a)), V.scale(fwd, Math.cos(a))); };

// Two-arm pushdown keys (author-cable-pushdown.js method): elbow at the side uaFwd degrees forward of the trunk line, the
// upper arm from one free solve at mid range then held (the elbows do not move), one key per elbow flexion in `flexes`
// (array, start .. peak). grip: 'over' (palms down at 90 degrees, bar along Z), 'under' (palms up, bar along Z),
// 'neutral' (palms facing, no handle axis: rope or V-handle). gz: grip z, a number or a function of the elbow flexion
// (rope hands may spread). Returns { keys (both arms, mirrored), err, mid }.
const C = require('./eq-cable');
function pushdownKeys(base, contacts, { uaFwd = 12, gz = 18, grip = 'over', flexes, axial = null }) {
  const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
  const tr = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), lean = Math.atan2(tr[0], tr[1]);
  const a = uaFwd * Math.PI / 180 - lean, E = V.add(S, V.scale([Math.sin(a), -Math.cos(a), 0], L.UA));
  const down = (flex) => { const b = a + flex * Math.PI / 180; return [-Math.cos(b), -Math.sin(b), 0]; };
  const palmAt = grip === 'over' ? down : grip === 'under' ? (f) => down(f).map((v) => -v) : () => [0, 0, -1];
  const ax0 = grip === 'over' ? -60 : grip === 'under' ? 20 : -20, AX = axial ?? ax0, pron0 = grip === 'over' ? 165 : grip === 'under' ? 0 : 90;
  const sp = (flex) => (grip === 'neutral' ? {} : { axis: [0, 0, 1] });
  const GZ = typeof gz === 'function' ? gz : () => gz;
  const mid = C.armR(base, contacts, { flex: 45, elbow: E, gripZ: GZ(45), ...sp(), palm: palmAt(45), guess: { plane: 60, elev: 6, axial: AX, pron: pron0, flex: 45 }, axialRef: AX, wAxial: 0.3, wDev: 0.03 });
  const keys = [], err = [];
  let g = C.guessOf(mid);
  for (const flex of flexes) {
    const p = C.armR(base, contacts, { flex, lockUA: true, gripZ: GZ(flex), ...sp(), palm: palmAt(flex), guess: { ...g, flex }, axialRef: AX, wAxial: 0.05, wDev: 0.03 });
    err.push(p.__err.grip); g = C.guessOf(p); keys.push(K.strip(C.mirrorArm(p)));
  }
  return { keys, err, mid: mid.__err, E };
}

// Two-hand cable bar curl keys (author-cable-biceps-curl-with-arm-blaster.js method on b5-cablearms curlKeys): elbows
// pinned uaFwd degrees forward of the trunk line, grip z = gz, the bottom found as the lowest elbow angle at which the
// bar (2 half long) clears the body by `margin`, then n keys from the bottom to `top` flexion. Returns { keys, bottom, err }.
function barCurlKeys(base, contacts, { uaFwd = 0, gz = 19, half = 25, pitch = 0, top = 134, margin = 1, n = 7, minFlex = 0, maxFlex = 60, guess = null }) {
  const CA = require('./b5-cablearms');
  const solve = (flexes) => { const r = CA.curlKeys(base, contacts, { uaFwd, gz, flexes, pitch, guess }); for (const k in r.poses) C.mirrorArm(r.poses[k]); return r; };
  let lo = minFlex, hi = maxFlex;
  if (CA.barClear(L.fk(solve({ b: lo }).poses.b, contacts), { half }).d > margin) hi = lo;
  else for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2, r = solve({ b: m }); if (CA.barClear(L.fk(r.poses.b, contacts), { half }).d > margin) hi = m; else lo = m; }
  const bottom = Math.ceil(hi), fl = {};
  for (let i = 0; i <= n; i++) fl[`k${i}`] = bottom + (top - bottom) * (i / n);
  const r = solve(fl);
  return { keys: Object.keys(fl).map((k) => K.strip(r.poses[k])), bottom, err: r.err, elbow: r.elbow };
}

const deg = K.deg;
function run(id, name, ex, opt) { const rep = K.check(id, ex, opt); return rep; }

module.exports = { REF, meta, curlPalm, deg, run, pushdownKeys, barCurlKeys };
