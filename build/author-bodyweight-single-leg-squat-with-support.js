// Bodyweight Single Leg Squat with Support: the authored bodyweight single-leg
// squat (balance on the right foot, left foot held just off the floor in front, hips sit back and down to about 80 degrees
// of knee flexion) done holding suspension strap handles in front for support instead of reaching the arms forward. Both
// straps hang from one anchor on a pull-up bar in front of the athlete (rings held items, style 'handle', src/gear/bars.js);
// at every key the hands are solved onto their strap's sphere about the anchor (taut straps) near a chest-height hold that
// moves with the trunk, so the arms lengthen as the body goes down and help on the way up. Same method as
// author-assisted-bulgarian-split-squat.js (family gear-g3lower.js). Authored on the right leg (the player mirrors).
const M = require('./families/b7-32');
const { L, H } = M;
const { V, R, r1, clone } = L;
const G = require('./families/gear-g3lower');
const GB = require('./families/gear-bars');
const EQ = require('./families/equip');

const meta = M.meta({
  id: 'bodyweight-single-leg-squat-with-support', name: 'Bodyweight Single Leg Squat with Support', url: '',
  aliases: ['Assisted single-leg squat', 'Supported pistol squat', 'Single-leg squat holding straps'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)'], equipment: ['Body weight', 'Suspension straps (anchored on a bar)'],
  difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'hip_flexors_l'], stabilizer: ['glute_med_r', 'core', 'lats_r', 'lats_l'] },
  notes: { quads_r: 'Single-leg knee extensors carry most of the body weight; the straps take a share at the bottom.', glute_max_r: 'Hip extensor as the hips sit back and drive up.', adductors_r: 'Assist hip extension and keep the knee in line.', hamstrings_r: 'Co-contract around the knee.', calves_r: 'Steady the shin over the foot.', hip_flexors_l: 'Hold the free leg off the floor in front.', glute_med_r: 'Keeps the pelvis level and the knee over the toes; single-leg squats load it more than two-leg squats (Muyor 2020).', core: 'Keeps the trunk steady over the single foot.', lats: 'Pull lightly on the straps to help out of the bottom.' },
  breathing: { pattern: 'Inhale as you sit down, exhale as you stand.', cadence: 'About 2 s down, short pause, 1.2 s up' },
  rx: { reps: '6-10 per leg', progression: 'Use the straps less, then go deeper, then no support' },
  phases: [
    { id: 'setup', label: 'Balance, hold the straps', end: 0.8, cue: 'Stand on the right foot holding the strap handles at chest height, left foot just off the floor in front.', w: 0.12 },
    { id: 'lower', label: 'Sit down', end: 2.8, breath: 'inhale', cue: 'Sit the hips back and down, arms lengthening, free foot reaching forward.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 3.1, cue: 'Knee over the middle of the foot; keep the straps taut.', w: 0.85 },
    { id: 'rise', label: 'Stand up', end: 4.3, breath: 'exhale', cue: 'Drive through the right heel and pull lightly on the straps to stand tall.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.5, cue: 'Balance at the top; repeat, then switch legs.', w: 0.12 },
  ],
  mistakes: [['Pulling yourself up with the arms', 'Use the straps for balance and a little help; the leg does the work.'], ['Knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Heel lifting', 'Sit back and keep the whole foot down.'], ['Free foot touching down', 'Keep the free leg active, foot just off the floor.']],
  kin: [['Stance knee', 'About 80-90 degrees for a supported single-leg squat (clinical opinion)', []], ['Stance hip', 'Hips sit back with the trunk leaning forward (Muyor 2020)', ['muyor2020']], ['Trunk inclination', 'Forward lean to keep the centre of mass over the foot (clinical opinion)', []], ['Free leg', 'Held off the floor in front (clinical opinion)', []], ['Straps', 'Handles at chest height, straps taut (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  sources: ['lunge2015'],
  safety: { cautions: ['Check the strap anchor is secure before loading it.'], modify: ['Knee pain: shorten the depth.', 'Sit to a box behind you to cap the depth.'], regressions: ['Supported two-leg squat.', 'Split squat.'], progressions: ['Lighter use of the straps.', 'Bodyweight single-leg squat without support.', 'Pistol squat.'] },
  act: { quads_r: [0.12, 0.88], glute_max_r: [0.1, 0.75], adductors_r: [0.06, 0.45], hamstrings_r: [0.06, 0.35], calves_r: [0.12, 0.35], hip_flexors_l: [0.15, 0.3], glute_med_r: [0.15, 0.55], core: [0.15, 0.4], lats: [0.06, 0.3] },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [75, 90], label: 'Knee about 80' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r'], measure: { name: 'kneeFlexion', min: 70, max: 90 } },
});

const base = G.fromBase('bodyweight-single-leg-squat'), contacts = base.contacts;
const { poses, keyframes } = G.resample(base, 0.1);
const W0 = L.fk(poses[keyframes[0].pose], contacts), S0 = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5);
const BAR_Y = 225, anchor = [r1(S0[0] + 75), BAR_Y - 3, 0];
const HOLD = { r: [30, -22, 15], l: [30, -22, -15] }; // chest-height hold from the shoulders' midpoint (world, trunk upright)
const len = { r: V.len(V.sub(V.add(S0, HOLD.r), anchor)), l: V.len(V.sub(V.add(S0, HOLD.l), anchor)) };
let prev = null, gripWorst = 0;
for (const k of keyframes) {
  let p = poses[k.pose]; const W = L.fk(p, contacts), S = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  for (const sd of ['r', 'l']) {
    const h = V.add(S, HOLD[sd]), g = V.add(anchor, V.scale(V.norm(V.sub(h, anchor)), len[sd]));
    const start = clone(p); if (prev) for (const j of [`shoulder_${sd}`, `elbow_${sd}`, `wrist_${sd}`]) start.ch[j] = clone(prev.ch[j]);
    p = G.armTo(start, sd, g, { grip: 'handle', axis: [0, 0, 1], palm: [0.2, -1, 0], contacts, iters: 300, guesses: prev ? null : [[60, 60, 0, 80, 0], [80, 70, -30, 60, 90], [40, 50, 30, 100, 0], [90, 80, 0, 40, 0]] });
    gripWorst = Math.max(gripWorst, p.__err); delete p.__err;
  }
  p.ch.sc_r = { protract: 4, elevate: 2 }; p.ch.sc_l = { protract: 4, elevate: 2 };
  poses[k.pose] = G.round(p); prev = p;
}
const ex = G.attachMeta(clone(base), meta); ex.poses = poses; ex.keyframes = keyframes;
const tl = R.buildTimeline(ex), D = ex.timeline.duration, Ws = []; for (let i = 0; i <= 120; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 120) * D), contacts));
const tilt = { r: GB.ringTiltFit(Ws, 'r', anchor), l: GB.ringTiltFit(Ws, 'l', anchor) };
const bar = EQ.pullupBar({ x: anchor[0], height: BAR_Y, width: 120 });
ex.props = [bar.prop, ...GB.ringProps({ anchors: { r: anchor, l: anchor }, style: 'handle', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
G.kinFromBase(ex, base);
const lp = { strap: [1e9, -1e9], clear: { d: 1e9 }, r: [1e9, -1e9], l: [1e9, -1e9] };
Ws.forEach((W, i) => { for (const s of ['r', 'l']) { const st = GB.strap(W, s, anchor); lp.strap = [Math.min(lp.strap[0], st.len), Math.max(lp.strap[1], st.len)]; lp[s] = [Math.min(lp[s][0], st.len), Math.max(lp[s][1], st.len)]; const c = GB.strapClear(W, s, anchor); if (c.d < lp.clear.d) lp.clear = { d: r1(c.d), id: c.id, t: r1((i / 120) * D) }; } });
const rep = H.loopReport(ex, { planted: ex.checks.plantedContacts });
const set = M.setKin(ex);
const Wt = L.fk(base.poses.stand, contacts), Wb = L.fk(base.poses.bottom, contacts);
set('Stance knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`);
set('Stance hip', 'setup', `≈${Math.round(base.poses.stand.ch.hip_r.flex)}°`); set('Stance hip', 'peak', `≈${Math.round(base.poses.bottom.ch.hip_r.flex)}° (joint channel)`);
const lean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
set('Trunk inclination', 'setup', `≈${Math.round(lean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(lean(Wb))}° forward`);
set('Free leg', 'setup', `Foot ${r1(Wt.ankle_l.p[0])} cm ahead of the stance ankle`); set('Free leg', 'peak', `Foot ${r1(Wb.ankle_l.p[0])} cm ahead, ${r1(Wb.ankle_l.p[1])} cm up (ankle)`);
set('Straps', 'setup', `One anchor ${BAR_Y - 3} cm high, 75 cm in front of the shoulders; handles at chest height`); set('Straps', 'peak', `Right strap ${r1(lp.r[0])}-${r1(lp.r[1])} cm, left ${r1(lp.l[0])}-${r1(lp.l[1])} cm over the loop (taut)`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.2 s up, 1.2 s reset');
console.log(`Bodyweight Single Leg Squat with Support: wrote ${L.write(ex)}\n  ${JSON.stringify({ gripErr: +gripWorst.toFixed(2), strap: lp.strap.map(r1), clear: lp.clear, floor: rep.floor, slide: rep.slide, knee: rep.kneeR })}`);
if (gripWorst > 0.6) { console.error('FAIL: hands off the strap handles'); process.exitCode = 1; }
// per strap: the body sits over the right foot, so the two straps differ in length
if (lp.r[1] - lp.r[0] > 1 || lp.l[1] - lp.l[0] > 1) { console.error('FAIL: strap length changes (slack)'); process.exitCode = 1; }
if (lp.clear.d < -0.5) { console.error('FAIL: strap through the body'); process.exitCode = 1; }
