// Shrimp Slight Squat Supported Wall:
// a partial (slight) shrimp squat with both palms resting on a wall in front for balance: stand on the right foot with the
// left knee bent and the left heel up behind toward the glutes, sit the hips a little back and down on the right leg (a
// quarter-depth single-leg squat, back knee well above the floor), then stand tall. Right foot and both hands planted.
// Authored on the right leg (the player mirrors). Single-leg keys from the shrimp squat (b7-32 singleBack on single.js, as
// author-shrimp-squat.js) at a shallow depth; wall hands as in author-narrow-lunge-with-wall-supported.js.
const L = require('./lib');
const { r1, clone } = L;
const B32 = require('./families/b7-32');
const H = require('./families/hips');
const M = require('./families/b8-65');
const X = require('./families/b6-14');
const { makeSingle } = require('./families/single');

const ID = 'shrimp-slight-squat-supported-wall';
const meta = M.meta({
  id: ID, name: 'Shrimp Slight Squat Supported Wall', url: '',
  aliases: ['Wall-supported partial shrimp squat', 'Assisted shrimp quarter squat', 'Shrimp squat with wall support'], bodyPart: 'Thighs', secondary: ['Hips'],
  equipment: ['Body weight', 'Wall'], difficulty: 'Intermediate', mechanics: 'Compound (partial single-leg squat with hand support)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right', camera: 'side',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'hamstrings_l'], lengthened: ['quads_l', 'hip_flexors_l'] },
  notes: { quads_r: 'Single-leg knee extensors lower and raise the body.', glute_max_r: 'Hip extensor out of the bottom.', glute_med_r: 'Keeps the pelvis level on one leg (Muyor 2020).', hamstrings_l: 'Hold the free heel up behind.', core: 'Keeps the trunk steady; the wall takes part of the balance demand.' },
  kin: [['Stance knee', 'Partial single-leg squat, about 45-65 degrees (clinical opinion)', []], ['Free leg', 'Knee bent, heel up behind (clinical opinion)', []], ['Hands', 'Palms on the wall for balance only (clinical opinion)', []], ['Tempo', 'Controlled, about 1.5 s down (clinical opinion)', []]],
  sources: ['muyor2020'], planted: ['leg_r', 'arm_r', 'arm_l'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
  breathing: ['Inhale as you sit down, exhale as you stand.', 'About 1.5 s down, 1.2 s up'],
  rx: ['2-3', '8-12 per leg', '1.5-0.3-1.2-0', '2-3 times a week', 'Deeper range, then one hand, then the full shrimp squat'],
  phases: [
    ['setup', 'Balance at the wall', 0, 0.8, 'natural', 0.12, 'Face the wall, palms on it at chest height; stand on the right foot with the left heel up behind.'],
    ['lower', 'Sit down a little', 0.8, 2.3, 'inhale', 0.7, 'Sit the hips back and down a short way on the right leg, knee over the toes.'],
    ['bottom', 'Bottom', 2.3, 2.6, 'hold', 0.8, 'Pause; the back knee stays well above the floor.'],
    ['rise', 'Stand up', 2.6, 3.8, 'exhale', 1, 'Drive through the right heel to stand tall.'],
    ['reset', 'Reset', 3.8, 4.6, 'natural', 0.12, 'Balance; repeat, then switch legs.'],
  ],
  mistakes: [['Pulling on the wall', 'Keep the hands light.'], ['Knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Heel lifting', 'Sit back with the whole foot down.'], ['Letting the free foot drop', 'Keep the heel up behind.']],
  safety: { cautions: ['Knee pain: stay shallower.'], regressions: ['Two-leg squat holding the wall.'], progressions: ['Deeper shrimp squat with the wall.', 'Hands-free shrimp squat.'] },
  props: [{ id: 'wall', kind: 'wall', center: [100, 0, 0], size: [10, 220, 160] }],
});
const F = makeSingle({ toe: 6, half: 9 });
const KB = +(process.env.KB || 58);
const opts = { knee: (g) => 5 + (KB - 5) * g, th: (g) => r1(-14 + 6 * g), kn: (g) => r1(110 + 6 * g), pf: () => 50, pitch: (g) => -4 - 22 * g, rootX: (g) => -10 * g, spine: (g) => ({ l5: r1(-2 * g), t12: r1(-1 * g), t6: r1(1 * g) }) };
const at = (g) => F.pose(B32.singleBack(F, opts, g));
const raw = { stand: at(0), d25: at(0.3), d50: at(0.55), d75: at(0.8), bottom: at(1), settle: at(0.97) };
const arms = [H.wallHand('r'), H.wallHand('l')], contacts = [...F.contacts, ...arms];
const Wm = F.fk(raw.d50);
const HAND = H.wallHandTargets(Wm.shoulder_r.p, { flex: 70, drop: 8 });
const poses = {};
for (const [k, p0] of Object.entries(raw)) { let q = clone(p0); q.ch.sc_r = { protract: 6, elevate: 2 }; q.ch.sc_l = { protract: 6, elevate: 2 }; for (const c of arms) { const sd = c.id.slice(-1); q = H.fitArm(q, sd, c, HAND[sd], H.WALL_ARM_GUESS(sd)); delete q.__cost; q.ik[c.id] = { target: HAND[sd].slice(), weight: 1 }; } poses[k] = q; }
poses.r50 = poses.d50;
const keyframes = M.kfs([[0, 'stand'], [0.8, 'stand'], [1.3, 'd25'], [1.7, 'd50'], [2.0, 'd75'], [2.3, 'bottom'], [2.45, 'settle'], [2.6, 'bottom'], [3.2, 'r50'], [3.8, 'stand'], [4.6, 'stand']]);
const ex = H.module_(meta, contacts, poses, keyframes);
const face = Math.max(...Object.values(poses).map((p) => H.wallFaceX(p, contacts)));
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(face + 5), 0, 0], size: [10, 220, 160] }];
X.fitMeasure(ex, 'kneeFlexion');
const rep = H.loopReport(ex, { planted: ['leg_r', 'arm_r', 'arm_l'] });
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts);
const set = H.setKin(ex);
set('Stance knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°, back knee ${r1(Wb.knee_l.p[1])} cm above the floor`);
set('Free leg', 'setup', `Knee ≈${Math.round(H.kneeOf(Wt, 'l'))}°, heel up behind`); set('Free leg', 'peak', `Knee ≈${Math.round(H.kneeOf(Wb, 'l'))}°`);
set('Hands', 'setup', `Palms on the wall ${r1(HAND.r[1])} cm up`); set('Hands', 'peak', `Elbows ≈${Math.round(poses.stand.ch.elbow_r.flex)}° at the top, ≈${Math.round(poses.bottom.ch.elbow_r.flex)}° at the bottom`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.5 s down, 0.3 s pause, 1.2 s up, 0.8 s reset');
console.log(`Shrimp Slight Squat Supported Wall: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} measure ${JSON.stringify(ex.checks.measure)}`);
X.finishChecks(ex, ID, { slide: rep.slide, floor: rep.floor });
