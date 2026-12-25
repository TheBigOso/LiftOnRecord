// Suspender Abduction Lunge: a
// suspension side lunge. Facing a suspension anchor on a pull-up bar, a handle in each hand with long arms and the
// straps taut, feet in a wide stance (about one leg length between the ankles), toes forward. Sit the hips back and over
// to the right, bending the right knee to about 85 degrees while the left leg stays straight, then push back to the
// centre. Drawn as a stationary wide stance (lunge family; depth search as author-side-lunge.js) with the trunk kept
// more upright because the straps take some weight; each hand rides its own strap sphere (b8-48 strapLunge). Authored
// to the right; the player mirrors it.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const LU = require('./families/lunge');
const F = require('./families/b7-17');
const P = require('./families/b8-48');
const ID = 'suspender-abduction-lunge', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Suspender Abduction Lunge', url: '', refTitle: 'Suspender Abduction Lunge',
  aliases: ['Suspension side lunge', 'TRX lateral lunge', 'Suspension lateral lunge'], bodyPart: 'Thighs (adductors and quadriceps)', secondary: ['Glutes', 'Core'], equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (hip and knee, frontal plane)', plane: 'Frontal', side: 'right', laterality: 'Unilateral', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['quads_r', 'glute_max_r', 'adductors_r'], synergist: ['adductors_l', 'glute_med_r', 'hamstrings_r'], stabilizer: ['core', 'calves*', 'lats*', 'forearm_flexors*'] },
  notes: { quads_r: 'Bends and straightens the lunging knee (Riemann 2013).', glute_max_r: 'Extends the hip out of the bottom.', adductors_r: 'Work hard in the side lunge to push back to the centre.', adductors_l: 'Lengthen on the straight leg and help pull back in.', glute_med_r: 'Keeps the knee in line over the foot.', hamstrings_r: 'Help extend the hip.', core: 'Holds the trunk tall.', calves: 'Balance.', lats: 'Pull on the straps to assist.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe in as you sit to the side, breathe out as you push back.', 'About 1.6 s down, 1.2 s up'],
  rx: { sets: '3', reps: '8-12 per side', tempo: '2-1-1-0', progression: 'Use the straps less, then add a step out' },
  phases: [
    { id: 'setup', label: 'Wide stance', end: 0.6, cue: 'Face the anchor, handles in front with long arms, feet wide, toes forward.', w: 0.15 },
    { id: 'lower', label: 'Sit to the right', end: 2.2, breath: 'inhale', cue: 'Sit the hips back and over the right foot; left leg straight.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 2.5, breath: 'hold', cue: 'Right knee over the foot, chest up.', w: 0.8 },
    { id: 'rise', label: 'Push back', end: 3.7, breath: 'exhale', cue: 'Push through the right foot back to the centre.', w: 1 },
    { id: 'reset', label: 'Centre', end: 4.2, cue: 'Straps taut; repeat, then switch sides.', w: 0.15 },
  ],
  mistakes: [['Knee caving in', 'Keep the knee over the middle of the foot.'], ['Heel lifting', 'Keep the whole foot down.'], ['Hanging on the straps', 'Use them only for balance.'], ['Rounding the back', 'Hips back, chest up.']],
  kin: [['Lunging knee', 'About 80-90 degrees at the bottom (Riemann 2013)', ['riemann2013']], ['Straight leg', 'Stays nearly straight (standard technique)', []], ['Straps', 'Arms long, straps taut; each hand on its strap arc (geometry)', []]],
  sources: ['riemann2013'],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Groin or knee pain: narrow the stance and the depth (clinical opinion).'], modify: ['Narrower stance.'], regressions: ['Shallower side lunge.'], progressions: ['Hands off the straps.', 'Step out into each lunge.'] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['ankle_r', 'ankle_l'] },
});
const LF = LU.makeFamily({ toe: 8, half: 9 });
const OUT = ENV('OUT', 40);
const flat = (x, z) => ({ c: 'flat', x, z });
const wide = { r: flat(0, OUT), l: flat(0, -OUT) };
const wideTop = LF.rootY({ root: [-2, 85, 0], pitch: -3, spine: { l5: 0, t12: 0, t6: 0 }, feet: wide }, ENV('KT', 10), 'r');
const BOTTOM_X = ENV('BX', -22), KB = ENV('KB', 85);
const depth = (f) => {
  if (f === 0) return clone(wideTop);
  const x = r1(wideTop.root[0] + (BOTTOM_X - wideTop.root[0]) * f), pitch = r1(-3 - ENV('PB', 20) * f), spine = { l5: r1(-2 * f), t12: 0, t6: r1(2 * f) };
  const atz = (z) => LF.rootY({ root: [x, 84, z], pitch, spine, feet: wide }, 10, 'l');
  let lo = 0, hi = OUT, best = null;
  for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2, sp = atz(z); best = sp; if (LF.kneeOf(LF.fk(LF.build(sp)), 'r') < wideTop.kneeR + (KB - 10) * f) lo = z; else hi = z; }
  best.root[2] = r1(best.root[2]); return best;
};
wideTop.kneeR = LF.kneeOf(LF.fk(LF.build(wideTop)), 'r');
const res = P.strapLunge(meta, { LF, specs: depth, FS: [0, 0.08, 0.16, 0.25, 0.34, 0.43, 0.52, 0.61, 0.7, 0.79, 0.88, 0.95, 1], AD: ENV('AD', 80), AZ: ENV('AZ', 14), barY: ENV('BY', 215), reachFlex: 14, phaseIds: ['lower', 'bottom', 'rise'] });
const { ex, Wt, Wb, lp, rep } = res;
const fails = res.fails.slice();
const set = H.setKin(ex);
set('Lunging knee', 'setup', `≈${Math.round(LU.kneeOf(Wt, 'r'))}° in the wide stance`); set('Lunging knee', 'peak', `≈${Math.round(LU.kneeOf(Wb, 'r'))}° at the bottom`);
set('Straight leg', 'setup', `≈${Math.round(LU.kneeOf(Wt, 'l'))}°; ankles ${2 * OUT} cm apart`); set('Straight leg', 'peak', `≈${Math.round(LU.kneeOf(Wb, 'l'))}°; pelvis ${r1(Wb.pelvis.p[2])} cm toward the right foot`);
set('Straps', 'setup', `One strap per hand, ${res.Ls} cm, anchors ${2 * res.A.r[2]} cm apart`); set('Straps', 'peak', `Length held within ${r1(lp.strap[1] - lp.strap[0])} cm; at least ${lp.clear.d} cm off the body`);
const pk = F.fit(ex, 'kneeFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} knee ${Math.round(LU.kneeOf(Wt, 'r'))}->${Math.round(LU.kneeOf(Wb, 'r'))} left ${Math.round(LU.kneeOf(Wb, 'l'))} pelvisZ ${r1(Wb.pelvis.p[2])} armErr ${res.worst} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} ${JSON.stringify(lp)}`);
F.fail(ID, fails);
