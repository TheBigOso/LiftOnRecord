// Cable Bent Over Overhead Triceps Extension Straight Bar:
// facing away from a high pulley in a hip hinge with a flat back (trunk about 25 degrees above horizontal), knees bent
// about 20 degrees, feet hip width (planted leg contacts). A short straight bar (cable attachment 'bar', 60 cm, hands
// 30 cm apart, overhand) is held behind the head; the upper arms point forward beside the head, roughly in line with the
// trunk, and stay still while only the elbows straighten, pushing the bar forward until the arms are straight, then bend
// again to let the cable draw the bar back behind the head. The cable runs back and up over the back to the pulley.
// Bilateral (right arm solved with the elbow held still, left mirrored). Family build/families/b7-06.js (elbowKeys).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-bent-over-overhead-triceps-extension-straight-bar';
const meta = K.writeMeta({
  id: ID, name: 'Cable Bent Over Overhead Triceps Extension Straight Bar', url: '',
  aliases: ['Bent-over cable overhead extension with a straight bar', 'Hinged high-pulley triceps extension (bar)', 'Bent-over cable French press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core'], equipment: ['Cable machine', 'Straight bar attachment'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['ant_deltoid*', 'post_deltoid*', 'spinal_extensors*', 'hamstrings*', 'forearm_flexors*'], lengthened: ['triceps*'] },
  notes: { triceps: 'Prime mover: straightens the elbows with the arms overhead, where the long head is stretched; overhead extensions grew the triceps more than pushdowns (overhead training study 2022; Maeo and Kanehisa).', forearm_extensors: 'Hold the wrists firm on the bar.', ant_deltoid: 'Holds the upper arms up beside the head.', post_deltoid: 'Holds the upper arms still against the cable.', spinal_extensors: 'Hold the flat back in the hinge.', hamstrings: 'Hold the hip hinge.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Breathe out as you straighten the arms, breathe in as the bar comes back.', 'About 1.5 s out, short squeeze, 2 s back'],
  rx: ['3-4', '10-15', '1.5-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar behind the head', 0.5, 'Face away from a high pulley and hinge with a flat back, knees soft; the bar behind the head in an overhand grip, upper arms beside the head pointing forward.'],
    ['extend', 'Straighten the elbows', 1.5, 'Breathe out and straighten the elbows, pushing the bar forward in line with the upper arms.'],
    ['hold', 'Arms straight', 0.4, 'Squeeze the triceps with the arms straight; upper arms still.'],
    ['return', 'Bend back behind the head', 2.0, 'Bend the elbows slowly, letting the bar come back behind the head.'],
    ['reset', 'Pause in the stretch', 0.5, 'Short pause in the stretch, then repeat.'],
  ],
  mistakes: [['Moving the upper arms to push the bar', 'Keep the elbows still beside the head; only the forearms move.'], ['Elbows flaring wide', 'Keep the elbows about shoulder width.'], ['Rounding the back in the hinge', 'Keep the chest open; bend the knees a little more.'], ['Cutting the stretch short', 'Let the bar come fully behind the head under control.']],
  kin: [['Elbow flexion', 'From about 130 degrees behind the head to nearly straight (clinical opinion); overhead positions favour the long head (overhead training study 2022)', ['overhead2022', 'maeo_desc']], ['Shoulder flexion', 'Upper arms roughly in line with the trunk, beside the head, held still (clinical opinion)'], ['Grip', 'Overhand on a straight bar, hands about 30 cm apart'], ['Trunk', 'Hinged, about 25 degrees above horizontal (clinical opinion)'], ['Cable', 'High pulley behind, the cable over the back to the bar (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['overhead2022', 'maeo_desc', 'boehler2011'],
  safety: { cautions: ['Elbow pain in the deep stretch: shorten the range.', 'Low back discomfort in the hinge: stand more upright (the standing overhead extension).'], modify: ['Less hinge, trunk higher.'], regressions: ['Lighter stack.', 'Rope overhead extension.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 55, 75], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.hinge({ trunk: 25, knee: 20 });
const base = L.clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: -16 }; base.ch.head_c1 = { rot: 0, flex: -10 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const T = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), Dn = V.norm(V.sub([0, -1, 0], V.scale(T, -T[1]))), U = V.norm(V.add(T, V.scale(Dn, 0.12)));
const E = V.add(S, V.scale(V.norm(V.add(U, [0, 0, -0.08])), L.UA));
const HALF = 15, ANCHOR = [-40, 215, 0];
const flexes = [130, 118, 100, 80, 58, 36, 18, 8];
const { keys, errs } = K.elbowKeys({ base, contacts: st.contacts, E, flexes, half: HALF, palmAt: () => [0.3, 1, -0.5], wPalm: 0.6, guess: { plane: 85, elev: 150, axial: -60, pron: 120, flex: 130 } });
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-10, 0]), K.bar(ANCHOR, 60)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(60)] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `${K.deg(shF(Wt))} (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: ['Overhand, hands 30 cm apart', `Width ${rep.width.join('-')} cm`], Trunk: [`Hinged ${K.deg(90 - Math.abs(K.trunkLean(Wb)))} above horizontal`, 'Unchanged'],
  Cable: [`High pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Bent Over Overhead Triceps Extension Straight Bar', ex, rep), '\n  err', JSON.stringify(errs));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(require('./families/equip').barAt(W).width.toFixed(1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
