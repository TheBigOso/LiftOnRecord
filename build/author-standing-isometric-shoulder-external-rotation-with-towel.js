// Standing Isometric Shoulder External Rotation with Towel:
// standing tall, elbows bent 90 degrees and tucked at the sides, forearms forward, palms
// facing in, hands holding the two ends of a taut towel. The hands press outward against the towel (external rotation
// effort) and hold about 5 s; the towel barely gives, so the forearms turn out only a few degrees; relax and repeat.
// Bilateral, isometric. The towel is drawn as a towel-coloured strap held in both hands (band prop, two hands, no
// anchor). Feet planted; arm keys in the trunk frame (b7-23.js armKey).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'standing-isometric-shoulder-external-rotation-with-towel', name: 'Standing Isometric Shoulder External Rotation with Towel', aliases: ['Towel isometric external rotation', 'Isometric ER with towel', 'Standing towel pull-apart (elbows at sides)', 'Static external rotation hold'],
  bodyPart: 'Shoulders (rotator cuff: infraspinatus, teres minor) and upper back', secondary: ['Middle trapezius'], equipment: ['Towel'],
  mechanics: 'Isometric (shoulder external rotation effort with the elbows at the sides)', plane: 'Transverse', laterality: 'Bilateral',
  muscles: { target: ['infraspinatus*'], synergist: ['post_deltoid*', 'rhomboids_midtrap*'], stabilizer: ['forearm_flexors*', 'core', 'upper_traps*'] },
  notes: { infraspinatus: 'Main external rotator; isometric work with the elbow at the side is a standard early rotator-cuff exercise (Reinold 2004 lists side-lying and standing external rotation among the best infraspinatus and teres minor exercises).', post_deltoid: 'Helps the external rotation effort.', rhomboids_midtrap: 'Keeps the shoulder blades set back.', forearm_flexors: 'Grip the towel ends.', core: 'Keeps the trunk still.', upper_traps: 'Should stay quiet: shoulders down.' },
  breathing: ['Breathe steadily through the hold; never hold your breath.', 'About 5 s hold, 3 s rest'],
  rx: ['2-3', '5-10 holds of 5-10 s', 'Build to the effort over 1 s, hold 5 s, release', 'Daily to 5 times a week', 'Longer holds, then a light band for dynamic external rotation'],
  phases: [['setup', 'Hold the towel', 0, 1, 'natural', 0.1, 'Stand tall, elbows bent 90 degrees at your sides, forearms forward, hands holding the towel ends with a little tension.'],
    ['press', 'Press out', 1, 2, 'exhale', 0.6, 'Press the hands outward against the towel, elbows staying at your sides.'],
    ['hold', 'Hold', 2, 7, 'natural', 0.7, 'Hold the effort about 5 s, breathing steadily, shoulders down.'],
    ['release', 'Release', 7, 8, 'inhale', 0.1, 'Ease off slowly.'],
    ['reset', 'Rest', 8, 9, 'natural', 0.05, 'Rest a moment, then repeat.']],
  mistakes: [['Elbows drifting away from the sides', 'Keep the elbows touching your sides (a small rolled towel under each arm helps).'], ['Shrugging', 'Shoulders down and back.'], ['Holding the breath', 'Breathe steadily through the hold.'], ['Pulling with the wrists', 'Keep the wrists straight; the effort comes from the shoulders.']],
  kin: [['Elbow position', 'Elbows bent about 90 degrees and held at the sides (Reinold 2004)', ['reinold2004']], ['Forearm rotation', 'Isometric: little or no visible rotation (clinical opinion)'], ['Towel', 'Taut between the hands (clinical opinion)'], ['Trunk', 'Upright, still (clinical opinion)'], ['Tempo', 'Build over about 1 s, hold 5-10 s (clinical opinion)']],
  sources: ['reinold2004'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'After shoulder surgery follow your therapist\'s plan for effort and timing.', 'Use a moderate, pain-free effort.'], modify: ['Lighter effort.', 'One arm at a time against a door frame.'], regressions: ['Shorter holds.'], progressions: ['Resistance band standing external rotation.', 'Dumbbell side-lying external rotation.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 2, label: 'Hands press out' }], camera: 'threeQuarter',
  cameraOver: { threeQuarter: { yaw: 55, pitch: 16, label: '3/4' } },
});
const B = F.standing();
const k = (fpl, f) => ({ up: [10, 10], fore: [92, fpl], thumb: [0, 1, 0], wThumb: 2, sc: { protract: r1(2 - 6 * f), elevate: 0 }, guess: { plane: 10, elev: 10, axial: 0, flex: 90, pron: 90 } });
const keys = { rest: k(95, 0), press: k(91, 1), hold: k(90.5, 1.05) };
const towel = { id: 'towel', kind: 'band', color: '#d8d2c4', attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } };
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, keys, props: [towel],
  seq: [[0, 'rest'], [1, 'rest'], [1.6, 'press'], [7, 'hold'], [7.8, 'rest'], [9, 'rest']],
  measure: 'auto',
  probe: { gap: (W) => W.wrist_r.p[2] - W.wrist_l.p[2], elbowSide: (W) => W.elbow_r.p[2] - W.shoulder_r.p[2] },
});
const set = F.setKin(ex), W0 = L.fk(poses.rest, B.contacts), W1 = L.fk(poses.hold, B.contacts);
const el = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const out = (W) => Math.atan2(W.wrist_r.p[2] - W.elbow_r.p[2], W.wrist_r.p[0] - W.elbow_r.p[0]) / L.R.DEG;
set('Elbow position', 'setup', `Elbows ≈${el(W0)}° bent, ${r1(W0.elbow_r.p[2] - W0.shoulder_r.p[2])} cm out from the shoulder joints (at the sides)`); set('Elbow position', 'peak', 'Unchanged');
set('Forearm rotation', 'setup', `Forearms ${Math.round(out(W0))}° from straight ahead`); set('Forearm rotation', 'peak', `${Math.round(out(W1))}° (about ${Math.round(out(W1) - out(W0))}° of give under the effort)`);
set('Towel', 'setup', `Hands ${r1(rep.gap[0])} cm apart`); set('Towel', 'peak', `${r1(rep.gap[1])} cm (towel taut)`);
set('Trunk', 'setup', 'Upright, feet planted'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', 'Build 0.6 s, hold 5.4 s, release 0.8 s, rest 1.2 s');
F.write(ex);
console.log('  ', JSON.stringify({ gap: rep.gap, elbowSide: rep.elbowSide, floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
