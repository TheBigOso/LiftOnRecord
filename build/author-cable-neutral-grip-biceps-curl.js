// Cable Neutral Grip Biceps Curl: standing tall facing a low
// pulley, feet hip width (planted leg contacts), knees soft. Both hands hold the ends of a rope attachment with a neutral
// (hammer) grip, palms facing each other, thumbs up. The upper arms stay pinned at the sides while the elbows bend,
// bringing the rope ends from the thighs up to the front of the shoulders, then lowering under control: a cable hammer
// curl. Bilateral (right arm solved about a fixed elbow, left mirrored). Family build/families/b8-33.js (curlKeys).
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-neutral-grip-biceps-curl';
const meta = P.meta({
  id: ID, name: 'Cable Neutral Grip Biceps Curl', url: '',
  aliases: ['Cable rope hammer curl', 'Standing cable hammer curl', 'Neutral-grip rope curl'],
  bodyPart: 'Upper arms (biceps, brachialis, brachioradialis)', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'Rope attachment'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_extensors*', 'forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'upper_traps*'] },
  notes: { biceps: 'Prime mover with the brachialis (drawn with the biceps): bends the elbows.', forearm_extensors: 'The neutral grip brings in the brachioradialis (drawn with the forearm extensors) more than a palms-up curl (Coratella 2023).', forearm_flexors: 'Grip the rope ends.', ant_deltoid: 'Keeps the upper arms from drifting forward.', core: 'Keeps the trunk still; no swing.', upper_traps: 'Steady the shoulders.' },
  phases: [
    ['setup', 'Rope at the thighs', 0.5, 'Stand tall facing a low pulley, feet hip width. Hold the rope ends, palms facing each other, arms long.'],
    ['curl', 'Curl up', 1.5, 'Breathe out and bend the elbows, thumbs leading; upper arms still.'],
    ['top', 'Rope at the shoulders', 0.4, 'Squeeze with the rope ends in front of the shoulders.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the rope to the thighs under control.'],
    ['reset', 'Arms long', 0.5, 'Short pause with the arms long, then curl again.'],
  ],
  mistakes: [['Swinging the hips to start the curl', 'Lighten the stack; keep the trunk still.'], ['Turning the palms up', 'Keep the thumbs up the whole way.'], ['Elbows drifting forward', 'Keep the upper arms pinned at the sides.'], ['Dropping the rope', 'Lower in about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)'], ['Grip', 'Neutral (hammer); grip changes the share between biceps and brachioradialis (Coratella 2023; Oliveira 2009)', ['coratella2023', 'oliveira2009']], ['Upper arm', 'Pinned at the sides (clinical opinion)'], ['Cable', 'Low pulley in front (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['coratella2023', 'oliveira2009'],
  safety: { cautions: ['Elbow pain: lighten the load and slow down.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Dumbbell hammer curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 40, pitch: 10, label: '3/4' } },
});

const st = P.stand(), contacts = st.contacts, base = L.clone(st.pose);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const E = V.add(S, [3, -24.1, 1]), GZ = 9;
const flexes = [20, 36, 56, 76, 96, 112, 126, 134];
const { keys, err } = P.curlKeys({ base, contacts, E, u0: [0, -1, 0], u1: [1, 0, 0], flexes, gz: GZ, mirror: true,
  palm: () => [0, 0, -1], guess: { plane: 80, elev: 8, axial: 0, pron: 0, flex: 10 } });
const ANCHOR = [r1(S[0] + 62), 8, 0];
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [12, 0]), K.rope(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: [`Neutral, rope ends ${r1(P.EQ.barAt(Wb).width)} cm apart`, 'Unchanged'],
  'Upper arm': ['Pinned at the sides', `Elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`], Cable: [`Low pulley ${r1(ANCHOR[0] - S[0])} cm in front`, `Clear of the body by at least ${rep.lines.rope.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
