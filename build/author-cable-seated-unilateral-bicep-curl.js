// Cable Seated Unilateral Bicep Curl: seated tall on a box
// facing a low pulley set in front and a little out to the right, feet flat on the floor (planted leg contacts), left
// hand on the hip. The right hand holds a D-handle with the palm up (supinated). The upper arm stays pinned at the side,
// just outside the thigh, while the elbow bends, bringing the handle from beside the knee line up to the front of the
// shoulder, then lowering under control. Sitting removes any hip swing. authoredSide 'right'. Family
// build/families/b8-33.js (curlKeys).
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-seated-unilateral-bicep-curl';
const meta = P.meta({
  id: ID, name: 'Cable Seated Unilateral Bicep Curl', url: '',
  aliases: ['Seated one-arm cable curl', 'Single-arm seated cable biceps curl', 'Seated D-handle cable curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Box or bench seat'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', uni: true,
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r', 'forearm_extensors_r'], stabilizer: ['ant_deltoid_r', 'core', 'obliques*', 'upper_traps_r'] },
  notes: { biceps_r: 'Prime mover with the brachialis (drawn with the biceps): bends the elbow; the palm-up grip favours the biceps (Oliveira 2009).', forearm_flexors_r: 'Grip the handle and help bend the elbow.', forearm_extensors_r: 'Brachioradialis (drawn with the forearm extensors) helps bend the elbow.', ant_deltoid_r: 'Keeps the upper arm from drifting forward.', core: 'Keeps the trunk tall.', obliques: 'Stop the trunk leaning toward the cable.', upper_traps_r: 'Steady the shoulder.' },
  phases: [
    ['setup', 'Arm long', 0.5, 'Sit tall facing a low pulley set in front and a little to your right, feet flat, left hand on the hip. Hold the handle in the right hand, palm up, arm long beside the thigh.'],
    ['curl', 'Curl up', 1.5, 'Breathe out and bend the elbow, bringing the handle up to the shoulder; upper arm still.'],
    ['top', 'Handle at the shoulder', 0.4, 'Squeeze the biceps with the handle in front of the shoulder.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the handle under control until the arm is long.'],
    ['reset', 'Arm long', 0.5, 'Short pause with the arm long, then curl again; switch arms after the set.'],
  ],
  mistakes: [['Leaning back to lift the handle', 'Sit tall; lighten the stack.'], ['Elbow drifting forward', 'Keep the upper arm pinned at the side.'], ['Wrist curling at the top', 'Keep the wrist straight.'], ['Dropping the handle', 'Lower in about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)'], ['Grip', 'Supinated D-handle; the palm-up grip gives the most biceps activity (Oliveira 2009; Coratella 2023)', ['oliveira2009', 'coratella2023']], ['Upper arm', 'Pinned at the side (clinical opinion)'], ['Cable', 'Low pulley in front and a little out to the side, clear of the thigh (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['oliveira2009', 'coratella2023'],
  safety: { cautions: ['Elbow pain: lighten the load and slow down.'], modify: ['Standing version.'], regressions: ['Lighter stack.', 'Seated dumbbell curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 10, pitch: 10, label: '3/4' } },
});

const st = P.seatBox({ feet: 'floor', stance: 16, seatH: 46 }), contacts = st.contacts, base = P.S2.leftOnHip(L.clone(st.pose));
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const E = V.add(S, [3, -23.6, 6]);
const flexes = [14, 32, 52, 74, 96, 114, 128, 136];
const { keys, err } = P.curlKeys({ base, contacts, E, u0: [0, -1, 0], u1: [1, 0, 0], flexes,
  palm: (th, c) => [-c[1], c[0], 0], guess: { plane: 80, elev: 8, axial: 0, pron: 0, flex: 10 } });
const ANCHOR = [r1(S[0] + 75), 10, r1(S[2] + 30)];
const ex = K.assemble(meta, contacts, keys, [st.seat, K.tower(ANCHOR, [12, 0]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: ['Supinated D-handle, palm up', 'Unchanged'],
  'Upper arm': ['Pinned at the side', `Elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`], Cable: [`Low pulley ${r1(ANCHOR[0] - S[0])} cm in front, ${r1(ANCHOR[2] - S[2])} cm out to the right`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
