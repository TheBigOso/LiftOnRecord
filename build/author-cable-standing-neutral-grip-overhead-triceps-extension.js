// Cable Standing Neutral Grip Overhead Triceps Extension:
// standing tall between two cable towers with low pulleys set behind and to the sides, feet hip width (planted leg
// contacts), knees soft. One D-handle in each hand with a neutral grip (palms facing each other), each on its own cable,
// so the cables run up behind the shoulders, clear of the head. The upper arms point up beside the head (about 15
// degrees forward of vertical) and stay still while only the elbows straighten from the hands behind the head to the
// arms straight overhead, then bend again under control. Bilateral (right arm solved with the elbow held still, left
// mirrored). Family build/families/b7-06.js (elbowKeys).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-standing-neutral-grip-overhead-triceps-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Neutral Grip Overhead Triceps Extension', url: '',
  aliases: ['Dual-cable overhead triceps extension, neutral grip', 'Standing two-handle cable overhead extension', 'Low-pulley overhead triceps extension (D-handles)'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core'], equipment: ['Cable machine (two towers)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['ant_deltoid*', 'post_deltoid*', 'core', 'forearm_flexors*'], lengthened: ['triceps*'] },
  notes: { triceps: 'Prime mover: straightens the elbows with the arms overhead, where the long head is stretched; overhead extensions grew the triceps more than pushdowns (overhead training study 2022; Maeo and Kanehisa).', forearm_extensors: 'Hold the wrists firm.', ant_deltoid: 'Holds the upper arms up beside the head.', post_deltoid: 'Holds the upper arms still against the cable.', core: 'Keeps the ribs down so the back does not arch overhead.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you straighten the arms, breathe in as the hands come back.', 'About 1.5 s out, short squeeze, 2 s back'],
  rx: ['3-4', '10-15', '1.5-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hands behind the head', 0.5, 'Stand tall between two low pulleys set behind you, a handle in each hand with palms facing, hands behind the head, upper arms up beside the head.'],
    ['extend', 'Straighten the elbows', 1.5, 'Breathe out and straighten the elbows until the arms are straight overhead.'],
    ['hold', 'Arms straight', 0.4, 'Squeeze the triceps with the arms straight; upper arms still.'],
    ['return', 'Bend back behind the head', 2.0, 'Bend the elbows slowly, letting the hands come back behind the head.'],
    ['reset', 'Pause in the stretch', 0.5, 'Short pause in the stretch, then repeat.'],
  ],
  mistakes: [['Moving the upper arms to press the handles up', 'Keep the elbows still beside the head; only the forearms move.'], ['Elbows flaring wide', 'Keep the elbows about shoulder width.'], ['Arching the lower back overhead', 'Ribs down, glutes tight; lighten the stack.'], ['Cutting the stretch short', 'Let the hands come fully behind the head under control.']],
  kin: [['Elbow flexion', 'From about 130 degrees behind the head to nearly straight (clinical opinion); overhead positions favour the long head (overhead training study 2022)', ['overhead2022', 'maeo_desc']], ['Shoulder flexion', 'Upper arms about 160 degrees from the trunk line, held still (clinical opinion)'], ['Grip', 'Neutral (palms facing), one handle per hand'], ['Trunk', 'Upright (clinical opinion)'], ['Cable', 'Two low pulleys behind and to the sides; each cable runs up behind the shoulder (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['overhead2022', 'maeo_desc', 'boehler2011'],
  safety: { cautions: ['Elbow pain in the deep stretch: shorten the range.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Seated dumbbell overhead extension.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = L.clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 4 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const U = [Math.sin(15 * DEG), Math.cos(15 * DEG), 0];
const E = V.add(S, V.scale(V.norm(V.add(U, [0, 0, -0.08])), L.UA));
const HALF = 13, ANCHOR = [-45, 10, 75], ANCHOR_L = [-45, 10, -75];
const flexes = [130, 118, 100, 80, 58, 36, 18, 8];
const { keys, errs } = K.elbowKeys({ base, contacts: st.contacts, E, flexes, half: HALF, palmAt: () => [0, 0, -1], wPalm: 0.6, guess: { plane: 85, elev: 150, axial: -60, pron: 120, flex: 130 } });
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-10, 12], 'tower_r'), K.tower(ANCHOR_L, [-10, -12], 'tower_l'), K.handle(ANCHOR, 'r'), K.handle(ANCHOR_L, 'l')]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `${K.deg(shF(Wt))} (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: ['Neutral, palms facing', 'Unchanged'], Trunk: [K.leanText(Wb), K.leanText(Wt)],
  Cable: [`Low pulleys ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm out each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Neutral Grip Overhead Triceps Extension', ex, rep), '\n  err', JSON.stringify(errs));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(require('./families/equip').barAt(W).width.toFixed(1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
