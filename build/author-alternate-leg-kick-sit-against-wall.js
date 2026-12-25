// Alternate Leg Kick Sit against Wall: wall sit with the back flat on the wall,
// feet hip width about a thigh length out, knees at about 90 degrees. Holding the sit, straighten the right knee to kick the
// right leg out level with the hip, hold, lower it back to the floor, then do the same with the left leg. The pelvis stays
// put on the wall; the standing foot stays planted. Both sides in one loop (bilateral clip).
const M = require('./families/b7-32');
const { L } = M;
const { r1, clone } = L;
const { makeSingle } = require('./families/single');

const meta = M.meta({
  id: 'alternate-leg-kick-sit-against-wall', name: 'Alternate Leg Kick Sit against Wall', url: '',
  aliases: ['Wall sit with alternating leg extensions', 'Wall sit kicks'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors', 'Core'], equipment: ['Body weight', 'Wall'], difficulty: 'Intermediate',
  side: 'bilateral',
  muscles: { target: ['quads_r', 'quads_l'], synergist: ['glute_max_r', 'glute_max_l', 'hip_flexors_r', 'hip_flexors_l'], stabilizer: ['core', 'adductors_r', 'adductors_l', 'calves_r', 'calves_l', 'glute_med_r', 'glute_med_l'] },
  notes: { quads: 'Hold the wall sit isometrically; the kicking leg extends the knee against gravity and the standing leg carries more of the body weight while the other leg is up.', glute_max: 'Help hold the sit.', hip_flexors: 'Hold the kicking thigh level.', core: 'Keeps the back flat on the wall while one foot is up.', adductors: 'Keep the knees in line.', calves: 'Steady the standing shin.', glute_med: 'Keeps the pelvis level when one foot leaves the floor.' },
  breathing: { pattern: 'Breathe steadily; exhale as each leg kicks out.', cadence: 'About 1 s out, 0.6 s hold, 1 s down per leg' },
  rx: { reps: '6-10 kicks per leg', tempo: 'Controlled kicks with a short hold', progression: 'Longer hold with the leg out, or a lower sit' },
  phases: [
    { id: 'setup', label: 'Wall sit', end: 0.8, cue: 'Back flat on the wall, knees about 90 degrees, feet hip width.', w: 0.5 },
    { id: 'kickR', label: 'Right leg kick', end: 3.4, breath: 'exhale', cue: 'Straighten the right knee to bring the leg level with the hip, hold, lower it.', w: 1 },
    { id: 'holdMid', label: 'Hold the sit', end: 4.0, cue: 'Both feet down; keep the back on the wall.', w: 0.55 },
    { id: 'kickL', label: 'Left leg kick', end: 6.6, breath: 'exhale', cue: 'Same with the left leg.', w: 1 },
    { id: 'reset', label: 'Hold the sit', end: 7.2, cue: 'Both feet down; repeat, alternating.', w: 0.5 },
  ],
  mistakes: [['Hips sliding up the wall when the leg lifts', 'Keep the pelvis at the same height.'], ['Leaning away from the wall', 'Keep the shoulders and hips on it.'], ['Dropping the leg', 'Lower it with control to the floor.'], ['Standing knee caving in', 'Keep it over the toes.']],
  kin: [['Knee flexion', 'Wall sit at about 90 degrees; intensity rises with knee angle (Goldring 2014)', ['goldring2014']], ['Kick', 'Kicking knee straight, leg about level with the hip (clinical opinion)', []], ['Feet from the wall', 'About a thigh length out (clinical opinion)', []], ['Tempo', 'Slow kicks with a short hold (clinical opinion)', []]],
  safety: { modify: ['Knee pain: sit higher (knees about 60 degrees).'], regressions: ['Wall sit without the kicks.', 'Seated knee extension.'], progressions: ['Longer holds with the leg out.', 'Add an ankle weight.'] },
  act: { quads: [0.45, 0.85], glute_max: [0.2, 0.4], hip_flexors: [0.05, 0.45], core: [0.15, 0.35], adductors: [0.1, 0.25], calves: [0.1, 0.3], glute_med: [0.1, 0.35] },
  props: [{ id: 'wall', kind: 'wall', center: [-30, 0, 0], size: [10, 200, 160] }],
  guides: [{ id: 'kickPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.8, label: 'Right leg kicks out' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 95], label: 'Sit at about 90' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 85, max: 100 } },
});

const F = makeSingle({ toe: 8, half: 10 });
const THIGH = 40.6, FX = r1(THIGH + 1);
const armsSide = (p) => { const q = clone(p); for (const s of ['r', 'l']) { q.ch[`shoulder_${s}`] = { plane: 0, elev: 14, axial: 0 }; q.ch[`elbow_${s}`] = { flex: 12 }; q.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; } return q; };
const sit = M.squatKey(F, { knee: 90, heel: 0, pitch: 0, x: 0, feetX: FX, arms: armsSide, half: 10 });
const base = { root: sit.root.pos.slice(), pitch: 0, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FX, z: 10 }, l: { c: 'flat', x: FX, z: -10 } }, arms: armsSide };
const other = (s) => (s === 'r' ? 'l' : 'r');
function kickKey(s, knee, lift = null) {
  const sp = clone(base);
  if (lift != null) sp.feet[s] = { c: 'flat', x: FX, z: s === 'r' ? 10 : -10, lift, w: 0, pitch: 4 }; // foot just off the floor
  else { // shin swings forward about the knee: thigh stays horizontal, the hip-ankle line rises with the knee extension
    const W = F.fk(F.build(sp)), hip = W[`hip_${s}`].p, D = Math.PI / 180;
    const kneeP = [hip[0] + THIGH, hip[1]], ang = (90 - knee) * D; // shin from vertical down (0) toward horizontal forward
    const ank = [kneeP[0] + 42.9 * Math.sin(ang), kneeP[1] - 42.9 * Math.cos(ang)];
    sp.feet[s] = { c: 'flat', x: r1(ank[0]), z: s === 'r' ? 10 : -10, lift: r1(ank[1] - F.ANK_FLAT), w: 0, pitch: r1(-(90 - knee) * 0.6) };
  }
  return F.pose(sp);
}
const poses = { sit: F.pose(clone(base)) };
for (const s of ['r', 'l']) { poses[`${s}Off`] = kickKey(s, 0, 3); poses[`${s}60`] = kickKey(s, 55); poses[`${s}Out`] = kickKey(s, 8); poses[`${s}30`] = kickKey(s, 35); }
const kick = (s, t0) => [{ t: t0, pose: 'sit' }, { t: t0 + 0.25, pose: `${s}Off` }, { t: t0 + 0.6, pose: `${s}60` }, { t: t0 + 1.0, pose: `${s}Out` }, { t: t0 + 1.6, pose: `${s}Out` }, { t: t0 + 1.95, pose: `${s}30` }, { t: t0 + 2.35, pose: `${s}Off` }, { t: t0 + 2.6, pose: 'sit' }];
const keyframes = [{ t: 0, pose: 'sit' }, ...kick('r', 0.8), ...kick('l', 4.0), { t: 7.2, pose: 'sit' }].map((k) => ({ t: +k.t.toFixed(2), pose: k.pose }));
const ex = M.module_(meta, F.contacts, poses, keyframes);
const back = Math.min(...Object.values(poses).map((p) => M.backX(F.fk(p))));
const wall = ex.props[0]; wall.center = [r1(back - 0.3 - wall.size[0] / 2), 0, 0];
const rep = F.report(ex), Ws = F.fk(poses.sit), Wo = F.fk(poses.rOut);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° wall sit`); set('Knee flexion', 'peak', `Standing knee ≈${Math.round(F.kneeOf(Wo, 'l'))}° while the right leg is out`);
set('Kick', 'setup', 'Both feet down'); set('Kick', 'peak', `Kicking knee ≈${Math.round(F.kneeOf(Wo, 'r'))}°, ankle ${r1(Wo.ankle_r.p[1])} cm up (hip ${r1(Wo.hip_r.p[1])} cm)`);
set('Feet from the wall', 'setup', `Ankles ${r1(FX - back)} cm in front of the wall face`); set('Feet from the wall', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Sit 0.8 s'); set('Tempo', 'peak', 'Per leg: 1.0 s out, 0.6 s hold, 1.0 s down');
console.log(`Alternate Leg Kick Sit against Wall: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
