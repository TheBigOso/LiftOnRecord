// Kettlebell Turkish Get-Up to Hand:
// the first stages of the Turkish get-up. Lying on the back, a kettlebell
// pressed up over the right shoulder (grip 'rack', elbow locked), right knee bent with the foot flat, left leg long and a
// little out, left arm on the floor at about 45 degrees. Drive through the right foot and roll up onto the left elbow
// (forearm on the floor), then press up onto the left hand with the arm straight and the chest tall; the loaded arm stays
// vertical over the shoulder the whole time, eyes on the bell. Reverse to lie down. Right foot planted. Right arm loaded
// (the player mirrors). Keys solved with the b8-39 Turkish get-up helpers (build/families/b8-39.js: explicit trunk pitch and
// roll, root height and left hip solved so the pelvis and the left leg stay on the floor, left arm solved onto its floor
// point, right arm vertical as in the kettlebell arm bar).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b8-39');
const { D, T } = B;
module.exports.build = build;
function build({ id, name, url, aliases, grip = 'rack', extraStages = null, metaOv = {} }) {
  const meta = D.mkMeta('kettlebell-arm-bar', Object.assign({ id, name, url, aliases,
    exercise: { type: 'Strength (Turkish get-up, partial)', bodyPart: 'Thighs and core (get-up)', secondaryBodyParts: ['Shoulders (stability)', 'Waist (obliques)', 'Upper arms (triceps)'], mechanics: 'Compound (roll to elbow and hand with a vertical loaded arm)', plane: 'Multiplanar', difficulty: 'Intermediate',
      muscles: { target: ['obliques_r', 'obliques_l', 'core', 'ant_deltoid_r', 'serratus_r'], synergist: ['triceps_l', 'serratus_l', 'glute_max_r', 'hip_flexors_l', 'lat_deltoid_r', 'infraspinatus_r'], stabilizer: ['triceps_r', 'rhomboids_midtrap_r', 'upper_traps_r', 'forearm_flexors_r', 'quads_r', 'hamstrings_r', 'spinal_extensors_r', 'spinal_extensors_l'] } } }, metaOv));
  return meta;
}
if (require.main === module) {
  const meta = build({ id: 'kettlebell-turkish-get-up-to-hand', name: 'Kettlebell Turkish Get-Up to Hand', url: '',
    aliases: ['Kettlebell get-up to hand', 'Partial Turkish get-up (to the post)', 'Kettlebell roll to elbow and hand'] });
  const stages = [
    ['lie', { pitch: 89, hand: [-32, 2.6, -64], flex: 4 }],
    ['e50', { pitch: 80, roll: -12, flex: 6, elbowY: 8, hand: [-24, 2.6, -66] }],
    ['e75', { pitch: 73, roll: -20, flex: 7, elbowY: 8 }],
    ['elbow', { pitch: 66, roll: -27, flex: 8, elbowY: 7 }],
    ['h50', { pitch: 43, roll: -27, flex: 5 }],
    ['h75', { pitch: 31, roll: -26, flex: 3 }],
    ['hand', { pitch: 20, roll: -26, flex: 2 }],
  ];
  author(meta, stages, { grip: 'rack', DUR: 7.4,
    phases: [['setup', 'Lie back, bell pressed up', 0, 0.6], ['elbow', 'Roll to the elbow', 0.6, 2.0, 'exhale'], ['hand', 'Up to the hand', 2.0, 3.0, 'exhale'], ['hold', 'Sit tall on the hand', 3.0, 3.8, 'hold'], ['down', 'Back to the elbow', 3.8, 5.0, 'inhale'], ['lie', 'Lie back down', 5.0, 6.6, 'inhale'], ['reset', 'Reset', 6.6, 7.4]],
    times: { lie: [0, 0.6, 6.6, 7.4], e50: [1.15, 5.9], e75: [1.6, 5.4], elbow: [2.0, 5.0], h50: [2.4, 4.4], h75: [2.72, 4.1], hand: [3.0, 3.8] },
    cues: [
      'Lie on your back with a kettlebell pressed up over the right shoulder, elbow locked; right knee bent with the foot flat, left leg long and a little out, left arm on the floor at about 45 degrees.',
      'Drive through the right foot and punch the bell to the ceiling as you roll up onto the left elbow, forearm on the floor.',
      'Press the floor away and come up onto the left hand, arm straight, chest tall and open.',
      'Hold: the loaded arm vertical, eyes on the bell, shoulder packed.',
      'Lower back to the elbow under control, the bell still pointing at the ceiling.',
      'Roll back down to the floor, the arm vertical until you are flat.',
      'Settle and repeat; switch sides after the set.',
    ] });
}

