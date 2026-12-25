// Cable Lying Alternating Bent Leg Jackknife (VERSION 3):
// lying face up on a mat with the feet toward a cable tower, an ankle strap on each ankle, both clipped to one low
// pulley past the feet; arms by the sides, palms down (planted hands). Both legs start long, hovering just off the mat
// against the cables. The right knee bends and draws in toward the chest while the head and shoulder blades curl up off the
// mat (a small jackknife: knee and chest come toward each other), then the right leg pushes back out long as the upper
// back lowers; then the left. The resting leg keeps hovering. Bilateral, alternating (left half mirrored from the right).
// Helpers: b6-19.js supineHands, core-a.js setLegs / scan, gear-g3attach.js strap probe, b7-28.js keyframes.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/core-a');
const S19 = require('./families/b6-19');
const K = require('./families/b7-28');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const F = require('./families/b8-06');
const ID = 'cable-lying-alternating-bent-leg-jackknife-version-3';
const meta = F.meta({
  id: ID, name: 'Cable Lying Alternating Bent Leg Jackknife (VERSION 3)', base: 'lying-alternate-knee-tuck', url: F.gv('videos', 24406, 'cable-lying-alternating-bent-leg-jackknife-version-3'),
  aliases: ['Cable alternating knee tuck crunch', 'Lying cable alternating jackknife', 'Ankle-strap alternating bent-leg jackknife'], difficulty: 'Intermediate',
  equipment: ['Cable machine (low pulley)', 'Ankle straps (both ankles)', 'Mat'],
  cues: ['Lie on the back with the feet toward the low pulley, a strap on each ankle; arms by the sides palms down, low back pressed down, both legs long and hovering against the cables.',
    'Breathe out, draw the right knee in toward the chest and curl the head and shoulder blades up to meet it; the left leg keeps hovering.',
    'Breathe in and push the right leg back out long against the cable as the upper back lowers.',
    'Breathe out, draw the left knee in and curl up to meet it.', 'Breathe in and push the left leg back out long as you lower.', 'Hover both legs; repeat.'],
  kin: [['Hip flexion', 'Tucked knee toward the chest, about 100-115 degrees (clinical opinion)'], ['Straight leg', 'Hovering a few centimetres off the mat (Andersson 1997)', ['andersson1997']], ['Trunk curl', 'Head and shoulder blades curl up off the mat, low back stays down (McGill 1998 on curl-ups)', ['mcgill1998']], ['Cable line', 'One low pulley past the feet, a strap on each ankle (standard setup)'], ['Tempo', 'About 1 s in, 1 s out, each side (clinical opinion)']],
  set: { 'exercise.safety.cautions': ['Check both straps are snug and the clip is closed before each set.', 'Lie far enough from the tower that the legs cannot be pulled into it.', 'Low-back discomfort: keep the low back pressed down and shorten the leg extension.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], 'exercise.safety.regressions': ['Lying alternate knee tuck without load.'], 'exercise.safety.progressions': ['Heavier stack.', 'Both knees together (cable jackknife).'], 'exercise.muscles.target': ['hip_flexors_r', 'hip_flexors_l', 'core'], 'exercise.muscles.synergist': ['obliques_r', 'obliques_l', 'quads_r', 'quads_l'] },
});
const { base, HC } = S19.supineHands({ abd: 14 });
const hover = C.setLegs(base, { heel: +(process.env.HOVER ?? 8), knee: 3, dorsi: -20 });
const h0 = hover.ch.hip_r, HIP = +(process.env.HIP ?? 108), KNEE = +(process.env.KNEE ?? 118), CURL = +(process.env.CURL ?? 1);
function tuck(f) { // right leg in and upper back curled: 0 = hovering long, 1 = knee in, shoulder blades up
  let q = clone(hover); const e = f * f * (3 - 2 * f);
  q.ch.hip_r = { flex: r1(h0.flex + (HIP - h0.flex) * f), abd: h0.abd, rot: 0 };
  q.ch.knee_r = { flex: r1(3 + (KNEE - 3) * Math.min(1, e * 1.2)) };
  q.ch.ankle_r = { dorsi: r1(-20 + 15 * f) };
  for (const [j, a] of [['spine_t12', 10], ['spine_t6', 12], ['neck_c7', 12], ['head_c1', 8]]) { const h = hover.ch[j] || {}; q.ch[j] = Object.assign(/^spine/.test(j) ? { rot: 0, flex: 0, latFlex: 0 } : { rot: 0, flex: 0 }, h, { flex: r1((h.flex || 0) + a * e * CURL) }); }
  return q;
}
const poses = { hover, r1: tuck(0.25), r2: tuck(0.55), r3: tuck(0.8), rTop: tuck(1) };
for (const n of ['r1', 'r2', 'r3', 'rTop']) poses[n.replace('r', 'l')] = K.mirrorPose(poses[n]);
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'hover'], ['setup', 1, 'hover'], ['tuckR', 0.3, 'r1'], ['tuckR', 0.6, 'r2'], ['tuckR', 0.82, 'r3'], ['tuckR', 1, 'rTop'], ['outR', 0.2, 'r3'], ['outR', 0.45, 'r2'], ['outR', 0.72, 'r1'], ['outR', 1, 'hover'],
  ['tuckL', 0.3, 'l1'], ['tuckL', 0.6, 'l2'], ['tuckL', 0.82, 'l3'], ['tuckL', 1, 'lTop'], ['outL', 0.2, 'l3'], ['outL', 0.45, 'l2'], ['outL', 0.72, 'l1'], ['outL', 1, 'hover']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const W0 = L.fk(hover, HC);
const pulley = [r1(W0.ankle_r.p[0] + 75), 14, 0];
const strapR = GA.ankleStrap([pulley[0], pulley[1], 3], { side: 'r', ring: [1, 0, 0], id: 'strap_r', schemaAttachment: 'ankle_strap' });
const strapL = GA.ankleStrap([pulley[0], pulley[1], -3], { side: 'l', ring: [1, 0, 0], id: 'strap_l', schemaAttachment: 'ankle_strap' });
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 62] }, EQ.cableTower(pulley, { offset: [12, 0], id: 'tower' }), strapR, strapL];
const PR = G.strapProbe(strapR), PL = G.strapProbe(strapL); let legMin = 1e9;
const rep = C.scan(ex, { probe: (W) => { PR.probe(W); PL.probe(W); legMin = Math.min(legMin, Math.min(...['foot_l', 'calf_l', 'shank_l', 'foot_r', 'calf_r', 'shank_r'].map((id) => H.bottomOf(W, id)))); return 0; } });
const Wt = L.fk(poses.rTop, HC), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(h0.flex)}° (legs hovering)`); set('Hip flexion', 'peak', `≈${Math.round(poses.rTop.ch.hip_r.flex)}° with the knee at ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Straight leg', 'setup', `Heels about ${r1(H.bottomOf(W0, 'foot_r'))} cm off the mat`); set('Straight leg', 'peak', `Lowest leg point ${r1(legMin)} cm over the loop`);
set('Trunk curl', 'setup', 'Head and back on the mat'); set('Trunk curl', 'peak', `Upper back curled ≈${Math.round(22 * CURL)}° (T12 + T6), neck ≈${Math.round(20 * CURL)}°`);
set('Cable line', 'setup', `Pulley ${pulley[1]} cm high, ${r1(pulley[0] - W0.ankle_r.p[0])} cm past the ankles`); set('Cable line', 'peak', `Cables clear the body by ${Math.min(PR.line.d, PL.line.d).toFixed(1)} cm or more`);
set('Tempo', 'setup', '0.6 s hover'); set('Tempo', 'peak', '1 s in, 1 s out, each side');
K.measureFit(ex, 'hipFlexion', 5);
C.guard(ID, rep, [legMin < 1.5 && `a leg touches the mat (${r1(legMin)} cm)`, Math.min(PR.line.d, PL.line.d) < 0.5 && 'cable through the body']);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, limits: rep.limits })} legMin ${r1(legMin)} lines ${PR.line.d.toFixed(1)} ${PL.line.d.toFixed(1)} measure ${JSON.stringify(ex.checks.measure)}`);
