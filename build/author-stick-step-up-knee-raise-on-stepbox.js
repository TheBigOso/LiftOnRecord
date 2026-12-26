// Stick Step-up Knee Raise on Stepbox:
// a light stick (dowel) held across the upper back with a wide overhand grip; stand facing a 40 cm step box,
// step the right foot onto it and drive up to stand tall on the right leg while the left knee rises to about hip height;
// hold briefly, step the left foot back down to the floor and bring the right foot down. The stick keeps the chest tall.
// Authored on the right lead leg (the player mirrors). Keys from author-step-up.js on the single-leg family (b8-63
// stepUpKnee); the arms hold the stick on the upper back (b7-31 twoGrip solved once on an upright trunk and carried as
// fixed arm channels, so the stick moves with the trunk). Gear: held 'stick' (src/gear/b7-31-stick.js).
const L = require('./lib');
const { V, r1, clone } = L;
const F8 = require('./families/b8-63');
const B31 = require('./families/b7-31');

const ID = 'stick-step-up-knee-raise-on-stepbox';
const meta = F8.spec({
  id: ID, name: 'Stick Step-up Knee Raise on Stepbox', url: '', camera: 'threeQuarter',
  aliases: ['Dowel step-up with knee drive', 'Stick-on-back step-up knee raise', 'Box step-up knee lift holding a stick'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, hip flexors)', 'Calves', 'Upper back (posture)'],
  equipment: ['Stick (dowel)', 'Box or step'], difficulty: 'Beginner', mechanics: 'Compound (single-leg step-up with a hip flexion drive)', laterality: 'Unilateral (authored with the right leg leading)', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hip_flexors_l', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'post_deltoid_r', 'post_deltoid_l'] },
  level: { quads: 0.75, glute_max: 0.7, hip_flexors: 0.5 },
  notes: { quads_r: 'Straighten the lead knee to stand up on the box.', glute_max_r: 'Drives the hip straight.', hip_flexors_l: 'Raise the back knee to hip height.', hamstrings_r: 'Help extend the hip.', calves_r: 'Steady the lead ankle.', glute_med_r: 'Holds the pelvis level on one leg.', core: 'Keeps the trunk tall.', spinal_extensors_r: 'Hold the chest up under the stick.', spinal_extensors_l: 'Hold the chest up under the stick.', rhomboids_midtrap_r: 'Hold the shoulder blades back with the stick on the upper back.', rhomboids_midtrap_l: 'Hold the shoulder blades back with the stick on the upper back.', post_deltoid_r: 'Hold the elbows back on the stick.', post_deltoid_l: 'Hold the elbows back on the stick.' },
  breathing: ['Breathe out as you step up and raise the knee, breathe in as you step down.', 'About 6.4 s per rep'],
  rx: ['3', '8-12 each leg', 'Controlled', '2-3 times a week', 'Higher box, then a loaded bar or dumbbells'],
  phases: [
    ['setup', 'Stand with the stick', 0, 0.8, 'natural', 0.2, 'Stick across the upper back, hands wide, facing the box.'],
    ['step', 'Step up', 0.8, 1.6, 'inhale', 0.5, 'Place the whole right foot on the box.'],
    ['drive', 'Drive up, knee up', 1.6, 2.5, 'exhale', 1.0, 'Drive through the right heel to stand tall and raise the left knee to hip height.'],
    ['hold', 'Hold', 2.5, 3.3, 'hold', 0.8, 'Balance on the right leg, chest tall, stick level.'],
    ['down', 'Step down', 3.3, 4.85, 'inhale', 0.6, 'Step the left foot back down to the floor behind.'],
    ['finish', 'Right foot down', 4.85, 5.6, 'natural', 0.3, 'Bring the right foot down beside the left.'],
    ['rest', 'Stand', 5.6, 6.4, 'natural', 0.2, 'Stand tall; repeat.'],
  ],
  kin: [['Box height', 'Knee-height box or a little lower (clinical opinion)'], ['Lead knee flexion (foot on box)', 'About 90 degrees or more with a 40 cm box (clinical opinion)'], ['Knee raise', 'Swing thigh up to about level (from the exercise name)'], ['Stick', 'Across the upper back, hands wide (clinical opinion)'], ['Tempo', 'Controlled up and down (clinical opinion)']],
  mistakes: [['Stick tipping to one side', 'Keep both hands level and the stick across the shoulders.'], ['Pushing off the back foot', 'Drive through the heel of the foot on the box.'], ['Leaning forward under the stick', 'Chest tall, elbows down.'], ['Knee caving in', 'Keep the lead knee over the toes.']],
  sources: [], planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  props: [{ id: 'stepBox', kind: 'box', center: [62, 0, 0], size: [80, 40, 80] }],
  safety: { cautions: ['Use a stable box that cannot slide.', 'Shoulder discomfort holding the stick: widen the grip or hold it in front.'], regressions: ['Lower step.', 'Hands on the hips.'], progressions: ['Higher box.', 'Barbell on the back.'] },
});
// arms: stick on the upper back (solved once on an upright standing trunk)
const st = clone(L.POSES.standing().pose); const stC = L.POSES.standing().contacts;
st.ch.sc_r = { protract: -6, elevate: 6 }; st.ch.sc_l = clone(st.ch.sc_r);
const W0 = L.fk(st, stC), C7 = W0.neck_c7.p, HW = +(process.env.HW || 40);
const SC = [r1(C7[0] - 8), r1(C7[1] - 1), 0];
const q0 = B31.twoGrip(st, { r: { g: V.add(SC, [0, 0, HW]), axis: [0, 0, 1], palm: [1, 0, 0] }, l: { g: V.add(SC, [0, 0, -HW]), axis: [0, 0, 1], palm: [1, 0, 0] } }, { seeds: [[100, 95, 70, 100, 0], [90, 100, 90, 110, 30], [110, 90, 60, 90, -30]], contacts: stC });
const gripErr = q0.__err;
const ARMCH = {}; for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) ARMCH[`${j}_${s}`] = clone(q0.ch[`${j}_${s}`]);
const arms = (p) => { Object.assign(p.ch, clone(ARMCH)); return p; };
const stick = B31.stickProp({ length: 120 });
const { ex, rep, F, poses, W, BH, EDGE } = F8.stepUpKnee(meta, { arms, stick });
const Wp = W('plant'), Wk = W('knee'), Ws = W('stand');
const thigh = (Wx) => Math.round(Math.atan2(Wx.knee_l.p[1] - Wx.hip_l.p[1], Wx.knee_l.p[0] - Wx.hip_l.p[0]) * 180 / Math.PI);
// stick clearance from the head and neck (stick capsule vs rig shapes)
const G = require('./families/b6-20');
let clr = 1e9; for (const n of ['stand', 'plant', 'drive', 'knee', 'reach']) { const Wx = W(n), g = B31.stickGeom(Wx, stick).caps[0]; for (const id of ['head', 'neck', 'hair', 'jaw']) { const sh = L.rig.shapes.find((x) => x.id === id); if (!sh) continue; const gw = L.R.shapeWorld(Wx, sh); const c = gw.kind === 'capsule' ? V.scale(V.add(gw.a, gw.b), 0.5) : gw.c; const ab = V.sub(g[1], g[0]), t = Math.max(0, Math.min(1, V.dot(V.sub(c, g[0]), ab) / V.dot(ab, ab))); clr = Math.min(clr, V.len(V.sub(c, V.add(g[0], V.scale(ab, t))))); } }
const set = F8.trySet(ex);
set('Box height', 'setup', `${BH} cm, near edge ${EDGE} cm in front of the ankles`); set('Box height', 'peak', 'Whole foot on the box');
set('Lead knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Lead knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wk, 'r'))}° at the top`);
set('Knee raise', 'setup', 'Left foot on the floor'); set('Knee raise', 'peak', `Left hip ≈${Math.round(poses.knee.ch.hip_l.flex)}°, thigh ${thigh(Wk)}° from level`);
set('Stick', 'setup', `Across the upper back, grip points ${2 * HW} cm apart`); set('Stick', 'peak', 'Unchanged (moves with the trunk)');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step up 0.65 s, drive 1.05 s, hold 0.8 s, step down 1.55 s, right foot down 0.75 s');
F8.dashKin(ex);
require('./families/b6-14').fitMeasure(ex, 'kneeFlexion');
console.log(`Stick Step-up Knee Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} gripErr ${gripErr} arms ${JSON.stringify(ARMCH.shoulder_r)} ${JSON.stringify(ARMCH.elbow_r)} stick-head centre dist ${r1(clr)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (gripErr > 1) { console.error('FAIL: hands off the stick'); process.exitCode = 1; }
