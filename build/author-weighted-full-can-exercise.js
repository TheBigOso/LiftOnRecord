// Weighted Full Can Exercise:
// standing tall, feet hip width (planted), a light dumbbell in each hand at the sides with the thumbs forward. Both
// straight arms rise in the scapular plane (about 30 degrees in front of the frontal plane) with the thumbs up ("full can")
// to shoulder height, pause, and lower slowly. Bilateral, symmetric. Arm keys solved with b3-shoulders.armKeys (palm
// direction objective: palms face in and slightly forward, thumbs up).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-30');
const ID = 'weighted-full-can-exercise';

const meta = B.meta({
  id: ID, name: 'Weighted Full Can Exercise', aliases: ['Full can raise', 'Dumbbell scaption (thumbs up)', 'Scapular plane raise'],
  bodyPart: 'Shoulders (rotator cuff, supraspinatus)', secondary: ['Shoulders (deltoids)', 'Upper back (trapezius, serratus)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder elevation in the scapular plane)', plane: 'Multiplanar', laterality: 'Bilateral (both arms together)',
  muscles: { target: ['infraspinatus*', 'lat_deltoid*'], synergist: ['ant_deltoid*', 'upper_traps*', 'serratus*'], stabilizer: ['rhomboids_midtrap*', 'core', 'forearm_flexors*'] },
  notes: { 'infraspinatus*': 'The rig has one rotator cuff muscle (infraspinatus); it stands for the cuff here, mainly the supraspinatus, which the full can loads well (Reinold 2007).', 'lat_deltoid*': 'The middle deltoid lifts the arm with the cuff (Reinold 2007).', 'serratus*': 'Serratus anterior and the trapezius rotate the shoulder blade upward as the arm rises (clinical opinion; Ekstrom 2003).' },
  breathing: ['Breathe out as the arms rise, breathe in as they lower.', 'About 2 s up, 0.5 s pause, 2.5 s down'],
  rx: ['2-3', '10-15', '2-0.5-2.5 (up-pause-down, seconds)', '2-3 times a week', 'Add reps, then 0.5-1 kg; keep the load light'],
  phases: [
    ['setup', 'Arms at the sides', 0, 0.6, 'natural', 0.1, 'Stand tall, dumbbells at the sides, thumbs pointing forward, shoulder blades gently set.'],
    ['raise', 'Raise in the scapular plane', 0.6, 2.6, 'exhale', 1, 'Lift the straight arms forward and out at about 30 degrees, thumbs up, to shoulder height.'],
    ['top', 'Shoulder height', 2.6, 3.1, 'hold', 1, 'Pause at shoulder height; shoulders stay down, away from the ears.'],
    ['lower', 'Lower slowly', 3.1, 5.6, 'inhale', 0.6, 'Lower under control back to the sides.'],
    ['reset', 'Pause', 5.6, 6.2, 'natural', 0.1, 'Reset the shoulder blades and repeat.'],
  ],
  mistakes: [['Shrugging the shoulders toward the ears', 'Lighter weight; think of the shoulder blades sliding down as the arms rise.'], ['Raising above shoulder height', 'Stop at shoulder height.'], ['Arms drifting out to the sides (frontal plane)', 'Keep the hands about 30 degrees in front of the body.'], ['Leaning back to swing the weight', 'Stand tall, ribs down; reduce the load.']],
  kin: [['Shoulder elevation', 'Up to about 90 degrees in the scapular plane (Reinold 2007)', ['reinold2007']], ['Arm plane', 'About 30 degrees in front of the frontal plane (scaption; Reinold 2007)', ['reinold2007']], ['Grip', 'Thumbs up (external rotation): the full can (Reinold 2007)', ['reinold2007']], ['Elbows', 'Straight with a soft bend (clinical opinion)', []], ['Tempo', 'Slow and controlled with a light load (clinical opinion)', []]],
  sources: ['reinold2007', 'ekstrom2003'],
  safety: { cautions: ['Use a light dumbbell (0.5-3 kg); the cuff fatigues quickly.', 'Pain over the top of the shoulder: stop below the painful range.'], modify: ['Painful arc: raise only to 60 degrees.', 'No dumbbells: do it with the arm alone or a water bottle.'], regressions: ['Arm only, no weight.', 'One arm at a time.'], progressions: ['Slightly heavier dumbbell.', 'Slower 4 s lowering.', 'Band full can.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 55, pitch: 12, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  props: clone(F.DUMBBELLS).map((d) => Object.assign(d, { size: [26, 9, 9] })),
});

const base = F.standing({ stance: 12, knee: 5 });
const PLANE = 30, D2R = Math.PI / 180;
// thumbs up: the palm faces the horizontal direction perpendicular to the arm's plane, toward the midline
const palmThumbUp = (plane) => [Math.cos(plane * D2R) * 0.6, 0, -Math.sin(plane * D2R) - 0.25];
const key = (name, f) => { const elev = 18 + (88 - 18) * f, pl = 15 + (PLANE - 15) * Math.min(1, f * 2.5); return { name, plane: pl, elev, axial: 20, flex: 6, pron: 90, palm: f < 0.05 ? [0.7, 0, -0.7] : palmThumbUp(pl), sc: { protract: r1(2 + 4 * f), elevate: r1(5 * f * f) } }; };
const FS = [0, 0.25, 0.5, 0.75, 1];
const { poses, err } = F.armKeys(base.pose, FS.map((f, i) => key(`k${i}`, f)), base.contacts);
const up = [0.6, 1.15, 1.6, 2.05, 2.6], dn = [3.1, 3.75, 4.35, 4.95, 5.6];
const keyframes = [{ t: 0, pose: 'k0' }, ...up.map((t, i) => ({ t, pose: `k${i}` })), ...dn.map((t, i) => ({ t, pose: `k${4 - i}` })), { t: 6.2, pose: 'k0' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
const rep = F.scan(ex);
F.gate(ID, rep);
const Wb = L.fk(poses.k0, base.contacts), Wt = L.fk(poses.k4, base.contacts);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const armPlane = (W) => { const d = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.atan2(d[0], d[2]) / D2R; };
const thumb = (W) => L.Q.rot(W.wrist_r.q, [0, 0, 1]);
const set = H.setKin(ex);
set('Shoulder elevation', 'setup', `${B.deg(humElev(Wb))} (arms at the sides)`); set('Shoulder elevation', 'peak', `${B.deg(humElev(Wt))} (hands at shoulder height)`);
set('Arm plane', 'setup', 'Arms by the sides'); set('Arm plane', 'peak', `${B.deg(armPlane(Wt))} in front of the frontal plane`);
set('Grip', 'setup', 'Thumbs forward'); set('Grip', 'peak', `Thumbs up (thumb axis ${r1(thumb(Wt)[1] * 100) / 100} vertical component)`);
set('Elbows', 'setup', '≈6°'); set('Elbows', 'peak', '≈6°');
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '2 s up, 0.5 s at the top, 2.5 s down');
B.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep, plane: r1(armPlane(Wt)), elev: r1(humElev(Wt)), thumb: thumb(Wt).map((v) => r1(v * 100) / 100), lim: B.limits(poses) })}`);
B.fail(ID, [B.limits(poses).length && 'joint limits']);
