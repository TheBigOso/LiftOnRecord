// Cable Lying Close Press: lying face up on a mat, legs long,
// head toward a cable tower with the pulley set about 45 cm high and about 70 cm behind the head, so the cable runs over
// the face to the bar. Both hands hold a straight cable bar with a close overhand grip (hands about 20 cm apart). From the
// bar over the lower chest with the elbows tucked against the sides just off the floor, the hands press straight up
// until the arms are vertical, then lower under control: a floor close-grip press for the triceps. Bilateral (right arm
// solved on grip targets, left mirrored). Family build/families/b8-33.js; supine body from core-a.js lie.
const P = require('./families/b8-33');
const { K, L, V, r1, clone } = P;
const CA = require('./families/core-a');

const ID = 'cable-lying-close-press';
const meta = P.meta({
  id: ID, name: 'Cable Lying Close Press', url: '',
  aliases: ['Cable close-grip floor press', 'Lying cable close-grip press', 'Supine cable triceps press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders (front)'], equipment: ['Cable machine (pulley about 45 cm high)', 'Straight cable bar', 'Mat'],
  mechanics: 'Compound (push)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['pec*', 'ant_deltoid*'], stabilizer: ['forearm_flexors*', 'serratus*', 'core'] },
  notes: { triceps: 'Prime movers: straighten the elbows; the close grip and tucked elbows shift work from the chest to the triceps.', pec: 'Help lift the upper arms from the floor.', ant_deltoid: 'Helps lift the upper arms forward.', forearm_flexors: 'Grip the bar.', serratus: 'Holds the shoulder blades at the top.', core: 'Keeps the ribs down.' },
  phases: [
    ['setup', 'Bar over the chest', 0.5, 'Lie on your back on a mat, legs long, head toward a pulley set about 45 cm high behind you. Hold the bar overhand, hands about 20 cm apart, over the lower chest, elbows tucked and just off the floor.'],
    ['press', 'Press up', 1.3, 'Breathe out and press the bar straight up until the arms are vertical.'],
    ['top', 'Arms straight', 0.4, 'Squeeze the triceps with the arms straight; shoulders down.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the bar to the lower chest until the elbows are just off the floor.'],
    ['reset', 'Elbows down', 0.5, 'Short pause with the elbows just off the floor, then press again.'],
  ],
  mistakes: [['Elbows flaring wide', 'Keep the elbows tucked close to the sides.'], ['Bouncing the elbows off the floor', 'Stop just above the floor and press.'], ['Letting the bar drift toward the face', 'Press straight up over the chest.'], ['Wrists bent back', 'Keep the wrists stacked over the elbows.']],
  kin: [['Elbow flexion', 'From about 90-100 degrees (elbows just off the floor) to nearly straight (clinical opinion)'], ['Grip', 'Close overhand, hands about 20 cm apart; narrow grips raise triceps activity in pressing (Saeterbakken 2021)', ['saeterbakken2021']], ['Upper arm', 'Tucked, about 20-30 degrees from the trunk at the bottom (clinical opinion)'], ['Cable', 'Pulley about 45 cm high behind the head; the cable runs over the face (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['saeterbakken2021', 'boehler2011'],
  safety: { cautions: ['Keep the face out of the cable line: the bar stays over the chest.', 'Hand the bar back toward the pulley at the end of the set.'], modify: ['Knees bent, feet flat, if the low back is uncomfortable.'], regressions: ['Lighter stack.', 'Dumbbell close-grip floor press.'], progressions: ['Pause with the elbows just off the floor.', 'Slower lowering (3 s).'] },
  measure: ['trunkFlexion', 80, 100], planted: [], cameraOver: { threeQuarter: { yaw: 60, pitch: 30, label: '3/4' } },
});

const pose = CA.lie({ kneeFlex: 0 }).pose; delete pose.ik;
pose.ch.sc_r = { protract: 0, elevate: 0 }; pose.ch.sc_l = clone(pose.ch.sc_r);
const contacts = [], base = pose;
const W0 = L.fk(base), S = W0.shoulder_r.p, GZ = 10;
const E0 = V.add(S, V.scale(V.norm([0.85, 0.05, 0.45]), L.UA)).map(r1), E1 = V.add(S, V.scale(V.norm([0.12, 1, 0.2]), L.UA));
const G0 = [r1(E0[0] - 2), r1(E0[1] + 21), GZ], G1 = [r1(S[0] + 3), r1(S[1] + 53), GZ];
const { keys, err } = P.keys({
  base, contacts, mirror: true, guess: { plane: 65, elev: 35, axial: 0, pron: 90, flex: 95 },
  trunkAt: (f, k) => { const p = clone(base); for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(8 * k), elevate: 0 }; return p; },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[2] = GZ; return g; }, elbowAt: (f, k) => V.add(S, V.scale(V.norm(K.lerp(V.sub(E0, S), V.sub(E1, S), k)), L.UA)), wElbowAt: (k) => 0.5 * (1 - k) + 0.05,
  palmAt: () => [1, 0, 0], wPalm: 0.8,
});
const headX = Math.min(W0.head_c1.p[0], W0.neck_c7.p[0]) - 12;
const ANCHOR = [r1(headX - 70), 45, 0], BAR = 50;
const ex = K.assemble(meta, contacts, keys, [{ id: 'mat', kind: 'mat', center: [r1(S[0] + 70), 0, 0], size: [200, 0.6, 75] }, K.tower(ANCHOR, [-12, 0]), K.bar(ANCHOR, BAR)], { linear: true });
P.autoMeasure(ex, 3);
let elbowY = 1e9;
const rep = K.check(ID, ex, { minLine: 1, width: true, planted: [], items: [K.barClear(BAR)], probe: (W) => { elbowY = Math.min(elbowY, W.elbow_r.p[1]); } });
if (elbowY < 3) { console.error(`FAIL ${ID}: elbow through the mat ${elbowY}`); process.exitCode = 1; }
const Wb = L.fk(keys[0]), Wt = L.fk(keys[keys.length - 1]);
const abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: [`Close overhand, hands ${r1(P.EQ.barAt(Wb).width)} cm apart`, `Width unchanged (${rep.width.join('-')} cm)`],
  'Upper arm': [`${K.deg(abd(Wb))} from the trunk line, elbow ${r1(Wb.elbow_r.p[1])} cm up`, `${K.deg(abd(Wt))} (arms vertical)`],
  Cable: [`Pulley ${ANCHOR[1]} cm high, ${r1(headX - ANCHOR[0])} cm behind the head`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
