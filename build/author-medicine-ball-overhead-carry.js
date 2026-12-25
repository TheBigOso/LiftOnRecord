// Medicine Ball Overhead Carry:
// a medicine ball pressed overhead in both hands (arms straight, hands on its
// sides, biceps by the ears), ribs down and trunk tall. Walk forward with controlled steps (a half step, three full steps
// and a closing step, about 1 m), keeping the ball stacked over the shoulders, then stand with the feet together; the
// loop restarts at the start mark. Planted feet use flat contacts; each step rolls the back foot onto its ball before it
// swings through. Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js). Walking keys from build/families/b4-power.js gait; both arms re-solved
// onto the ball over the shoulders each key (build/families/b7-16.js armsBall).
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, r1 } = L;
const P = require('./families/b4-power');
const ID = 'medicine-ball-overhead-carry';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Overhead Carry', url: '', refTitle: 'Medicine Ball Overhead Carry',
  aliases: ['Med ball overhead walk', 'Overhead ball carry', 'Two-hand overhead carry'], bodyPart: 'Thighs', secondary: ['Shoulders', 'Waist'], equipment: ['Medicine ball'],
  mechanics: 'Compound (loaded carry)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: [...G.both('quads'), ...G.both('glute_max'), 'core'], synergist: [...G.both('ant_deltoid'), ...G.both('upper_traps'), ...G.both('triceps'), ...G.both('calves')], stabilizer: [...G.both('serratus'), ...G.both('glute_med'), ...G.both('obliques'), ...G.both('spinal_extensors')], lengthened: [] },
  notes: { quads_r: 'Walk: stance-leg knee extension (gait).', quads_l: 'Walk: stance-leg knee extension (gait).', glute_max_r: 'Walk: hip extension (gait).', glute_max_l: 'Walk: hip extension (gait).', core: 'Keeps the ribs down under the overhead load; carries train trunk stiffness (McGill 2009).', ant_deltoid_r: 'Holds the arms overhead (clinical opinion).', ant_deltoid_l: 'Holds the arms overhead (clinical opinion).', upper_traps_r: 'Upward rotation to hold the lockout (clinical opinion).', upper_traps_l: 'Upward rotation to hold the lockout (clinical opinion).', triceps_r: 'Keep the elbows straight (clinical opinion).', triceps_l: 'Keep the elbows straight (clinical opinion).', calves_r: 'Push-off (gait).', calves_l: 'Push-off (gait).', serratus_r: 'Upward rotation of the shoulder blade (clinical opinion).', serratus_l: 'Upward rotation of the shoulder blade (clinical opinion).', glute_med_r: 'Level the pelvis in single stance (gait).', glute_med_l: 'Level the pelvis in single stance (gait).', obliques_r: 'Resist side sway (McGill 2009).', obliques_l: 'Resist side sway (McGill 2009).', spinal_extensors_r: 'Stay tall (clinical opinion).', spinal_extensors_l: 'Stay tall (clinical opinion).' },
  breathing: { pattern: 'Short breaths behind a braced trunk while walking.', cadence: 'About 0.75 s per step' },
  rx: { sets: '3-4', reps: '20-30 m', tempo: 'Slow, controlled steps', rest: '60-90 s', progression: 'Heavier ball or longer distance' },
  phases: [
    { id: 'setup', label: 'Ball overhead', end: 0.6, breath: 'inhale', cue: 'Press the ball overhead, arms straight, ribs down.', w: 0.6 },
    { id: 'walk', label: 'Walk', end: 4.5, cue: 'Walk forward with slow, controlled steps, ball stacked over the shoulders.', w: 0.8 },
    { id: 'finish', label: 'Feet together', end: 5.3, cue: 'Bring the feet together and stand tall; lower the ball to finish the set.', w: 0.6 },
  ],
  mistakes: [['Arching the low back', 'Ribs down, glutes on, ball over the shoulders, not behind.'], ['Ball drifting forward', 'Biceps by the ears; stack the ball over the shoulders.'], ['Bent elbows', 'Lock the arms out.'], ['Rushing the steps', 'Slow steps, no sway.']],
  kin: [['Lockout', 'Arms straight with the ball stacked over the shoulders (clinical opinion)', []], ['Step length', 'Slow, controlled steps (clinical opinion)', []], ['Trunk', 'Upright, ribs down; carries train trunk stiffness (McGill 2009)', ['mcgill2010']], ['Ball', 'Between the hands overhead', []]],
  safety: { cautions: ['Shoulder pain overhead: hold the ball at the chest instead.', 'Clear walkway.'], modify: ['Ball at the chest (front carry).'], regressions: ['Overhead hold standing still.'], progressions: ['Heavier ball.', 'Single-arm overhead carry with a dumbbell.'] },
  act: { quads_r: [0.2, 0.3], quads_l: [0.2, 0.3], glute_max_r: [0.15, 0.25], glute_max_l: [0.15, 0.25], core: [0.35, 0.5], ant_deltoid_r: [0.4, 0.5], ant_deltoid_l: [0.4, 0.5], upper_traps_r: [0.35, 0.45], upper_traps_l: [0.35, 0.45], triceps_r: [0.25, 0.3], triceps_l: [0.25, 0.3], calves_r: [0.15, 0.3], calves_l: [0.15, 0.3], serratus_r: [0.35, 0.45], serratus_l: [0.35, 0.45], glute_med_r: [0.15, 0.3], glute_med_l: [0.15, 0.3], obliques_r: [0.2, 0.3], obliques_l: [0.2, 0.3], spinal_extensors_r: [0.2, 0.3], spinal_extensors_l: [0.2, 0.3] },
  props: [],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'pelvis', from: 0.6, to: 4.5, label: 'Walking path' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 24, WIDTH = BALL + 3;
