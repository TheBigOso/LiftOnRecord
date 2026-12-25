// Shuffle Hops: in an athletic stance
// (feet hip width, knees and hips bent, chest up, hands up in front), make small quick two-foot hops sideways: two hops to
// the right, then two hops back to the left, landing softly on the balls of the feet and sinking into the knees each time.
// A conditioning drill for the legs. Bilateral. Lunge/single-leg family (lunge.js makeFamily via single.js): feet planted
// with leg contacts on the floor between hops; in each hop both legs go FK (contact weight 0) with the feet lifted and
// pointed while the body travels 30 cm sideways.
const L = require('./lib');
const { V, r1, clone } = L;
const F8 = require('./families/b8-63');
const { makeSingle, com } = require('./families/single');

const ID = 'shuffle-hops';
const HOP = 0.55, STEP = 30;
const ph = [['setup', 'Athletic stance', 0, 0.6, 'natural', 0.3, 'Feet hip width, knees and hips bent, chest up, hands up in front.']];
['R1', 'R2', 'L1', 'L2'].forEach((n, i) => ph.push([`hop${n}`, n[0] === 'R' ? 'Hop right' : 'Hop left', +(0.6 + i * HOP).toFixed(2), +(0.6 + (i + 1) * HOP).toFixed(2), 'exhale', 0.85, n[0] === 'R' ? 'Push off both feet and hop sideways to the right; land softly on the balls of the feet, knees bent.' : 'Hop back to the left the same way.']));
ph.push(['reset', 'Reset', +(0.6 + 4 * HOP).toFixed(2), +(0.6 + 4 * HOP + 0.5).toFixed(2), 'natural', 0.3, 'Settle in the athletic stance, then go again.']);
const meta = F8.spec({
  id: ID, name: 'Shuffle Hops', url: '', camera: 'front',
  aliases: ['Lateral shuffle hops', 'Side-to-side two-foot hops', 'Lateral bunny hops'], bodyPart: 'Hips', secondary: ['Thighs (quadriceps)', 'Calves'],
  equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Compound (repeated low two-foot lateral hops)', plane: 'Frontal', laterality: 'Bilateral, both directions',
  muscles: { target: ['quads*', 'calves*', 'glute_max*'], synergist: ['glute_med*', 'adductors*', 'hamstrings*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*'] },
  level: { quads: 0.6, calves: 0.65, glute_max: 0.5, glute_med: 0.5 },
  notes: { quads: 'Absorb each landing and push off again.', calves: 'Spring the body off the balls of the feet.', glute_max: 'Extends the hips for the push-off.', glute_med: 'Pushes the body sideways and controls the landing.', adductors: 'Control the sideways landing.', hamstrings: 'Help extend the hips.', core: 'Keeps the trunk steady.', obliques: 'Stop the trunk leaning with the hop.', spinal_extensors: 'Hold the chest up.' },
  breathing: ['Breathe out on each push-off, keep breathing rhythmically.', 'About 0.55 s per hop'],
  rx: ['3-4', '20-40 s', 'Quick, light hops', '2-3 times a week', 'Longer sets, farther hops, or over a line or low hurdle'],
  phases: ph,
  kin: [['Stance', 'Feet hip width, knees and hips bent (clinical opinion)'], ['Hop', 'Low (a few cm) and sideways (from the exercise name)'], ['Landing', 'Soft on the balls of the feet, knees bending to absorb (clinical opinion)'], ['Tempo', 'Quick, about 0.5 s per hop (clinical opinion)']],
  mistakes: [['Landing stiff-legged', 'Land on the balls of the feet and bend the knees.'], ['Knees caving in on the landing', 'Keep the knees over the toes.'], ['Hopping too high', 'Stay low and quick.'], ['Leaning the trunk sideways', 'Keep the chest up and level.']],
  sources: [], planted: [], measure: 'kneeFlexion',
  safety: { cautions: ['Ankle or knee pain on landing: step side to side instead of hopping.', 'Use a non-slip surface.'], regressions: ['Side steps (lateral shuffle) without hopping.'], progressions: ['Faster hops.', 'Hop over a line or a low hurdle.'] },
});
const F = makeSingle({ toe: 6, half: 12 });
const fl = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
// ready arms: elbows bent about 90 degrees, hands in front of the lower chest
function ready(p) {
  const W = L.fk(p), S = W.shoulder_r.p, t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), fwd = V.norm([t[1] > 0 ? 1 : 1, 0, 0]);
  const q = L.armToTarget(p, V.add(S, [24, -26, -6]), { flex: 92, wrist: { pron: 60, flex: 0, dev: 0 }, axial: 0, guess: [80, 40, 0] });
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  q.ch.sc_r = { protract: 6, elevate: 2 }; q.ch.sc_l = clone(q.ch.sc_r);
  return q;
}
const spec = (z, knee, pitch = -12) => F.rootY({ root: [2, 80, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: fl(0, z + 12), l: fl(0, z - 12) }, arms: ready }, knee);
const air = (z, lift, kneeAdd, from) => { const s = clone(from); s.root = [from.root[0], r1(from.root[1] + lift), z]; s.feet = { r: fl(0, z + 12, { lift: r1(lift + 3), w: 0, pitch: 18 }), l: fl(0, z - 12, { lift: r1(lift + 3), w: 0, pitch: 18 }) }; s.arms = ready; return s; };
const P = (s) => F.pose(s);
const poses = {}, keyframes = [];
const add = (t, n, s) => { if (s && !poses[n]) poses[n] = P(s); keyframes.push({ t: +t.toFixed(3), pose: n }); };
const ZS = [0, STEP, 2 * STEP, STEP, 0];
const ready0 = spec(0, 40);
add(0, 'z0', ready0); add(0.6 - 0.18, 'z0');
for (let i = 0; i < 4; i++) {
  const t0 = 0.6 + i * HOP, za = ZS[i], zb = ZS[i + 1], zm = (za + zb) / 2;
  add(t0 - 0.1, `load${za}`, spec(za, 52));                       // dip
  add(t0 + 0.06, `push${za}_${zb}`, Object.assign(spec(za, 22, -8), {}));  // drive up (feet still on the floor)
  const up = spec(za, 22, -8);
  add(t0 + 0.2, `fly${za}_${zb}`, air(zm, 7, 0, up));                // flight, half way
  add(t0 + 0.32, `pre${zb}`, air(zb, 3, 0, up));                    // feet reaching for the floor
  add(t0 + 0.42, `land${zb}`, spec(zb, 50));                          // soft landing
  if (i === 3) add(t0 + HOP + 0.15, 'z0b', spec(zb, 40));
}
add(meta.timeline.duration, 'z0');
// keep keyframe times increasing
keyframes.sort((a, b) => a.t - b.t);
for (let i = 1; i < keyframes.length; i++) if (keyframes[i].t <= keyframes[i - 1].t) keyframes[i].t = +(keyframes[i - 1].t + 0.01).toFixed(3);
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [], contacts: F.contacts, timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };
for (const p of Object.values(poses)) p.root.rot = Object.assign({ yaw: 0, roll: 0 }, p.root.rot);
require('./families/b6-14').wrapPoses(ex.poses);
const rep = F.report(ex);
let airMin = 1e9; for (const n of Object.keys(poses).filter((k) => /^fly|^pre/.test(k))) { const W = F.fk(poses[n]); airMin = Math.min(airMin, L.shapeMinY(W).y); }
const Wl = F.fk(poses.land30), Wf = F.fk(poses.fly0_30);
const set = F8.trySet(ex);
set('Stance', 'setup', `Feet 24 cm apart (ankles), knees ≈${Math.round(F.kneeOf(F.fk(poses.z0), 'r'))}°`); set('Stance', 'peak', 'Unchanged between hops');
set('Hop', 'setup', `${STEP} cm sideways per hop`); set('Hop', 'peak', `Feet ${r1(airMin)} cm or more off the floor in flight`);
set('Landing', 'setup', 'Balls of the feet first'); set('Landing', 'peak', `Knees ≈${Math.round(F.kneeOf(Wl, 'r'))}° at the landing`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', `${HOP} s per hop, two right then two left`);
F8.dashKin(ex);
require('./families/b6-14').fitMeasure(ex, 'kneeFlexion');
console.log(`Shuffle Hops: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} airMin ${r1(airMin)}`);
require('./families/b6-14').finishChecks(ex, ID, { slide: rep.slide, floor: rep.floor });
if (airMin < 1) { console.error('FAIL: feet do not leave the floor'); process.exitCode = 1; }
