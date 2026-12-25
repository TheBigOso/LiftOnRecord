// Suspender Lunge Back Crossover:
// facing a suspension anchor on a pull-up bar, a handle in each hand with long arms and the straps taut. The
// right leg steps back and across behind the left (a curtsy lunge): right foot on its ball behind and past the left foot,
// left foot flat in front. Lower until the front knee is about 90 degrees with the hips square to the anchor, then drive
// back up through the front foot. Drawn as a stationary crossover split stance (lunge family solve, geometry as
// author-dumbbell-curtsy-lunge.js); each hand rides its own strap sphere (b8-48 strapLunge). Authored with the right leg
// crossing back; the player mirrors it. "Suspender Side Cross Lunge" is the same crossover lunge.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const LU = require('./families/lunge');
const F = require('./families/b7-17');
const P = require('./families/b8-48');
const ID = 'suspender-lunge-back-crossover', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Suspender Lunge Back Crossover', url: '', refTitle: 'Suspender Lunge Back Crossover',
  aliases: ['Suspension curtsy lunge', 'TRX crossover lunge', 'Suspension crossing back lunge'], bodyPart: 'Thighs', secondary: ['Glutes', 'Hip abductors', 'Core'], equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (hip and knee extension, frontal-plane control)', plane: 'Multiplanar', side: 'left', laterality: 'Unilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['quads_l', 'glute_max_l'], synergist: ['glute_med_l', 'adductors_l', 'hamstrings_l'], stabilizer: ['core', 'obliques*', 'calves*', 'lats*', 'forearm_flexors*'] },
  notes: { quads_l: 'Straightens the front knee.', glute_max_l: 'Extends the front hip out of the bottom.', glute_med_l: 'Works hard to keep the front knee and pelvis level in the crossover (Muyor 2020).', adductors_l: 'Help from the bottom.', hamstrings_l: 'Help extend the hip.', core: 'Holds the trunk upright.', obliques: 'Keep the hips square to the anchor.', calves: 'Balance on the back ball of the foot.', lats: 'Pull on the straps to assist.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe in as you lower, breathe out as you drive up.', 'About 1.6 s down, 1.2 s up'],
  rx: { sets: '3', reps: '8-12 per leg', tempo: '2-1-1-0', progression: 'Use the straps less' },
  phases: [
    { id: 'setup', label: 'Crossover stance', end: 0.6, cue: 'Face the anchor, handles in front with long arms; right foot back and across behind the left, on its ball.', w: 0.15 },
    { id: 'lower', label: 'Lower', end: 2.2, breath: 'inhale', cue: 'Lower until the front knee is about 90 degrees; hips square to the anchor.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 2.5, breath: 'hold', cue: 'Back knee near the floor behind the front heel.', w: 0.8 },
    { id: 'rise', label: 'Drive up', end: 3.7, breath: 'exhale', cue: 'Drive through the front foot back to the top.', w: 1 },
    { id: 'reset', label: 'Top', end: 4.2, cue: 'Straps taut; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Hips twisting open', 'Keep both hips facing the anchor.'], ['Front knee caving in', 'Push it out over the little toes.'], ['Hanging on the straps', 'Use them only for balance.'], ['Leaning forward', 'Stay tall.']],
  kin: [['Front knee', 'About 90 degrees at the bottom (standard technique)', []], ['Crossover', 'Back foot behind and past the front foot (standard technique)', []], ['Straps', 'Arms long, straps taut; each hand on its strap arc (geometry)', []]],
  sources: ['muyor2020', 'farrokhi2008'],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Knee pain: shorten the crossover and the range (clinical opinion).'], modify: ['Smaller crossover.'], regressions: ['Straight back lunge on the straps.'], progressions: ['Hands off the straps.'] },
  props: [],
  checks: { plantedContacts: ['leg_l', 'ball_r'], stillJoints: ['ankle_r', 'ankle_l'] },
});
const LF = LU.makeFamily({ toe: 6, half: 9 });
const BX = ENV('BX', -58), BZ = ENV('BZ', -27);
const LEFT = { c: 'flat', x: 0, z: -9 };
const base = (x, z, pitch) => ({ root: [x, 80, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ } } });
const KT = [ENV('KT0', 28), ENV('KT1', 36)];
const S = { top: LF.solveRoot(base(-20, -10, -2), { knee: KT[0], side: 'l', paths: ['root.0', 'root.1'], extra: [(W) => [(LF.kneeOf(W, 'r') - KT[1]) * 0.5]] }), bottom: LF.rootY(base(-25, -12, -6), ENV('KB', 90), 'l') };
const at = (f) => { const s = clone(S.top); s.root = S.top.root.map((v, i) => r1(v + (S.bottom.root[i] - v) * f)); s.pitch = r1(S.top.pitch + (S.bottom.pitch - S.top.pitch) * f); return s; };
const res = P.strapLunge(meta, { LF, specs: at, AD: ENV('AD', 80), AZ: ENV('AZ', 14), barY: ENV('BY', 215), reachFlex: 14, phaseIds: ['lower', 'bottom', 'rise'] });
const { ex, Wt, Wb, lp, rep } = res;
const fails = res.fails.slice();
const set = H.setKin(ex);
set('Front knee', 'setup', `≈${Math.round(LU.kneeOf(Wt, 'l'))}° at the top`); set('Front knee', 'peak', `≈${Math.round(LU.kneeOf(Wb, 'l'))}° at the bottom`);
set('Crossover', 'setup', `Back ball of the foot ${-BX} cm behind and ${-BZ - 9} cm past the front foot`); set('Crossover', 'peak', `Back knee ${r1(Wb.knee_r.p[1])} cm off the floor`);
set('Straps', 'setup', `One strap per hand, ${res.Ls} cm, anchors ${2 * res.A.r[2]} cm apart`); set('Straps', 'peak', `Length held within ${r1(lp.strap[1] - lp.strap[0])} cm; at least ${lp.clear.d} cm off the body`);
const pk = F.fit(ex, 'kneeFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} knee ${Math.round(LU.kneeOf(Wt, 'l'))}->${Math.round(LU.kneeOf(Wb, 'l'))} armErr ${res.worst} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} ${JSON.stringify(lp)}`);
F.fail(ID, fails);
