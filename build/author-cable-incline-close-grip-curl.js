// Cable Incline Close grip Curl: back on an adjustable bench
// set to about 55 degrees, feet flat on the floor (planted leg contacts), facing a pulley set about knee height at the
// foot end. Both hands hold a straight cable bar with a close underhand grip (hands about 16 cm apart). The upper arms
// hang down along the trunk beside the bench back and stay still while the elbows bend, bringing the bar from just above
// the thighs up toward the chest, then lowering under control. Bilateral (right arm solved about a fixed elbow, left
// mirrored). Family build/families/b8-33.js (curlKeys).
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-incline-close-grip-curl';
const meta = P.meta({
  id: ID, name: 'Cable Incline Close grip Curl', url: '',
  aliases: ['Incline bench close-grip cable curl', 'Close-grip cable curl on an incline', 'Incline cable bar curl, narrow grip'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Cable machine (pulley about knee height)', 'Straight cable bar', 'Adjustable bench (about 55 degrees)'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*', 'forearm_extensors*'], stabilizer: ['ant_deltoid*', 'post_deltoid*', 'core'], lengthened: ['biceps*'] },
  notes: { biceps: 'Prime mover: bends the elbows with the upper arms back along the trunk, where the long head starts lengthened (Oliveira 2009 found shoulder position changes biceps activity).', forearm_flexors: 'Grip the bar and help bend the elbows.', forearm_extensors: 'Brachioradialis (drawn with the forearm extensors) helps.', ant_deltoid: 'Keeps the upper arms from swinging forward.', post_deltoid: 'Holds the upper arms back beside the bench.', core: 'Keeps the back on the pad.' },
  phases: [
    ['setup', 'Arms long', 0.5, 'Sit back on a bench set to about 55 degrees, feet flat, facing a pulley at knee height. Hold the bar underhand, hands about 16 cm apart, upper arms along the trunk, bar just above the thighs.'],
    ['curl', 'Curl up', 1.5, 'Breathe out and bend the elbows, bringing the bar up toward the chest; upper arms still.'],
    ['top', 'Bar at the chest', 0.4, 'Squeeze the biceps with the bar in front of the chest.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the bar until it is just above the thighs.'],
    ['reset', 'Bar above the thighs', 0.5, 'Short pause with the bar just above the thighs, then curl again.'],
  ],
  mistakes: [['Lifting the back off the pad', 'Keep the back and head on the pad; lighten the stack.'], ['Elbows swinging forward', 'Keep the upper upper arms along the trunk, bar just above the thighs.'], ['Wrists curling', 'Keep the wrists straight.'], ['Resting the bar on the thighs', 'Stop just above the thighs to keep the cable taut.']],
  kin: [['Elbow flexion', 'From about 30 degrees (bar just above the thighs) to about 125-130 degrees, the bar at the upper chest (clinical opinion)'], ['Grip', 'Close underhand (supinated), hands about 16 cm apart (Oliveira 2009; Coratella 2023)', ['oliveira2009', 'coratella2023']], ['Upper arm', 'Hanging along the trunk line, held (clinical opinion)'], ['Cable', 'Pulley about knee height at the foot end, so the cable clears the knees (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['oliveira2009', 'coratella2023'],
  safety: { cautions: ['Front-of-shoulder pain in the stretch: raise the bench back.'], modify: ['Steeper bench.'], regressions: ['Lighter stack.', 'Incline dumbbell curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['trunkFlexion', 0, 60], cameraOver: { threeQuarter: { yaw: 40, pitch: 10, label: '3/4' } },
});

const st = P.incline(55), contacts = st.contacts, base = L.clone(st.pose);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, fr = P.trunkFrame(W0);
const E = V.add(V.add(S, V.add(V.scale(fr.up, -23.4), V.scale(fr.fw, 5))), [0, 0, 3]), GZ = 8;
const flexes = [34, 50, 66, 82, 98, 110, 120, 127];
const { keys, err } = P.curlKeys({ base, contacts, E, u0: V.scale(fr.up, -1), u1: fr.fw, flexes, gz: GZ, mirror: true,
  palm: (th, c) => [-c[1], c[0], 0], guess: { plane: 80, elev: 8, axial: 0, pron: 0, flex: 10 } });
const ANCHOR = [r1(S[0] + 135), 58, 0], BAR = 40;
const ex = K.assemble(meta, contacts, keys, [st.bench.prop, K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, BAR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(BAR)] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: [`Close underhand, hands ${r1(P.EQ.barAt(Wb).width)} cm apart`, `Width unchanged (${rep.width.join('-')} cm)`],
  'Upper arm': ['Hanging along the trunk', `Elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`], Cable: [`Pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - S[0])} cm in front of the shoulders`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
