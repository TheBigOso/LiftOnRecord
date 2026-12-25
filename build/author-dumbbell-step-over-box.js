// Dumbbell Step over Box: stand beside a 30 cm box (box to the right) with a
// dumbbell held upright at the chest (goblet hold). Step the right foot up onto the box, drive up and bring the left foot up
// beside it, step the right foot down on the far side and follow with the left; then go back over leading with the left
// foot. Frontal-plane travel over the box and back (one rep each way). Bilateral loop: the return is the mirror of the
// outward pass (b4-squats2 mirrorPose). Built on the lunge family (feet with lifts onto the box) with the b3-legs goblet hold.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-step-over-box', name: 'Dumbbell Step over Box', url: '',
  aliases: ['Dumbbell lateral box step-over', 'Step-over with dumbbells', 'Lateral step over'],
  bodyPart: 'Thighs (quadriceps, glutes)', secondary: ['Hips (glute medius)', 'Calves', 'Core'], equipment: ['Dumbbell (one)', 'Box (30 cm)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Frontal', laterality: 'Alternating lead leg', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*', 'glute_med*'], synergist: ['hamstrings*', 'adductors*', 'calves*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'ant_deltoid*', 'biceps*'] },
  notes: { quads: 'Drive the step up and control the step down (hiplunge2009 tested the step-up-and-over).', glute_max: 'Hip extensor of the stepping-up leg (hiplunge2009).',
    glute_med: 'Holds the pelvis level on the single leg during the step up and over (hiplunge2009).', core: 'Holds the trunk tall against the dumbbell held at the chest (clinical opinion).' },
  breathing: ['Breathe out as you drive up onto the box, in as you step down.', 'About 2.4 s up, 2.6 s down each pass'],
  rx: ['3', '6-10 passes each way', 'Controlled', '2 times a week', 'Heavier dumbbell, then a higher box. The load is user-chosen.'],
  phases: [['setup', 'Stand beside the box', 0, 0.4, 'natural', 0.15, 'Stand side-on to the box, one dumbbell held upright at the chest.'],
    ['upR', 'Right foot up, drive onto the box', 0.4, 2.8, 'exhale', 0.8, 'Step the right foot onto the box, drive through the heel and bring the left foot up.'],
    ['downR', 'Step down the far side', 2.8, 5.0, 'inhale', 0.6, 'Lower the right foot to the floor on the far side under control, then the left.'],
    ['upL', 'Left foot up, drive onto the box', 5.0, 7.4, 'exhale', 0.8, 'Lead back over with the left foot: step up, drive, bring the right foot up.'],
    ['downL', 'Step down the start side', 7.4, 9.6, 'inhale', 0.6, 'Lower the left foot to the floor, then the right.'],
    ['reset', 'Reset', 9.6, 10.0, 'natural', 0.15, 'Stand tall and reset.']],
  mistakes: [['Pushing off the floor leg', 'Drive with the leg on the box; the trailing foot just follows.'], ['Knee caving on the box leg', 'Keep the knee over the middle of the foot.'],
    ['Dropping down the far side', 'Lower slowly by bending the box leg.'], ['Toes clipping the box edge', 'Lift the foot clearly over the edge.']],
  kin: [['Box height', 'About knee height or lower (common coaching)', []], ['Knee flexion', 'About 60-70 degrees as the foot lands on a 30 cm box (clinical opinion)', []], ['Trunk inclination', 'Upright with a small forward lean (clinical opinion)', []],
    ['Tempo', 'Controlled, no jumping (clinical opinion)', []]],
  sources: ['hiplunge2009'],
  safety: { cautions: ['Use a stable, non-slip box.'], modify: ['Knee pain: lower box.'], regressions: ['Bodyweight step-over.', 'Lateral step-up without going over.'], progressions: ['Heavier dumbbell.', 'Higher box.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } },
  guides: [{ id: 'pelvisPath', kind: 'path', joint: 'pelvis', from: 0.4, to: 5.0, label: 'Up and over the box' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const BH = 30, BW = 40;
const box = { id: 'box', kind: 'box', center: [3, 0, 0], size: [60, BH, BW] };
const OFF = B.GOBLET_OFFSET;
// goblet arms solved once on the standing pose and kept in the trunk frame (constant arm channels)
let REF = null;
const arms = (p) => { if (!REF) { REF = B.gobletArms(p, { at: [25, 4, 5.4], elbow: [14, -16, 17], tilt: 0.45 }); delete REF.__armCost; } return H.withArms(p, { r: REF, l: REF }); };
const fl = (z, o = {}) => Object.assign({ c: 'flat', x: 0, z }, o);
const sp = (z, pitch, feet, x = -1) => ({ root: [x, 85, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet });
// root height for a knee angle by bisection (wider range than the family's rootY: standing on the box puts the pelvis higher)
const Y = (spec, knee, side) => { let a = 30, b = 135; for (let i = 0; i < 50; i++) { const y = (a + b) / 2, s2 = clone(spec); s2.root[1] = y; if (F.kneeOf(F.fk(F.build(s2)), side) > knee) a = y; else b = y; } const s2 = clone(spec); s2.root[1] = r1((a + b) / 2); return s2; };
const ON = (z) => fl(z, { lift: BH });
const SPEC = {
  A: Y(sp(-39, 0, { r: fl(-30), l: fl(-48) }), 4, 'r'),
  shift: Y(sp(-44, -2, { r: fl(-30), l: fl(-48) }), 6, 'l'),
  liftR: Y(sp(-46, -4, { r: fl(-27, { lift: 14, w: 0 }), l: fl(-48) }), 8, 'l'),
  highR: Y(sp(-46, -6, { r: fl(-25, { lift: 44, w: 0, pitch: 22 }), l: fl(-48) }, -3), 8, 'l'),
  overR: Y(sp(-45, -8, { r: fl(3, { lift: 37, w: 0, pitch: 8 }), l: fl(-48) }, -4), 8, 'l'),
  plantR: Y(sp(-43, -10, { r: ON(9), l: fl(-48) }, -6), 8, 'l'),
  load: Y(sp(-22, -18, { r: ON(9), l: fl(-48) }, -12), 10, 'l'),
  upMid: Y(sp(-4, -14, { r: ON(9), l: fl(-40, { lift: 10, w: 0, pitch: 10 }) }, -8), 40, 'r'),
  upHigh: Y(sp(4, -8, { r: ON(9), l: fl(-26, { lift: 48, w: 0, pitch: 22 }) }, -4), 14, 'r'),
  upOver: Y(sp(6, -4, { r: ON(9), l: fl(-14, { lift: 39, w: 0, pitch: 8 }) }, -2), 8, 'r'),
  boxStand: Y(sp(0, 0, { r: ON(9), l: ON(-9) }), 4, 'r'),
  shift2: Y(sp(-5, -2, { r: ON(9), l: ON(-9) }), 6, 'l'),
  rOut: Y(sp(-7, -4, { r: fl(24, { lift: 38, w: 0, pitch: 4 }), l: ON(-9) }), 10, 'l'),
  rDown: Y(sp(-4, -8, { r: fl(40, { lift: 12, w: 0, pitch: 6 }), l: ON(-9) }), 40, 'l'),
  rTouch: Y(sp(18, -18, { r: fl(48), l: ON(-9) }, -14), 6, 'r'),
  load2: Y(sp(30, -12, { r: fl(48), l: ON(-9) }, -10), 4, 'r'),
  lUp: Y(sp(42, -5, { r: fl(48), l: fl(8, { lift: 48, w: 0, pitch: 30 }) }, -3), 10, 'r'),
  lOut: Y(sp(44, -4, { r: fl(48), l: fl(29, { lift: 33, w: 0, pitch: 26 }) }), 9, 'r'),
  lLand: Y(sp(42, -2, { r: fl(48), l: fl(30, { lift: 1, w: 0, pitch: 0 }) }), 7, 'r'),
  B: Y(sp(39, 0, { r: fl(48), l: fl(30) }), 4, 'r'),
};
const poses = {};
for (const [k, s] of Object.entries(SPEC)) poses[k] = F.pose(Object.assign(clone(s), { arms }));
// the return pass is the mirror image of the outward pass (B -> A leading with the left foot)
const ORDER = ['shift', 'liftR', 'highR', 'overR', 'plantR', 'load', 'upMid', 'upHigh', 'upOver', 'boxStand', 'shift2', 'rOut', 'rDown', 'rTouch', 'load2', 'lUp', 'lOut', 'lLand'];
for (const k of ORDER) poses[`${k}_m`] = K.mirrorPose(poses[k]);
const TIMES = [0.25, 0.5, 0.8, 1.1, 1.35, 1.75, 2.15, 2.45, 2.7, 2.95, 3.2, 3.5, 3.85, 4.15, 4.45, 4.75, 4.95, 5.1];
const keyframes = [{ t: 0, pose: 'A' }, { t: 0.4, pose: 'A' }];
ORDER.forEach((k, i) => keyframes.push({ t: r1(0.4 + TIMES[i] * 0.85), pose: k }));
keyframes.push({ t: 5.0, pose: 'B' });
ORDER.forEach((k, i) => keyframes.push({ t: r1(5.0 + TIMES[i] * 0.85), pose: `${k}_m` }));
keyframes.push({ t: 9.6, pose: 'A' }, { t: 10.0, pose: 'A' });
keyframes.forEach((k, i) => { if (i && k.t <= keyframes[i - 1].t) k.t = +(keyframes[i - 1].t + 0.05).toFixed(2); });
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [box, B.heldProp('r', 'goblet', OFF)] });
const rep = K.scan(ex, { holds: [{ side: 'r', grip: 'goblet', offset: OFF }], skip: (sd, id) => /^(hand|thumb|forearm)_l$/.test(id), planted: ['leg_r', 'leg_l'], box: { center: box.center, size: box.size } });
// feet vs the box: inside its footprint the ankle and toe joints must stay above the top (flat-foot heights 6.8 / 0.7 cm)
let footBox = { d: 1e9 };
{ const tl = L.R.buildTimeline(ex), c = box.center, s = box.size;
  for (let i = 0; i <= 1000; i++) { const t = (i / 1000) * 10, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    for (const [j, h] of [['ankle_r', 6.8], ['ankle_l', 6.8], ['toe_r', 0.7], ['toe_l', 0.7], ['knee_r', 8], ['knee_l', 8]]) { const p = W[j].p; if (Math.abs(p[0] - c[0]) < s[0] / 2 + 3 && Math.abs(p[2] - c[2]) < s[2] / 2 + 3) { const d = p[1] - BH - h; if (d < footBox.d) footBox = { d: +d.toFixed(2), j, t: +t.toFixed(2) }; } } } }
const kn = (k, s) => Math.round(F.kneeOf(F.fk(poses[k]), s));
H.kin(ex, {
  'Box height': [`${BH} cm box, ${BW} cm wide; feet start 21 cm from its edge`, 'Over and back each rep'],
  'Knee flexion': [`≈${kn('A', 'r')}° standing`, `≈${kn('plantR', 'r')}° as the right foot lands on the box, ≈${kn('rTouch', 'l')}° on the box leg as the far foot touches down`],
  'Trunk inclination': [`≈${Math.round(F.trunkLean(F.fk(poses.A)))}°`, `≈${Math.round(F.trunkLean(F.fk(poses.load)))}° as the weight shifts onto the box leg`],
  Tempo: ['Stand 0.4 s', 'Up and onto the box about 2.4 s, down the far side about 2.2 s, then the same back'],
});
H.finish(ex, m, { pad: 8, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, footBox, knees: Object.fromEntries(Object.keys(SPEC).map((k) => [k, [kn(k, 'r'), kn(k, 'l')]])) }, fails: rep.clear.d < -0.5 || footBox.d < -0.5 ? ['dumbbell or foot through the box'] : [] });
