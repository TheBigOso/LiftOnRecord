// Wide Grip Rear Pull-Up:
// behind-the-neck pull-up. Overhand grip well wider than the shoulders (grip points 78 cm apart) on a free-standing
// pull-up bar. From a dead hang the body rises in front of the bar with the trunk upright and the head tipped forward, so
// the bar passes behind the head and the upper back of the neck comes up toward it; the elbows drive straight down to
// the sides. Lower to a full hang. Bilateral. Hands planted on the bar (b6-15 hang via families/b7-22 hangSet and
// pullRun); the keys are placed in front of the bar (root steps forward until the face and head clear it).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'wide-grip-rear-pull-up';
const meta = F.meta({
  id: ID, name: 'Wide Grip Rear Pull-Up', url: '',
  aliases: ['Behind-the-neck pull-up', 'Wide-grip behind-neck pull-up', 'Rear pull-up'], bodyPart: 'Back (lats, upper back)', secondary: ['Arms (biceps, forearms)', 'Mid-back (rhomboids, middle trapezius)', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder adduction in the frontal plane, scapular depression and retraction, elbow flexion)', plane: 'Frontal', side: 'bilateral', cam: 'threeQuarter',
  muscles: PULL.muscles, notes: Object.assign({}, PULL.notes, F.notes2({ rhomboids_midtrap: 'Squeeze the shoulder blades together as the elbows come down behind the line of the body (clinical opinion).' })),
  breathing: PULL.breathing, rx: { sets: '3-4', reps: '5-10', tempo: '1-1-2-0', rest: '90-150 s', load: 'Bodyweight', progression: 'More reps; keep the range pain free' },
  phases: PULL.phases('Pull the elbows straight down to the sides, head tipped forward so the bar passes behind it.', 'Back of the neck near the bar, elbows under the hands.'),
  mistakes: [['Forcing the head under the bar', 'Tip the head only as far as is comfortable; stop if the shoulders pinch.'], ['Swinging into the rep', 'Start each rep from a still hang.'], ['Neck cranked hard forward', 'Chin tucked gently, not jammed to the chest.'], ['Half reps', 'Straight arms at the bottom.']],
  kin: PULL.kin('Overhand, about 1.7-2 times shoulder width (clinical opinion)').map((r) => (r[0] === 'Chin height' ? ['Chin height', 'Body rises in front of the bar until the bar is behind the head, near the base of the neck (clinical opinion)', []] : r)),
  safety: Object.assign(PULL.safety(['Behind-the-neck pulling needs good shoulder external rotation; skip it with shoulder impingement or instability (clinical opinion).', 'Never force the neck forward under load.']), { modify: ['Pull to the front of the bar instead.'], regressions: ['Behind-the-neck lat pulldown with a light load.', 'Wide grip pull-up to the front.'], progressions: ['Slower lowering.'] }),
  act: Object.assign({}, PULL.act, F.act2({ lats: [0.15, 0.85], rhomboids_midtrap: [0.15, 0.7], post_deltoid: [0.1, 0.55], biceps: [0.1, 0.6], infraspinatus: [0.15, 0.4] })),
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises in front of the bar' }],
  cite: ['youdas2010'],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 39;
const Hh = F.hangSet({ barH: 214, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(16), pole: { r: [-0.2, -0.3, 1], l: [-0.2, -0.3, -1] }, plane: [10, -10, 30], x0: 0 });
const K = B.pullKeys({ topFlex: 118, topPitch: 0, hangFlex: 10 });
const NECK = { hang: [0, 0], scap: [2, 2], m1: [8, 6], m2: [16, 12], m3: [20, 16], top: [24, 18] };
const PITCH = { hang: 0, scap: -1, m1: -3, m2: -4, m3: -4, top: -4 };
for (const [n, k] of Object.entries(K)) { k.neck = NECK[n]; k.pitch = PITCH[n]; k.spine = [0, 1, 2]; k.x = 0; k.clear = { dir: [0.5, 0], min: 3, skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/ }; }
F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  minChin: -40,
  chinOf: (poses) => { const W = L.fk(poses.top, Hh.contacts); return W.neck_c7.p[1] - Hh.barH; },
  kin: ({ set, poses, chin }) => { const W = L.fk(poses.top, Hh.contacts); set('Chin height', 'peak', `Bar behind the head: base of the neck ${Math.abs(chin).toFixed(0)} cm ${chin >= 0 ? 'above' : 'below'} the bar, nape ${(Hh.G.r[0] - W.neck_c7.p[0]).toFixed(0)} cm in front of it`); set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down'); },
});
