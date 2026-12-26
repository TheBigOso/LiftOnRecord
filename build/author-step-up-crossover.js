// Step-up Crossover: the
// crossover step-up. Stand with a 30 cm box to the LEFT; the right leg crosses over in front of the left and its foot is
// planted flat on the box, the left foot on the floor beside the box. Push down through the right heel until the right
// leg is straight and the body stands over the box foot, the left foot hovering beside the box; lower slowly until the
// left heel taps the floor, and repeat. The right foot stays planted on the box the whole loop. Authored on the right
// leg (the player mirrors). Built on author-lateral-step-up.js (family single.js) with the box on the other side.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const M = require('./families/b8-58');
const meta = M.fromMeta('lateral-step-up', {
  id: 'step-up-crossover', name: 'Step-up Crossover', url: '',
  aliases: ['Crossover step-up', 'Cross-over box step-up', 'Lateral crossover step-up'],
  ex: { bodyPart: 'Hips (glutes)', secondaryBodyParts: ['Thighs (quadriceps, adductors)', 'Calves'], plane: 'Multiplanar', mechanics: 'Compound (hip and knee extension from a crossed stance)',
    muscles: { target: ['glute_max_r', 'glute_med_r', 'quads_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'glute_med_l'], stabilizer: ['core', 'obliques_r', 'obliques_l'] },
    muscleNotes: { glute_max_r: 'Drives the hip up from the crossed, flexed start (clinical opinion).', glute_med_r: 'Holds the pelvis level over the box foot (clinical opinion).', quads_r: 'Straighten the knee (Muyor 2020).', adductors_r: 'Help from the crossed-over hip position (clinical opinion).', hamstrings_r: 'Assist hip extension (clinical opinion).', calves_r: 'Steady the ankle on the box (clinical opinion).', glute_med_l: 'Steadies the hips as the left foot leaves the floor (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', obliques_r: 'Resist rotation from the crossed stance (clinical opinion).', obliques_l: 'Resist rotation from the crossed stance (clinical opinion).' },
    safety: { cautions: ['Use a stable, non-slip box.', 'Knee pain: lower box or smaller crossover.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Lower box (15-20 cm).', 'Hold a wall or rail for balance.'], regressions: ['Lateral step-up.', 'Step-up.'], progressions: ['Hold dumbbells.', 'Higher box.'] } },
  cues: ['Box on your left; cross the right leg in front of the left and plant the right foot flat on the box. Hands on the hips.', 'Push through the right heel and stand up over the box foot.', 'Stand tall on the right leg, left foot hovering beside the box.', 'Lower slowly until the left heel taps the floor.', 'Tap and repeat; then switch sides.'],
  kin: [['Box height', '15-40 cm in studies of step-ups (MacAskill 2014; Muyor 2020)', ['macaskill2014', 'muyor2020']], ['Box-leg knee flexion', 'Bent at the start, fully straight at the top (Muyor 2020)', ['muyor2020']], ['Pelvis', 'Shifts across over the box foot, level (clinical opinion)'], ['Trunk inclination', 'Upright to slightly forward (clinical opinion)'], ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)']],
  mistakes: [['Pushing off the floor foot', 'Let the right leg do the work; the left foot only taps.'], ['Knee caving in on the box', 'Keep the right knee over the toes.'], ['Twisting the hips', 'Keep the hips and chest facing forward.'], ['Dropping down', 'Lower slowly to a light heel tap.']],
  props: [{ id: 'stepBox', kind: 'box', center: [0, 0, -38], size: [140, 30, 60] }],
});
const F = makeSingle({ toe: 6, half: 9 });
const box = meta.props.find((p) => p.kind === 'box');
const H = box.size[1], EDGE = box.center[2] + box.size[2] / 2;    // 30 cm tall, near (right) edge 8 cm left of the midline
const RZ = EDGE - +(process.env.RIN || 9), LZ = +(process.env.LZ0 || 7);   // right ankle crossed over onto the box; left foot on the floor beside it
const fl = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
const LX = +(process.env.LX0 || -16);                                                    // left foot a little behind the box foot (lets the hips stay over it with a steep box shin)
const RX = +(process.env.RX || 10), ON_BOX = fl(RX, RZ, { lift: H }), FLOOR_L = fl(LX, LZ);
const sp = (root, pitch, lf) => ({ root, pitch, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: ON_BOX, l: lf }, arms: F.handsOnHips });
const mixRoot = (a, b, f) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine });

