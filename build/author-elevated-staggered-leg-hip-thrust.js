// Elevated Staggered Leg Hip Thrust:
// lying on the back on the floor with both heels on top of a 40 cm flat bench in a staggered stance: the right
// (working) heel about 16 cm closer to the hips than the left, whose knee is straighter (about 90 degrees at the top), so
// the right leg does most of the work. The hip rise is capped where the far hip reaches its extension limit. Arms on the floor by the sides (planted). Drive through the heels and lift the
// pelvis until shoulders, hips and right knee line up, squeeze, lower slowly. Authored with the right leg working (the
// player mirrors). Built from author-glute-bridge-two-legs-on-bench.js (b6-14 makeBridge) with per-foot targets.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const D = require('./families/dumbbell');
const X = require('./families/b6-14');
const Bf = require('./families/b4-floorpush');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'elevated-staggered-leg-hip-thrust', name: 'Elevated Staggered Leg Hip Thrust', url: '',
  aliases: ['Feet-elevated staggered glute bridge', 'Bench staggered-stance hip lift', 'Elevated B-stance bridge'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Flat bench', 'Mat'],
  mechanics: 'Isolation (hip extension, staggered stance)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['glute_max_r', 'glute_max_l'], synergist: ['hamstrings_r', 'hamstrings_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l', 'adductors_r', 'adductors_l'], lengthened: ['hip_flexors_r', 'hip_flexors_l'] },
  notes: { glute_max_r: 'Drives the hips up (Lehecka 2017; Macadam 2019).', glute_max_l: 'Drives the hips up (Lehecka 2017; Macadam 2019).', hamstrings_r: 'Work more with the feet raised (clinical opinion).', hamstrings_l: 'Work more with the feet raised (clinical opinion).', core: 'Stops the ribs flaring and the low back arching.', spinal_extensors_r: 'Hold the top position.', spinal_extensors_l: 'Hold the top position.', glute_med_r: 'Keep the knees in line.', glute_med_l: 'Keep the knees in line.', adductors_r: 'Keep the knees from drifting apart.', adductors_l: 'Keep the knees from drifting apart.', hip_flexors_r: 'Lengthen at the top.', hip_flexors_l: 'Lengthen at the top.' },
  breathing: { pattern: 'Breathe out as the hips rise, breathe in as they lower.', cadence: 'About 1.5 s up, 1 s squeeze, 2 s down' },
  rx: { sets: '2-4', reps: '8-12 per side', tempo: '1.5-1-2-0', progression: 'Single leg on the bench, then a weight on the hips' },
  phases: [
    { id: 'setup', label: 'Staggered heels on the bench', end: 0.8, cue: 'Lie on the back, heels on a flat bench: right heel close to the hips, left heel a little farther out; arms by the sides.', w: 0.1 },
    { id: 'up', label: 'Hips up', end: 2.3, breath: 'exhale', cue: 'Breathe out, drive mostly through the right heel and lift the hips until the right knee, hips and shoulders line up.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 3.3, cue: 'Squeeze the glutes; ribs down, no arching.', w: 1 },
    { id: 'down', label: 'Lower', end: 5.3, breath: 'inhale', cue: 'Breathe in and lower the hips slowly to the floor.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 6.0, cue: 'Touch down lightly and repeat.', w: 0.1 },
  ],
  mistakes: [['Pushing equally through both legs', 'Let the far leg only steady you; drive through the near heel.'], ['Hips tilting to one side', 'Keep the pelvis level as it rises.'], ['Arching the low back at the top', 'Stop when the body is in a straight line; ribs down.'], ['Hamstring cramp', 'Move the bench a little closer.']],
  kin: [['Hip extension', 'Hips rise to neutral (knee-hip-shoulder line straight) (Lehecka 2017)', ['lehecka2017', 'macadam2019']], ['Knee flexion', 'Working (near) knee about 90 degrees at the top, far knee straighter (clinical opinion)', []], ['Hip height', 'Hips rise well above the floor (clinical opinion)', []], ['Tempo', 'Controlled up, squeeze, slow down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench that cannot slide.', 'Neck: keep the weight on the upper back, not the neck.'], modify: ['Lower step instead of a bench.'], regressions: ['Glute Bridge Two Legs on Bench (feet level).'], progressions: ['Elevated Single Leg Hip Thrust.', 'Weight on the hips.'] },
  act: { glute_max_r: [0.08, 0.7], glute_max_l: [0.06, 0.42], hamstrings_r: [0.06, 0.5], hamstrings_l: [0.05, 0.35], core: [0.1, 0.3], spinal_extensors_r: [0.08, 0.3], spinal_extensors_l: [0.08, 0.3], glute_med_r: [0.05, 0.22], glute_med_l: [0.05, 0.22], adductors_r: [0.05, 0.18], adductors_l: [0.05, 0.18] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.3, label: 'Hips rise' }],
  checks: { plantedContacts: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] },
});

