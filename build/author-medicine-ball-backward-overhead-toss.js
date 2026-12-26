// Medicine Ball Backward Overhead Toss:
// standing with the feet a little wider than the shoulders (planted),
// a medicine ball held in both hands at the chest. Swing the ball down between the knees in a deep hip hinge and squat
// (flat back), then extend the hips, knees and trunk explosively, swinging the straight arms up and back so the ball
// leaves the hands overhead and slightly behind the head (the release point is drawn; the ball stays between the hands).
// Return the ball to the chest. Bilateral. Gear: medicine ball (src/gear/g3attach-balls.js), arms solved onto it.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, r1 } = L;
const ID = 'medicine-ball-backward-overhead-toss';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Backward Overhead Toss', url: '', refTitle: 'Medicine Ball Backward Overhead Toss',
  aliases: ['Backward medicine ball throw', 'Overhead back toss', 'Med ball scoop toss backward'], bodyPart: 'Hips', secondary: ['Thighs', 'Shoulders', 'Back'], equipment: ['Medicine ball'],
  mechanics: 'Compound (power)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: [...G.both('glute_max'), ...G.both('hamstrings')], synergist: [...G.both('quads'), ...G.both('spinal_extensors'), ...G.both('ant_deltoid'), ...G.both('calves')], stabilizer: ['core', ...G.both('upper_traps')], lengthened: [] },
  notes: { glute_max_r: 'Drives the explosive hip extension (standard coaching).', glute_max_l: 'Drives the explosive hip extension (standard coaching).', hamstrings_r: 'Load in the hinge and extend the hip (clinical opinion).', hamstrings_l: 'Load in the hinge and extend the hip (clinical opinion).', quads_r: 'Extend the knees out of the squat (clinical opinion).', quads_l: 'Extend the knees out of the squat (clinical opinion).', spinal_extensors_r: 'Extend the trunk into the toss (clinical opinion).', spinal_extensors_l: 'Extend the trunk into the toss (clinical opinion).', ant_deltoid_r: 'Swing the straight arms up overhead (clinical opinion).', ant_deltoid_l: 'Swing the straight arms up overhead (clinical opinion).', calves_r: 'Finish the triple extension (clinical opinion).', calves_l: 'Finish the triple extension (clinical opinion).', core: 'Brace so the power transfers to the ball (clinical opinion).', upper_traps_r: 'Shrug up with the arms (clinical opinion).', upper_traps_l: 'Shrug up with the arms (clinical opinion).' },
  breathing: { pattern: 'Inhale as you hinge down, exhale sharply as you toss.', cadence: 'About 1 s down, 0.5 s explosive toss' },
  rx: { sets: '3-5', reps: '4-6', tempo: 'Controlled down, explosive up', rest: '60-120 s', progression: 'Heavier ball or measured distance' },
  phases: [
    { id: 'setup', label: 'Ball at the chest', end: 0.6, cue: 'Feet a little wider than the shoulders, ball at the chest.', w: 0.1 },
    { id: 'load', label: 'Hinge and squat', end: 1.7, breath: 'inhale', cue: 'Breathe in, push the hips back and swing the ball down between the knees, back flat.', w: 0.45 },
    { id: 'toss', label: 'Toss', end: 2.3, breath: 'exhale', cue: 'Explode up through the hips and swing the straight arms overhead, releasing the ball behind you.', w: 1 },
    { id: 'finish', label: 'Finish tall', end: 2.9, cue: 'Finish tall and extended, arms overhead.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 4.2, cue: 'Bring the (next) ball back to the chest.', w: 0.1 },
  ],
  mistakes: [['Throwing with the arms only', 'Load the hips and let the hip drive throw the ball.'], ['Rounding the back in the hinge', 'Keep the chest up and the back flat.'], ['Over-arching at release', 'Extend through the hips, keep the ribs down.'], ['Throwing near people or low ceilings', 'Clear the space behind you.']],
  kin: [['Hip hinge', 'Deep hinge with the ball between the knees (standard coaching)', []], ['Release', 'Arms overhead, ball released above and behind the head (standard coaching)', []], ['Trunk', 'Extended at release (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'Overhead medicine ball throws are reliable explosive power tests (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Throw only where the area behind you is clear, ideally outdoors or in a field.', 'Use a soft medicine ball.'], modify: ['Low-back pain: lighter ball, smaller hinge.'], regressions: ['Lighter ball; hinge without the toss.'], progressions: ['Heavier ball.', 'Max-distance throws.'] },
  act: { glute_max_r: [0.1, 0.85], glute_max_l: [0.1, 0.85], hamstrings_r: [0.1, 0.6], hamstrings_l: [0.1, 0.6], quads_r: [0.1, 0.6], quads_l: [0.1, 0.6], spinal_extensors_r: [0.15, 0.6], spinal_extensors_l: [0.15, 0.6], ant_deltoid_r: [0.1, 0.55], ant_deltoid_l: [0.1, 0.55], calves_r: [0.1, 0.45], calves_l: [0.1, 0.45], core: [0.15, 0.5], upper_traps_r: [0.1, 0.4], upper_traps_l: [0.1, 0.4] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [140, 0.6, 90] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 1.7, to: 2.3, label: 'Toss path' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 24, WIDTH = BALL + 3;
const S = B7.standBody({ half: 19, toe: 12 });
const K = {
  chest: { x: 0, y: 89.6, hinge: 0, spine: 0, neck: 0, elev: 4, ang: 48, reach: 40 },
  low1: { x: -6, y: 84, hinge: 16, spine: 6, neck: -8, elev: 4, ang: 34, reach: 54 },
  load: { x: -14, y: 70, hinge: 42, spine: 10, neck: -22, elev: 2, ang: 8, reach: 50 },
  drive: { x: -5, y: 85, hinge: 14, spine: 2, neck: -10, elev: 8, ang: 60, reach: 54 },
  upf: { x: -3, y: 89.6, hinge: 2, spine: -4, neck: -14, elev: 12, ang: 135, reach: 54 },
  release: { x: -1, y: 89.6, hinge: -6, spine: -10, neck: -22, elev: 16, ang: 190, reach: 54 },
  over: { x: -1, y: 89.6, hinge: -3, spine: -6, neck: -14, elev: 14, ang: 165, reach: 54 },
  back: { x: 0, y: 89.6, hinge: -1, spine: -2, neck: -6, elev: 8, ang: 94, reach: 38 },
};
const plan = [['chest', 'low1', 0.6, 1.1, 4], ['low1', 'load', 1.1, 1.7, 5], ['load', 'drive', 1.7, 1.98, 8], ['drive', 'upf', 1.98, 2.16, 8], ['upf', 'release', 2.16, 2.3, 4], ['release', 'release', 2.3, 2.9, 0], ['release', 'over', 2.9, 3.15, 5], ['over', 'back', 3.15, 3.5, 8], ['back', 'chest', 3.5, 4.0, 4]];
let gR = { plane: 40, elev: 40, axial: 0, elbow: 95, pron: 0, flex: 0, dev: 0 };
const { poses, keyframes, err } = B7.seq(B7.samples(K, 'chest', 0.6, plan, 4.2), (o) => { const b = S.body(o), C = o.C || B7.swingC(b, o.ang, o.reach || 50); const a = B7.armsBall(b, C, WIDTH, { gR, cont: 0.04 }); gR = B7.gOf(a, 'r'); return a; });
B7.wrapAll(poses);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL); let trunkMax = 0;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { bp.probe(W); trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wl = L.fk(poses.load, S.contacts), Wr = L.fk(poses.release, S.contacts), set = H.setKin(ex);
set('Hip hinge', 'setup', 'Standing tall'); set('Hip hinge', 'peak', `Hip ≈${Math.round(poses.load.ch.hip_r.flex)}°, knee ≈${Math.round(H.kneeOf(Wl, 'r'))}°`);
set('Release', 'setup', 'Ball at the chest'); set('Release', 'peak', `Ball centre ${Math.round(G.medBallAt(Wr, ball).c[1])} cm high, shoulders ≈${Math.round(poses.release.ch.shoulder_r.elev)}° elevation`);
set('Trunk', 'setup', `≈${Math.round(trunkMax)}° from vertical in the hinge`); set('Trunk', 'peak', `Extended ≈${Math.round(G.trunkLean(Wr))}° at release`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `${Math.round(bp.low)} cm off the floor at the lowest`);
set('Power', 'setup', '1.1 s down'); set('Power', 'peak', '0.6 s explosive drive to release');
ex.checks.measure = B7.meas('trunkFlexion', trunkMax);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} ${bp.str()} trunk ${trunkMax.toFixed(1)}`);
bp.fail(rep, err);
