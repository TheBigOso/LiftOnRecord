// Band Wrist Deviation:
// standing tall, feet hip width, a band anchored under the ball of the right foot and held
// in the right fist at the side, arm straight and still, thumb pointing forward (palm facing in). Only the wrist moves:
// from ulnar deviation (the hand tipped back and down toward the little finger by the band) the hand cocks forward and up
// toward the thumb (radial deviation) against the band, short hold, then lowers slowly. The left arm hangs relaxed.
// Standing base from b3-shoulders standing; the wrist deviation channel is keyed on a fixed arm pose. authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const BC = require('./families/b5-bandcore');
const G = require('./families/b6-10');
const W5 = require('./families/b6-05');
const B8 = require('./families/b8-36');
const ID = 'band-wrist-deviation';
const meta = B8.meta({
  id: ID, name: 'Band Wrist Deviation', url: '',
  aliases: ['Band radial deviation', 'Standing band wrist cock-up', 'Resistance band radial wrist raise'],
  bodyPart: 'Forearms', secondary: [], equipment: ['Resistance band'], difficulty: 'Beginner',
  mechanics: 'Isolation (wrist radial deviation)', plane: 'Sagittal', laterality: 'Unilateral (right hand; mirrored for the left)', side: 'right',
  muscles: { target: ['forearm_extensors_r', 'forearm_flexors_r'], synergist: [], stabilizer: ['biceps_r', 'triceps_r', 'upper_traps_r', 'core'] },
  notes: { forearm_extensors_r: 'Extensor carpi radialis longus and brevis cock the hand up toward the thumb (radial deviation).', forearm_flexors_r: 'Flexor carpi radialis works with the radial extensors; the finger flexors hold the band.', biceps_r: 'Holds the elbow straight but soft.', triceps_r: 'Holds the arm still.', upper_traps_r: 'Hold the shoulder as the band pulls down.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe steadily: out as the hand rises, in as it lowers.', 'About 1 s up, short hold, about 1.7 s down'],
  rx: ['2-3', '15-20 each side', '1 s up, 0.4 s hold, 2 s down', '2-3 times a week', 'Shorter band (more stretch) or a heavier band'],
  phases: B8.phases5(['Hand tipped down', 'Cock up', 'Hold', 'Lower', 'Reset'], [
    'Stand on the band with the right foot; hold it in the right fist at the side, thumb forward, arm straight.',
    'Cock the hand forward and up toward the thumb; the arm does not move.',
    'Short hold at the top.',
    'Lower the hand slowly toward the little finger.',
    'Short pause with the band still taut.'], { t: [0.5, 1.0, 0.4, 1.7, 0.4] }),
  mistakes: [['Swinging the arm', 'Keep the arm still; only the wrist moves.'], ['Bending the wrist forward or back', 'Move only toward the thumb and the little finger.'], ['Short range', 'Lower fully toward the little finger, then cock fully up.'], ['Band slipping from under the foot', 'Step on it with the ball of the foot.']],
  kin: [['Wrist deviation', 'From about 15-20 degrees of ulnar to about 15-20 degrees of radial deviation (functional wrist range, Ryu 1991)', ['ryu1991']], ['Arm', 'Straight at the side, still (common coaching)'], ['Band', 'Under the ball of the foot; forearm training improves wrist strength (Szymanski 2004)', ['szymanski2004']], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)']],
  sources: ['ryu1991', 'szymanski2004'],
  safety: { cautions: ['Wrist pain: shorten the range (clinical opinion).'], modify: ['Lighter band.'], regressions: ['Radial deviation without load.'], progressions: ['Heavier band.', 'Hammer-style rotation with a weighted bar.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['elbow_r', 'wrist_r'], measure: 'trunkFlexion',
});
const st = F.standing({ stance: 13, knee: 6 }), contacts = st.contacts;
const W0 = L.fk(st.pose, contacts), S = W0.shoulder_r.p;
const wrist = V.add(S, [2, -L.reach(4), 5]);
const arm = F.solveArm(st.pose, { wrist, elbow: F.elbowFor(S, wrist, [-0.3, 0, 1]), wElbow: 0.3, palm: [0, 0, -1], wPalm: 3, guess: { plane: 10, elev: 8, axial: 0, flex: 4, pron: 80 } });
F.mirrorArm(arm); arm.ch.wrist_l.dev = 0;
const LOW = -18, HIGH = 22, FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const keys = FS.map((f) => { const p = clone(arm); p.ch.wrist_r = Object.assign({}, p.ch.wrist_r, { dev: r1(LOW + (HIGH - LOW) * G.ease(f)) }); return p; });
const { poses, keyframes } = G.repKeys(meta, keys, FS);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = B5.bandProps({ anchorJoint: 'toe_r', sides: ['r'], color: B5.COLOR.light });
const rep = G.bandCheck(ID, ex, { minLine: 0.3, skip: /^(hand|thumb|forearm|foot|toe)_/ });
const bs = BC.scan(ex, { still: ['elbow_r', 'wrist_r'], measure: BC.MEASURE.trunkFlexion });
ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(bs.peak - 3)), max: Math.ceil(bs.peak + 3) };
const set = H.setKin(ex);
set('Wrist deviation', 'setup', W5.degTxt.dev(LOW)); set('Wrist deviation', 'peak', `${W5.degTxt.dev(HIGH)} (arc ${HIGH - LOW}°)`);
set('Arm', 'setup', `Straight at the side (elbow ≈${Math.round(G.elbowAng(W0) || 4)}°), thumb forward`); set('Arm', 'peak', `Still (elbow and wrist move ${bs.drift} cm)`);
set('Band', 'setup', `Under the ball of the right foot; ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `${rep.strand ? rep.strand[1] : ''} cm with the hand cocked up`);
set('Tempo', 'setup', 'Pause 0.5 s'); set('Tempo', 'peak', '1 s up, 0.4 s hold, 1.7 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} drift ${bs.drift}`);
if (bs.drift > 0.05) { console.error(`FAIL ${ID}: arm moves`); process.exitCode = 1; }
