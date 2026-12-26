// Standing Side Bend Chair Supported:
// standing tall beside a chair, feet hip width, the left hand resting on top of the chair's backrest for
// balance, the right arm long at the side. Bend the trunk straight sideways to the right, the right hand sliding down the
// outside of the thigh, without leaning forward or back; pause, then come back up past upright, using the right obliques
// to lift. Authored on the right (the player mirrors it). Left hand planted on the backrest (arm contact); legs and pelvis
// still (families/b7-22-chair standBeside).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');

const ID = 'standing-side-bend-chair-supported';
const meta = F.meta({
  id: ID, name: 'Standing Side Bend Chair Supported', url: '',
  aliases: ['Chair-supported side bend', 'Standing lateral bend holding a chair', 'Supported standing side crunch'], bodyPart: 'Waist (obliques)', secondary: ['Quadratus lumborum and erectors', 'Abdominals'],
  equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (lateral trunk flexion)', plane: 'Frontal', side: 'right', cam: 'front',
  camPresets: { front: { yaw: 70, pitch: 14, label: 'Front' } },
  muscles: { target: F.both('obliques'), synergist: [...F.both('spinal_extensors'), 'core'], stabilizer: ['glute_med_r', 'glute_med_l', 'lat_deltoid_l', 'triceps_l'], lengthened: [] },
  notes: F.notes2({ obliques: 'The far-side obliques lower the trunk under control and lift it back up; the near side helps (Konrad 2001).', spinal_extensors: 'Quadratus lumborum and the erectors control the side bend (clinical opinion).', core: 'Keeps the trunk from leaning forward or back (clinical opinion).', glute_med: 'Keep the pelvis level (clinical opinion).' }),
  breathing: { pattern: 'Breathe in as you bend, breathe out as you come back up.', cadence: 'About 1.5 s down, 1.5 s up' },
  rx: { sets: '2-3', reps: '10-15 per side', tempo: '2-1-2-0', rest: '30-45 s', load: 'Bodyweight', progression: 'Hold a light dumbbell in the bending-side hand' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.6, cue: 'Stand tall beside the chair, left hand on the backrest, right arm long.', w: 0.2 },
    { id: 'down', label: 'Bend', end: 2.1, breath: 'inhale', cue: 'Bend straight sideways to the right, hand sliding down the thigh.', w: 0.7 },
    { id: 'hold', label: 'Pause', end: 2.4, breath: 'hold', cue: 'Pause without leaning forward.', w: 0.8 },
    { id: 'up', label: 'Lift', end: 3.9, breath: 'exhale', cue: 'Lift back up to tall, leading with the ribs.', w: 1 },
    { id: 'reset', label: 'Tall', end: 4.5, cue: 'Stand tall before the next rep.', w: 0.2 },
  ],
  mistakes: [['Leaning forward', 'Bend in a straight line to the side, as if between two panes of glass.'], ['Pushing hard on the chair', 'The chair is only for balance.'], ['Hips shifting a long way', 'Keep the pelvis over the feet.'], ['Rushing', 'Smooth down, smooth up.']],
  kin: [['Trunk side bend', 'About 20-35 degrees (clinical opinion)', []], ['Trunk lean', 'No forward or back lean (clinical opinion)', []], ['Support', 'Light hand on the chair (clinical opinion)', []], ['Tempo', 'About 1.5 s each way (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that will not tip.', 'Low-back pain: smaller range (clinical opinion).'], modify: ['Smaller bend.'], regressions: ['Seated torso shift on a chair.'], progressions: ['Dumbbell side bend.', 'Cable standing side bend.'] },
  act: F.act2({ obliques: [0.08, 0.4], spinal_extensors: [0.1, 0.3], core: [0.08, 0.2] }),
  cite: ['konrad2001'],
  guides: [{ id: 'hand', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.1, label: 'Hand slides down the thigh' }],
  checks: { plantedContacts: ['arm_l'], stillJoints: ['pelvis'] },
});
const S = C.standBeside({ backTop: 92, handZ: -31, handX: 8 });
const base = clone(S.pose);
// right arm long at the side, hand on the outside of the thigh
base.ch.shoulder_r = { plane: 0, elev: 8, axial: 0 }; base.ch.elbow_r = { flex: 6 }; base.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; base.ch.sc_r = { protract: 0, elevate: 0 };
const LAT = 22;
const at = (f) => {
  const p = clone(base);
  p.ch.spine_l5 = Object.assign({}, base.ch.spine_l5, { latFlex: r1(LAT * 0.3 * f) });
  p.ch.spine_t12 = Object.assign({}, base.ch.spine_t12, { latFlex: r1(LAT * 0.4 * f) });
  p.ch.spine_t6 = Object.assign({}, base.ch.spine_t6, { latFlex: r1(LAT * 0.3 * f) });
  p.ch.sc_l = { protract: r1(2 + 6 * f), elevate: r1(-10 * f) };
  return p;
};
const ph = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const ease = (x) => x * x * (3 - 2 * x);
const poses = { rest: at(0) }, keyframes = [{ t: 0, pose: 'rest' }, { t: ph.down.start, pose: 'rest' }];
for (let i = 1; i <= 4; i++) { poses[`d${i}`] = at(ease(i / 4)); keyframes.push({ t: +(ph.down.start + (ph.down.end - ph.down.start) * i / 4).toFixed(3), pose: `d${i}` }); }
poses.hold = at(1.03); keyframes.push({ t: +((ph.hold.start + ph.hold.end) / 2).toFixed(3), pose: 'hold' }, { t: ph.hold.end, pose: 'd4' });
for (let i = 1; i <= 3; i++) keyframes.push({ t: +(ph.up.start + (ph.up.end - ph.up.start) * i / 4).toFixed(3), pose: `d${4 - i}` });
keyframes.push({ t: ph.up.end, pose: 'rest' }, { t: meta.timeline.duration, pose: 'rest' });
for (const p of Object.values(poses)) p.ik = { arm_l: { target: S.HAND.slice(), weight: 1 } };
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = S.props;
const rep = C.scan(ex, { planted: ['arm_l'], boxes: S.props, skip: /^(hand|thumb)_l$/ });
const W0 = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.d4, S.contacts);
const reachL = V.len(V.sub(Wt.shoulder_l.p, S.HAND)) - L.reach(0);
const set = H.setKin(ex);
set('Trunk side bend', 'setup', 'Upright'); set('Trunk side bend', 'peak', `${LAT}° of spinal side bend; right wrist ${Math.round(W0.wrist_r.p[1] - Wt.wrist_r.p[1])} cm lower`);
set('Trunk lean', 'setup', 'Upright'); set('Trunk lean', 'peak', `Neck-to-pelvis line ${F.deg(V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]))} from vertical, in the frontal plane`);
set('Support', 'setup', `Left hand on the backrest top (${Math.round(S.HAND[1])} cm)`); set('Support', 'peak', 'Unchanged (hand planted)');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.5 s down, 0.3 s pause, 1.5 s up');
F.setMeasure(ex, 'trunkFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} armFit ${S.cost} reachL ${reachL.toFixed(1)}`);
C.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, reachL > 0 && 'left arm cannot reach the chair', ...F.limits(poses)]);
