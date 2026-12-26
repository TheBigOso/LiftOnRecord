// Reverse Lunge Arm Reach Twist:
// stand tall with the hands clasped in front of the chest; the right foot steps straight back into a reverse lunge
// (left knee about 90 degrees, back knee just above the floor). At the bottom the arms reach straight forward and the
// trunk rotates toward the front (left) leg, about 30 degrees through the thoracic and lumbar spine with the pelvis
// square; hold, turn back to centre, bring the hands back to the chest, drive up and step in. The left foot stays planted.
// Built on lunge.js through build/families/b7-33.js lungeSpecs (author-bodyweight-rear-lunge.js with the legs swapped);
// the arm channels ride with the trunk, so the reach turns with it. Authored right leg stepping (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'reverse-lunge-arm-reach-twist', name: 'Reverse Lunge Arm Reach Twist', url: '',
  aliases: ['Reverse lunge with rotation', 'Reverse lunge reach and twist', 'Lunge with trunk twist'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Waist (obliques)', 'Core'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee, ankle and trunk rotation)', plane: 'Multiplanar', laterality: 'Unilateral, alternating', side: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*', 'obliques*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'ant_deltoid*'] },
  notes: { quads: 'The front (left) knee extensors hold the bottom of the lunge through the twist and drive the rise.', glute_max: 'Front-leg hip extensor out of the bottom (Park 2016).',
    obliques: 'Turn the rib cage toward the front leg while the pelvis stays square.', glute_med: 'Keeps the pelvis level and the front knee over the toes during the twist.', ant_deltoid: 'Holds the arms out in front during the reach.' },
  breathing: ['Inhale as you step back and lower, exhale as you twist, inhale back to centre, exhale as you drive up.', 'About 1.75 s step and lower, 1.65 s reach and twist, about 1.45 s up and step in'],
  rx: ['2-3', '6-10 per leg', 'Controlled; twist from the trunk, not the knee', '2-3 times a week', 'Hold a medicine ball or plate in the reach'],
  phases: [['setup', 'Stand tall, hands at the chest', 0, 0.8, 'natural', 0.12, 'Stand tall, feet hip width, hands clasped in front of the chest.'],
    ['lower', 'Step back and lower', 0.8, 2.55, 'inhale', 0.7, 'Step the right foot straight back and lower the back knee toward the floor.'],
    ['twist', 'Reach and twist', 2.55, 3.8, 'exhale', 0.75, 'Reach both arms forward and turn the chest toward the front leg; hips stay square.'],
    ['return', 'Back to centre', 3.8, 4.5, 'inhale', 0.6, 'Turn back to centre and bring the hands to the chest.'],
    ['rise', 'Drive up and step in', 4.5, 6.0, 'exhale', 0.85, 'Drive through the front heel and bring the back foot in.'],
    ['reset', 'Reset', 6.0, 6.6, 'natural', 0.12, 'Stand tall; alternate legs.']],
  mistakes: [['Front knee collapsing inward during the twist', 'Keep the front knee over the foot; turn the chest, not the knee.'], ['Pelvis rotating with the chest', 'Keep the hips square to the front.'],
    ['Back knee slamming the floor', 'Lower under control and stop just above the floor.'], ['Rounding forward to reach', 'Stay tall and reach straight out at shoulder height.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Trunk rotation', 'About 30-45 degrees toward the front leg, pelvis square (common coaching)', []],
    ['Trunk inclination', 'Upright (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['park2016', 'song2023', 'farrokhi2008', 'lunge2015'],
  safety: { modify: ['Low back pain: make the twist smaller.', 'Balance concerns: do the twist from a split-squat stance without stepping.'], regressions: ['Bodyweight rear lunge.', 'Split squat with a twist.'], progressions: ['Hold a medicine ball or plate in the reach.', 'Walking lunge with a twist.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'leg_r', 'ball_r'], still: ['ankle_l', 'toe_l'], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const { S } = H.lungeSpecs(F);
const base = F.pose(clone(S.stand));
const CLASP = H.claspArms(base), REACH = F.armsForward(base);
const P = (s, arms = CLASP) => H.copyArms(F.pose(clone(s)), arms);
const twist = (pose, k) => { const p = clone(pose); p.ch.spine_l5.rot = r1(-6 * k); p.ch.spine_t12.rot = r1(-12 * k); p.ch.spine_t6.rot = r1(-12 * k); p.ch.neck_c7.rot = r1(-5 * k); p.ch.head_c1.rot = r1(-5 * k); return p; };
const poses = {};
for (const n of ['stand', 'pass', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'b50', 'bunload', 'swingIn', 'preLand']) poses[n] = P(S[n]);
poses.reach = P(S.bbottom, REACH); poses.twist = twist(poses.reach, 1); poses.twistHold = twist(P(S.bsettle, REACH), 1.08);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'pass' }, { t: 1.2, pose: 'breach' }, { t: 1.4, pose: 'btouch' }, { t: 1.55, pose: 'btop' },
  { t: 1.9, pose: 'b33' }, { t: 2.25, pose: 'b66' }, { t: 2.55, pose: 'bbottom' }, { t: 2.9, pose: 'reach' }, { t: 3.4, pose: 'twist' }, { t: 3.8, pose: 'twistHold' }, { t: 4.2, pose: 'reach' },
  { t: 4.5, pose: 'bbottom' }, { t: 4.9, pose: 'b50' }, { t: 5.25, pose: 'btop' }, { t: 5.4, pose: 'bunload' }, { t: 5.6, pose: 'swingIn' }, { t: 5.85, pose: 'preLand' }, { t: 6.0, pose: 'stand' }, { t: 6.6, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const rep = F.report(ex), Wb = F.fk(poses.bbottom), Ws = F.fk(poses.stand), Wt = F.fk(poses.twistHold);
const rot = (W) => { const a = L.V.sub(W.shoulder_r.p, W.shoulder_l.p), b = L.V.sub(W.hip_r.p, W.hip_l.p); return Math.abs(Math.atan2(a[0], a[2]) - Math.atan2(b[0], b[2])) * 180 / Math.PI; };
H.kin(ex, {
  'Step length': ['Feet hip width', '80 cm back between ankle centres'],
  'Front knee': [`${H.deg(F.kneeOf(Ws, 'l'))} standing`, `${H.deg(F.kneeOf(Wb, 'l'))} at the bottom`],
  'Trunk rotation': ['Square', `Shoulder line turned ${H.deg(rot(Wt))} toward the front leg relative to the hips`],
  'Trunk inclination': [H.deg(F.trunkLean(Ws)), `${H.deg(F.trunkLean(Wb))} at the bottom`],
  Tempo: ['Stand 0.8 s', 'Step back and lower 1.75 s, reach and twist 1.25 s with a 0.4 s hold, back to centre 0.7 s, up and step in 1.5 s'],
});
H.finish(ex, m, { extra: { ...rep, twist: r1(rot(Wt)) } });
