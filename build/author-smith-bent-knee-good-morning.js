// Smith Bent Knee Good morning: standing under
// the Smith bar with the bar on the upper traps (high-bar position, 80 cm overhand grip, elbows down), feet about hip
// width. Unlock the knees to about 35 degrees, then push the hips back and tip the trunk forward with a flat back until it
// is about 30 degrees above level; drive the hips forward to stand tall. The hinge is the balanced barbell hinge of
// b3-back.js for the standing pose (as in author-safety-bar-good-morning.js) with the bar on the back (b5-bbsquat backBar);
// each deeper key keeps the bar on the vertical rail line through the standing bar position (root x solved per key, the
// hips travelling back), then gear-g3lower.js smithify (mode 'root', vertical rails) fits the Smith prop. Both feet planted. Bilateral. Family b8-01.js.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H4 = require('./families/b4-hinges');
const H = require('./families/hips');
const M = require('./families/b6-14');
const BB = require('./families/barbell');
const SQ = require('./families/b5-bbsquat');
const X = require('./families/b8-01');
const ID = 'smith-bent-knee-good-morning';
const meta = X.meta({
  id: ID, name: 'Smith Bent Knee Good morning', base: 'safety-bar-good-morning',
  url: '',
  aliases: ['Smith machine bent-knee good morning', 'Smith good morning (knees bent)', 'Smith seated-hip good morning'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'camera.default': 'threeQuarter', 'camera.presets.threeQuarter': { yaw: 50, pitch: 14, label: '3/4' },
    'exercise.safety.cautions': ['Set the safety stops a little below the bottom bar height before the first rep.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'Low-back pain: shorten the range and use a lighter bar; keep the back flat.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Step under the Smith bar, bar on the upper traps, hands just outside the shoulders, feet hip width; turn the bar off the pegs and unlock the knees.', 'Breathe in, bend the knees to about 30-40 degrees and push the hips back, tipping the trunk forward with a flat back.', 'Stop with the trunk about 30 degrees above level or where the back starts to round.', 'Breathe out and drive the hips forward to stand tall.', 'Stand tall, re-brace and repeat; after the set turn the bar back onto the pegs.'],
  mistakes: [['Rounding the back', 'Keep the chest proud and stop the range where the back stays flat.'], ['Squatting instead of hinging', 'Set the knee bend early, then move the hips back, not down.'], ['Bar rolling onto the neck', 'Keep the bar on the upper traps and squeeze the shoulder blades.'], ['Rising with the chest first', 'Drive the hips forward; trunk and hips rise together.']],
  kin: [['Hip flexion', 'Trunk about 30 degrees above level at the bottom, hip flexion about 70-90 degrees (common coaching; good morning kinematics in Vigotsky 2015)', ['vigotsky2015']], ['Knee flexion', 'Knees clearly bent, about 30-40 degrees, more than the classic soft-knee good morning (common coaching; Vigotsky 2015 compared knee angles)', ['vigotsky2015']], ['Trunk inclination', 'Back flat (common coaching)'], ['Bar path', 'Fixed by the Smith rails (machine design)'], ['Tempo', 'Controlled (clinical opinion)']],
});
const F = makeFamily({ toe: 6, half: 12 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = -62, KNEE_TOP = 5, KNEE = 36;
const bb = SQ.backBar(SQ.HIGH_BAR);
const arms = (p) => bb.armsFn(p);
// the standing pose is balanced (b3-back hinge: centre of mass over mid-foot); every deeper key is built the same way
// (root height from the knee angle, neutral spine, head in line) with its root x solved so the bar stays on the vertical
// line through the standing bar position: the hips travel back as the trunk tips, as the rails demand
const geo = (f) => { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.4)), spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: 0 } }; };
const P0 = B.hinge(F, { ...geo(0), feet, sc: SQ.HIGH_BAR.sc, kg: 20, grip: 'handle', midfoot: 5, arms }).pose;
const XR = bb.barOn(L.fk(P0, F.contacts))[0];
function build(f, x) {
  const gg = geo(f);
  let spec = { root: [x, 85, 0], pitch: gg.pitch, spine: gg.spine, feet };
  spec = F.rootY(spec, gg.knee);
  let p = F.pose(spec);
  const lean = -gg.pitch + gg.spine.l5 + gg.spine.t12 + gg.spine.t6, nk = -Math.min(lean, 80) * 0.14;
  p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.55) };
  p = arms(p); B.wrapPose(p); return p;
}
function at(f) {
  if (f === 0) return P0;
  let x = P0.root.pos[0], p = null;
  for (let i = 0; i < 8; i++) { p = build(f, x); const bx = bb.barOn(L.fk(p, F.contacts))[0]; if (Math.abs(bx - XR) < 0.02) break; x -= bx - XR; }
  return p;
}
const T = H4.phaseT(meta), [T0, T1] = T.lower, [T2, T3] = T.rise, D = meta.timeline.duration;
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.settle = at(0.985);
const keyframes = [{ t: 0, pose: 'h0' }, ...H4.easedKeys('h', FS, T0, T1), { t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` }, ...H4.easedKeys('h', FS, T2, T3, true), { t: D, pose: 'h0' }];
const base = H.module_(meta, F.contacts, poses, keyframes);
base.props = [BB.barbellProp()];
const R8 = X.smithFromEx(ID, base, { mode: 'root', incline: 0, x: +XR.toFixed(1), planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
const ex = R8.ex, P = ex.poses;
const k0 = Object.keys(P)[0], kN = Object.entries(P).reduce((a, [k, p]) => (p.ch.hip_r.flex > P[a].ch.hip_r.flex ? k : a), k0);
const Wt = L.fk(P[k0], ex.contacts), Wb = L.fk(P[kN], ex.contacts), set = X.tolerantSet(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', d(P[k0].ch.hip_r.flex)); set('Hip flexion', 'peak', `${d(P[kN].ch.hip_r.flex)} (joint channel), trunk ${d(90 - B.trunkLean(Wb))} above horizontal`);
set('Knee flexion', 'setup', d(B.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', d(B.kneeOf(Wb, 'r')));
set('Trunk inclination', 'setup', 'Upright, back flat'); set('Trunk inclination', 'peak', 'Spine neutral (small lumbar channels only)');
set('Tempo', 'setup', `Stand ${T0} s`); set('Tempo', 'peak', `${r1(T1 - T0)} s down, ${r1(T2 - T1)} s pause, ${r1(T3 - T2)} s up, ${r1(D - T3)} s reset`);
const pk = M.fitMeasure(ex, 'hipFlexion');
L.write(ex);
console.log(`  arms gripErr ${bb.st.worst.toFixed(2)} hip peak ${r1(pk)} knee ${Math.round(B.kneeOf(Wb, 'r'))} trunk ${r1(90 - B.trunkLean(Wb))}`);
