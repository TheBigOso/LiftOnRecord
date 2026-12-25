// Dumbbell Standing Alternate Reverse Curl:
// standing with a dumbbell in each hand at the sides, palms facing
// back (overhand, pronated). The right arm curls with the palm kept facing down, elbow by the side, to about shoulder height,
// squeezes, and lowers slowly; then the left. The idle arm hangs still. One loop holds one right and one left rep.
// Bilateral (both sides authored). Built from the alternate curl author's layout (b3-curls standing base and arm channels)
// with the forearm held pronated the whole rep.
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('dumbbell-alternate-biceps-curl', {
  id: 'dumbbell-standing-alternate-reverse-curl', name: 'Dumbbell Standing Alternate Reverse Curl', url: '',
  aliases: ['Alternating dumbbell reverse curl', 'Alternate overhand dumbbell curl', 'Dumbbell alternating pronated curl'],
  exercise: { bodyPart: 'Forearms', secondaryBodyParts: ['Upper arms'],
    muscles: { target: ['forearm_extensors_r', 'forearm_extensors_l'], synergist: ['biceps_r', 'biceps_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'ant_deltoid_r', 'ant_deltoid_l', 'core'] } },
  labels: ['Arms at the sides, palms back', 'Right arm curls, palm down', null, null, 'Left arm curls, palm down', null, null, null],
  guideLabels: ['Right dumbbell arcs up, palm facing down'],
  cues: [
    'Stand tall with a dumbbell in each hand at your sides, palms facing back (overhand grip).',
    'Breathe out and curl the right dumbbell with the palm facing down; elbow stays by your side, wrist straight.',
    'Squeeze at the top with the knuckles up and the wrist in line with the forearm.',
    'Lower slowly to a straight arm, palm still facing back.',
    'Now the left: curl with the palm down while the right arm stays still.',
    'Squeeze at the top.',
    'Lower slowly to a straight arm.',
    'Both arms straight; repeat, alternating sides.',
  ],
  mistakes: [
    ['Wrist bending (knuckles dropping)', 'Keep the wrist straight in line with the forearm; use a lighter dumbbell.'],
    ['Turning the palm up during the curl', 'Keep the overhand grip the whole rep; that is what loads the forearm.'],
    ['Swinging the hips and leaning back', 'Stand tall and brace; lighten the load.'],
    ['Elbows drifting forward', 'Keep the elbows by your sides.'],
    ['Dropping the weight on the way down', 'Lower slowly over about two seconds.'],
  ],
  safety: { cautions: ['Use a lighter dumbbell than for supinated curls: the overhand grip is weaker.', 'Elbow (outer side) or wrist pain: lighten the load or switch to a hammer curl (clinical opinion).', 'Pick the dumbbells up and set them down with a straight back and bent knees.'], modify: ['Wrist discomfort: a slightly turned-in (semi-pronated) grip.'], regressions: ['Seated alternate reverse curl.', 'Band reverse curl.'], progressions: ['Both arms together.', 'Barbell or EZ-bar reverse curl.', 'Slower lowering (3 s).'] },
});
// the radial forearm group (brachioradialis, wrist extensors) leads; the rig groups the brachioradialis with the extensors
for (const s of ['r', 'l']) { meta.activation[`forearm_extensors_${s}`] = meta.activation[`biceps_${s}`].map(([t, v]) => [t, +Math.min(1, v * 0.95).toFixed(2)]); meta.activation[`biceps_${s}`] = meta.activation[`biceps_${s}`].map(([t, v]) => [t, +(v * 0.7).toFixed(2)]); }
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { forearm_extensors_r: 'Brachioradialis and wrist extensors (the rig groups the brachioradialis with the forearm extensors); brachialis works under the biceps.', forearm_extensors_l: 'Brachioradialis and wrist extensors (the rig groups the brachioradialis with the forearm extensors); brachialis works under the biceps.' });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/dumbbell-standing-alternate-reverse-curl.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const BOT = { plane: 70, elev: 12, flex: 10, pron: 172 };
const TOP = { plane: 85, elev: 15, flex: 130, pron: 172 };
const SQZ = Object.assign({}, TOP, { flex: 132, elev: 16 });
const { ex, C, contacts, poses } = G.altCurl(meta, { BOT, TOP, SQZ });

const lc = C.loopCheck(ex), Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.rSqueeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.bottom, poses.rSqueeze, 'r', ['Arms straight 0.5 s', 'Per arm: 1.1 s up, 0.2 s squeeze, 2.0 s down; right rep then left rep']);
const fr = ex.exercise.kinematics.find((k) => /^Forearm rotation/.test(k.measure)); if (fr) { fr.setup = `${BOT.pron}° (pronated: palm facing back)`; fr.peak = `${TOP.pron}° (palm facing down at the top; held the whole rep)`; }
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
rep.curl = { body: lc.body, dbFloor: lc.dbFloor, elbow: lc.elbow };
if (lc.body.d < 0 || lc.dbFloor < 0) rep.bad.push('dumbbell into the body or the floor');
G.finish(ex, rep, 'Dumbbell Standing Alternate Reverse Curl');
