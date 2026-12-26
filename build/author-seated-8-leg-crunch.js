// Seated 8 Leg Crunch: seated on a
// mat leaning back on the hands (planted behind the hips), legs together with the knees softly bent and the feet off the
// floor. The feet trace a sideways figure 8 in the air: they sweep to the left, rising as the knees draw in toward the chest
// (crunch), cross the middle low and long, sweep to the right and rise again, and cross back. The feet never touch down.
// Bilateral (both directions within the loop). Seated base and planted hands: b8-59 seatKit.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/b8-59');

const m = H.meta({
  id: 'seated-8-leg-crunch', name: 'Seated 8 Leg Crunch', url: '',
  aliases: ['Seated figure-8 legs', 'Figure-eight leg crunch', 'Seated leg figure 8'],
  bodyPart: 'Waist (abdominals, obliques)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Continuous hip flexion and side-to-side leg sweep (figure 8) with a small trunk curl', plane: 'Multiplanar', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'hip_flexors*'], synergist: ['quads*', 'adductors*'], stabilizer: ['triceps*', 'post_deltoid*', 'glute_med*'] },
  notes: { core: 'Holds the legs up and curls the trunk as the knees come in (clinical opinion; Escamilla 2006 for seated knee-ups).', obliques: 'Steer the legs through the side loops of the 8.', hip_flexors: 'Keep the legs off the floor for the whole set.' },
  breathing: ['Breathe steadily: out as the knees come in on each side, in as the legs cross the middle.', 'One breath per side loop'],
  rx: ['2-3', '4-8 full figure 8s', 'Smooth and continuous', '2-3 times a week', 'Bigger 8, then hands off the floor'],
  phases: [['setup', 'Legs up', 0, 0.6, 'natural', 0.4, 'Sit leaning back on your hands, knees softly bent, feet off the floor.'],
    ['loopL', 'Left loop', 0.6, 2.6, 'exhale', 0.9, 'Sweep the feet to the left and up, knees in toward the chest, then down across the middle.'],
    ['loopR', 'Right loop', 2.6, 4.6, 'exhale', 0.9, 'Sweep the feet to the right and up, knees in, then down across the middle.'],
    ['reset', 'Reset', 4.6, 5.0, 'natural', 0.4, 'Keep the feet up; trace the next 8.']],
  mistakes: [['Feet touching down at the bottom of the 8', 'Keep the bottom of each loop just off the floor.'], ['Rocking the trunk side to side', 'Keep the chest facing forward; the legs move.'], ['Holding the breath', 'Breathe out on each side loop.']],
  kin: [['Hip flexion', 'Rises and falls twice per figure 8 (clinical opinion)', []], ['Side swing', 'Legs sweep about 20 degrees to each side (clinical opinion)', []], ['Knee flexion', 'Knees draw in at the top of each loop (clinical opinion)', []], ['Tempo', 'Smooth and continuous (clinical opinion)', ['escamilla2006']]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Low-back pain: make the 8 smaller and keep the legs higher.', 'Wrist pain: lean back on the forearms.'], modify: ['Smaller 8.'], regressions: ['Seated in-out crunch.'], progressions: ['Hands off the floor.', 'Ankle weights.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 55, pitch: 18, label: '3/4' } },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 4.6, label: 'Feet trace a figure 8' }],
  planted: ['arm_r', 'arm_l'], still: ['wrist_r', 'wrist_l'], measure: 'hipFlexion',
});
const S = H.seatKit({ ref: { lean: 48, curl: 6, legs: { flex: 65, knee: 40 } } });
// theta 0..2pi: side = 20 sin(theta) (left loop first), lift = sin(2 theta) twice per 8 (feet up and knees in on each side)
const at = (th) => { const s = Math.sin(th), u = Math.max(0, Math.sin(2 * th) * Math.sign(s || 1)); return { lean: 48 - 6 * u, curl: 6 + 12 * u, side: 20 * s, legs: { flex: 58 + 30 * u, knee: 30 + 40 * u, dorsi: 8 } }; };
const N = 12, poses = {}, list = [];
for (let i = 0; i < N; i++) { const th = (2 * Math.PI * i) / N, nm = `p${i}`; poses[nm] = S.pose(at(th)); list.push([nm, 0.6 + (4.0 * i) / N]); }
const keyframes = H.kfs([['p0', 0], ...list, ['p0', 4.6], ['p0', 5.0]]);
const ex = H.assemble(m, { contacts: S.contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }] });
const pr = S.probe(ex);
const hips = Object.values(poses).map((p) => p.ch.hip_r.flex), knees = Object.values(poses).map((p) => p.ch.knee_r.flex);
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(Math.min(...hips))}° crossing the middle`, `≈${Math.round(Math.max(...hips))}° at the top of each side loop`],
  'Side swing': ['Middle', '20° to each side'],
  'Knee flexion': [`≈${Math.round(Math.min(...knees))}°`, `≈${Math.round(Math.max(...knees))}° (knees in)`],
  Tempo: ['Set 0.6 s', 'About 2 s per side loop; one figure 8 per 4 s'],
});
H.finish(ex, m, { pad: 4, extra: pr, fails: pr.foot < 0.8 ? ['feet touch the floor'] : [] });