// start / heel tap: both feet down, left leg nearly straight (root height by bisection on the left knee), hips back enough
// that the box shin stays within the ankle range (root x by bisection on the right ankle), pelvis between the feet
const START_PITCH = -14;
const start = (() => {
  const at = (x, z) => F.rootY(sp([x, 90, z], START_PITCH, FLOOR_L), 8, 'l');
  let z = 3, st;
  for (let k = 0; k < 4; k++) {
    let a = -30, b = 10; for (let i = 0; i < 26; i++) { const x = (a + b) / 2; st = at(x, z); if (dorsiOf(F.fk(F.build(st)), 'r') < 30) a = x; else b = x; }
    st = at(r1((a + b) / 2), z); z = r1(z - (com(F.fk(F.build(st)))[2] - ((LZ + RZ) / 2 + 2)));
  }
  return at(st.root[0], z);
})();
const K0 = Math.round(F.kneeOf(F.fk(F.build(start)), 'r'));
// single-leg on the box: g = 0 lift-off (right knee 75, trunk leaning, left toes just off the floor) to 1 = top (knee straight,
// tall). Centre of mass over the middle of the right foot; the free left foot rises beside the box (outside its near edge)
const K_OFF = 75;
const leftFoot = (g) => fl(r1(LX - 2 * g), r1(LZ + 3 * g), { lift: r1(4 + (H - 2) * g), w: 0, pitch: r1(50 - 38 * g) });
// from g = 0.25 the left leg hangs from its hip with a soft knee (placed from the hip, then the body is re-balanced)
const onBox = (g) => {
  let s = F.balanceTall(sp([RX - 8, 100, RZ], r1(-36 + 33 * g), leftFoot(g)), { knee: K_OFF + (4 - K_OFF) * g, cx: RX + 4, cz: RZ, iters: 16 });
  if (g < 0.25) return s;
  for (let i = 0; i < 2; i++) {
    { const hz = F.fk(F.build(s)).hip_l.p[2]; // free foot stays beside the box (right of its edge), crossed behind the box leg
      s.feet.l = F.freeFoot(s, 'l', { knee: r1(+(process.env.FK || 15) - 10 * g), fwd: r1(+(process.env.FF || -28) + 8 * g), dz: Math.max(+(process.env.FDZ || -2), EDGE + 7 - hz), zMax: LZ + 8, pitch: r1(30 - 18 * g) }); }
    s = F.balanceTall(s, { knee: K_OFF + (4 - K_OFF) * g, cx: RX + 4, cz: RZ, iters: 10 });
  }
  return s;
};
const off = onBox(0);
// left heel peeling up / lowering (rolling about the ball of the foot) between the start and the lift-off
const roll = (f, pitch) => Object.assign(mixRoot(start, off, f), { feet: { r: ON_BOX, l: { c: 'roll', pitch, ballX: LX + F.BALL_X, z: LZ } }, arms: F.handsOnHips });

const poses = { start: F.pose(start), roll20: F.pose(roll(0.3, 20)), roll40: F.pose(roll(0.65, 40)), off: F.pose(off), u30: F.pose(onBox(0.3)), u60: F.pose(onBox(0.6)), u85: F.pose(onBox(0.85)), top: F.pose(onBox(1)),
  l80: F.pose(onBox(0.8)), l55: F.pose(onBox(0.55)), l30: F.pose(onBox(0.3)), l10: F.pose(onBox(0.08)) };
const keyframes = [{ t: 0, pose: 'start' }, { t: 0.8, pose: 'start' }, { t: 0.92, pose: 'roll20' }, { t: 1.02, pose: 'roll40' }, { t: 1.12, pose: 'off' }, { t: 1.35, pose: 'u30' }, { t: 1.6, pose: 'u60' }, { t: 1.82, pose: 'u85' }, { t: 2.0, pose: 'top' },
  { t: 2.5, pose: 'top' }, { t: 2.9, pose: 'l80' }, { t: 3.4, pose: 'l55' }, { t: 3.9, pose: 'l30' }, { t: 4.25, pose: 'l10' }, { t: 4.35, pose: 'off' }, { t: 4.43, pose: 'roll40' }, { t: 4.52, pose: 'roll20' }, { t: 4.62, pose: 'start' }, { t: 5.5, pose: 'start' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex), Ws = F.fk(poses.start), Wt = F.fk(poses.top);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Box height', 'setup', `${H} cm, right foot crossed ${r1(LZ - RZ)} cm to the left of the left foot and ${r1(RX - LX)} cm in front`); set('Box height', 'peak', 'Right foot stays planted');
set('Box-leg knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`); set('Box-leg knee', 'peak', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`);
set('Pelvis', 'setup', `${r1(Ws.pelvis.p[2])} cm from the midline, ${r1(Ws.pelvis.p[1])} cm high`); set('Pelvis', 'peak', `${r1(Wt.pelvis.p[2])} cm from the midline (over the box foot), ${r1(Wt.pelvis.p[1])} cm high`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wt))}°`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 2.0 s down, heel tap and 1.0 s reset');

console.log(`Step-up Crossover: hipAbd start ${poses.start.ch.hip_r.abd} top ${poses.top.ch.hip_r.abd} start ${JSON.stringify(start.root)} off ${JSON.stringify(off.root)} dorsiOff ${r1(dorsiOf(F.fk(poses.off), 'r'))} top ${JSON.stringify(poses.top.root.pos)} K0 ${K0} dorsiStart ${r1(dorsiOf(Ws, 'r'))} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