function author(meta, stages, { grip, DUR, phases, times, cues, kin = [], extraCheck = null }) {
  B.timeline(meta, DUR, phases, cues);
  B.actPhases(meta, Object.fromEntries(phases.map(([id]) => [id, { setup: 0.3, elbow: 1, hand: 0.9, hold: 0.8, down: 0.7, lie: 0.5, reset: 0.3 }[id] ?? 0.6])));
  meta.exercise.mistakes = [
    ['Loaded arm drifting off vertical', 'Keep the wrist stacked over the shoulder; eyes on the bell.'],
    ['Bending the loaded elbow', 'Lock it for the whole rep.'],
    ['Sitting straight up instead of rolling to the elbow', 'Drive through the planted foot and roll diagonally onto the elbow.'],
    ['Shoulder shrugging on the support side', 'Push the floor away and keep the shoulder packed.'],
    ['Rushing', 'Move slowly; each position should be stable enough to pause in.'],
  ].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  meta.exercise.kinematics = [
    { measure: 'Loaded arm', setup: '', peak: '', norm: 'Vertical over the shoulder throughout (coaching standard)', sources: [] },
    { measure: 'Trunk', setup: '', peak: '', norm: '', sources: [] },
    { measure: 'Support arm', setup: '', peak: '', norm: 'Forearm on the floor, then a straight arm', sources: [] },
    ...kin,
    { measure: 'Tempo', setup: '', peak: '', norm: '', sources: [] },
  ];
  meta.exercise.safety = Object.assign({}, meta.exercise.safety, { cautions: ['Learn the moves without a weight or with a shoe balanced on the fist before loading.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['No weight (fist up), or a light bell.', 'Roll to the elbow only.'], progressions: ['Full Turkish get-up.', 'Heavier bell.'] });
  meta.checks = { stillJoints: [], plantedContacts: ['leg_r'], floorTolerance: 0.5, measure: { name: 'trunkFlexion', min: 0, max: 999 } };
  const base = B.tguBase();
  const poses = {}, info = {}; let g = null, ga = null;
  for (const [k, s] of stages) {
    if (g) s.armGuess = g.__armGuess;
    const r = B.tguKey(base, s, g); const ag = r.q.__armGuess; let q = clone(r.q); delete q.__armGuess; g = r.q; g.__armGuess = ag;
    q = B.tguArm(q, base.contacts, ga); ga = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
    // head: eyes up toward the bell (neck extends a little as the trunk rises)
    const lean = Math.max(0, 90 - Math.abs(s.pitch)); q.ch.neck_c7 = { rot: r1(lean * 0.12), flex: r1(-lean * 0.12) }; q.ch.head_c1 = { rot: r1(lean * 0.18), flex: r1(-lean * 0.15) };
    q.ch.sc_r = { protract: 6, elevate: 2 };
    delete q.__armGuess; poses[k] = q; info[k] = { armErr: r.armErr, cost: +r.cost.toFixed(2) };
  }
  for (const k of Object.keys(poses)) for (const j of Object.values(poses[k].ch)) for (const c of Object.keys(j)) if (typeof j[c] === 'number') j[c] = r1(j[c]);
  const kf = []; for (const [k, ts] of Object.entries(times)) for (const t of ts) kf.push({ t, pose: k });
  kf.sort((a, b) => a.t - b.t);
  const ex = T.finishRef(T.modOf(meta, base.contacts, poses, kf, [{ id: 'mat', kind: 'mat', center: [-5, 0, -8], size: [190, 1, 90] }, grip === 'rack' ? T.kbRack('r') : T.kbHand('r')]));
  const tl = L.R.buildTimeline(ex); let tilt = 0, wristDrift = 0; const hw = [];
  for (let i = 0; i <= 400; i++) { const t = DUR * i / 400, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); tilt = Math.max(tilt, V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, 1, 0])); if (t >= (times.elbow[0]) && t <= times.elbow[times.elbow.length - 1]) wristDrift = Math.max(wristDrift, V.len(V.sub(W.wrist_l.p, base.handT))); }
  const set = T.setKin(ex), Wl = L.fk(poses[stages[0][0]], base.contacts), last = stages[stages.length - 1][0], Wt = L.fk(poses[last], base.contacts);
  set('Loaded arm', 'setup', 'Vertical over the right shoulder, elbow locked'); set('Loaded arm', 'peak', `Within ${r1(tilt)}° of vertical for the whole rep`);
  set('Trunk', 'setup', 'Flat on the back'); set('Trunk', 'peak', `≈${Math.round(V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]))}° from vertical at the top stage`);
  set('Support arm', 'setup', 'On the floor at about 45°'); set('Support arm', 'peak', `Hand planted (moves ≤${r1(wristDrift)} cm between the elbow and hand stages), elbow ≈${Math.round(B.elbowFlex(L.fk(poses.hand, base.contacts), 'l'))}° on the hand`);
  set('Tempo', 'setup', 'Settle 0.6 s'); set('Tempo', 'peak', 'Slow, about 1-1.5 s per stage up and down');
  D.measureRange(ex, meta, { pad: 6 });
  B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
  console.log('keys', JSON.stringify(info), 'tilt', r1(tilt), 'hand drift', r1(wristDrift));
  const holds = [grip === 'rack' ? { type: 'rack', side: 'r' } : { type: 'handle', side: 'r' }];
  B.gateAll(ex, { planted: ['leg_r'], holds, extra: [tilt > 10 && `arm off vertical ${r1(tilt)}`, wristDrift > 3 && `support hand slides ${r1(wristDrift)}`, ...(extraCheck ? extraCheck(ex, poses, base) : [])] });
  return ex;
}
module.exports.author = author;
