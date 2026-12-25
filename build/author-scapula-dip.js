// Scapula Dip: scapular dip on
// parallel bars. Supported on a dip station with straight arms, hands planted on the bars, knees bent with the feet
// behind. Keeping the elbows straight, let the shoulders rise toward the ears so the body sinks a few centimetres
// (shoulder blades elevate), then press the shoulders down away from the ears to lift the body back up (shoulder blades
// depress). Built by b8-60 barDip (straight arms at every key; only the shoulder girdle moves). Bilateral.
const { derive, barDip, dg } = require('./families/b8-60');
const L = require('./lib');
const meta = derive('deep-dip', {
  id: 'scapula-dip', name: 'Scapula Dip', url: '',
  aliases: ['Scapular dip', 'Scap dip', 'Parallel bar shrug (depression)', 'Straight-arm dip shrug'],
  bodyPart: 'Back (lower trapezius, serratus)', secondaryBodyParts: ['Chest (lower pecs)', 'Lats'],
  equipment: ['Dip station (parallel bars)', 'Body weight'], difficulty: 'Beginner', mechanics: 'Isolation (scapular depression and elevation)',
  muscles: { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'pec_r', 'pec_l'], synergist: ['serratus_r', 'serratus_l'], stabilizer: ['triceps_r', 'triceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core'], lengthened: [] },
  muscleNotes: { rhomboids_midtrap_r: 'The lower trapezius pulls the shoulder blades down (scapular depression) to lift the body (clinical opinion).', rhomboids_midtrap_l: 'The lower trapezius pulls the shoulder blades down (scapular depression) to lift the body (clinical opinion).', lats_r: 'Depress the shoulder girdle (clinical opinion).', lats_l: 'Depress the shoulder girdle (clinical opinion).', pec_r: 'Lower fibres and pectoralis minor help pull the shoulders down (clinical opinion).', pec_l: 'Lower fibres and pectoralis minor help pull the shoulders down (clinical opinion).', serratus_r: 'Keeps the shoulder blades flat on the ribs (clinical opinion).', serratus_l: 'Keeps the shoulder blades flat on the ribs (clinical opinion).', triceps_r: 'Hold the elbows straight (clinical opinion).', triceps_l: 'Hold the elbows straight (clinical opinion).', forearm_flexors_r: 'Grip the bars (clinical opinion).', forearm_flexors_l: 'Grip the bars (clinical opinion).', core: 'Keeps the body still (clinical opinion).' },
  breathing: { pattern: 'Breathe in as the shoulders rise, breathe out as you press them down.', cadence: 'About 1.5 s up, 1 s down' },
  rx: { sets: '2-3', reps: '10-15', tempo: '2-1-1-1', rest: '60 s', load: 'Bodyweight', progression: 'Longer hold at the bottom of the press, then full dips' },
  cues: [['setup', 'Support on straight arms on the bars, knees bent, shoulders pressed down.'], ['lower', 'Keep the arms straight and let the shoulders rise toward the ears; the body sinks a little.'], ['bottom', 'Stop before the shoulders feel strained; elbows still straight.'], ['press', 'Push the shoulders down away from the ears to lift the body.'], ['reset', 'Hold the shoulders down for a moment; repeat.']],
  mistakes: [['Bending the elbows', 'Lock the arms straight (not hyperextended); only the shoulders move.'], ['Dropping into a deep shrug', 'Use a controlled range; stop before strain.'], ['Swinging the legs', 'Keep the knees bent and the body still.'], ['Leaning far forward', 'Stay nearly upright.']],
  kin: [['Elbow flexion', 'Elbows straight throughout (clinical opinion)'], ['Shoulder blades', 'Elevated at the bottom, depressed at the top (clinical opinion)'], ['Trunk lean', 'Nearly upright (clinical opinion)'], ['Body travel', 'A few centimetres up and down (clinical opinion)']],
  safety: { cautions: ['Stop at any pain at the front or top of the shoulder (clinical opinion).'], modify: ['Smaller range.'], regressions: ['Feet on the floor for support.', 'Scapular push-up.'], progressions: ['Full parallel bar dip.', 'Weighted scapula dip.'] },
}, (m) => {
  const a = m.activation;
  const mk = (lo, hi) => [[0, lo], [0.6, lo + (hi - lo) * 0.3], [2.6, lo + (hi - lo) * 0.5], [2.9, lo + (hi - lo) * 0.6], [4.2, hi], [5, lo + (hi - lo) * 0.3]].map(([t, v]) => [t, +v.toFixed(2)]);
  const A = { rhomboids_midtrap: [0.15, 0.7], lats: [0.15, 0.55], pec: [0.1, 0.45], serratus: [0.15, 0.35], triceps: [0.25, 0.35], forearm_flexors: [0.35, 0.45] };
  for (const [k, [lo, hi]] of Object.entries(A)) for (const s of ['r', 'l']) a[`${k}_${s}`] = mk(lo, hi);
  a.core = mk(0.15, 0.25);
});
const EL = [-8, 14];
const { ex } = barDip(meta, {
  barH: 125, hip: 12, knee: 80,
  path: (u) => ({ dx: 2, dy: 'reach', lean: 4, sc: { protract: -4, elevate: L.r1(EL[0] + (EL[1] - EL[0]) * u) } }),
  kin: (set, { Wt, Wb, poses, travel, trunkLean, info }) => {
    set('Elbow flexion', 'setup', `${dg(info.elbow[0])} (straight)`); set('Elbow flexion', 'peak', `${dg(info.elbow[1])} (still straight)`);
    set('Shoulder blades', 'setup', `Depressed (elevate ${poses.top.ch.sc_r.elevate})`); set('Shoulder blades', 'peak', `Elevated (elevate ${poses.bottom.ch.sc_r.elevate}) at the bottom`);
    set('Trunk lean', 'setup', `${dg(trunkLean(Wt))} forward of vertical`); set('Trunk lean', 'peak', `${dg(trunkLean(Wb))}`);
    set('Body travel', 'setup', `Shoulders ${Math.round(Wt.shoulder_r.p[1] - Wt.wrist_r.p[1])} cm above the wrists`); set('Body travel', 'peak', `${L.r1(travel)} cm down and up`);
  },
});
module.exports = { ex };
