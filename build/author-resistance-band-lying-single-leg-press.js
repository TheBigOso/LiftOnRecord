// Resistance Band Lying Single Leg Press:
// lying on the back on a mat, a band looped round the ball of the right
// foot, one end in each hand at the chest (elbows down beside the ribs, hands a little to the right). The left leg lies
// long on the mat. From the right knee drawn in toward the chest the right leg presses up and forward against the band
// until it is nearly straight at about 45 degrees to the floor, then bends back in under control. Both strands run from
// the hands to the ball of the right foot. authoredSide 'right' (the player mirrors it). Built like
// author-resistance-band-lying-leg-press.js with one working leg.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CA = require('./families/core-a');
const CH = require('./families/b3-chest');
const B5 = require('./families/b5-bandpush');
const BB = require('./families/b5-bandcore');
const G = require('./families/b6-10');
const B7 = require('./families/b7-03');
const ID = 'resistance-band-lying-single-leg-press';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B7.meta({
  id: ID, name: 'Resistance Band Lying Single Leg Press', url: '', aliases: ['Supine single-leg band press', 'One-leg band leg press lying', 'Lying banded single-leg press'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)'], equipment: ['Resistance band', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Compound (hip and knee extension, open chain)', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['quads_r'], synergist: ['glute_max_r', 'hamstrings_r'], stabilizer: ['core', 'hip_flexors_r', 'biceps*', 'forearm_flexors*'] },
  notes: { quads_r: 'Straighten the knee against the band.', glute_max_r: 'Extends the hip as the leg presses out.', hamstrings_r: 'Help extend the hip.', core: 'Keeps the low back and pelvis flat on the mat.', hip_flexors_r: 'Hold the leg up and control the return.', biceps: 'Hold the band ends at the chest.', forearm_flexors: 'Grip the band.' },
  breathing: ['Breathe out as you press, in as the knees come back.', 'About 1.2 s press, 1.8 s return'],
  rx: ['2-3', '12-20 per leg', '1.2 s press, brief pause, 1.8 s return', '2-3 times a week', 'Heavier band, then a slower return'],
  phases: [['setup', 'Knees in', 0, 0.6, 'inhale', 0.3, 'Lie on the back, band round the ball of the right foot, both ends in the hands at the chest, right knee drawn in, left leg long on the mat.'],
    ['press', 'Press', 0.6, 1.8, 'exhale', 1, 'Press the right foot up and forward until the leg is nearly straight at about 45 degrees.'],
    ['hold', 'Hold', 1.8, 2.2, 'hold', 1, 'Hold with the knee soft, low back and pelvis flat.'],
    ['return', 'Knees back in', 2.2, 4.0, 'inhale', 0.5, 'Bend the right knee back in toward the chest under control.'],
    ['reset', 'Reset', 4.0, 4.4, 'natural', 0.3, 'Pause with the knee in.']],
  mistakes: [['Arching the low back or rolling the pelvis as the leg presses out', 'Press higher (more vertical) and keep the pelvis level and flat.'], ['Snapping the knee straight', 'Stop just short of locking.'], ['Letting the band pull the knee in fast', 'Return over about 2 s.'], ['Lifting the head and shoulders', 'Keep the head and shoulders relaxed on the mat.']],
  kin: [['Knee flexion', 'From about 95 degrees to nearly straight (common coaching)'], ['Hip flexion', 'From about 110 degrees to about 45 degrees (common coaching)'], ['Band', 'From the hands to the balls of the feet; tension rises as the legs extend'], ['Tempo', 'About 1-1.5 s press and 2 s return (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Check the band for nicks; keep it on the balls of the feet so it cannot slip off.', 'Low back pain: press higher, toward vertical.'], modify: ['Lighter band.', 'Shorter range.'], regressions: ['Resistance band lying leg press (both legs).'], progressions: ['Heavier band.', 'Lever single-leg press.'] },
  camera: 'side', measure: 'kneeFlexion',
});
const B = CA.lie({ kneeFlex: 0 }), base = clone(B.pose);
base.ch.neck_c7 = { rot: 0, flex: 4 };
const W0 = L.fk(base), S0 = W0.shoulder_r.p;
const HZ = ENV('HZ', 30), HL = ENV('HL', -4), GRIP = [r1(S0[0] + ENV('GX', 16)), r1(S0[1] + ENV('GY', 28)), HZ], GRIPL = [GRIP[0], GRIP[1], -HL];
let arms = BB.armSide(base, [], 'r', () => ({ grip: GRIP, palm: V.norm([0, 0, -1]), wPalm: 1, guess: { plane: 60, elev: 30, axial: 0, pron: 90, flex: 110 } }));
const aerr = arms.__err; arms = BB.armSide(arms, [], 'l', () => ({ grip: GRIPL, palm: V.norm([0, 0, -1]), wPalm: 1, guess: { plane: 60, elev: 30, axial: 0, pron: 90, flex: 110 } })); delete arms.__err;
const legs = (hip, knee, ankle) => { const q = clone(arms); q.ch.hip_r = { flex: r1(hip), abd: ENV('ABD', 5), rot: 0 }; q.ch.knee_r = { flex: r1(knee) }; q.ch.ankle_r = { dorsi: r1(ankle) }; q.ch.hip_l = clone(base.ch.hip_l); q.ch.knee_l = clone(base.ch.knee_l); q.ch.ankle_l = clone(base.ch.ankle_l); return q; };
const H0 = ENV('H0', 105), K0 = ENV('K0', 95), H1 = ENV('H1', 48), K1 = ENV('K1', 6), N = 8;
const at = (f) => { const e = f * f * (3 - 2 * f); return legs(H0 + (H1 - H0) * e, K0 + (K1 - K0) * e, 5 - 15 * e); };
const path = []; for (let i = 0; i <= N; i++) path.push({ f: i / N, pose: at(1 - i / N) });
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 1, 70] }, ...B5.bandProps({ anchorJoint: 'toe_r', sides: ['r', 'l'], color: B5.COLOR.medium }).map((b) => Object.assign(b, { anchorJoint: 'toe_r' }))];
const rep = G.bandCheck(ID, ex, { planted: [], minLine: 0.5, skip: /^(hand|thumb|forearm|foot|toe)_/ });
const Wk = (p) => L.fk(p), kn = (W) => H.kneeOf(W, 'r');
const pk = Math.max(...Object.values(poses).map((p) => kn(Wk(p))));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 6) };
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, Wi = L.fk(at(0)), Wo = L.fk(at(1));
set('Knee flexion', 'setup', `${d(kn(Wi))} with the knees in`); set('Knee flexion', 'peak', `${d(kn(Wo))} at the press`);
set('Hip flexion', 'setup', d(H0)); set('Hip flexion', 'peak', `${d(H1)} (legs about 45 degrees to the floor)`);
set('Band', 'setup', `Hands at the chest ${HZ + HL} cm apart, both strands to the ball of the right foot (${rep.strand ? rep.strand[0] : ''} cm)`); set('Band', 'peak', `Stretched to ${rep.strand ? rep.strand[1] : ''} cm`);
set('Tempo', 'setup', 'Pause 0.6 s with the knees in'); set('Tempo', 'peak', '1.2 s press, 0.4 s hold, 1.8 s return');
console.log(`Resistance Band Lying Single Leg Press: wrote ${L.write(ex)}\n  arm err ${JSON.stringify(aerr)} peak ${pk}\n  ${JSON.stringify(rep)}`);
