// Cable Pulldown Bicep Curl: seated on
// the end of a flat bench under a high pulley (the lat pulldown station; thigh pads not modelled), feet flat (planted leg
// contacts), trunk leaning back a little. A lat bar (cable attachment 'bar', 120 cm) is held underhand about shoulder width
// with the arms reaching up and forward. The upper arms stay still (about 140 degrees forward of hanging); only the elbows
// bend, curling the bar down toward the forehead, then the arms straighten again under control. Bilateral (right arm
// solved, left mirrored). Family build/families/b8-03.js curlKeys (upper arm held, palm square to the forearm).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S2 = require('./families/b4-shoulders2');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const X = require('./families/b5-extra');
const B8 = require('./families/b8-03');
const K = require('./families/b7-06');
const ID = 'cable-pulldown-bicep-curl';
const meta = K.writeMeta({
  id: ID, name: 'Cable Pulldown Bicep Curl', url: '',
  aliases: ['High cable curl at the lat pulldown', 'Overhead cable bar curl (seated)', 'Lat pulldown biceps curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Cable machine (high pulley / lat pulldown station)', 'Lat bar attachment', 'Bench'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['lats*', 'ant_deltoid*', 'core', 'forearm_extensors*'] },
  notes: { biceps: 'Prime mover: bends the elbow with the shoulder flexed overhead, a position that shortens the long head of the biceps (common coaching).', forearm_flexors: 'Grip the bar and help bend the elbow.', lats: 'Hold the upper arms still against the cable trying to lift them.', ant_deltoid: 'Holds the arms up and forward.', core: 'Keeps the trunk still on the bench.', forearm_extensors: 'Keep the wrists straight.' },
  breathing: ['Breathe out as you curl the bar down, breathe in as the arms straighten.', 'About 1.2 s curl, short squeeze, about 2 s back'],
  rx: ['3', '12-15', '1.2-0.5-2-0.5 (curl-squeeze-return-pause, seconds)', '1-2 times a week', 'Add reps, then stack weight in small steps'],
  phases: [
    ['setup', 'Arms up, bar overhead', 0.5, 'Sit on the end of a bench under a high pulley, feet flat, leaning back a little. Hold the lat bar underhand about shoulder width with the arms reaching up and forward.'],
    ['curl', 'Curl to the forehead', 1.2, 'Breathe out and bend only the elbows, curling the bar down toward the forehead; the upper arms stay where they are.'],
    ['top', 'Squeeze', 0.5, 'Squeeze the biceps with the bar just in front of the forehead.'],
    ['lower', 'Straighten the arms', 2.0, 'Breathe in and straighten the elbows under control back to the arms long.'],
    ['reset', 'Pause', 0.5, 'Brief pause with the arms long and the cable taut.'],
  ],
  mistakes: [['Pulling the elbows down (turning it into a pulldown)', 'Keep the upper arms still; only the elbows bend.'], ['Leaning far back', 'Stay nearly upright with a small lean.'], ['Bar hitting the head', 'Stop with the bar just in front of the forehead.'], ['Letting the cable snap the arms straight', 'Straighten in about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to well bent with the bar at the forehead (clinical opinion)'], ['Upper arm', 'Held still up and forward of the head (clinical opinion)'], ['Grip', 'Underhand (supinated) about shoulder width; the supinated grip gave the highest biceps activity (Coratella 2023)', ['coratella2023']], ['Cable', 'High pulley above and a little in front of the bar (clinical opinion)'], ['Trunk', 'Seated, leaning back a little (clinical opinion)'], ['Tempo', 'Controlled, slower on the return (clinical opinion); biceps activity was lower while lowering than lifting (Oliveira 2009)', ['oliveira2009']]],
  sources: ['coratella2023', 'oliveira2009'],
  safety: { cautions: ['Shoulder discomfort with the arms overhead: lower the arm angle or skip the exercise.'], modify: ['Lower the arm angle (upper arms nearer level).'], regressions: ['Lighter stack.', 'Standing cable curl.'], progressions: ['Slower return (3 s).', 'One arm at a time with a D-handle.'] },
  measure: ['trunkFlexion', 3, 20], cameraOver: { threeQuarter: { yaw: 45, pitch: 10, label: '3/4' } }, camera: 'threeQuarter',
});
const LEAN = 8, HALF = 22, BAR = 120, UA = 140;
const bench = S2.benchEnd({ footAhead: -2 });
const base = X.leanBack(bench, LEAN, {});
base.ch.sc_r = { protract: 2, elevate: 8 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 2 }; base.ch.head_c1 = { rot: 0, flex: -6 };
const contacts = bench.contacts;
const top = 118, FL = { bottom: 12, c1: 30, c2: 50, c3: 70, c4: 90, c5: 106, top };
const r = B8.curlKeys(base, contacts, { uaFwd: UA + LEAN * 0, gz: HALF, flexes: FL, grip: 'under', mid: 60, guess: { plane: 85, elev: 135, axial: 0, pron: 2, flex: 60 } });
for (const k in r.poses) { C.mirrorArm(r.poses[k]); delete r.poses[k].__err; }
const poses = r.poses, names = ['bottom', 'c1', 'c2', 'c3', 'c4', 'c5', 'top'];
const keys = names.map((n) => poses[n]);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts), bb = EQ.barAt(Wb);
const ANCHOR = [r1(bb.c[0] + 10), 238, 0];
const ex = K.assemble(meta, contacts, keys, [bench.bench.prop, EQ.cableTower(ANCHOR, { offset: [75, 0], height: 248 }), { id: 'latbar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }], { linear: false });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(BAR, 1.6)] });
const drift = V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p));
if (drift > 0.1) { console.error(`FAIL ${ID}: elbow moves ${drift}`); process.exitCode = 1; }
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Upper arm': [`${K.deg(K.humElev(Wb))} from the trunk line, up and forward`, `Unchanged (elbow moves ${drift.toFixed(2)} cm)`],
  Grip: ['Underhand about shoulder width', `Width unchanged (${rep.width.join('-')} cm)`], Cable: [`High pulley ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.latbar.d} cm; bar clear by ${rep.item.d} cm`],
  Trunk: [`Leaning back ${LEAN}°`, 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(meta.exercise.name, ex, rep), '\n  err', JSON.stringify(r.err));
