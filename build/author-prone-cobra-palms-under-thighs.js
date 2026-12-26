// Prone Cobra Palms Under Thighs:
// lying face down on a mat, legs straight, arms long by the sides with the palms tucked down under the front of the thighs.
// Squeeze the glutes, draw the shoulder blades back and down and lift the head and chest a few centimetres off the mat
// by spine extension (head in line, eyes down), hold, lower slowly. The pelvis and legs stay on the mat; the hands stay
// planted (arm contacts) under the thighs as the chest rises. Prone base as g3-benches floorExt (author-superman.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const PR = require('./families/prone');
const F = require('./families/b7-22');

const ID = 'prone-cobra-palms-under-thighs';
const meta = F.meta({
  id: ID, name: 'Prone Cobra Palms Under Thighs', url: '',
  aliases: ['Prone cobra hold', 'Prone cobra with hands under thighs', 'Floor cobra lift'], bodyPart: 'Hips (glutes) and lower back', secondary: ['Lower back (spinal erectors)', 'Mid-back (rhomboids, lower trapezius)', 'Hamstrings'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Isolation (isometric spine and hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...F.both('spinal_extensors', 'glute_max')], synergist: F.both('rhomboids_midtrap', 'hamstrings', 'post_deltoid'), stabilizer: ['core', ...F.both('obliques', 'triceps')], lengthened: [] },
  notes: F.notes2({ spinal_extensors: 'Lift and hold the chest off the mat (McGill 1998).', glute_max: 'Squeezed hard to set the pelvis and hold the hips down (clinical opinion).', rhomboids_midtrap: 'Draw the shoulder blades back and down (clinical opinion).', hamstrings: 'Help hold the hips extended (clinical opinion).', post_deltoid: 'Press the arms back along the sides (clinical opinion).', core: 'Keeps the lift from the low back only (clinical opinion).', obliques: 'Steady the trunk (clinical opinion).', triceps: 'Keep the arms straight (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as you lift, breathe steadily during the hold, breathe in as you lower.', cadence: 'About 1 s up, 3 s hold, 1.5 s down' },
  rx: { sets: '2-3', reps: '8-12', tempo: '1-3-1.5-1', rest: '45-60 s', load: 'Bodyweight', progression: 'Longer holds' },
  phases: [
    { id: 'setup', label: 'Prone', end: 0.8, cue: 'Lie face down, legs long, palms tucked under the front of the thighs.', w: 0.1 },
    { id: 'lift', label: 'Lift', end: 1.8, breath: 'exhale', cue: 'Squeeze the glutes, draw the shoulder blades down and lift the head and chest.', w: 1 },
    { id: 'hold', label: 'Hold', end: 4.8, cue: 'Hold the chest up, neck long, eyes down.', w: 1 },
    { id: 'lower', label: 'Lower', end: 6.3, breath: 'inhale', cue: 'Lower the chest slowly to the mat.', w: 0.3 },
    { id: 'rest', label: 'Rest', end: 7.0, cue: 'Relax before the next rep.', w: 0.1 },
  ],
  mistakes: [['Cranking the head up', 'Lift the chest; keep the neck long and the eyes on the mat.'], ['Lifting too high', 'A few centimetres is enough; no pinch in the low back.'], ['Glutes relaxed', 'Squeeze them to set the pelvis first.'], ['Shrugging', 'Draw the shoulders down away from the ears.']],
  kin: [['Chest lift', 'Chest a few centimetres off the mat (clinical opinion)', []], ['Spine extension', 'Lumbar and thoracic extension from the mat (McGill 1998)', ['mcgill1998']], ['Hands', 'Palms stay under the front of the thighs (from the exercise name)', []], ['Tempo', 'About 1 s up, 3 s hold, 1.5 s down (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Low-back pain: lift less or stop (clinical opinion).'] }, { modify: ['Lift the head and shoulders only.'], regressions: ['Glute squeeze lying prone.'], progressions: ['Arms by the sides off the floor (prone cobra with thumbs up).', 'Superman.'] }),
  act: F.act2({ spinal_extensors: [0.05, 0.6], glute_max: [0.1, 0.5], rhomboids_midtrap: [0.05, 0.4], hamstrings: [0.05, 0.3], post_deltoid: [0.05, 0.25], core: [0.05, 0.25], obliques: [0.05, 0.15], triceps: [0.05, 0.1] }),
  cite: ['mcgill1998'],
  guides: [],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});

