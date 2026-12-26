// Elevated Plank Walkout with a Chair:
// hands on the front edge of a sturdy chair seat (46 cm), arms straight. Start bent over with the hips high
// and the feet close to the chair, then walk the feet back one small step at a time (right, left, right, left, right) into a
// straight-line incline plank, hold briefly, and walk the feet back in to the start. The hands never move. Bilateral.
// Palms planted on the seat (arm contacts); feet on their balls (leg contacts), each step releases one leg (weight 0,
// channels lifted toward the midpoint) between two solved stances (families/b7-22 plankWalk / walkSeq).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');

const ID = 'elevated-plank-walkout-with-a-chair';
const meta = F.meta({
  id: ID, name: 'Elevated Plank Walkout with a Chair', url: '',
  aliases: ['Incline plank walkout', 'Chair plank walk-out', 'Hands-elevated walkout'], bodyPart: 'Waist (core)', secondary: ['Shoulders', 'Hip flexors', 'Triceps'],
  equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Compound (anti-extension core with stepping)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['core', ...F.both('obliques')], synergist: F.both('ant_deltoid', 'serratus', 'hip_flexors', 'quads'), stabilizer: F.both('triceps', 'pec', 'glute_max', 'glute_med', 'calves'), lengthened: F.both('hamstrings') },
  notes: F.notes2({ core: 'Holds the trunk straight as the base lengthens (Escamilla 2016).', obliques: 'Keep the hips level when one foot lifts (Escamilla 2016).', ant_deltoid: 'Support the body on straight arms (clinical opinion).', serratus: 'Keeps the shoulder blades on the ribs (clinical opinion).', hip_flexors: 'Lift each leg to step (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', pec: 'Steadies the shoulders (clinical opinion).', glute_max: 'Holds the hips in line at the plank (clinical opinion).', glute_med: 'Keeps the pelvis level on one foot (clinical opinion).', calves: 'Hold the balls of the feet (clinical opinion).', hamstrings: 'Lengthened in the bent-over start (clinical opinion).' }),
  breathing: { pattern: 'Breathe steadily with the steps; breathe out as you settle into the plank.', cadence: 'About one step per 0.7 s' },
  rx: { sets: '2-3', reps: '5-8 walkouts', tempo: 'Steady steps, 1-2 s plank hold', rest: '45-60 s', load: 'Bodyweight', progression: 'Longer plank hold, then floor walkouts' },
  phases: [
    { id: 'setup', label: 'Bent over', end: 0.6, cue: 'Hands on the front of the chair seat, arms straight, hips high, feet close.', w: 0.3 },
    { id: 'out', label: 'Walk out', end: 3.4, cue: 'Small steps back, one foot at a time, hips lowering into one line.', w: 0.8 },
    { id: 'plank', label: 'Plank', end: 4.6, breath: 'exhale', cue: 'Straight line from head to heels, ribs down, glutes tight.', w: 1 },
    { id: 'in', label: 'Walk in', end: 7.4, cue: 'Walk the feet back in toward the chair, hips rising.', w: 0.7 },
    { id: 'reset', label: 'Bent over', end: 8.0, cue: 'Back to the start; stand up or go again.', w: 0.3 },
  ],
  mistakes: [['Hips sagging in the plank', 'Squeeze the glutes and brace: one straight line.'], ['Big steps that rock the body', 'Take small, controlled steps.'], ['Hands drifting', 'Keep the hands fixed on the seat, arms straight.'], ['Chair sliding', 'Brace the chair against a wall.']],
  kin: [['Hip flexion', 'From about 55 degrees bent over to 0 in the plank (clinical opinion)', []], ['Body angle', 'Incline plank about 30-45 degrees above horizontal with the hands on a chair seat (clinical opinion)', []], ['Steps', 'About five small steps out and five back (clinical opinion)', []], ['Arms', 'Straight, hands fixed (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair against a wall so it cannot slide.', 'Wrist pain: grip the seat edge instead of flat hands (clinical opinion).'], modify: ['Fewer steps (shorter walkout).'], regressions: ['Incline plank hold on the chair.', 'Wall plank.'], progressions: ['Floor walkout.', 'Inchworm.'] },
  act: F.act2({ core: [0.2, 0.5], obliques: [0.15, 0.4], ant_deltoid: [0.2, 0.35], serratus: [0.2, 0.3], hip_flexors: [0.1, 0.25], quads: [0.15, 0.25], triceps: [0.15, 0.25], pec: [0.1, 0.2], glute_max: [0.1, 0.3], glute_med: [0.1, 0.25], calves: [0.15, 0.2] }),
  cite: ['escamilla2016'],
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.6, to: 3.4, label: 'Hips lower as the feet walk back' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const SEAT = 46;
const P = F.plankWalk({ handY: SEAT, handX: 0, handZ: 20, footZ: 9, footTilt: -16 });
const X0 = -78, X1 = -120, HIP0 = 55;
const xs = [0, 1, 2, 3, 4].map((i) => X0 + (X1 - X0) * i / 4);
const hipAt = (xr, xl) => r1(HIP0 * (1 - ((xr + xl) / 2 - X0) / (X1 - X0)));
// walk out: r, l, r, l, r (both feet level at the plank); walk in: the same steps reversed
const out = [[xs[0], xs[0]], [xs[1], xs[0]], [xs[1], xs[2]], [xs[3], xs[2]], [xs[3], xs[4]], [xs[4], xs[4]]];
const stOut = out.map(([a, b]) => [r1(a), r1(b), hipAt(a, b)]);
const A = F.walkSeq(P, stOut, 0.6, 0.56, 'o');
const back = stOut.slice().reverse();
const Bq = F.walkSeq(P, back, 4.6, 0.56, 'i');
const poses = Object.assign({}, A.poses, Bq.poses);
const last = `os${stOut.length - 1}`;
const keyframes = [{ t: 0, pose: 'os0' }, ...A.keyframes, { t: 4.6, pose: last }, ...Bq.keyframes.slice(1), { t: 8.0, pose: `is${back.length - 1}` }];
const ex = H.module_(meta, P.contacts, poses, keyframes);
const seat = { id: 'chair_seat', kind: 'box', center: [15, 0, 0], size: [42, SEAT, 44] };
const backrest = { id: 'chair_back', kind: 'box', center: [37.5, SEAT, 0], size: [3, 44, 44] };
ex.props = [seat, backrest];
const rep = C.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: [seat, backrest], skip: /^(hand|thumb)_/ });
// planted feet (weight 1) stay put: max target change between samples while weighted, and wrist / ankle errors
const tl = L.R.buildTimeline(ex); let legSlide = 0, prev = null;
for (let i = 0; i <= 1600; i++) { const t = i / 1600 * ex.timeline.duration, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, ex.contacts);
  for (const s of ['r', 'l']) { const k = pz.ik[`leg_${s}`]; if (k.weight < 0.999) continue; legSlide = Math.max(legSlide, V.len(V.sub(W[`ankle_${s}`].p, k.target))); if (prev && prev[s].weight >= 0.999) legSlide = Math.max(legSlide, V.len(V.sub(k.target, prev[s].target))); }
  prev = { r: pz.ik.leg_r, l: pz.ik.leg_l }; }
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
const Wp = L.fk(poses[last], P.contacts), W0 = L.fk(poses.os0, P.contacts);
const bodyAng = Math.atan2(Wp.neck_c7.p[1] - Wp.ankle_r.p[1], Wp.neck_c7.p[0] - Wp.ankle_r.p[0]) / L.R.DEG;
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.os0.ch.hip_r.flex)}° bent over (feet ${-X0} cm behind the hands)`); set('Hip flexion', 'peak', `≈${Math.round(poses[last].ch.hip_r.flex)}° in the plank`);
set('Body angle', 'setup', 'Hips high'); set('Body angle', 'peak', `Ankle-to-C7 line ${Math.round(bodyAng)}° above horizontal`);
set('Steps', 'setup', 'Feet together, close to the chair'); set('Steps', 'peak', `Five alternating steps of about ${Math.round((X0 - X1) / 4)} cm, feet ${-X1} cm behind the hands at the plank`);
set('Arms', 'setup', 'Straight, palms on the seat edge'); set('Arms', 'peak', 'Unchanged (hands planted)');
F.setMeasure(ex, 'hipFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} legSlide ${legSlide.toFixed(3)} bodyAng ${bodyAng.toFixed(1)}`);
F.gate(ID, [rep.slide > 0.05 && 'hands slide', legSlide > 0.05 && `feet slide ${legSlide}`, rep.floor < -0.5 && 'below floor', rep.box.d < -0.5 && `body into the chair ${JSON.stringify(rep.box)}`, ...F.limits(poses).map((v) => `limit ${v}`)]);
