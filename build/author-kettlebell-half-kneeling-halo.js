// Kettlebell Half Kneeling Halo:
// half-kneeling, right knee on the floor under the hip (toes tucked),
// left foot flat in front with the knee at about 90 degrees, trunk tall, glutes squeezed. The kettlebell is held upside
// down by the handle in both hands in front of the chin and circled closely around the head: past the right ear, behind
// the head, past the left ear, back to the front; pause, then circle the other way. The half-kneeling base takes the legs
// out and makes the trunk resist arching and rotating. Right knee down authored (the player mirrors to switch legs).
// Built from the kettlebell around-head rotation author (arm and bell path) with the half-kneeling base of
// build/families/b4-shoulders3.js (halfKneel) in place of the standing legs.
const L = require('./lib');
const { clone } = L;
const D = require('./families/b7-09');
const K = require('./families/b4-shoulders3');

const meta = D.mkMeta('kettlebell-around-head-rotation', {
  id: 'kettlebell-half-kneeling-halo', name: 'Kettlebell Half Kneeling Halo', url: '',
  aliases: ['Half-kneeling kettlebell halo', 'Kneeling KB halo', 'Kettlebell halo, half kneeling'],
  exercise: { laterality: 'Bilateral arms (both directions); half-kneeling stance authored with the right knee down, switch legs between sets', authoredSide: 'right',
    muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l', 'upper_traps_r', 'upper_traps_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l', 'infraspinatus_r', 'infraspinatus_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_max_r', 'hip_flexors_r', 'glute_med_l', 'forearm_flexors_r', 'forearm_flexors_l', 'biceps_r', 'biceps_l'] } },
  cues: [
    'Half-kneel: right knee on the floor under the hip, left foot flat in front, knee about 90 degrees; squeeze the back glute and stand tall. Hold the kettlebell upside down by the handle in both hands in front of the chin.',
    'Take it past the right ear, behind the head, past the left ear and back to the front, close to the head.',
    'Pause in front, ribs down, hips square, then change direction.',
    'Circle the other way: past the left ear, behind the head, past the right ear.',
    'Pause in front with the bell still before the next circle; switch knees between sets.',
  ],
  mistakes: [
    ['Arching the low back as the bell goes behind', 'Ribs down, back glute tight; make the circle smaller.'],
    ['Wide circles away from the head', 'Keep the bell close to the head and neck.'],
    ['Hips twisting or the trunk swaying', 'Stay square over the knee and front foot.'],
    ['Shrugging the shoulders to the ears', 'Reach long and keep the neck relaxed.'],
    ['Rushing', 'Slow, even circles with a pause in front.'],
  ],
  safety: { cautions: ['Pad the down knee (mat or cushion) (clinical opinion).', 'Shoulder pain overhead or behind the head: use a lighter bell or make the circle smaller (clinical opinion).', 'Hold the handle firmly; the bell passes close to the head.'], regressions: ['Standing halo.', 'Lighter bell or a light plate.'], progressions: ['Tall kneeling halo.', 'Heavier bell.'] },
});
const T = meta.activation.core.map(([t]) => t);
Object.assign(meta.activation, { glute_max_r: T.map((t) => [t, 0.3]), hip_flexors_r: T.map((t) => [t, 0.15]), glute_med_l: T.map((t) => [t, 0.2]) });
const ex = D.rebase(D.runAuthor('kettlebell-around-head-rotation'), meta);
const hk = K.halfKneel({ down: 'r', kneeY: 5.0, toePitch: +(process.env.TP ?? 80), frontKnee: 90, width: 10, thigh: 4, toe: 6 });
const LEGJ = ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l'];
for (const p of Object.values(ex.poses)) {
  const dx = p.root.pos[0], dz = p.root.pos[2];
  p.root = clone(hk.pose.root);
  for (const j of LEGJ) if (hk.pose.ch[j]) p.ch[j] = clone(hk.pose.ch[j]);
  p.ik = clone(hk.pose.ik);
}
ex.contacts = hk.contacts;
ex.checks.plantedContacts = hk.contacts.map((c) => c.id);
D.measureRange(ex, meta, { pad: 6 });
const rep = D.check(ex, { planted: ex.checks.plantedContacts, kbs: [{ two: true, side: 'r' }], minBell: -6 }); // same close pass by the brow as the source halo (rig ellipsoid estimate)
rep.hk = hk.info;
D.finish(ex, rep, 'Kettlebell Half Kneeling Halo');