const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const sym = (pp, j, v) => { pp.ch[`${j}_r`] = clone(v); pp.ch[`${j}_l`] = clone(v); };
const lowest = (W, ids) => Math.min(...ids.map((sid) => PR.bottomOf(W, sid)));
const BODY = ['chest', 'pecs_r', 'ribcage', 'abdomen', 'pelvis'], THIGH = ['thigh_r', 'quad_r', 'shank_r'];
const NOT_ARMS = L.rig.shapes.map((x) => x.id).filter((sid) => !/^(deltoid|upperarm|biceps|forearm|hand|thumb)_/.test(sid));
const prone = () => { const pp = { root: { pos: [0, 12, 0], rot: { pitch: -90 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 } } };
  sym(pp, 'hip', { flex: 0, abd: 3, rot: 0 }); sym(pp, 'knee', { flex: 2 }); sym(pp, 'ankle', { dorsi: -62 }); sym(pp, 'sc', { protract: 0, elevate: 6 }); sym(pp, 'elbow', { flex: 5 });
  sym(pp, 'shoulder', { plane: 20, elev: 10, axial: 0 }); sym(pp, 'wrist', { pron: 0, flex: 0, dev: 0 }); PR.head(pp, -10); return pp; };
const s0 = L.solvePose(prone(), ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.ankle_r.dorsi', 'ch.knee_r.flex'], [
  (W) => [lowest(W, BODY) * 3, lowest(W, THIGH) * 2, lowest(W, ['foot_r']) * 1, Math.min(0, lowest(W, ['foot_r']) + 0.1) * 8, Math.min(0, lowest(W, NOT_ARMS)) * 6],
  (W, q) => [Math.min(0, q.ch.ankle_r.dorsi + 73) * 5, (q.ch.knee_r.flex - 2) * 0.05, Math.min(0, q.ch.knee_r.flex) * 5, Math.max(0, q.ch.hip_r.flex - 3) * 5]]);
const rest = s0.pose; sym(rest, 'hip', rest.ch.hip_r); sym(rest, 'ankle', rest.ch.ankle_r); sym(rest, 'knee', rest.ch.knee_r);
// hands: palms down on the mat under the front (inner edge) of the upper thighs
const Wr0 = L.fk(rest);
const HZ = +(process.env.HZ || 9), HXF = +(process.env.HXF || 0);
const hx = (s) => r1(Wr0[`hip_${s}`].p[0] + (Wr0[`knee_${s}`].p[0] - Wr0[`hip_${s}`].p[0]) * HXF);
const HT = { r: [hx('r'), 2.6, HZ], l: [hx('l'), 2.6, -HZ] };
const contacts = [H.handC('r', [0, 1, 1]), H.handC('l', [0, 1, -1])];
const LIFT = [-11, -10, -7];
function keyPose(f) {
  let q = clone(rest);
  q.ch.spine_l5.flex = r1(LIFT[0] * f); q.ch.spine_t12.flex = r1(LIFT[1] * f); q.ch.spine_t6.flex = r1(LIFT[2] * f);
  PR.head(q, -10 + 6 * f);
  sym(q, 'sc', { protract: r1(-8 * f), elevate: r1(6 - 10 * f) });
  q.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 } };
  for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HT[s], [{ [`shoulder_${s}`]: { plane: 10, elev: 15, axial: 0 }, [`elbow_${s}`]: { flex: 8 } }, { [`shoulder_${s}`]: { plane: -20, elev: 25, axial: 30 }, [`elbow_${s}`]: { flex: 15 } }]); delete q.__cost; }
  return q;
}
const poses = { rest: keyPose(0), up1: keyPose(0.35), up2: keyPose(0.7), top: keyPose(1), hold: keyPose(0.97) };
const keyframes = F.kf([['rest', 0], ['rest', 0.8], ['up1', 1.15], ['up2', 1.5], ['top', 1.8], ['hold', 3.3], ['top', 4.8], ['up2', 5.3], ['up1', 5.8], ['rest', 6.3], ['rest', 7.0]]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [190, 1, 65] }];
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
F.setMeasure(ex, 'trunkFlexion', 3);
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const handIn = Math.min(...['r', 'l'].map((s) => require('./families/equip').pointShape(Wt, Wt[`wrist_${s}`].p, `thigh_${s}`)));
const set = H.setKin(ex);
set('Chest lift', 'setup', 'Chest on the mat'); set('Chest lift', 'peak', `${Math.round(lowest(Wt, ['chest', 'pecs_r', 'ribcage']))} cm off the mat`);
set('Spine extension', 'setup', '0° added'); set('Spine extension', 'peak', `${-(LIFT[0] + LIFT[1] + LIFT[2])}° (lumbar ${-LIFT[0]}°, thoracic ${-(LIFT[1] + LIFT[2])}°)`);
set('Hands', 'setup', `Palms on the mat under the front of the thighs (wrists ${2 * HZ} cm apart)`); set('Hands', 'peak', 'Planted; arms long by the sides');
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1 s up, 3 s hold, 1.5 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} chestTop ${r1(lowest(Wt, ['chest', 'pecs_r', 'ribcage']))} wristToThigh ${r1(handIn)} measure ${JSON.stringify(ex.checks.measure)}`);
F.gate(ID, [rep.slide > 0.05 && 'hands slide', rep.floor < -0.5 && `below the floor ${JSON.stringify(rep.floorAt)}`, F.limits(ex.poses).length && `limits ${F.limits(ex.poses)}`]);