const BH = 40, PITCH = +(process.env.PITCH || -30);
const qR = H.footQ(PITCH, 0), rot = (s) => (s === 'r' ? qR : L.Q.mirrorZ(qR));
const ankleY = (s) => { const A = [0, 20, s === 'r' ? 10 : -10]; return +(BH + 20 - Bf.footMin(A, rot(s), s) + 0.03).toFixed(2); }; // heel on the bench top
const Bq = X.makeBridge({ kneeTop: +(process.env.KT || 90), footRot: rot, ankleY });
const STAG = +(process.env.STAG || 16);
const FEET = { r: Bq.footT('r', Bq.AX - STAG), l: Bq.footT('l', Bq.AX) };
let DPT = Bq.topFor(FEET);
const hipL = (dP) => Bq.poseAt(1, { feet: FEET, dP }).ch.hip_l.flex;
if (hipL(DPT * 1.02) < -19) { let a = 0, b = DPT; for (let i = 0; i < 20; i++) { const mm = (a + b) / 2; if (hipL(mm * 1.02) < -19) b = mm; else a = mm; } DPT = +a.toFixed(2); }
const at = (f) => Bq.poseAt(f, { feet: FEET, dP: DPT * f });
const poses = { lie: at(0), u25: at(0.25), u50: at(0.5), u75: at(0.75), top: at(1), squeeze: at(1.02), d75: at(0.75), d50: at(0.5), d25: at(0.25), touch: at(0.03) };
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'u25' }, { t: 1.6, pose: 'u50' }, { t: 1.95, pose: 'u75' }, { t: 2.3, pose: 'top' }, { t: 2.8, pose: 'squeeze' }, { t: 3.3, pose: 'top' },
  { t: 3.8, pose: 'd75' }, { t: 4.3, pose: 'd50' }, { t: 4.8, pose: 'd25' }, { t: 5.3, pose: 'touch' }, { t: 5.6, pose: 'lie' }, { t: 6.0, pose: 'lie' }];
// bench under the feet: pad from 10 cm behind the ankles (toward the head) running away from the athlete
const bench = D.bench({ x: r1(Bq.AX + 18), seat: 56, height: BH, width: 30, angle: 0, back: 50, side: 1 }).prop;
const pad = { id: 'pad', center: [r1(Bq.AX + 18 - 28 + 53), BH - 6, 0], size: [106, 6, 30] };
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
C.finish({
  meta: m, contacts: Bq.contacts, poses, keyframes, props: [bench], planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'], measure: 'rootTravel', pad: 2, label: 'elevated-staggered-leg-hip-thrust',
  boxes: [{ box: pad, skip: /^(hand|thumb|foot)_/ }], kin: (set) => {
    set('Hip extension', 'setup', `Hip ≈${Math.round(poses.lie.ch.hip_r.flex)}° flexion (lying)`); set('Hip extension', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°)`);
    set('Knee flexion', 'setup', `Right ≈${Math.round(H.kneeOf(Wl, 'r'))}°, left ≈${Math.round(H.kneeOf(Wl, 'l'))}°`); set('Knee flexion', 'peak', `Right ≈${Math.round(H.kneeOf(Wt, 'r'))}°, left ≈${Math.round(H.kneeOf(Wt, 'l'))}° at the top (right heel ${STAG} cm closer than the left)`);
    set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor; heels on a ${BH} cm bench`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm (+${r1(Wt.hip_r.p[1] - Wl.hip_r.p[1])} cm)`);
    set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.5 s up, 1.0 s squeeze, 2.0 s down, 0.7 s reset');
  },
});
console.log('  feet x', Bq.AX, 'roll', DPT);
