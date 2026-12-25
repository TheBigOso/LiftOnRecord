// Cable Standing Reverse Curl (SZ bar): standing tall facing
// a low pulley, feet hip width (planted leg contacts), knees soft. Both hands hold an SZ (EZ) cable bar on its outer
// angled grips with an overhand (pronated) grip, palms facing back at the start; the bar is drawn with the straight cable
// bar attachment at the same grip width. The upper arms stay pinned at the sides while the elbows bend, bringing the bar
// from the thighs up to the front of the shoulders knuckles first, then lowering under control. Bilateral (right arm
// solved about a fixed elbow, left mirrored). Family build/families/b8-33.js (curlKeys).
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-standing-reverse-curl-sz-bar';
const meta = P.meta({
  id: ID, name: 'Cable Standing Reverse Curl (SZ bar)', url: '',
  aliases: ['Cable EZ-bar reverse curl', 'Overhand cable curl (SZ bar)', 'Standing pronated-grip cable curl'],
  bodyPart: 'Upper arms (brachioradialis, biceps)', secondary: ['Forearms (wrist extensors)'], equipment: ['Cable machine (low pulley)', 'SZ (EZ) cable bar'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'upper_traps*'] },
  notes: { forearm_extensors: 'The overhand grip loads the brachioradialis (drawn with the forearm extensors) and the wrist extensors, which hold the wrists straight.', biceps: 'Still bends the elbow, though less than with palms up (Coratella 2023; Marcolin 2018).', forearm_flexors: 'Grip the bar.', ant_deltoid: 'Keeps the upper arms from drifting forward.', core: 'Keeps the trunk still; no swing.', upper_traps: 'Steady the shoulders.' },
  phases: [
    ['setup', 'Bar at the thighs', 0.5, 'Stand tall facing a low pulley, feet hip width. Hold the SZ bar on the angled grips, palms facing back, arms long, bar at the thighs.'],
    ['curl', 'Curl up', 1.5, 'Breathe out and bend the elbows, bringing the bar up knuckles first; upper arms still.'],
    ['top', 'Bar at the shoulders', 0.4, 'Squeeze with the bar in front of the shoulders; wrists straight.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the bar to the thighs under control.'],
    ['reset', 'Arms long', 0.5, 'Short pause with the arms long, then curl again.'],
  ],
  mistakes: [['Swinging the hips to start the curl', 'Lighten the stack; keep the trunk still.'], ['Wrists bending back', 'Keep the knuckles in line with the forearms.'], ['Elbows drifting forward', 'Keep the upper arms pinned at the sides.'], ['Dropping the bar', 'Lower in about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)'], ['Grip', 'Overhand (pronated); a pronated grip shifts work to the brachioradialis and lowers biceps activity (Coratella 2023; Marcolin 2018)', ['coratella2023', 'marcolin2018']], ['Upper arm', 'Pinned at the sides (clinical opinion)'], ['Cable', 'Low pulley in front (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Wrist or outer-elbow pain: lighten the load or use the angled grips more.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Dumbbell reverse curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 40, pitch: 10, label: '3/4' } },
});

const st = P.stand(), contacts = st.contacts, base = L.clone(st.pose);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const E = V.add(S, [3, -24.1, 2.5]), GZ = 15;
const flexes = [20, 36, 56, 76, 96, 112, 126, 134];
const { keys, err } = P.curlKeys({ base, contacts, E, u0: [0, -1, 0], u1: [1, 0, 0], flexes, gz: GZ, mirror: true,
  palm: (th, c) => V.scale([-c[1], c[0], 0], -1), guess: { plane: 80, elev: 8, axial: 0, pron: 0, flex: 10 } });
const ANCHOR = [r1(S[0] + 62), 8, 0], BAR = 50;
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, BAR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(BAR)] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: [`Overhand, hands ${r1(P.EQ.barAt(Wb).width)} cm apart (SZ angled grips; bar drawn straight)`, `Width unchanged (${rep.width.join('-')} cm)`],
  'Upper arm': ['Pinned at the sides', `Elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`], Cable: [`Low pulley ${r1(ANCHOR[0] - S[0])} cm in front`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
