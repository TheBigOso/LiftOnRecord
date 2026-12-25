// Band Overhead Side Bend.
// Standing tall, feet hip width (planted leg contacts), a band held overhead in
// both hands, arms straight and pulled apart (hands wider than the shoulders, palms forward) so the band stays taut. Bend
// sideways to the right with the arms fixed overhead (the long lever loads the trunk), then pull back up with the left
// obliques and quadratus lumborum to just past upright. Authored to the right; the player mirrors for the other side.
// Built from the dumbbell side bend author (planted-feet bend, pelvis shift) with both arms set overhead and the dumbbell
// replaced by a two-hand band drawn between the hands (build/families/b7-09.js).
const L = require('./lib');
const { V } = L;
const D = require('./families/b7-09');
const EQ = require('./families/equip');

const meta = D.mkMeta('dumbbell-side-bend', {
  id: 'band-overhead-side-bend', name: 'Band Overhead Side Bend', url: '',
  aliases: ['Overhead band side bend', 'Band standing lateral flexion, arms overhead', 'Band overhead lean'],
  exercise: { equipment: ['Resistance band'], laterality: 'Unilateral (one side at a time; authored bending to the right)', authoredSide: 'right', muscles: { target: ['obliques_l', 'spinal_extensors_l'], synergist: ['obliques_r', 'core'], stabilizer: ['lat_deltoid_r', 'lat_deltoid_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'glute_med_r', 'glute_med_l'] } },
  labels: ['Arms overhead, band taut', 'Bend to the side', 'Pause', 'Pull back up', 'Reset'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 4.3, label: 'Hands arc sideways overhead' }, { id: 't12Angle', kind: 'jointAngle', joint: 'spine_t12', label: 'Side bend' }],
  cues: [
    'Stand tall, feet hip width, knees soft. Hold the band overhead with straight arms, hands wider than the shoulders, and pull it apart so it is taut.',
    'Breathe in and bend sideways to the right, keeping the arms overhead and the band taut; no leaning forward or back.',
    'Short pause at the bottom of the bend; hips stay level over the feet.',
    'Breathe out and pull the trunk back up with the opposite side until just past upright.',
    'Stand tall, band still taut, and repeat; then train the other side.',
  ],
  mistakes: [
    ['Leaning forward or twisting', 'Bend straight sideways, as if between two panes of glass.'],
    ['Arms dropping toward the head', 'Keep the arms long and the band pulled apart overhead.'],
    ['Pushing the hips far out to the side', 'A small hip shift is fine; the bend comes from the trunk.'],
    ['Shrugging the shoulders up hard', 'Reach long, with the shoulder blades set.'],
    ['Bouncing at the bottom', 'Move slowly and pause.'],
  ],
  safety: {
    cautions: ['Low back or shoulder pain: shorten the bend and the arm position (hands lower) (clinical opinion).', 'Check the band for nicks or tears before each set; keep the face out of its line in case it slips.'],
    modify: ['Shoulders tire overhead: hold the band at the forehead with bent elbows.'],
    regressions: ['Hands on the hips, no band.'],
    progressions: ['Stronger band (pull harder apart).', 'Slower lowering with a longer pause.'],
  },
  muscleNotes: {
    obliques_l: 'Lengthen under load as the trunk bends right, then pull it back up (with the quadratus lumborum, mapped to the spinal extensors).',
    spinal_extensors_l: 'Quadratus lumborum and lateral erectors (mapped here) control the bend and return.',
    obliques_r: 'Start the bend and keep it controlled.',
    core: 'Keeps the trunk from twisting or tipping forward.',
    lat_deltoid_r: 'Hold the arm overhead and pull the band apart.', lat_deltoid_l: 'Hold the arm overhead and pull the band apart.',
    upper_traps_r: 'Rotate the shoulder blade up to support the arm overhead.', upper_traps_l: 'Rotate the shoulder blade up to support the arm overhead.',
    rhomboids_midtrap_r: 'Steady the shoulder blade while the band is pulled apart.', rhomboids_midtrap_l: 'Steady the shoulder blade while the band is pulled apart.',
    glute_med_r: 'Keeps the pelvis level.', glute_med_l: 'Keeps the pelvis level.',
  },
});
// activation: the overhead holders work isometrically the whole time; drop the curves of muscles no longer listed
const T = meta.activation.obliques_l.map(([t]) => t);
for (const id of ['forearm_flexors_r', 'upper_traps_r']) delete meta.activation[id];
Object.assign(meta.activation, Object.fromEntries(['lat_deltoid_r', 'lat_deltoid_l'].map((id) => [id, T.map((t) => [t, 0.35])])), Object.fromEntries(['upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'].map((id) => [id, T.map((t) => [t, 0.22])])));

const ex = D.rebase(D.runAuthor('dumbbell-side-bend'), meta);
const ARM = { shoulder: { plane: 5, elev: 162, axial: 0 }, elbow: { flex: 10 }, wrist: { pron: 0, flex: 0, dev: 0 }, sc: { protract: 2, elevate: 10 } };
D.setArmAll(ex, 'r', ARM); D.setArmAll(ex, 'l', ARM);
ex.props = [{ id: 'band', kind: 'band', color: '#d9534f', attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
ex.exercise.kinematics.find((k) => k.measure === 'Dumbbell path').measure = 'Hands (band overhead)';
// band line between the hands clear of the head
let line = { d: 1e9 }, width = [1e9, -1e9];
const extra = [];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'] });
{ const tl = L.R.buildTimeline(ex);
  for (let i = 0; i <= 200; i++) { const t = (i / 200) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), a = EQ.gripPoint(W, 'r').p, b = EQ.gripPoint(W, 'l').p; const c = EQ.lineClear(W, a, b, 0.6); if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; const w = V.len(V.sub(a, b)); width = [Math.min(width[0], w), Math.max(width[1], w)]; } }
rep.band = line; rep.bandLen = width.map((v) => +v.toFixed(1));
if (line.d < 0.5) rep.bad.push(`band line through the body ${JSON.stringify(line)}`);
const Ws = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
D.setKin(ex, 'Hands', 'setup', `Overhead, arms straight, grip points ${Math.round(width[0])} cm apart at ${Math.round(EQ.gripPoint(Ws, 'r').p[1])} cm`);
D.setKin(ex, 'Hands', 'peak', `The arms tilt with the trunk; right hand down to ${Math.round(EQ.gripPoint(Wb, 'r').p[1])} cm`);
D.finish(ex, rep, 'Band Overhead Side Bend');
