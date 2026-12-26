// Seated Hover Legs Swings on a Chair:
// sitting on the chair with the trunk leaned back a little, hands holding the seat beside the hips. Both feet
// hover a few cm off the floor (knees partly straightened) and the legs swing apart and back together, twice per loop,
// without the feet touching down. Hip flexors and abdominals hold the legs up; the hip abductors and adductors swing them.
// Bilateral (both legs move together, mirror images).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'seated-hover-legs-swings-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Seated Hover Legs Swings on a Chair', url: '',
  aliases: ['Seated hovering leg open and close', 'Chair leg swings, feet off the floor', 'Seated hover leg abduction'], bodyPart: 'Thighs (hip abductors and adductors)', secondary: ['Hip flexors', 'Abdominals'], equipment: ['Chair'],
  mechanics: 'Isolation (hip abduction and adduction with the legs held up)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: { target: [...G.both('glute_med', 'adductors')], synergist: G.both('hip_flexors', 'quads'), stabilizer: ['core', ...G.both('obliques', 'forearm_flexors')], lengthened: [] },
  notes: { glute_med_r: 'Swings the leg out (hip abduction) (clinical opinion).', glute_med_l: 'Swings the leg out (clinical opinion).', adductors_r: 'Bring the legs back together (clinical opinion).', adductors_l: 'Bring the legs back together (clinical opinion).', hip_flexors_r: 'Hold the thigh up so the foot hovers (clinical opinion).', hip_flexors_l: 'Hold the thigh up (clinical opinion).', quads_r: 'Hold the knee partly straight (clinical opinion).', quads_l: 'Hold the knee partly straight (clinical opinion).', core: 'Braces the trunk against the weight of the legs (Escamilla 2006).', obliques_r: 'Brace the trunk (clinical opinion).', obliques_l: 'Brace the trunk (clinical opinion).', forearm_flexors_r: 'Grip the seat (clinical opinion).', forearm_flexors_l: 'Grip the seat (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily; do not hold the breath while the legs hover.', cadence: 'About 0.9 s out, 0.9 s in' },
  rx: { reps: '10-16 swings (out and in) or 20-30 s', tempo: 'Steady', load: 'Bodyweight', progression: 'Straighter knees, then longer sets' },
  phases: [
    { id: 'setup', label: 'Feet hover', end: 0.7, cue: 'Hold the seat, lean back a little, brace and lift both feet just off the floor.', w: 0.45 },
    { id: 'out1', label: 'Legs swing apart', end: 1.6, breath: 'exhale', cue: 'Swing both legs apart, feet still off the floor.', w: 1 },
    { id: 'in1', label: 'Legs together', end: 2.5, breath: 'inhale', cue: 'Swing them back together without letting the feet touch down.', w: 0.5 },
    { id: 'out2', label: 'Legs swing apart', end: 3.4, breath: 'exhale', cue: 'Apart again; keep the chest up.', w: 1 },
    { id: 'in2', label: 'Legs together', end: 4.3, breath: 'inhale', cue: 'Together again; set the feet down after the last rep.', w: 0.45 },
  ],
  mistakes: [['Letting the feet drop to the floor', 'Keep them hovering a few cm up; lower the range instead.'], ['Slumping', 'Lean back from the hips with a long spine.'], ['Swinging fast and loose', 'Steady swings, controlled both ways.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Leg spread', 'Each leg swings about 15-25 degrees out from the midline (clinical opinion)', []], ['Foot hover', 'Feet clear of the floor throughout, about 5-15 cm (clinical opinion)', []], ['Trunk lean', 'About 10-20 degrees back from vertical (clinical opinion)', []], ['Tempo', 'About 0.9 s out, 0.9 s in (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back discomfort: sit more upright or tap the heels down between swings (clinical opinion).'], modify: ['Heels touch down between swings.'], regressions: ['Seated hip abduction with the feet on the floor.'], progressions: ['Straighter knees.', 'Ankle weights.'] },
  act: { glute_med_r: [0.12, 0.45], glute_med_l: [0.12, 0.45], adductors_r: [0.12, 0.35], adductors_l: [0.12, 0.35], hip_flexors_r: [0.3, 0.45], hip_flexors_l: [0.3, 0.45], quads_r: [0.2, 0.3], quads_l: [0.2, 0.3], core: [0.25, 0.4], obliques_r: [0.15, 0.25], obliques_l: [0.15, 0.25], forearm_flexors_r: [0.15, 0.2], forearm_flexors_l: [0.15, 0.2] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.7, to: 1.6, label: 'Right foot swings out' }],
  checks: { stillJoints: ['pelvis', 'wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});

const LEAN = -14;
const S = F.seated({ lean: LEAN });
const { pose: sit, HAND } = F.handsOnSeat(S.pose, S, { back: 6 });
const L0 = F.legOf(sit, 'r'), HIP = r1(L0.hip.flex + 8), KNEE = 60, ABD0 = 4, ABD1 = 24;
const legs = (p, abd) => { for (const s of ['r', 'l']) F.leg(p, s, HIP, KNEE, { abd, rot: -4, dorsi: -10 }); return p; };
const hover = legs(clone(sit), ABD0);
const at = (f) => legs(clone(sit), ABD0 + (ABD1 - ABD0) * f);
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const poses = { sit, hover, open: at(1) };
const keyframes = [{ t: 0, pose: 'sit' }, { t: 0.15, pose: 'sit' }, { t: ph('setup').end, pose: 'hover' }];
for (const [o, i] of [['out1', 'in1'], ['out2', 'in2']]) {
  const a = F.sweep(at, `${o}_`, ph(o).start, ph(o).end, 3), b = F.sweep(at, `${i}_`, ph(i).start, ph(i).end, 3, { from: 1, to: 0 });
  Object.assign(poses, a.poses, b.poses); keyframes.push(...a.kf, ...b.kf);
}
// last key returns to the floor (sit) at the loop end
keyframes[keyframes.length - 1] = { t: ph('in2').end - 0.25, pose: 'hover' }; keyframes.push({ t: ph('in2').end, pose: 'sit' });
for (const k of ['in2_3']) delete poses[k];
const ex = H.module_(meta, F.ARMS, poses, keyframes);
for (const p of Object.values(ex.poses)) p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
const W0 = L.fk(sit, F.ARMS);
const back = Math.min(...['ribcage', 'chest', 'pelvis', 'buttock_r'].map((id) => require('./families/b5-cablepull').extreme(W0, id, [-1, 0, 0])[0]));
const chair = F.seatChair(S, { backX: r1(back - 1.5 - 1.5) }); ex.props = chair;
let hov = 1e9, spread = 0;
const rep = F.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hand|thumb|forearm)/, probe: (W, pz, t) => { if (t > 0.7 && t < ph('in2').end - 0.3) hov = Math.min(hov, H.bottomOf(W, 'foot_r')); spread = Math.max(spread, W.ankle_r.p[2] - W.ankle_l.p[2]); } });
const set = H.setKin(ex);
set('Leg spread', 'setup', `Ankles ${Math.round(W0.ankle_r.p[2] - W0.ankle_l.p[2])} cm apart`); set('Leg spread', 'peak', `Hip abduction ${ABD1}° each side; ankles ${Math.round(spread)} cm apart`);
set('Foot hover', 'setup', 'Feet lift from the floor in the set-up'); set('Foot hover', 'peak', `Feet at least ${r1(hov)} cm off the floor while swinging`);
set('Trunk lean', 'setup', `≈${-LEAN}° back`); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.7 s to lift the feet'); set('Tempo', 'peak', '0.9 s out, 0.9 s in, two swings');
ex.checks.measure = { name: 'hipFlexion', min: HIP - 5, max: HIP + 5 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} hover ${r1(hov)} spread ${r1(spread)} HIP ${HIP}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, hov < 1 && 'feet touch the floor while swinging']);
