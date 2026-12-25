// Romanian Deadlift Twist.
// Bodyweight: feet hip width, soft knees, arms long in front. Hinge at the hips with a long spine, the hips
// travelling back, and as the trunk lowers turn the chest toward the left so both hands reach down to the outside of the
// left shin; drive the hips forward to stand tall, then repeat turning to the right. Both feet planted. Bilateral,
// alternating. Hinge solve: b3-back hinge (balance over the mid-foot, as author-bodyweight-standing-romanian-deadlift.js);
// the thoracic turn and the straight-arm reach (b7-38 armTo) are added per key.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const F38 = require('./families/b7-38');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'romanian-deadlift-twist', name: 'Romanian Deadlift Twist', url: '',
  aliases: ['RDL with rotation', 'Bodyweight Romanian deadlift with twist', 'Rotational hip hinge'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Waist (obliques)', 'Lower back (erector spinae)'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip hinge with trunk rotation)', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['spinal_extensors*', 'obliques*', 'adductors*'], stabilizer: ['core', 'quads*', 'calves*'], lengthened: ['hamstrings*'] },
  notes: { glute_max: 'Extend the hips to stand back up (Lee 2018 on the Romanian deadlift).', hamstrings: 'Lengthen under control in the hinge and help extend the hips (Lee 2018).', obliques: 'Turn the chest toward the reaching side and back to the middle (clinical opinion).', spinal_extensors: 'Keep the spine long through the hinge.' },
  breathing: ['Breathe in as you hinge and turn, breathe out as you stand.', 'About 1.6 s down, 1.2 s up per side'],
  rx: ['2-3', '8-12 per side', 'Controlled', '2-3 times a week', 'Hold a light dumbbell or medicine ball in both hands.'],
  phases: [['setup', 'Stand tall', 0, 0.6, 'natural', 0.15, 'Feet hip width, knees soft, arms long in front of the thighs.'],
    ['hingeL', 'Hinge and turn left', 0.6, 2.2, 'inhale', 0.8, 'Push the hips back and turn the chest to the left, hands reaching to the outside of the left shin.'],
    ['upL', 'Stand', 2.2, 3.4, 'exhale', 0.9, 'Drive the hips forward and turn back to the middle as you stand tall.'],
    ['hingeR', 'Hinge and turn right', 3.4, 5.0, 'inhale', 0.8, 'Hinge again and turn to the right, hands to the outside of the right shin.'],
    ['upR', 'Stand', 5.0, 6.2, 'exhale', 0.9, 'Drive the hips forward and stand tall.'],
    ['reset', 'Reset', 6.2, 6.8, 'natural', 0.15, 'Stand tall without leaning back; repeat.']],
  mistakes: [['Rounding the back to reach lower', 'Stop where the back stays long; depth comes from the hips.'], ['Twisting from the low back only', 'Turn through the upper back and keep the hips square.'], ['Squatting the knees forward', 'Keep the shins near vertical; the hips go back.']],
  kin: [['Hip flexion', 'About 80-100 degrees at the bottom (clinical opinion; Romanian deadlift, Lee 2018)', ['lee2018']], ['Trunk rotation', 'Upper-back turn toward the reaching side (clinical opinion)', []], ['Knee flexion', 'Soft, about 15-25 degrees (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['lee2018'],
  safety: { cautions: ['Low back pain: reduce the depth and the turn.'], modify: ['Smaller turn, hands to the knee.'], regressions: ['Bodyweight Romanian deadlift without the turn.'], progressions: ['Hold a light dumbbell or medicine ball.', 'Single-leg version.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Hands to the left shin' }],
  planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});

