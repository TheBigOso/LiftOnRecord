// Wide Grip Pull-up On Dip Cage:
// hanging from the straight top bar of a dip cage / power tower with an overhand grip well wider than the shoulders
// (grip points 76 cm apart); the cage's parallel dip bars sit below, either side of the hanging body. Dead hang, set the
// shoulder blades, pull until the chin clears the bar with the elbows travelling down and out, lower to a full hang.
// Bilateral. Hands planted (b6-15 hang via families/b7-22 hangSet; keys of author-pull-up.js / author-wide-chin-up.js).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const GB = require('./families/gear-benches');
const { B, PULL } = F;

const ID = 'wide-grip-pull-up-on-dip-cage';
const meta = F.meta({
  id: ID, name: 'Wide Grip Pull-up On Dip Cage', url: '',
  aliases: ['Wide-grip pull-up on a power tower', 'Wide overhand pull-up (dip cage)', 'Power tower wide pull-up'], bodyPart: 'Back (lats)', secondary: ['Arms (biceps, brachialis, forearms)', 'Mid-back', 'Core'],
  equipment: ['Dip cage / power tower (straight top bar, dip bars below)'], difficulty: 'Advanced', mechanics: 'Compound (shoulder adduction, scapular depression, elbow flexion)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: PULL.muscles,
  notes: Object.assign({}, PULL.notes, F.notes2({ lats: 'Prime mover; the wide overhand grip makes the pull mostly shoulder adduction (Youdas 2010).', infraspinatus: 'Centres the shoulder in the wide overhand position (clinical opinion).' })),
  breathing: PULL.breathing, rx: PULL.rx,
  phases: PULL.phases('Drive the elbows down and out until the chin clears the bar.', 'Chin over the bar, chest up, shoulders down.'),
  mistakes: [['Kipping or swinging', 'Start each rep from a still hang between the dip bars.'], ['Half reps', 'Straight arms at the bottom, chin over the bar at the top.'], ['Shrugging at the top', 'Keep the shoulders down away from the ears.'], ['Grip so wide the shoulders pinch', 'Bring the hands in until the shoulders feel comfortable.']],
  kin: PULL.kin('Overhand, about 1.5 to 2 times shoulder width (clinical opinion)'),
  safety: Object.assign(PULL.safety(['Check the tower is stable and does not tip before hanging from it.']), { modify: ['Use a shoulder-width grip.'], regressions: ['Band-assisted wide pull-up.', 'Wide pull-up negative.'], progressions: ['Weighted wide pull-up.'] }),
  act: PULL.act,
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  cite: ['youdas2010'],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});

const GZ = 38;
const Hh = F.hangSet({ barH: 214, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(6), pole: { r: [0.3, -0.3, 1], l: [0.3, -0.3, -1] }, plane: [10, 30] });
const K = B.pullKeys({ topFlex: 138, topPitch: 5 });
const ds = GB.dipStation({ x: 0, params: { barH: 98, gap: 60, barLen: 70 } });
const out = F.pullRun(ID, meta, Hh, K, PULL.seq, {
  props: [ds.prop], gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set, ex }) => {
    set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down');
    let worst = { d: 1e9 }; const tl = L.R.buildTimeline(ex);
    for (let i = 0; i <= 300; i++) { const t = (i / 300) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), b = GB.bodyClear(W, ds, {}); if (b.d < worst.d) worst = Object.assign(b, { t: +t.toFixed(2) }); }
    console.log('  dip cage clearance', JSON.stringify(worst));
    if (worst.d < 0.5) { console.error(`FAIL ${ID}: body into the dip bars`); process.exitCode = 1; }
  },
});
