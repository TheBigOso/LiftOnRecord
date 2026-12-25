// Gironda Sternum Chin:
// underhand grip about shoulder width on a free-standing pull-up bar. From a dead hang,
// pull while leaning the trunk back and arching the upper back, head tipped back and legs drifting forward with bent
// knees, until the upper chest (sternum) comes up to the bar with the elbows driven down and back past the trunk; lower
// under control to a full hang. Bilateral. Hands planted (b6-15 hang via families/b7-22 hangSet; chin-up keys with an
// increasing backward lean, spine extension and hip flexion, each key placed clear of the bar).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'gironda-sternum-chin';
const meta = F.meta({
  id: ID, name: 'Gironda Sternum Chin', url: '',
  aliases: ['Gironda sternum chin-up', 'Sternum chin-up', 'Sternum pull-up'], bodyPart: 'Back (lats, mid-back) and arms (biceps)', secondary: ['Mid-back (rhomboids, middle trapezius)', 'Arms (biceps, forearms)', 'Rear shoulders'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder extension, scapular retraction, elbow flexion, thoracic extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: F.both('lats', 'rhomboids_midtrap', 'biceps'), synergist: F.both('post_deltoid', 'pec', 'forearm_flexors', 'spinal_extensors'), stabilizer: ['core', ...F.both('obliques', 'triceps', 'infraspinatus', 'serratus')], lengthened: [] },
  notes: Object.assign({}, PULL.notes, F.notes2({ rhomboids_midtrap: 'Squeeze the shoulder blades hard as the chest meets the bar (clinical opinion).', spinal_extensors: 'Arch the upper back and lean back (clinical opinion).' })),
  breathing: { pattern: 'Breathe out as you pull the chest to the bar, breathe in on the way down.', cadence: 'About 1.2 s up, 2 s down' },
  rx: { sets: '3-4', reps: '4-8', tempo: '1-1-2-0', rest: '2 min', load: 'Bodyweight', progression: 'More reps, then a slower lowering' },
  phases: PULL.phases('Lean back, arch and pull the chest up toward the bar, elbows driving down and back.', 'Upper chest at the bar, head back, shoulder blades squeezed.'),
  mistakes: [['Stopping at chin height', 'Keep pulling until the upper chest reaches the bar.'], ['Staying upright', 'Lean back and arch as you rise.'], ['Kipping with the legs', 'Legs drift forward slowly; no swing.'], ['Dropping from the top', 'Lower under control to straight arms.']],
  kin: [...PULL.kin('Underhand, about shoulder width (clinical opinion)').slice(0, 2), ['Chest height', 'Upper chest (sternum) to the bar (clinical opinion)', []], ['Trunk lean', 'Trunk leans back progressively, about 30-45 degrees at the top (clinical opinion)', []], ['Shoulder blades', 'Fully retracted and depressed at the top (clinical opinion)', []], ['Tempo', 'About 1.2 s up, 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Shoulder pain in the extended top position: stop at chin height (clinical opinion).', 'Low-back pain: less arch (clinical opinion).']), { modify: ['Chin-up to the upper chest with less lean.'], regressions: ['Chin-up.', 'Inverted row.'], progressions: ['Weighted sternum chin.'] }),
  act: Object.assign({}, PULL.act, F.act2({ rhomboids_midtrap: [0.15, 0.85], post_deltoid: [0.1, 0.6], spinal_extensors: [0.1, 0.45], lats: [0.15, 0.85] })),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Lean back and rise' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 18;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.under(2), pole: { r: [1, -0.3, 0.45], l: [1, -0.3, -0.45] }, plane: [45, 75] });
const TOPF = +(process.env.GF || 150), TOPP = +(process.env.GP || 30);
const K = B.pullKeys({ topFlex: TOPF, topPitch: TOPP });
const GX = +(process.env.GX || 8), XS = { m2: -3 + GX * 0.4, m3: -3 + GX * 0.8, top: -3 + GX };
const LEAN = { hang: [0, [0, 0, 0], [0, 0], [4, 16, -28]], scap: [4, [-2, -3, -3], [-3, -3], [8, 20, -28]], m1: [TOPP * 0.3, [-3, -5, -6], [-5, -5], [16, 30, -28]], m2: [TOPP * 0.6, [-4, -8, -10], [-8, -8], [26, 40, -28]], m3: [TOPP * 0.85, [-5, -10, -12], [-10, -12], [34, 48, -28]], top: [TOPP, [-6, -11, -14], [-12, -16], [38, 52, -28]] };
for (const [n, k] of Object.entries(K)) { const [p, sp, nk, lg] = LEAN[n]; k.pitch = p; k.spine = sp; k.neck = nk; k.legs = B.legs(...lg); k.clear = { dir: [-0.5, 0], min: 2 }; if (XS[n] != null) k.x = XS[n]; }
const chest = (W) => W.spine_t6.p[1] - Hh.barH;
F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Underhand, grip points ${2 * GZ} cm apart`, minChin: 5,
  kin: ({ set, Wt, Wh }) => {
    set('Chest height', 'setup', `Upper back (T6) ${Math.round(-chest(Wh))} cm below the bar in the hang`); set('Chest height', 'peak', `Chest at bar level (T6 ${chest(Wt).toFixed(1)} cm from the bar height)`);
    set('Trunk lean', 'setup', 'Upright hang'); set('Trunk lean', 'peak', `Trunk ${Math.round(L.V.angle(L.V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]))}° back from vertical, upper back arched`);
    set('Shoulder blades', 'setup', `Elevated (${K.hang.sc.elevate}) in the hang`); set('Shoulder blades', 'peak', `Retracted and depressed (protract ${K.top.sc.protract}, elevate ${K.top.sc.elevate})`);
    set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down');
    console.log(`  T6-bar ${chest(Wt).toFixed(1)} trunk ${L.V.angle(L.V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]).toFixed(0)} T6x ${Wt.spine_t6.p[0].toFixed(1)} chestClear ${Hh.barClear(Wt, Hh.TRUNK).d.toFixed(1)}`);
  },
});
