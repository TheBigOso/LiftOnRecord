// Cable Standing Crossover Overhead Tricep Extension:
// standing tall facing away from a cable crossover station, feet hip width (planted leg contacts). Both pulleys are set
// a little above head height behind the athlete and the cables cross behind the head: the right hand holds the D-handle
// from the left pulley and the left hand the one from the right, palms facing in. The upper arms point up beside the
// head and stay still; from the elbows deeply bent with the hands behind the head, the elbows straighten until the arms
// are long overhead, then bend back slowly. Bilateral (right arm on elbow / grip targets, left mirrored). Family
// build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;

const ID = 'cable-standing-crossover-overhead-tricep-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Crossover Overhead Tricep Extension', url: '',
  aliases: ['Crossover overhead triceps extension', 'Crossed-cable overhead extension', 'Standing dual-cable overhead extension, cables crossed'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (isometric)', 'Core (isometric)'], equipment: ['Cable crossover (two pulleys above head height)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['ant_deltoid*', 'lat_deltoid*', 'serratus*', 'upper_traps*', 'core', 'forearm_flexors*'], lengthened: ['lats*'] },
  notes: { triceps: 'Prime mover: overhead elbow extension with the long head at a long length (Boehler 2011 compared triceps exercises).', forearm_extensors: 'Keep the wrists straight.', ant_deltoid: 'Holds the arms up.', lat_deltoid: 'Holds the arms up.', serratus: 'Upward rotation keeps the arms overhead.', upper_traps: 'Supports the raised shoulder blades.', core: 'Stops the low back arching.', forearm_flexors: 'Grip the handles.', lats: 'Lengthened with the arms overhead.' },
  breathing: ['Breathe out as the arms straighten, breathe in as the elbows bend.', 'About 1.2 s up, short hold, 2 s back'],
  rx: ['2-4', '10-15', '1.2-0.4-2-0.5 (extend-hold-bend-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hands behind the head', 0.5, 'Stand facing away from the crossover, right hand on the left handle and left hand on the right, palms in. Point the elbows up beside the head with the hands behind it.'],
    ['extend', 'Straighten overhead', 1.2, 'Breathe out and straighten the elbows until the arms are long overhead; keep the upper arms still.'],
    ['hold', 'Arms long', 0.4, 'Brief squeeze at the top without locking hard.'],
    ['return', 'Bend back', 2.0, 'Lower the hands behind the head slowly.'],
    ['reset', 'Pause, stretch', 0.5, 'Short pause in the stretch, then repeat.'],
  ],
  mistakes: [['Elbows flaring wide', 'Keep the elbows pointing up, about shoulder width.'], ['Arching the low back', 'Brace the abs and squeeze the glutes.'], ['Upper arms swinging forward', 'Only the forearms move.'], ['Snapping the elbows straight', 'Extend smoothly.']],
  kin: [['Elbow flexion', 'From about 130 degrees to nearly straight (clinical opinion; Boehler 2011)', ['boehler2011']], ['Shoulder flexion', 'Arms up beside the head, held still (clinical opinion)'], ['Grip', 'Neutral, cables crossed behind the head (clinical opinion)'], ['Trunk', 'Upright, ribs down (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Shoulder or elbow pain overhead: use a cable pushdown instead.'], modify: ['Smaller range at the bottom.'], regressions: ['Single cable overhead extension with a rope.', 'Lighter stack.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
});

const st = X.standing({ stance: 12, knee: 6 }), contacts = st.contacts;
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: 12 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 6 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const d1 = V.norm([0.22, 1, 0.05]), E = V.add(S, V.scale(d1, L.UA));
const d0 = V.norm([-0.62, -0.78, 0.02]);
const { keys, worst } = X.keys({
  N: 8, base: () => clone(base), contacts, gR: { plane: 85, elev: 160, axial: -60, pron: 120, flex: 130 }, l: 'mirror',
  r: (f, k) => { const d = X.slerpDir(d0, d1, k); return { elbow: E, wElbow: 4, grip: V.add(E, V.scale(d, X.GRIP_LEN)), palm: X.perpTo([0, 0, -1], d), wPalm: 1 }; },
});
const AR = [-60, 188, -80], AL = [-60, 188, 80];
const props = [K.tower(AR, [-10, -14], 'tower_l'), K.tower(AL, [-10, 14], 'tower_r'), K.handle(AR, 'r'), K.handle(AL, 'l')];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')], skip: { handle_r: /^(hand|thumb|forearm)_r$/, handle_l: /^(hand|thumb|forearm)_l$/ } });
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[keys.length - 1], contacts);
let drift = 0; for (const k of keys) drift = Math.max(drift, V.len(V.sub(L.fk(k, contacts).elbow_r.p, Wa.elbow_r.p)));
if (drift > 2) X.fail(ID, `elbow drifts ${drift.toFixed(2)} cm`);
K.fill(ex, {
  'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))], 'Shoulder flexion': [`${X.deg(V.angle(V.sub(Wa.elbow_r.p, Wa.shoulder_r.p), [0, -1, 0]))} from hanging, elbows up`, `Unchanged (elbow moves ${drift.toFixed(1)} cm)`],
  Grip: ['Neutral, right hand on the left cable behind the head', 'Unchanged'], Trunk: [K.leanText(Wa), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst, 'drift', drift.toFixed(2));