const F = P.makeFamily({ toe: 6, half: 10 });
const { keys: gk, travel } = P.gait(F, { step: 50, period: 0.75, knee: 6, sc: { protract: 2, elevate: 20 } });
const keys = gk.map((k) => Object.assign(k, { arm: P.OVERHEAD }));
keys.splice(1, 0, { same: 'stand', t: 0.6 });
keys.push({ same: 'end', t: +(keys[keys.length - 1].t + 0.8).toFixed(3) });
const ch = P.chain(F, keys, { both: false });
const poses = {}; let gR = { plane: 22, elev: 165, axial: -30, elbow: 5, pron: -40, flex: -15, dev: 0 }, err = 0;
for (const k of ch.keyframes) { const n = k.pose; if (poses[n]) continue;
  const p = ch.poses[n]; p.ch.sc_l = { protract: 2, elevate: 20 };
  const W = L.fk(p, F.contacts), m = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), C = V.add(m, [4, 55.5, 0]);
  const side = V.norm([W.shoulder_r.p[0] - W.shoulder_l.p[0], 0, W.shoulder_r.p[2] - W.shoulder_l.p[2]]);
  const a = B7.armsBall(p, C, WIDTH, { side, gR, cont: 0.05 }); err = Math.max(err, a.__err); delete a.__err; gR = B7.gOf(a, 'r'); poses[n] = a; }
B7.wrapAll(poses);
const keyframes = ch.keyframes, D = keyframes[keyframes.length - 1].t;
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.timeline = Object.assign({}, ex.timeline, { duration: D });
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL); let over = 0, lean = 0;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { bp.probe(W); const c = G.medBallAt(W, ball).c, m = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5); over = Math.max(over, Math.hypot(c[0] - m[0], c[2] - m[2])); lean = Math.max(lean, G.trunkLean(W)); } });
const lr = F.report(ex);
const W0 = L.fk(poses.stand, F.contacts), set = H.setKin(ex);
set('Lockout', 'setup', `Shoulders ≈${Math.round(poses.stand.ch.shoulder_r.elev)}° elevation, elbows ≈${Math.round(poses.stand.ch.elbow_r.flex)}°`); set('Lockout', 'peak', `Ball within ${r1(over)} cm (horizontally) of the shoulder midpoint while walking`);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `50 cm steps, ${travel} cm per loop, 0.75 s per step`);
set('Trunk', 'setup', `≈${Math.round(G.trunkLean(W0))}° from vertical`); set('Trunk', 'peak', `≤${Math.round(lean)}° while walking`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `Centre ${Math.round(G.medBallAt(W0, ball).c[1])} cm high`);
const tv = L.V.len(L.V.sub(L.fk(poses.end, F.contacts).pelvis.p, W0.pelvis.p));
ex.checks.measure = B7.meas('rootTravel', tv, 6);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length} D ${D}\n  ${JSON.stringify(rep)} legs ${JSON.stringify(lr)} ${bp.str()} over ${over.toFixed(1)}`);
if (lr.slide > 0.05) { console.error('FAIL: feet slide'); process.exitCode = 1; }
bp.fail(rep, err);
