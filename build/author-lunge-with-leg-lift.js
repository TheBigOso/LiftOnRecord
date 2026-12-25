// Lunge with Leg Lift:
// stand tall, hands on the hips; step the left foot back into a reverse lunge, drive up through the front heel
// and, instead of setting the left foot down, lift the straight left leg up behind (hip extension, glute squeeze, trunk
// tipping slightly forward), lower it and set it down beside the right. The right foot stays planted the whole loop.
// Authored right leg working (the player mirrors it). Reverse-lunge keys of families/b7-32 rearLunge (single family);
// the rear leg lift is a swing foot placed from the hip (F.freeFoot behind the body).
const M = require('./families/b7-32');
const { L } = M;
const { r1, clone } = L;
const P = require('./families/b8-64');
const ID = 'lunge-with-leg-lift';
const meta = P.meta({
  id: ID, name: 'Lunge with Leg Lift', url: '',
  aliases: ['Reverse lunge to rear leg lift', 'Lunge and glute lift', 'Reverse lunge with leg raise'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hamstrings', 'Core'], equipment: ['Body weight'],
  side: 'right', muscles: { target: ['quads_r', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'hamstrings_r', 'hamstrings_l', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensors control the lowering and drive the return (clinical opinion).', glute_max_r: 'Front-leg hip extensor, working hardest out of the bottom (clinical opinion).', glute_max_l: 'Lifts the straight back leg up behind (clinical opinion).', adductors_r: 'Adductor magnus assists hip extension (clinical opinion).', hamstrings_r: 'Assist hip extension and steady the knee (clinical opinion).', hamstrings_l: 'Help lift the back leg (clinical opinion).', calves_r: 'Steady the front shin and the single-leg balance (clinical opinion).', glute_med_r: 'Keeps the pelvis level while standing on one leg (clinical opinion).', core: 'Stops the low back arching as the leg lifts (clinical opinion).', spinal_extensors: 'Hold the trunk long (clinical opinion).', hip_flexors_l: 'Lengthened as the leg lifts behind (clinical opinion).' },
  breathing: { pattern: 'Inhale as you step back and lower; exhale as you drive up and lift the leg.', cadence: 'About 1.8 s back and down, 1 s up, 1.2 s lift and set down' },
  rx: { reps: '8-12 per leg', progression: 'Pause with the leg up, then add an ankle weight or dumbbells' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall, feet hip width, hands on the hips.', w: 0.1 },
    { id: 'step', label: 'Step back', end: 1.6, breath: 'inhale', cue: 'Step the left foot straight back onto the ball of the foot.', w: 0.4 },
    { id: 'lower', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Drop the back knee toward the floor, front knee over the foot.', w: 0.8 },
    { id: 'rise', label: 'Drive up', end: 3.85, breath: 'exhale', cue: 'Drive through the front heel to stand on the right leg.', w: 1 },
    { id: 'lift', label: 'Leg lift', end: 5.3, breath: 'exhale', cue: 'Lift the straight left leg up behind, squeeze the glute, keep the low back still; lower it and set it down.', w: 0.75 },
    { id: 'reset', label: 'Stand, reset', end: 6.4, cue: 'Stand tall; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Arching the low back to lift the leg higher', 'Lift only as high as the hip allows; the trunk tips forward a little instead.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Swinging the leg', 'Lift and lower it with control.'], ['Back knee slamming the floor', 'Lower under control and stop just above it.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Leg lift', 'Straight back leg lifted to about 15-25 degrees of hip extension (clinical opinion)', []], ['Trunk inclination', 'Upright in the lunge, slightly forward during the lift (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, about 2 s down, 1 s up, 1.2 s lift (clinical opinion)', []]],
  sources: ['lunge2015'],
  safety: { modify: ['Balance concerns: hold a support with one hand during the lift.', 'Low back discomfort: lift the leg lower.'], regressions: ['Reverse lunge.', 'Standing glute kickback.'], progressions: ['Pause with the leg up.', 'Light ankle weight.'] },
  act: { quads_r: [0.1, 0.9], glute_max_r: [0.08, 0.85], glute_max_l: [0.05, 0.6], adductors_r: [0.06, 0.5], hamstrings_r: [0.06, 0.4], hamstrings_l: [0.05, 0.35], calves_r: [0.12, 0.45], glute_med_r: [0.1, 0.55], core: [0.15, 0.45], spinal_extensors: [0.1, 0.4] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_l', from: 0.8, to: 1.6, label: 'Step straight back' }, { id: 'liftPath', kind: 'path', joint: 'ankle_l', from: 3.85, to: 4.5, label: 'Left leg lifts behind' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r', 'ball_l', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 0 } },
});
const R0 = M.rearLunge({ arms: 'hips' });
const { F, BACK, specs } = R0;
const FWD = +(process.env.FWD || -34);
// rear lift: standing on the right leg, pelvis tipped a little forward, the left foot placed from the hip behind the body
const swing = (lf, x, knee, pitch) => F.rootY({ root: [x, 85, 1], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const liftAt = (fwd, knee, pitch, fp = 35) => { const s = swing({ c: 'flat', x: -30, lift: 15, w: 0 }, 2, 6, pitch); s.feet.l = Object.assign(F.freeFoot(s, 'l', { knee, fwd, pitch: fp }), { z: -9 }); return s; };
specs.lift1 = [liftAt(FWD * 0.5, 24, -8, 20), 0.5];
specs.lift = [liftAt(FWD, 4, -14), 0.75];
specs.liftH = [liftAt(FWD - 1.5, 4, -14.5), 0.75];
specs.lift2 = [liftAt(FWD * 0.45, 24, -8, 20), 0.4];
const keys = [['stand', 0], ['stand', 0.8], ['lift', 1.0], ['reach', 1.25], ['touch', 1.45], ['top', 1.6], ['d33', 1.95], ['d66', 2.3], ['bottom', 2.6], ['settle', 2.75], ['bottom', 2.9], ['r50', 3.3], ['top2', 3.65], ['unload', 3.85],
  ['lift1', 4.1], ['liftUp', 4.4], ['liftH', 4.7], ['lift2', 4.95], ['preLand', 5.15], ['land', 5.3], ['stand', 6.4]];
specs.liftUp = specs.lift_ = specs.lift; specs.lift = R0.specs.lift; // 'lift' (the first foot lift of the step back) keeps its rearLunge meaning
const poses = {};
for (const [n] of keys) if (!poses[n]) poses[n] = F.pose(Object.assign(clone(specs[n === 'liftUp' ? 'lift_' : n][0]), { arms: F.handsOnHips }));
for (const n of ['lift1', 'liftUp', 'liftH', 'lift2']) poses[n].ch.hip_l.rot = r1(Math.max(-8, Math.min(4, poses[n].ch.hip_l.rot)));
const keyframes = keys.map(([pose, t]) => ({ t, pose }));
const ex = M.module_(meta, F.contacts, poses, keyframes);
P.setMeasure(ex, 'kneeFlexion', 4);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wk = F.fk(poses.liftUp);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Leg lift', 'setup', 'Left foot on the floor'); set('Leg lift', 'peak', `Left hip ≈${Math.round(-poses.liftUp.ch.hip_l.flex)}° of extension, knee ≈${Math.round(F.kneeOf(Wk, 'l'))}°, ankle ${r1(Wk.ankle_l.p[1])} cm up`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° in the lunge, ≈${Math.round(F.trunkLean(Wk))}° during the lift`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, lift 0.85 s, set down 0.6 s');
console.log(`Lunge with Leg Lift: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} hipL ${JSON.stringify(poses.liftUp.ch.hip_l)} lim ${JSON.stringify(P.limits(poses))}`);
P.fail(ID, [rep.slide > 0.05 && 'planted foot slides', rep.floor < -0.5 && 'below the floor', P.limits(poses).length && 'limits']);
