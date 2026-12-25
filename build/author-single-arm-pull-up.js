// Single Arm Pull-up: one-arm
// pull-up on a free-standing pull-up bar. The right hand grips the bar overhand near the middle; the left arm is free,
// held a little out to the side for balance. From a still one-arm hang (body under the working hand), set the shoulder
// blade, pull until the chin clears the bar beside the hand, the body turning slightly toward the working arm, then lower
// under control to a straight arm. Authored on the right (the player mirrors it). The right hand is planted (arm contact,
// weight 1); the left arm is channel-driven (contact weight 0) (families/b7-22 hangSet).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'single-arm-pull-up';
const meta = F.meta({
  id: ID, name: 'Single Arm Pull-up', url: '',
  aliases: ['One-arm pull-up', 'One-arm chin', 'Single-arm chin-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core and obliques'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (unilateral shoulder extension and adduction, scapular depression, elbow flexion)', plane: 'Sagittal', side: 'right', cam: 'front',
  muscles: { target: ['lats_r', 'biceps_r'], synergist: ['rhomboids_midtrap_r', 'post_deltoid_r', 'pec_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'triceps_r', 'infraspinatus_r', 'serratus_r', 'lat_deltoid_l'], lengthened: [] },
  notes: { lats_r: 'Prime mover of the one-arm pull (Youdas 2010).', biceps_r: 'Bends the working elbow (Youdas 2010).', rhomboids_midtrap_r: 'Set and retract the working shoulder blade (clinical opinion).', post_deltoid_r: 'Helps pull the arm down and back (clinical opinion).', pec_r: 'Lower fibres help bring the arm down (Youdas 2010).', forearm_flexors_r: 'Hold the whole body weight in one hand (clinical opinion).', core: 'Resists twisting and swinging (clinical opinion).', obliques_r: 'Resist the body turning about the hand (clinical opinion).', obliques_l: 'Resist the body turning about the hand (clinical opinion).', triceps_r: 'Long head steadies the shoulder (clinical opinion).', infraspinatus_r: 'Centres the shoulder (clinical opinion).', serratus_r: 'Controls the shoulder blade in the hang (clinical opinion).', lat_deltoid_l: 'Holds the free arm out for balance (clinical opinion).' },
  breathing: { pattern: 'Brace, breathe out as you pull, breathe in on the way down.', cadence: 'About 1.5 s up, 2-3 s down' },
  rx: { sets: '3-5', reps: '1-5 per arm', tempo: '2-1-3-0', rest: '2-3 min', load: 'Bodyweight', progression: 'Fewer assists, then more reps' },
  phases: [
    { id: 'hang', label: 'One-arm hang', end: 0.8, cue: 'Hang from one hand, body still, free arm out to the side.', w: 0.2 },
    { id: 'set', label: 'Set the shoulder', end: 1.1, cue: 'Pull the working shoulder down and in.', w: 0.45 },
    { id: 'pull', label: 'Pull', end: 2.6, breath: 'exhale', cue: 'Drive the elbow down to the ribs; let the body turn slightly toward the arm.', w: 1 },
    { id: 'top', label: 'Top', end: 3.0, breath: 'hold', cue: 'Chin over the bar beside the hand.', w: 1 },
    { id: 'lower', label: 'Lower', end: 5.4, breath: 'inhale', cue: 'Lower slowly to a straight arm without spinning.', w: 0.55 },
    { id: 'reset', label: 'Hang', end: 6.0, cue: 'Still hang before the next rep.', w: 0.2 },
  ],
  mistakes: [['Spinning about the hand', 'Brace the trunk and keep the free arm out for balance.'], ['Shrugging into the ear', 'Set the working shoulder down before every rep.'], ['Kicking the legs', 'Legs stay together and still.'], ['Dropping from the top', 'Lower slowly: the lowering builds the strength.']],
  kin: [['Elbow flexion', 'Nearly straight in the hang to full bend at the top (clinical opinion)', ['youdas2010']], ['Grip', 'One hand overhand near the body midline (clinical opinion)', []], ['Body position', 'Body hangs under the working hand, turning slightly toward it at the top (clinical opinion)', []], ['Chin height', 'Chin clears the bar (clinical opinion)', []], ['Tempo', 'About 1.5 s up, 2-3 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Only for athletes who can do many strict two-arm pull-ups; build up with assisted and eccentric work (clinical opinion).', 'Elbow or shoulder pain: stop.']), { modify: ['Hold the working wrist with the free hand.'], regressions: ['Assisted single arm pull-up.', 'Eccentric single arm pull-up.', 'Archer pull-up.'], progressions: ['Weighted one-arm pull-up.'] }),
  act: { lats_r: [0.3, 0.95], biceps_r: [0.2, 0.9], rhomboids_midtrap_r: [0.25, 0.7], post_deltoid_r: [0.15, 0.55], pec_r: [0.1, 0.4], forearm_flexors_r: [0.7, 0.9], core: [0.3, 0.55], obliques_r: [0.25, 0.5], obliques_l: [0.25, 0.5], triceps_r: [0.1, 0.25], infraspinatus_r: [0.25, 0.45], serratus_r: [0.2, 0.35], lat_deltoid_l: [0.2, 0.25] },
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.6, label: 'Body rises under the hand' }],
  checks: { plantedContacts: ['arm_r'] },
});
const GZ = 7;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ - 30] }, rot: B.GRIPS.over(0), pole: { r: [0.6, -0.25, 0.8], l: [0.35, -0.25, -1] }, plane: [10, 30, 50] });
const FREE0 = { plane: -5, elev: 35, elbow: 20 }, FREE1 = { plane: 0, elev: 50, elbow: 35 };
const lerp = (a, b, f) => ({ plane: a.plane + (b.plane - a.plane) * f, elev: a.elev + (b.elev - a.elev) * f, elbow: a.elbow + (b.elbow - a.elbow) * f });
const K = B.pullKeys({ topFlex: 145, topPitch: 5, hangFlex: 12 });
const order = ['hang', 'scap', 'm1', 'm2', 'm3', 'top'];
order.forEach((n, i) => { const f = i / 5, k = K[n]; k.oneArm = 'r'; k.z = +(2 - 2 * f).toFixed(1); k.yaw = -10 * f; k.trot = [0, 2 * f, 3 * f]; k.free = lerp(FREE0, FREE1, f); k.lat = [-1 * f, -2 * f, -2 * f]; k.clear = { dir: [-0.5, 0], min: 3 }; });
const seq = [['hang', 0], ['hang', 0.8], ['scap', 1.1], ['m1', 1.6], ['m2', 2.0], ['m3', 2.3], ['top', 2.6], ['top', 3.0], ['m3', 3.45], ['m2', 4.0], ['m1', 4.65], ['scap', 5.25], ['hang', 5.4], ['hang', 6.0]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Right hand overhand, ${GZ} cm right of the midline; left arm free`,
  kin: ({ set, poses, Wh, Wt }) => { set('Body position', 'setup', `Pelvis ${Math.round(Wh.pelvis.p[2])} cm from the bar centre, hand ${GZ} cm`); set('Body position', 'peak', `Turned ${Math.abs(K.top.yaw)}° toward the working arm`); set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.5 s up, 0.4 s hold, 2.4 s down'); },
});
