// Cable Standing Close Press: standing facing away
// from two cable towers, feet hip width (planted leg contacts), knees soft, a slight forward lean, trunk braced. A D-handle
// in each hand on its own cable from a pulley behind at about chest height, neutral grip (palms facing) with the hands
// held close together. From the hands beside the lower chest, elbows tucked close to the sides and well bent, the handles
// are pressed straight forward at chest height to the arms long, hands still close, then returned. A close, elbows-in
// press for the triceps. Bilateral (right arm solved, left mirrored). Family build/families/b8-03.js standPress.
const L = require('./lib');
const { V, r1 } = L;
const K = require('./families/b7-06');
const ID = 'cable-standing-close-press';
const E = (k, d) => +(process.env[k] ?? d);
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Close Press', url: '',
  aliases: ['Standing cable close-grip press', 'Cable close-grip chest press (standing)', 'Standing neutral-grip cable press, elbows in'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders (anterior deltoid)'], equipment: ['Cable machine (two towers)', 'Two D-handles'],
  difficulty: 'Beginner', mechanics: 'Compound (push)', plane: 'Sagittal',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*'] },
  notes: { triceps: 'Prime mover: straightens the elbow; the close, elbows-in press shifts more of the work to the triceps (clinical opinion).', pec: 'Pushes the arm forward, mostly the sternal and clavicular fibres near the midline.', ant_deltoid: 'Flexes the shoulder with the chest.', serratus: 'Moves the shoulder blade forward at the end of the press.', core: 'Holds the trunk still against the cables pulling backward (Saeterbakken and Fimland 2012).', obliques: 'Resist trunk extension.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you press, breathe in as the handles come back.', 'About 1.2 s press, short pause, about 2 s back'],
  rx: ['3', '10-15', '1.2-0.3-2-0.5 (press-pause-return-pause, seconds)', '1-2 times a week', 'Add reps, then stack weight in small steps'],
  phases: [
    ['setup', 'Hands at the chest', 0.5, 'Stand facing away from two towers with the pulleys at about chest height, a D-handle in each hand, palms facing and the hands close together beside the lower chest; elbows tucked to the sides, slight forward lean, core braced.'],
    ['press', 'Press forward', 1.2, 'Breathe out and press the handles straight forward at chest height, elbows brushing past the sides, hands staying close.'],
    ['top', 'Arms long', 0.3, 'Arms long with the elbows soft; squeeze the backs of the arms.'],
    ['return', 'Back to the chest', 2.0, 'Breathe in and let the handles come back under control, elbows tucked.'],
    ['reset', 'Pause', 0.5, 'Brief pause at the chest with the cables taut.'],
  ],
  mistakes: [['Elbows flaring out', 'Keep the elbows close to the sides; it is a close press.'], ['Arching the lower back as you press', 'Brace and keep the ribs down; use a split stance if needed.'], ['Hands drifting apart', 'Keep the handles close in front of the sternum.'], ['Letting the cables pull the arms back fast', 'Return in about 2 s.']],
  kin: [['Elbow flexion', 'From well bent at the chest to nearly straight (clinical opinion)'], ['Elbow position', 'Elbows tucked close to the sides (clinical opinion)'], ['Grip', 'Neutral (palms facing), hands close (clinical opinion)'], ['Cable', 'One cable per hand from pulleys behind at about chest height (clinical opinion)'], ['Trunk', 'Slight forward lean, braced; standing presses add trunk muscle work (Saeterbakken and Fimland 2012)', ['saeterbakken2012']], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['saeterbakken2012'],
  safety: { cautions: ['Elbow pain: shorten the range or lighten the load.'], modify: ['Split stance for more stability.'], regressions: ['Lighter stack.', 'Close-grip push-up on a bench.'], progressions: ['Slower return (3 s).', 'Single-arm close press.'] },
  measure: ['kneeFlexion', 3, 15], cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } }, camera: 'threeQuarter',
});
require('./families/b8-03').standPress(meta, {
  id: ID, lean: 10, anchor: [E('AX', -35), E('AY', 118), E('AZ', 70)], N: 8,
  G0f: (W, S) => [r1(S[0] + E('G0X', 18)), r1(S[1] - 24), 7], G1f: (W, S) => [r1(S[0] + L.reach(10) + 2), r1(S[1] - 12), 7],
  elbow0: (W, S) => V.add(S, V.scale(V.norm([-0.55, -0.83, 0.08]), L.UA)),
  palm: [0, 0, -1], axis: [0, 1, 0], wPalm: 2, reverse: true, guessEnd: { plane: 99, elev: 67, axial: -88, pron: 91, flex: 34 }, minGap: 12,
  rows: ({ Wb, Wt, rep, K, A, S, gap }) => ({
    'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Elbow position': [`Elbows ${Math.round(Wb.elbow_r.p[2] - Wb.shoulder_r.p[2])} cm from the shoulder line sideways (tucked)`, 'Arms long in front'],
    Grip: ['Palms facing', `Grip points at least ${gap.toFixed(0)} cm apart`], Cable: [`Pulleys ${A[1]} cm high, ${-A[0]} cm behind the hips, ${2 * A[2]} cm apart`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`],
    Trunk: [K.leanText(Wb), 'Unchanged'], Tempo: K.tempoText(meta),
  }),
});
