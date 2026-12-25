// Resistance Band Lying Shoulder Abduction:
// lying on the back on a mat, knees bent and feet flat, a resistance band held in both
// hands with the arms straight up over the chest, hands a little narrower than the shoulders. Keeping the elbows soft and
// fixed, both arms open out to the sides along an arc until the band comes down to just above the chest,
// stretching the band (horizontal abduction), then return slowly. Bilateral (right arm on arc targets, left mirrored).
// Family build/families/b8-34.js supineHook; band from build/families/b5-bandcore.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const B5 = require('./families/b5-bandcore');

const ID = 'resistance-band-lying-shoulder-abduction';
const meta = K.writeMeta({
  id: ID, name: 'Resistance Band Lying Shoulder Abduction', url: '',
  aliases: ['Supine band pull-apart', 'Lying resistance band pull-apart', 'Floor band reverse fly'],
  bodyPart: 'Back (rhomboids, middle trapezius)', secondary: ['Shoulders (posterior deltoid)'], equipment: ['Resistance band', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder horizontal abduction)', plane: 'Transverse', noCable: true,
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*'], stabilizer: ['core', 'forearm_flexors*', 'triceps*'] },
  notes: { rhomboids_midtrap: 'Prime movers: draw the shoulder blades together as the band stretches (Andersen 2010 on elastic resistance shoulder exercises).', post_deltoid: 'Opens the arms out to the sides (horizontal abduction).', infraspinatus: 'Helps the posterior deltoid and steadies the shoulder.', lat_deltoid: 'Assists near the end of the range.', core: 'Keeps the ribs down on the mat.', forearm_flexors: 'Grip the band.', triceps: 'Keep the elbows long.' },
  breathing: ['Breathe out as the band stretches, breathe in as the arms return.', 'About 1.2 s out, short hold, 2 s back'],
  rx: ['2-3', '15-20', '1.2-0.4-2-0.5 (open-hold-return-pause, seconds)', '2-3 times a week', 'Thicker band, then reps'],
  phases: [
    ['setup', 'Arms up, band taut', 0.5, 'Lie on your back, knees bent, feet flat. Hold the band with both hands, arms straight up over the chest.'],
    ['open', 'Open the arms', 1.2, 'Breathe out and open both arms out to the sides, elbows soft, until the band comes down to just above the chest.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the shoulder blades into the mat briefly.'],
    ['return', 'Return', 2.0, 'Bring the arms back up slowly against the band.'],
    ['reset', 'Pause', 0.5, 'Short pause with the band taut, then repeat.'],
  ],
  mistakes: [['Bending the elbows', 'Keep the same soft elbow throughout.'], ['Arching the low back', 'Keep the ribs down on the mat.'], ['Shrugging', 'Keep the shoulders away from the ears.'], ['Letting the band snap back', 'Return slowly.']],
  kin: [['Horizontal abduction', 'From the arms up over the chest to out wide with the band just above the chest (clinical opinion; Andersen 2010)', ['andersen2010']], ['Elbow flexion', 'Soft, about 10 degrees, fixed (clinical opinion)'], ['Grip', 'Band in both hands (clinical opinion)'], ['Trunk', 'On the back, knees bent (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['andersen2010'],
  safety: { cautions: ['Check the band for nicks before use.', 'Shoulder pain at the end: stop the arms higher above the mat.'], modify: ['Smaller arc.'], regressions: ['Lighter band.'], progressions: ['Thicker band.', 'Pause at the end.'] },
  planted: [], still: ['pelvis'], measure: ['hipFlexion', 0, 0], camera: 'front', cameraOver: { front: { yaw: 90, pitch: 45, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 30, label: '3/4' } },
});

const sh = X.supineHook();
const base = clone(sh.pose);
base.ch.sc_r = { protract: 6, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const baseAt = (k) => { const p = clone(base); p.ch.sc_r = { protract: r1(8 - 14 * k), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(base), S = W0.shoulder_r.p, REACH = L.reach(10) + 7, DEG = Math.PI / 180;
const ang = (k) => (-12 + 77 * k) * DEG; // from slightly inside vertical (hands narrower than the shoulders) to out wide, band just over the chest
const { keys, worst } = X.keys({
  N: 8, base: (f, k) => baseAt(k), gR: { plane: 90, elev: 90, axial: 0, pron: 90, flex: 10 }, l: 'mirror',
  r: (f, k, W) => { const d = [0, Math.cos(ang(k)), Math.sin(ang(k))]; const g = V.add(W.shoulder_r.p, V.scale(d, REACH)); g[1] = Math.max(g[1], 6); return { flex: 10, grip: g, palm: [1, 0, 0], wPalm: 2 }; },
});
const props = [X.mat(10, 0), B5.band('band', { joint: 'wrist_r', with: 'wrist_l' })];
const { ex, rep } = X.run(meta, [], keys, props, {});
const Wa = L.fk(keys[0]), Wb = L.fk(keys[keys.length - 1]);
const up = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
let handFloor = 1e9; X.H.loopReport(ex, { probe: (W) => { handFloor = Math.min(handFloor, X.H.bottomOf(W, 'hand_r')); } });
if (handFloor < -0.5) X.fail(ID, `hand through the mat ${handFloor.toFixed(2)}`);
K.fill(ex, {
  'Horizontal abduction': [`Arms ${X.deg(up(Wa))} from vertical, hands ${Math.round(V.len(V.sub(Wa.wrist_r.p, Wa.wrist_l.p)))} cm apart`, `${X.deg(up(Wb))} from vertical, hands ${Math.round(X.H.bottomOf(Wb, 'hand_r'))} cm above the mat`], 'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))],
  Grip: ['Band in both hands, palms toward the feet', 'Unchanged'], Trunk: ['On the back, knees bent, feet flat', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst, 'handFloor', r1(handFloor));
