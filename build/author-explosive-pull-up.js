// Explosive Pull-up: overhand
// grip a little wider than the shoulders on a free-standing pull-up bar. From a still dead hang, pull as fast and as high
// as possible so the chest (not just the chin) drives up to the bar, the body leaning back a little at the top; then lower
// under control to a full hang and reset. The hands stay on the bar (no release). Bilateral. Hands planted
// (b6-15 hang via families/b7-22 hangSet; keys of author-pull-up.js with a higher top and a fast pull).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'explosive-pull-up';
const meta = F.meta({
  id: ID, name: 'Explosive Pull-up', url: '',
  aliases: ['Power pull-up', 'Chest-to-bar explosive pull-up', 'Dynamic pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (fast shoulder extension, scapular depression, elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: PULL.muscles, notes: PULL.notes, breathing: { pattern: 'Sharp breath out on the pull, breathe in on the way down.', cadence: 'Under 1 s up, about 2 s down' },
  rx: { sets: '3-6', reps: '3-6', tempo: 'X-0-2-1', rest: '2-3 min', load: 'Bodyweight', progression: 'Higher pull, then clapping or weighted variations' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.8, cue: 'Still dead hang, hands a little wider than the shoulders.', w: 0.1 },
    { id: 'set', label: 'Set', end: 1.05, cue: 'Shoulder blades down, body tight.', w: 0.4 },
    { id: 'pull', label: 'Explode', end: 1.65, breath: 'exhale', cue: 'Pull as hard and fast as you can: drive the chest to the bar.', w: 1 },
    { id: 'top', label: 'Top', end: 1.9, breath: 'hold', cue: 'Chest at the bar, elbows down and back.', w: 1 },
    { id: 'lower', label: 'Lower', end: 3.9, breath: 'inhale', cue: 'Lower under control to straight arms.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 4.8, cue: 'Settle into a still hang before the next rep.', w: 0.1 },
  ],
  mistakes: [['Kipping instead of pulling', 'Start from a still hang and pull with the arms and back, not a leg swing.'], ['Dropping on the way down', 'Lower under control; the speed is only on the way up.'], ['Losing tension at the bottom', 'Reset the shoulder blades before every rep.'], ['Grinding slow reps', 'Stop the set when the speed drops.']],
  kin: [['Elbow flexion', 'Straight arms to full elbow bend with the chest at the bar (clinical opinion)', ['youdas2010']], ['Grip', 'Overhand, a little wider than the shoulders (clinical opinion)', []], ['Chin height', 'Chest reaches toward the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted at the top (clinical opinion)', []], ['Tempo', 'Explosive up (under 1 s), about 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Warm up with easy pull-ups first; fast reps load the elbows and shoulders.']), { modify: ['Fast concentric chin-up to the chin only.'], regressions: ['Pull-up with a fast pull.'], progressions: ['Clapping pull-up.', 'Weighted explosive pull-up.'] }),
  act: F.act2({ lats: [0.15, 0.95], biceps: [0.1, 0.8], rhomboids_midtrap: [0.15, 0.7], post_deltoid: [0.1, 0.55], pec: [0.05, 0.35], forearm_flexors: [0.4, 0.8], core: [0.15, 0.5], obliques: [0.1, 0.3], triceps: [0.1, 0.2], infraspinatus: [0.15, 0.35], serratus: [0.15, 0.3] }),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.05, to: 1.65, label: 'Fast pull' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 26;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(6), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20, 45] });
const K = B.pullKeys({ topFlex: 145, topPitch: 14, clear: { dir: [-0.5, 0], min: 2.5 } });
K.top.spine = [-4, -8, -10]; K.top.neck = [-6, -6]; K.top.sc = { protract: -18, elevate: -10 };
K.m3.pitch = 10; K.m3.spine = [-3, -6, -8];
const seq = [['hang', 0], ['hang', 0.8], ['scap', 1.05], ['scap', 1.12], ['m1', 1.3], ['m2', 1.43], ['m3', 1.54], ['top', 1.65], ['top', 1.9], ['m3', 2.3], ['m2', 2.8], ['m1', 3.35], ['scap', 3.8], ['hang', 3.95], ['hang', 4.8]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set, Wt }) => { set('Tempo', 'setup', 'Hang 0.8 s, set 0.25 s'); set('Tempo', 'peak', `0.6 s up, 0.25 s at the top, 2 s down; sternum ${Math.round(Wt.spine_t6.p[1] - 212)} cm from bar height`); },
});
