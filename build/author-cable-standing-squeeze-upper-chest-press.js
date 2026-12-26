// Cable Standing Squeeze Upper Chest Press:
// standing facing away from two cable towers with the pulleys low behind, feet hip width (planted leg contacts), knees
// soft, slight forward lean. A D-handle in each hand, palms facing, the two handles squeezed together in front of the
// lower chest. Keeping the handles pressed together, the hands drive up and forward on an incline path to about eye level
// with the arms nearly straight (an upward, incline press), then return to the lower chest. Bilateral (right arm solved,
// left mirrored). Family build/families/b8-03.js standPress.
const L = require('./lib');
const { V, r1 } = L;
const K = require('./families/b7-06');
const ID = 'cable-standing-squeeze-upper-chest-press';
const E = (k, d) => +(process.env[k] ?? d);
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Squeeze Upper Chest Press', url: '',
  aliases: ['Standing cable squeeze press (incline)', 'Low-to-high cable squeeze press', 'Cable incline squeeze press, standing'],
  bodyPart: 'Chest (upper)', secondary: ['Shoulders (anterior deltoid)', 'Upper arms (triceps)'], equipment: ['Cable machine (two towers, low pulleys)', 'Two D-handles'],
  difficulty: 'Intermediate', mechanics: 'Compound (push)', plane: 'Sagittal',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['triceps*', 'serratus*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*', 'biceps*'] },
  notes: { pec: 'Prime mover: the upward path biases the clavicular (upper) fibres, and squeezing the handles together adds an adduction effort through the whole press.', ant_deltoid: 'Flexes the shoulder strongly on the upward path.', triceps: 'Straightens the elbow.', serratus: 'Upward rotation and protraction of the shoulder blade at the top.', core: 'Holds the trunk still against the cables (Saeterbakken and Fimland 2012).', obliques: 'Resist trunk extension.', forearm_flexors: 'Grip the handles.', biceps: 'Controls the elbow on the return.' },
  breathing: ['Breathe out as you press up, breathe in on the way down.', 'About 1.3 s up, short squeeze, about 2 s down'],
  rx: ['3', '10-12', '1.3-0.5-2-0.5 (press-squeeze-return-pause, seconds)', '1-2 times a week', 'Add reps, then stack weight in small steps'],
  phases: [
    ['setup', 'Handles together at the chest', 0.5, 'Stand facing away from two low pulleys, a D-handle in each hand, palms facing; squeeze the two handles together in front of the lower chest, elbows out and bent, slight forward lean, core braced.'],
    ['press', 'Press up and forward', 1.3, 'Breathe out and press up and forward to about eye level, keeping the handles squeezed together.'],
    ['top', 'Squeeze', 0.5, 'Arms nearly straight at the top; squeeze the handles and the upper chest hard.'],
    ['return', 'Lower to the chest', 2.0, 'Breathe in and bring the handles back down to the lower chest under control, still touching.'],
    ['reset', 'Pause', 0.5, 'Brief pause with the handles together and the cables taut.'],
  ],
  mistakes: [['Letting the handles drift apart', 'Press them together the whole time; that squeeze is the point.'], ['Leaning back to press higher', 'Stay braced with a slight forward lean; stop at eye level.'], ['Shrugging at the top', 'Keep the shoulders down as the arms rise.'], ['Rushing the return', 'Lower in about 2 s.']],
  kin: [['Shoulder flexion', 'From the elbows beside the trunk to the arms about 30 degrees above level: an upward path like an incline press (clinical opinion); pectoralis clavicular head activity rises on inclined presses (Rodriguez-Ridao 2020)', ['rodriguez2020']], ['Elbow flexion', 'From well bent at the chest to nearly straight (clinical opinion)'], ['Grip', 'Palms facing, handles squeezed together (clinical opinion)'], ['Cable', 'Low pulleys behind; the cables pull back and down against the upward press (clinical opinion)'], ['Trunk', 'Slight forward lean, braced (Saeterbakken and Fimland 2012)', ['saeterbakken2012']], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['rodriguez2020', 'saeterbakken2012'],
  safety: { cautions: ['Shoulder pain at the top: stop the press lower.'], modify: ['Split stance for more stability.'], regressions: ['Lighter stack.', 'Dumbbell squeeze press on a bench.'], progressions: ['Slower return (3 s).', 'Pause 1 s at the top.'] },
  measure: ['kneeFlexion', 3, 15], cameraOver: { threeQuarter: { yaw: 40, pitch: 12, label: '3/4' } }, camera: 'threeQuarter',
});
require('./families/b8-03').standPress(meta, {
  id: ID, lean: 10, anchor: [E('AX', -30), E('AY', 18), E('AZ', 55)], N: 8,
  G0f: (W, S) => [r1(S[0] + E('G0X', 20)), r1(S[1] - 22), 7.5], G1f: (W, S) => [r1(S[0] + E('G1X', 38)), r1(S[1] + E('G1Y', 24)), 7.5],
  elbow0: (W, S) => V.add(S, V.scale(V.norm([-0.35, -0.75, 0.55]), L.UA)),
  palm: [0, 0, -1], axis: [0.6, 0.8, 0], wPalm: 2, reverse: true, guessEnd: { plane: 95, elev: 120, axial: -80, pron: 90, flex: 25 }, minGap: 13, check: { skip: { handle_r: /^(hand|thumb)_[rl]$|^forearm_r$/, handle_l: /^(hand|thumb)_[rl]$|^forearm_l$/ } },
  rows: ({ Wb, Wt, rep, K, A, gap }) => ({
    'Shoulder flexion': [`${K.deg(K.humElev(Wb))} (elbows beside the trunk)`, `${K.deg(K.humElev(Wt))} at the top`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
    Grip: ['Palms facing, handles together', `Grip points ${gap.toFixed(0)} cm apart or more (handles touching)`], Cable: [`Low pulleys ${A[1]} cm high, ${-A[0]} cm behind the hips, ${2 * A[2]} cm apart`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`],
    Trunk: [K.leanText(Wb), 'Unchanged'], Tempo: K.tempoText(meta),
  }),
});
