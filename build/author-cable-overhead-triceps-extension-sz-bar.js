// Cable Overhead Triceps Extension SZ Bar:
// standing facing away from a high pulley, feet about hip width (planted leg contacts), knees soft, trunk leaning forward
// about 25 degrees from the hips. An SZ (EZ) cable bar (b8-07 shaped cable bar, hands on the angled grips about 30 cm
// apart, overhand / semi-pronated) is held behind the head; the upper arms point forward and up beside the head and stay
// still while only the elbows straighten, pushing the bar forward and up in line with the upper arms, then bend again to
// let the cable draw the bar back behind the head. Bilateral (right arm solved with the elbow held still, left mirrored).
// Copied from author-cable-overhead-tricep-extension-straight-bar.js (build/families/b7-06.js elbowKeys) with the SZ bar
// of src/gear/b8-07-cablebars.js (gear-b8-07.js) and a more neutral wrist.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');
const GB = require('./families/gear-b8-07');

const ID = 'cable-overhead-triceps-extension-sz-bar';
const meta = K.writeMeta({
  id: ID, name: 'Cable Overhead Triceps Extension SZ Bar', url: '',
  aliases: ['EZ-bar cable overhead triceps extension', 'High-pulley overhead extension with an SZ bar', 'Cable French press (standing, SZ bar)'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core'], equipment: ['Cable machine (high pulley)', 'SZ (EZ) cable bar'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['ant_deltoid*', 'post_deltoid*', 'core', 'forearm_flexors*'], lengthened: ['triceps*'] },
  notes: { triceps: 'Prime mover: straightens the elbows with the arms overhead, where the long head is stretched; overhead extensions grew the triceps more than pushdowns (overhead training study 2022; Maeo and Kanehisa).', forearm_extensors: 'Hold the wrists firm on the bar.', ant_deltoid: 'Holds the upper arms up beside the head.', post_deltoid: 'Holds the upper arms still against the cable.', core: 'Keeps the forward lean without arching.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Breathe out as you straighten the arms, breathe in as the bar comes back.', 'About 1.5 s out, short squeeze, 2 s back'],
  rx: ['3-4', '10-15', '1.5-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar behind the head', 0.5, 'Face away from a high pulley, lean forward from the hips, the SZ bar behind the head on the angled grips, upper arms beside the head pointing forward and up.'],
    ['extend', 'Straighten the elbows', 1.5, 'Breathe out and straighten the elbows, pushing the bar forward and up in line with the upper arms.'],
    ['hold', 'Arms straight', 0.4, 'Squeeze the triceps with the arms straight; upper arms still.'],
    ['return', 'Bend back behind the head', 2.0, 'Bend the elbows slowly, letting the bar come back behind the head.'],
    ['reset', 'Pause in the stretch', 0.5, 'Short pause in the stretch, then repeat.'],
  ],
  mistakes: [['Moving the upper arms to push the bar', 'Keep the elbows still beside the head; only the forearms move.'], ['Elbows flaring wide', 'Keep the elbows about shoulder width.'], ['Arching the lower back', 'Brace the trunk and keep the lean from the hips.'], ['Cutting the stretch short', 'Let the bar come fully behind the head under control.']],
  kin: [['Elbow flexion', 'From about 130 degrees behind the head to nearly straight (clinical opinion); overhead positions favour the long head (overhead training study 2022)', ['overhead2022', 'maeo_desc']], ['Shoulder flexion', 'Upper arms about 140 degrees from the trunk line, held still (clinical opinion)'], ['Grip', 'SZ bar on the angled grips, hands about 30 cm apart (semi-pronated)'], ['Trunk', 'About 25 degrees forward from the hips (clinical opinion)'], ['Cable', 'High pulley behind, over the head to the bar (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['overhead2022', 'maeo_desc', 'boehler2011'],
  safety: { cautions: ['Elbow pain in the deep stretch: shorten the range.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Rope overhead extension.', 'Straight-bar overhead extension.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 16], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 8, lean: 25 });
const base = L.clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: -14 }; base.ch.head_c1 = { rot: 0, flex: -6 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const U = [Math.sin(40 * DEG), Math.cos(40 * DEG), 0];
const E = V.add(S, V.scale(V.norm(V.add(U, [0, 0, -0.08])), L.UA));
const HALF = 15, ANCHOR = [-70, 205, 0];
const flexes = [130, 118, 100, 80, 58, 36, 18, 8];
const { keys, errs } = K.elbowKeys({ base, contacts: st.contacts, E, flexes, half: HALF, palmAt: () => [0.3, 1, -0.8], wPalm: 0.6, guess: { plane: 85, elev: 150, axial: -60, pron: 120, flex: 130 } });
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-10, 0]), GB.szBar(ANCHOR, { width: 2 * HALF, length: 60 })]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(60)] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `${K.deg(shF(Wt))} (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: ['SZ angled grips, hands 30 cm apart', `Width ${rep.width.join('-')} cm`], Trunk: [K.leanText(Wb), 'Unchanged'],
  Cable: [`High pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  err', JSON.stringify(errs));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(require('./families/equip').barAt(W).width.toFixed(1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
