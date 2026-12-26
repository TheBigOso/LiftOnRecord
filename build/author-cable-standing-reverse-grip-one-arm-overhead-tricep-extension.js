// Cable Standing Reverse Grip One Arm Overhead Tricep Extension:
// standing tall with the back to a low pulley set behind and a little to the right, feet hip width
// (planted leg contacts), knees soft. One D-handle in the right hand with a reverse (underhand, supinated) grip, so the
// palm faces up toward the head with the hand behind it and faces back with the arm straight. The cable runs up behind
// the right shoulder. The right upper arm points up beside the head (about 15 degrees forward of vertical) and stays
// still while only the elbow straightens, then bends again under control; the left arm hangs relaxed. One-sided,
// authored on the right (the player mirrors it). Family build/families/b7-06.js elbowKeys.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-standing-reverse-grip-one-arm-overhead-tricep-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Reverse Grip One Arm Overhead Tricep Extension', url: '', uni: true,
  aliases: ['Single-arm reverse-grip cable overhead extension', 'Underhand one-arm overhead cable triceps extension', 'Standing supinated single-arm cable French press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps_r'], synergist: ['forearm_extensors_r'], stabilizer: ['ant_deltoid_r', 'post_deltoid_r', 'core', 'obliques*', 'forearm_flexors_r'], lengthened: ['triceps_r'] },
  notes: { triceps: 'Prime mover: straightens the elbow with the arm overhead, where the long head is stretched (overhead training study 2022; Maeo and Kanehisa).', forearm_extensors: 'Hold the wrist firm.', ant_deltoid: 'Holds the upper arm up beside the head.', post_deltoid: 'Holds the upper arm still against the cable.', core: 'Keeps the ribs down so the back does not arch.', obliques: 'Resist the one-sided pull.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you straighten the arm, breathe in as the hand comes back.', 'About 1.5 s up, short squeeze, 2 s back'],
  rx: ['3', '10-15 per arm', '1.5-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hand behind the head', 0.5, 'Stand tall with your back to a low pulley, the handle in the right hand palm up, hand behind the head, upper arm up beside the head.'],
    ['extend', 'Straighten the elbow', 1.5, 'Breathe out and straighten the elbow until the arm is straight overhead.'],
    ['hold', 'Arm straight', 0.4, 'Squeeze the triceps with the arm straight; upper arm still.'],
    ['return', 'Bend back behind the head', 2.0, 'Bend the elbow slowly, letting the hand come back behind the head.'],
    ['reset', 'Pause in the stretch', 0.5, 'Short pause in the stretch, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Moving the upper arm', 'Keep the elbow still beside the head; only the forearm moves.'], ['Elbow flaring out', 'Keep the elbow pointing up, close to the head.'], ['Arching the lower back', 'Ribs down, glutes tight; lighten the stack.'], ['Wrist bending back under the load', 'Keep the wrist straight with the palm up.']],
  kin: [['Elbow flexion', 'From about 130 degrees behind the head to nearly straight (clinical opinion); overhead positions favour the long head (overhead training study 2022)', ['overhead2022', 'maeo_desc']], ['Shoulder flexion', 'Upper arm about 160 degrees from the trunk line, held still (clinical opinion)'], ['Grip', 'Reverse (supinated): palm up behind the head, facing back with the arm straight'], ['Trunk', 'Upright (clinical opinion)'], ['Cable', 'Low pulley behind; the cable runs up behind the shoulder (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['overhead2022', 'maeo_desc', 'boehler2011'],
  safety: { cautions: ['Elbow pain in the deep stretch: shorten the range.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Seated one-arm dumbbell overhead extension.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 4 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const U = [Math.sin(15 * DEG), Math.cos(15 * DEG), 0];
const E = V.add(S, V.scale(V.norm(V.add(U, [0, 0, -0.06])), L.UA));
const HALF = 12, ANCHOR = [-45, 10, 38];
const flexes = [130, 118, 100, 80, 58, 36, 18, 8];
const palm = (fl) => { const a = (165 + fl) * DEG; return [Math.cos(a), Math.sin(a), 0]; };
const { keys, errs } = K.elbowKeys({ base, contacts: st.contacts, E, flexes, half: HALF, mirror: false, palmAt: (f) => palm(flexes[Math.round(f * (flexes.length - 1))]), wPalm: 1.2, guess: { plane: 85, elev: 150, axial: 30, pron: 0, flex: 130 } });
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-10, 12], 'tower'), K.handle(ANCHOR, 'r')]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `${K.deg(shF(Wt))} (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: ['Reverse (supinated), palm up behind the head', 'Palm facing back with the arm straight'], Trunk: [K.leanText(Wb), K.leanText(Wt)],
  Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Reverse Grip One Arm Overhead Tricep Extension', ex, rep), '\n  err', JSON.stringify(errs.map((e) => e.cost)));
