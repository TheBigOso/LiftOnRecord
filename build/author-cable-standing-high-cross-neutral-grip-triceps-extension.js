// Cable Standing High Cross Neutral Grip Triceps Extension:
// standing between two cable towers with the pulleys set high, feet hip width (planted leg contacts), a slight forward
// lean. The cables cross in front of the face: the right hand holds the D-handle from the left pulley and the left hand
// the one from the right, neutral grip (thumbs up). The upper arms are held still, raised forward and out at about 70
// degrees with the elbows a little below shoulder height; from the elbows bent with the hands crossed in front of the
// forehead, the elbows straighten so the hands sweep out and down to the sides, then return slowly. Bilateral (right arm
// on elbow / grip targets, left mirrored). Family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;

const ID = 'cable-standing-high-cross-neutral-grip-triceps-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing High Cross Neutral grip Triceps Extension', url: '',
  aliases: ['High cable cross triceps extension', 'Crossed high-pulley triceps extension, neutral grip', 'Cable crossover triceps extension (high pulleys)'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (isometric)', 'Core (isometric)'], equipment: ['Cable machine (two high pulleys)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Frontal',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['post_deltoid*', 'lat_deltoid*', 'rhomboids_midtrap*', 'core', 'forearm_flexors*'] },
  notes: { triceps: 'Prime mover: straighten the elbows against the crossed high cables (elbow extension; Boehler 2011 compared triceps exercises).', forearm_extensors: 'Keep the wrists straight.', post_deltoid: 'Holds the upper arms still against the pull of the cables.', lat_deltoid: 'Holds the upper arms raised.', rhomboids_midtrap: 'Keep the shoulder blades set.', core: 'Keeps the trunk still.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as the arms straighten, breathe in as the elbows bend back.', 'About 1.2 s out, short hold, 2 s back'],
  rx: ['2-4', '10-15', '1.2-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hands crossed at the forehead', 0.5, 'Stand between two high pulleys, right hand on the left handle and left hand on the right, thumbs up. Raise the upper arms forward and out, elbows bent, hands crossed in front of the forehead.'],
    ['extend', 'Straighten the elbows', 1.2, 'Breathe out and straighten both elbows so the hands sweep out and down to the sides; keep the upper arms still.'],
    ['hold', 'Arms straight', 0.4, 'Squeeze the backs of the arms briefly.'],
    ['return', 'Bend back', 2.0, 'Let the elbows bend slowly until the hands cross again.'],
    ['reset', 'Pause, cables taut', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Swinging the upper arms', 'Pin the elbows in place; only the forearms move.'], ['Shrugging toward the pulleys', 'Keep the shoulders down and the neck long.'], ['Bending the wrists', 'Keep the wrists straight, thumbs up.'], ['Rushing the return', 'Take about 2 s to bend back.']],
  kin: [['Elbow flexion', 'From about 120 degrees to nearly straight (clinical opinion; Boehler 2011 for triceps loading)', ['boehler2011']], ['Upper arm', 'Raised forward and out about 70 degrees, held still (clinical opinion)'], ['Grip', 'Neutral, cables crossed (clinical opinion)'], ['Trunk', 'Upright, slight forward lean (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Elbow pain: shorten the range or lighten the stack.'], modify: ['One arm at a time.'], regressions: ['Cable pushdown.', 'Lighter stack.'], progressions: ['Pause with the arms straight.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 35, pitch: 12, label: '3/4' } }, camera: 'front',
});

const st = X.standing({ stance: 14, knee: 8, lean: 5 }), contacts = st.contacts;
const base = clone(st.pose);
base.ch.sc_r = { protract: 4, elevate: 2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.head_c1 = { rot: 0, flex: -4 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const E = V.add(S, V.scale(X.armDir(42, 72), L.UA));
const G0 = [r1(S[0] + 40), r1(S[1] + 22), -4];
const d0 = V.norm(V.sub(G0, E)), d1 = V.norm(V.sub(E, S));
const { keys, worst } = X.keys({
  N: 8, base: () => clone(base), contacts, gR: { plane: 42, elev: 72, axial: -10, pron: 90, flex: 120 }, l: 'mirror',
  r: (f, k) => { const d = X.slerpDir(d0, d1, k); return { elbow: E, wElbow: 4, grip: V.add(E, V.scale(d, X.GRIP_LEN)), palm: X.perpTo([0, 0.3, -1], d), wPalm: 2 }; },
});
const AR = [12, 212, -78], AL = [12, 212, 78];
const props = [K.tower(AR, [0, -14], 'tower_l'), K.tower(AL, [0, 14], 'tower_r'), K.handle(AR, 'r'), K.handle(AL, 'l')];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')], skip: { handle_r: /^(hand|thumb|forearm)_r$/, handle_l: /^(hand|thumb|forearm)_l$/ } });
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[keys.length - 1], contacts);
let drift = 0; for (const k of keys) drift = Math.max(drift, V.len(V.sub(L.fk(k, contacts).elbow_r.p, Wa.elbow_r.p)));
if (drift > 2) X.fail(ID, `elbow drifts ${drift.toFixed(2)} cm`);
K.fill(ex, {
  'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))], 'Upper arm': [`${X.deg(V.angle(V.sub(Wa.elbow_r.p, Wa.shoulder_r.p), [0, -1, 0]))} from hanging, forward and out`, `Unchanged (elbow moves ${drift.toFixed(1)} cm)`],
  Grip: ['Neutral, right hand on the left cable', 'Unchanged'], Trunk: [K.leanText(Wa), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst, 'drift', drift.toFixed(2));