const FAM = makeFamily({ toe: 6, half: 10 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = -72, KNEE_TOP = 6, KNEE = 20, ROT = 30;
let gR = null, gL = null;
// side = -1 turns to the left (hands to the left shin), +1 to the right; f 0..1 hinge depth
function at(f, side) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  return B.hinge(FAM, {
    pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.35)), feet, spine: { l5: r1(-2 * g), t12: 0, t6: r1(1 * g) },
    sc: { protract: r1(2 + 6 * g), elevate: -2 }, size: { length: 32, diameter: 12 }, kg: 0.5, midfoot: 5,
    arms: (q0) => {
      const q = clone(q0), rot = ROT * g * side;
      q.ch.spine_l5.rot = r1(rot * 0.15); q.ch.spine_t12.rot = r1(rot * 0.45); q.ch.spine_t6.rot = r1(rot * 0.4);
      q.ch.neck_c7.rot = r1(rot * 0.3);
      const W = L.fk(q, FAM.contacts), sd = side < 0 ? 'l' : 'r';
      // reach point: outside the shin of the turning side, between the knee and the ankle (blended from the thighs at the top)
      const shin = V.add(V.lerp(W[`knee_${sd}`].p, W[`ankle_${sd}`].p, 0.45), [9, 0, side * 9]);
      const thigh = V.add(V.lerp(W.hip_r.p, W.knee_r.p, 0.5), [14, 0, 0]);
      const aim = V.lerp(thigh, shin, Math.min(1, g * 1.1));
      let p = q;
      for (const s of ['r', 'l']) {
        const S = W[`shoulder_${s}`].p, off = s === 'r' ? 4 : -4, tgt0 = V.add(aim, [0, 0, off]);
        const d = Math.min(V.len(V.sub(tgt0, S)), L.reach(6)), tgt = V.add(S, V.scale(V.norm(V.sub(tgt0, S)), d));
        const gg = s === 'r' ? gR : gL;
        p = F38.armTo(p, s, tgt, { elbow: 6, wrist: { pron: 0, flex: 0, dev: 0 }, ref: gg, refW: 0.01, guess: gg ? [gg, { plane: 90, elev: 40, axial: 0, elbow: 6 }] : [{ plane: 90, elev: 30, axial: 0, elbow: 6 }, { plane: 60, elev: 60, axial: 0, elbow: 6 }] });
        delete p.__cost; if (s === 'r') gR = F38.armOf(p, 'r'); else gL = F38.armOf(p, 'l');
      }
      return p;
    },
  }).pose;
}
const FS = [0, 0.25, 0.5, 0.75, 1];
const poses = {};
for (const [sd, nm] of [[-1, 'L'], [1, 'R']]) { gR = gL = null; FS.forEach((f, i) => { poses[`${nm}${i}`] = at(f, sd); }); poses[`${nm}hold`] = at(0.985, sd); }
poses.stand = poses.L0; delete poses.L0; delete poses.R0;
const kf = [['stand', 0], ['stand', 0.6]];
const seq = (nm, t0, t1, t2) => { FS.slice(1).forEach((f, i) => kf.push([`${nm}${i + 1}`, t0 + (t1 - t0) * f])); kf.push([`${nm}hold`, t1 + 0.12]); for (let i = FS.length - 2; i >= 1; i--) kf.push([`${nm}${i}`, t1 + 0.2 + (t2 - t1 - 0.2) * (1 - FS[i])]); kf.push(['stand', t2]); };
seq('L', 0.6, 2.0, 3.4); seq('R', 3.4, 4.8, 6.2); kf.push(['stand', 6.8]);
const keyframes = kf.map(([pose, t]) => ({ t: +t.toFixed(3), pose }));
const ex = H.assemble(m, { contacts: FAM.contacts, poses, keyframes, props: [] });
const Wt = L.fk(poses.stand, FAM.contacts), Wb = L.fk(poses.L4, FAM.contacts);
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.stand.ch.hip_r.flex)}°`, `≈${Math.round(poses.L4.ch.hip_r.flex)}°, trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal`],
  'Trunk rotation': ['Facing forward', `≈${ROT}° toward the reaching side (lumbar ${Math.abs(poses.L4.ch.spine_l5.rot)}°, thoracic ${r1(Math.abs(poses.L4.ch.spine_t12.rot + poses.L4.ch.spine_t6.rot))}°); hands ${r1(Wb.wrist_r.p[1])} cm above the floor`],
  'Knee flexion': [`≈${Math.round(B.kneeOf(Wt, 'r'))}°`, `≈${Math.round(B.kneeOf(Wb, 'r'))}°`],
  Tempo: ['Stand 0.6 s', '1.4 s down, short pause, 1.2 s up per side'],
});
H.finish(ex, m, { extra: { handL: Wb.wrist_r.p.map(r1), ankleL: Wb.ankle_l.p.map(r1) } });
