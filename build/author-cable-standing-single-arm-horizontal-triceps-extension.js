// Cable Standing Single Arm Horizontal Triceps Extension:
// standing side-on to a pulley set at shoulder height on the left, feet hip width (planted leg contacts), knees soft,
// left hand on the hip. The right upper arm is held horizontal at shoulder height, pointing forward and out (about 45
// degrees from straight ahead), palm down. From the elbow bent about 120 degrees (the hand in front of the chest, toward
// the pulley) only the elbow straightens, sweeping the forearm out in a horizontal arc until the arm is straight, then
// bends back under control. Authored right (the player mirrors it). Family build/families/b7-06.js.
const L = require('./lib');
const { r1 } = L;
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-standing-single-arm-horizontal-triceps-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Single Arm Horizontal Triceps Extension', url: '',
  aliases: ['Cable cross-body triceps extension', 'Single-arm horizontal cable triceps extension', 'Standing cable side triceps extension'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (isometric)'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Transverse', uni: true,
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['lat_deltoid*', 'post_deltoid*', 'ant_deltoid*', 'obliques*', 'forearm_flexors*'] },
  notes: { triceps: 'Prime mover: straightens the elbow against the cable pulling the hand across the body; the lateral head contributes strongly in elbow extension (Kholinne 2018).', forearm_extensors: 'Hold the wrist firm.', lat_deltoid: 'Holds the upper arm up at shoulder height.', post_deltoid: 'Holds the upper arm still against the cable.', ant_deltoid: 'Holds the upper arm forward.', obliques: 'Resist the cable turning the trunk.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you straighten the arm, breathe in as it bends back.', 'About 1.2 s out, short squeeze, 2 s back'],
  rx: ['2-4 per arm', '12-15', '1.2-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Elbow bent, hand by the chest', 0.5, 'Stand side-on to a pulley at shoulder height on your left. Right upper arm horizontal at shoulder height, pointing forward and out, elbow bent with the hand in front of the chest, palm down; left hand on the hip.'],
    ['extend', 'Straighten the elbow', 1.2, 'Breathe out and straighten the elbow, sweeping the hand out in a horizontal arc.'],
    ['hold', 'Arm straight', 0.4, 'Squeeze the triceps with the arm straight and level.'],
    ['return', 'Bend back', 2.0, 'Bend the elbow slowly back toward the chest; keep the upper arm still.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Swinging the upper arm', 'Fix the elbow in space; only the forearm moves.'], ['Letting the elbow drop below shoulder height', 'Keep the upper arm level throughout.'], ['Turning the trunk away from the stack', 'Keep the chest facing forward; lighten the stack.'], ['Snapping the elbow straight', 'Finish smoothly with a short squeeze.']],
  kin: [['Elbow flexion', 'From about 120 degrees to nearly straight (clinical opinion); the triceps heads share elbow extension (Kholinne 2018)', ['kholinne2018']], ['Upper arm', 'Horizontal at shoulder height, about 45 degrees out from straight ahead, held still (clinical opinion)'], ['Cable', 'Pulley at shoulder height on the opposite side (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['kholinne2018', 'boehler2011'],
  safety: { cautions: ['Elbow pain at full extension: stop just short of straight.'], modify: ['Support the elbow with the free hand.'], regressions: ['Lighter stack.', 'Single-arm cable pushdown.'], progressions: ['Pause at full extension.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 70, pitch: 30, label: '3/4 high' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const S = L.fk(base, st.contacts).shoulder_r.p;
const ANCHOR = [r1(S[0] + 28), r1(S[1] - 2), -90];
const A = { plane: 45, elev: 88, axial: 0, flex: 120, pron: 90, sc: [4, 2] }, B = { plane: 45, elev: 88, axial: 0, flex: 8, pron: 90, sc: [4, 2] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.lerp(A, B, f)), 6);
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [0, -12]), K.handle(ANCHOR)]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[6], st.contacts);
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Upper arm': [`${K.deg(K.humElev(Wb))} of elevation, ${K.deg(K.planeDeg(Wb))} from the frontal plane`, `Elbow moved ${r1(L.V.len(L.V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`],
  Cable: [`Pulley ${ANCHOR[1]} cm high, ${-ANCHOR[2]} cm to the left`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Single Arm Horizontal Triceps Extension', ex, rep));
