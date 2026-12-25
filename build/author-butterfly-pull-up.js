// Butterfly Pull-up: the
// cyclic CrossFit kipping pull-up on a free-standing bar, overhand grip a little wider than the shoulders. From the hang
// the body swings into an arch (chest through, legs back), the hips snap forward into a hollow while the arms pull, the
// chin clears the bar, then the athlete pushes away from the bar and falls back into the next arch, so the body traces a
// loop and the reps link without a dead hang. Two linked reps per loop. Bilateral. Hands planted (b6-15 hang via
// families/b7-22 hangSet; pendulum keys as author-scapular-pull-up-swing.js, pull keys of author-pull-up.js).
const L = require('./lib');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'butterfly-pull-up';
const meta = F.meta({
  id: ID, name: 'Butterfly Pull-up', url: '',
  aliases: ['Butterfly kipping pull-up', 'Butterfly kip', 'Cycling kipping pull-up'], bodyPart: 'Back (lats)', secondary: ['Arms (biceps, forearms)', 'Abdominals and hip flexors', 'Shoulders'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound, ballistic (kip: hip drive with shoulder extension and elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...F.both('lats', 'biceps'), 'core'], synergist: F.both('rhomboids_midtrap', 'post_deltoid', 'pec', 'hip_flexors', 'forearm_flexors'), stabilizer: F.both('obliques', 'triceps', 'infraspinatus', 'serratus', 'spinal_extensors', 'glute_max'), lengthened: [] },
  notes: F.notes2({ lats: 'Drive the arms down through the pull (Youdas 2010).', biceps: 'Bend the elbows at the end of each kip (Youdas 2010).', core: 'Snaps the body from arch to hollow to lift the hips (clinical opinion).', rhomboids_midtrap: 'Set the shoulder blades (clinical opinion).', post_deltoid: 'Helps pull the arms down (clinical opinion).', pec: 'Lower fibres press the bar down in the hollow (clinical opinion).', hip_flexors: 'Drive the knees and hips up in the kip (clinical opinion).', forearm_flexors: 'Hold the bar through the swing (clinical opinion).', obliques: 'Keep the swing straight (clinical opinion).', triceps: 'Push away from the bar at the top (clinical opinion).', infraspinatus: 'Centres the shoulder under fast loading (clinical opinion).', serratus: 'Controls the shoulder blades in the arch (clinical opinion).', spinal_extensors: 'Open the arch (clinical opinion).', glute_max: 'Extend the hips into the arch (clinical opinion).' }),
  breathing: { pattern: 'Breathe out on the kip and pull, breathe in as you push away into the arch.', cadence: 'About 1.2 s per rep, linked' },
  rx: { sets: '3-5', reps: '5-15 linked reps', tempo: 'Rhythmic', rest: '90-150 s', load: 'Bodyweight', progression: 'Strict pull-ups and kipping pull-ups first, then longer linked sets' },
  phases: [
    { id: 'hang', label: 'Hang', end: 0.6, cue: 'Hang with an overhand grip a little wider than the shoulders.', w: 0.2 },
    { id: 'arch1', label: 'Arch', end: 1.3, breath: 'inhale', cue: 'Swing into the arch: chest through, legs back.', w: 0.5 },
    { id: 'kip1', label: 'Kip and pull', end: 2.1, breath: 'exhale', cue: 'Snap the hips into a hollow and pull the chin over the bar.', w: 1 },
    { id: 'push1', label: 'Push away', end: 2.8, breath: 'inhale', cue: 'Push away from the bar and fall back into the arch.', w: 0.6 },
    { id: 'kip2', label: 'Kip and pull', end: 3.6, breath: 'exhale', cue: 'Snap and pull again without stopping.', w: 1 },
    { id: 'settle', label: 'Push away and settle', end: 4.8, breath: 'inhale', cue: 'Push away and let the swing die to a still hang.', w: 0.3 },
  ],
  mistakes: [['Learning it before strict pull-ups', 'Build strict pull-ups and a solid kip swing first.'], ['Pulling straight up instead of in a loop', 'Pull up as the hips drive, push back from the bar at the top.'], ['Losing the hollow', 'Ribs down and legs together through the kip.'], ['Dropping into the hang loose', 'Keep the shoulders active as you fall back into the arch.']],
  kin: [['Elbow flexion', 'About 10 degrees in the arch to about 140 degrees at the top (clinical opinion)', []], ['Chin height', 'Chin clears the bar each rep (clinical opinion)', []], ['Body swing', 'Body travels in a loop: forward and up in the kip, back from the bar on the push (clinical opinion)', []], ['Hip flexion', 'Hips extended in the arch, flexed in the hollow (clinical opinion)', []], ['Tempo', 'About 1.2 s per linked rep (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['High-speed kipping loads the shoulders: build strict pulling strength first (clinical opinion).', 'Use grips or chalk to avoid tearing the palms.']), { modify: ['Single kipping pull-ups with a pause.'], regressions: ['Kipping pull-up.', 'Scapular pull-up swing.'], progressions: ['Chest-to-bar butterfly pull-up.'] }),
  act: F.act2({ lats: [0.2, 0.9], biceps: [0.1, 0.7], core: [0.2, 0.7], rhomboids_midtrap: [0.15, 0.55], post_deltoid: [0.1, 0.4], pec: [0.05, 0.35], hip_flexors: [0.1, 0.55], forearm_flexors: [0.5, 0.8], obliques: [0.1, 0.3], triceps: [0.1, 0.3], infraspinatus: [0.15, 0.35], serratus: [0.15, 0.35], spinal_extensors: [0.2, 0.2], glute_max: [0.2, 0.2] }),
  guides: [{ id: 'loop', kind: 'path', joint: 'neck_c7', from: 1.3, to: 2.8, label: 'Butterfly loop' }],
  cite: ['youdas2010'],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 27;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(6), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20, 45] });
const clear = { dir: [-0.5, 0], min: 3 };
const K = {
  hang: { flex: 8, sc: { protract: 4, elevate: 26 }, pitch: 0, spine: [0, 0, 0], neck: [0, 0], legs: B.legs(4, 16, -28), x: -3 },
  arch: { flex: 9, sc: { protract: -4, elevate: 18 }, pitch: -13, spine: [-6, -8, -7], neck: [-6, -6], legs: B.legs(-14, 26, -32), x: -15 },
  kip1: { flex: 40, sc: { protract: 6, elevate: 2 }, pitch: 14, spine: [6, 5, 3], neck: [4, 3], legs: B.legs(34, 18, -36), x: 10 },
  kip2: { flex: 95, sc: { protract: -6, elevate: -2 }, pitch: 8, spine: [2, 0, -2], neck: [-3, -3], legs: B.legs(28, 22, -34), x: -2, clear: { dir: [-0.5, 0], min: 6 } },
  top: { flex: 142, sc: { protract: -14, elevate: -8 }, pitch: 6, spine: [-1, -4, -5], neck: [-3, -3], legs: B.legs(18, 26, -30), clear: { dir: [-0.5, 0], min: 5 } },
  push: { flex: 70, sc: { protract: 4, elevate: 6 }, pitch: -4, spine: [-3, -4, -4], neck: [-2, -2], legs: B.legs(2, 22, -30), x: -12, clear },
};
const seq = [['hang', 0], ['hang', 0.6], ['arch', 1.3], ['kip1', 1.65], ['kip2', 1.9], ['top', 2.1], ['top', 2.2], ['push', 2.5], ['arch', 2.8], ['kip1', 3.15], ['kip2', 3.4], ['top', 3.6], ['top', 3.7], ['push', 4.0], ['arch', 4.3], ['hang', 4.8]];
F.pullRun(ID, meta, Hh, K, seq, {
  kin: ({ set, poses }) => {
    const Wa = L.fk(poses.arch, Hh.contacts), Wk = L.fk(poses.kip1, Hh.contacts);
    set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(Wa))} in the arch`); set('Elbow flexion', 'peak', `${F.deg(B.elbowOf(L.fk(poses.top, Hh.contacts)))} at the top`);
    set('Body swing', 'setup', `Ankles ${Math.round(-Wa.ankle_r.p[0])} cm behind the bar in the arch`); set('Body swing', 'peak', `Ankles ${Math.round(Wk.ankle_r.p[0])} cm in front of the bar in the kip; push back ${-K.push.x} cm`);
    set('Hip flexion', 'setup', `${K.arch.legs.hip}° in the arch`); set('Hip flexion', 'peak', `${K.kip1.legs.hip}° in the hollow kip`);
    set('Tempo', 'setup', 'Hang 0.6 s, swing 0.7 s'); set('Tempo', 'peak', 'About 1.5 s per linked rep (kip 0.8 s, push away 0.7 s)');
  },
});
