// Cable Stiff Leg Deadlift from Stepbox: standing
// on a 20 cm step box facing a low pulley set at the floor in front of the box, feet hip width (planted on the box top),
// knees soft (5-9 degrees). A straight cable bar (cable attachment 'bar', 60 cm) held overhand just outside the legs (50
// cm between the hands) hangs from straight arms. Keeping the knees nearly straight, the hips hinge back with a flat back
// and the bar slides down the front of the legs to below the knees (hips to about 118 degrees), then the hips drive
// forward to stand tall. The step lets the cable run from the bar down past the front edge of the box to the floor pulley
// and keeps the bar's pull forward and down through the whole range. The body is the barbell stiff-legged deadlift's
// hinge (b3-back.js hinge, b5-bbhinge.js hangBar; same parameters with a slightly deeper bottom), lifted onto the box.
// Bilateral. Family build/families/b8-31.js.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-stiff-leg-deadlift-from-stepbox';
const URL = '';
const meta = M.meta({
  id: ID, name: 'Cable Stiff Leg Deadlift from Stepbox', aliases: ['Cable stiff-legged deadlift on a step', 'Low-pulley stiff-leg deadlift from a box', 'Elevated cable stiff-leg deadlift'],
  ref: ['7476', URL, 'Cable Stiff Leg Deadlift from Stepbox (female)', false],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Thighs (hamstrings)', 'Back (erector spinae)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip hinge)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Cable machine (low pulley)', 'Straight bar', 'Step box'],
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['core', 'upper_traps*', 'forearm_flexors*', 'calves*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Prime movers with the knees nearly straight: control the hinge down under a long stretch and extend the hips (McAllister 2014 compared hamstring activity across hinge variations).', glute_max: 'Extends the hips to stand tall.', spinal_extensors: 'Hold the back flat against the forward pull of the cable.', adductors: 'Adductor magnus helps extend the hips from deep flexion.', core: 'Braces the trunk.', upper_traps: 'Hold the shoulders down under the bar.', forearm_flexors: 'Grip the bar.', calves: 'Steady the feet on the box.' },
  breathing: ['Breathe in and brace at the top, hold through the hinge, breathe out as you stand tall.', 'About 2 s down, short pause, about 1.5 s up'],
  rx: ['3-4', '8-12', '2.2-0.3-1.4-1.3 (down-pause-up-reset, seconds)', '1-2 times a week', 'Add reps, then one plate on the stack'],
  sources: ['mcallister2014', 'escamilla2002'],
  phases: K.phasesFrom('barbell-stiff-legged-deadlift', [
    'Stand on the step box facing the low pulley, feet hip width, knees soft; bar overhand just outside the legs, arms long, shoulders down.',
    'Brace and push the hips back, knees nearly straight, letting the bar slide down the front of the legs with a flat back.',
    'Pause with the bar below the knees and a long stretch in the hamstrings; back flat.',
    'Drive the hips forward and breathe out as you stand tall, bar close to the legs.',
    'Stand tall with the hips through and the glutes squeezed, then re-brace for the next rep.',
  ], { labels: ['Stand tall', 'Hinge down', 'Bottom', 'Stand up', 'Reset'], effort: [0.3, 0.7, 1, 0.9, 0.3] }),
  mistakes: [['Rounding the back to reach lower', 'Stop the hinge where the back stays flat; the step is not a reason to round.'], ['Bending the knees into a squat', 'Keep the knees soft and still; push the hips back.'], ['Letting the cable pull the bar away from the legs', 'Keep the lats tight and the bar brushing the thighs and shins.'], ['Rising onto the toes on the box', 'Keep the whole foot on the box, weight over mid-foot.']],
  kin: [['Hip flexion', 'Hinge driven from the hips, knees nearly straight (clinical opinion); McAllister 2014 compared hamstring activity in hinge exercises', ['mcallister2014']], ['Knee flexion', 'Soft and nearly fixed, about 5-15 degrees (clinical opinion)'], ['Trunk inclination', 'To about horizontal or a little past with a flat back (clinical opinion)'], ['Bar path', 'Close to the legs; the cable pulls forward and down to the floor pulley (clinical opinion); deadlift mechanics as described by Escamilla 2002', ['escamilla2002']], ['Tempo', 'About 2 s down, 1-1.5 s up (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Use a solid, non-slip box set square to the pulley.', 'Low back pain: shorten the range and keep the back flat.'], modify: ['Stop the bar at the knees.', 'Do it from the floor (no box).'], regressions: ['Lighter load.', 'Cable pull-through.', 'Dumbbell Romanian deadlift.'], progressions: ['Slower 3 s lowering.', 'Single-leg cable Romanian deadlift.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'hipFlexion',
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 3.0, label: 'Bar slides down the legs' }],
});
const HALF = 11, GW = 50, KG = 20, MIDFOOT = 5, BOX = 20, BAR = 60;
const F = makeFamily({ toe: 6, half: HALF });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const state = {};
const arms = (p) => { const q = X.hangBar(p, F.contacts, { gw: GW, clear: 2.5, state }); delete q.__bar; return q; };
function hinge(pitch, knee, g) {
  return B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(-3 * g), t12: r1(1 * g), t6: r1(2 * g) }, sc: { protract: r1(2 + 4 * g), elevate: r1(-2 - 3 * g) }, kg: KG, midfoot: MIDFOOT, arms });
}
const KNEE_TOP = 5, KNEE_B = 9, HIP_MAX = 118;
let pa = -40, pb = -115;
for (let i = 0; i < 20; i++) { const pm = (pa + pb) / 2, r = hinge(pm, KNEE_B, 1); if (r.pose.ch.hip_r.flex < HIP_MAX) pa = pm; else pb = pm; }
const PITCH_B = r1((pa + pb) / 2);
// lift onto the box: root and planted foot targets up by BOX
const lift = (p) => { const q = clone(p); q.root.pos[1] = r1(q.root.pos[1] + BOX); for (const k in q.ik || {}) q.ik[k].target = [q.ik[k].target[0], r1(q.ik[k].target[1] + BOX), q.ik[k].target[2]]; return q; };
function at(f) { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return lift(hinge(PITCH_B * g, KNEE_TOP + (KNEE_B - KNEE_TOP) * Math.min(1, f / 0.3), g).pose); }
const FS = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {}; FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'h0' }, ...X.eased('h', FS, ph.lower[0], ph.lower[1]), ...X.eased('h', FS, ph.rise[0], ph.rise[1], true), { t: D, pose: 'h0' }];
const Wt = L.fk(poses.h0, F.contacts), Wb = L.fk(poses[`h${N}`], F.contacts);
const heel = Math.min(Wt.ankle_r.p[0] - 12, -14), toe = Wt.toe_r.p[0] + 3;
const BOXP = { id: 'stepbox', kind: 'box', center: [r1((heel + toe) / 2), 0, 0], size: [r1(toe - heel), BOX, 44] };
const bb0 = EQ.barAt(Wt), ANCHOR = [r1(toe + 40), 8, 0];
const props = [BOXP, EQ.cableTower(ANCHOR, { offset: [10, 0] }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
let bc = { d: 1e9 }, boxGap = 1e9, ln = { d: 1e9 };
const { ex, rep, fail } = K.finish(ID, meta, { poses, keyframes, contacts: F.contacts, props }, { planted: ['leg_r', 'leg_l'], lines: [], measure: 'hipFlexion', checkWidth: true, probe: (W, pz, t) => {
  const b = EQ.barAt(W), e0 = V.add(b.c, V.scale(b.ax, BAR / 2)), e1 = V.sub(b.c, V.scale(b.ax, BAR / 2));
  const c = EQ.segmentClear(W, e0, e1, 1.5, { skip: /^(hand|thumb|forearm)_/ }); if (c.d < bc.d) bc = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  boxGap = Math.min(boxGap, b.c[1] - 1.5 - BOX);
  const lc = EQ.lineClear(W, ANCHOR, b.c, 0.5, { skip: /^(hand|thumb|forearm)_/ }); if (lc.d < ln.d) ln = { d: +lc.d.toFixed(2), id: lc.id, t: +t.toFixed(2) };
  // cable vs the box's front top edge
  const u = (BOXP.center[0] + BOXP.size[0] / 2 - b.c[0]) / (ANCHOR[0] - b.c[0]); if (u > 0 && u < 1) boxGap = Math.min(boxGap, b.c[1] + (ANCHOR[1] - b.c[1]) * u - BOX - 1);
} });
if (bc.d < 0.3) fail(`bar into the body ${JSON.stringify(bc)}`);
if (boxGap < 0) fail(`bar or cable into the box ${boxGap.toFixed(2)}`);
if (ln.d < 1) fail(`cable into the body ${JSON.stringify(ln)}`);
if (state.err > 0.6) fail(`hands off the bar ${state.err}`);
const pB = poses[`h${N}`], bb = EQ.barAt(Wb), set = H.setKin(ex), d = K.d;
set('Hip flexion', 'setup', `${d(poses.h0.ch.hip_r.flex)} standing`); set('Hip flexion', 'peak', `${d(pB.ch.hip_r.flex)} (joint channel) at the bottom`);
set('Knee flexion', 'setup', d(B.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(B.kneeOf(Wb, 'r'))}, held nearly straight`);
set('Trunk inclination', 'setup', `${d(B.trunkLean(Wt))} from vertical`); set('Trunk inclination', 'peak', `${d(B.trunkLean(Wb))} from vertical, back flat`);
set('Bar path', 'setup', `Bar against the thighs, ${Math.round(bb0.width)} cm between the hands; feet on a ${BOX} cm box`); set('Bar path', 'peak', `Bar ${r1(bb.c[1] - BOX)} cm above the box top at the bottom (knee ${r1(Wb.knee_r.p[1] - BOX)} cm), cable clear of the box edge`);
set('Tempo', 'setup', `Stand ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(ph.bottom[1] - ph.bottom[0])} s pause, ${r1(ph.rise[1] - ph.rise[0])} s up`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pitch ${PITCH_B} hip ${pB.ch.hip_r.flex} box ${JSON.stringify(BOXP)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(bc)} boxGap ${boxGap.toFixed(1)} line ${JSON.stringify(ln)} gripErr ${state.err.toFixed(2)}`);
