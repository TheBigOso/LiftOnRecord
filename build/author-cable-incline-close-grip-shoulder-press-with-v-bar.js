// Cable Incline Close Grip Shoulder Press with V Bar:
// seated back on an adjustable bench set steep (about 65 degrees; back and head on the pad, feet planted: leg contacts)
// facing a low pulley at the foot end. Both hands hold a V-handle (drawn with the cable 'bar' attachment, grip points
// 16 cm apart, neutral grip: palms facing). From the handle just above the upper chest, elbows in front of the body, the
// hands press up along the line of the trunk to the arms long above the head (elbows slightly bent) and lower under control. The
// cable runs from the low pulley over the knees to the handle, so it resists the press along the trunk line.
// Bilateral (right arm solved on grip targets, left mirrored). Family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-incline-close-grip-shoulder-press-with-v-bar';
const meta = K.writeMeta({
  id: ID, name: 'Cable Incline Close Grip Shoulder Press with V Bar', url: '',
  aliases: ['Incline cable V-handle press', 'Close-grip cable incline overhead press', 'Back-supported cable shoulder press (V-bar)'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Triceps', 'Upper chest'], equipment: ['Cable machine', 'V-handle', 'Adjustable bench'],
  difficulty: 'Intermediate', mechanics: 'Compound (push)', plane: 'Sagittal',
  muscles: { target: ['ant_deltoid*'], synergist: ['triceps*', 'pec*', 'lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Prime mover: flexes the shoulder as the hands press up along the trunk line; a close neutral grip keeps the elbows forward.', triceps: 'Straighten the elbows in the second half of the press.', pec: 'The clavicular head helps at the start with the elbows in front.', lat_deltoid: 'Assists overhead.', serratus: 'Upward rotation of the shoulder blades overhead.', upper_traps: 'Upward rotation of the shoulder blades overhead.', core: 'Keeps the back on the pad and the ribs down.', forearm_flexors: 'Grip the V-handle.' },
  breathing: ['Breathe out as you press, breathe in as you lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['3-4', '8-12', '1.5-0.3-2-0.5 (press-pause-lower-pause, seconds)', '1-2 times a week', 'Add load in small steps once all reps are clean'],
  phases: [
    ['setup', 'Handle above the upper chest', 0.5, 'Sit back on a steep incline bench facing a low pulley at the foot end; back and head on the pad, feet flat. Hold the V-handle just above the upper chest, palms facing, elbows in front.'],
    ['press', 'Press up', 1.5, 'Breathe out and press the handle up along the line of the trunk until the arms are long above the head, elbows slightly bent.'],
    ['top', 'Arms long', 0.3, 'Brief pause at the top without locking the elbows hard or lifting the back off the pad.'],
    ['lower', 'Lower to the chest', 2.0, 'Lower under control back to just above the upper chest.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause with tension on the cable, then press again.'],
  ],
  mistakes: [['Arching the lower back off the pad', 'Keep the ribs down and the back on the pad; lighten the stack.'], ['Flaring the elbows wide', 'With the close grip keep the elbows in front of the body.'], ['Pressing toward the pulley instead of along the trunk', 'Press up in line with the trunk so the handle finishes above the head.'], ['Dropping the handle onto the chest', 'Lower in about 2 s and stop just above the chest.']],
  kin: [['Shoulder flexion', 'From the elbows in front of the chest to the arms nearly in line with the trunk (clinical opinion); seated and standing presses compared in Saeterbakken 2013', ['saeterbakken2013']], ['Elbow flexion', 'From about 120 degrees to about 30-40 degrees: with the hands this close the elbows stay a little bent at the top (clinical opinion)'], ['Grip', 'Neutral (palms facing), hands about 16 cm apart on the V-handle'], ['Back support', 'Back and head on the pad (clinical opinion)'], ['Cable', 'Low pulley at the foot end, the cable over the knees (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['saeterbakken2013', 'campos2020'],
  safety: { cautions: ['Shoulder pain overhead: stop the press short of full reach.'], modify: ['Lower the bench back slightly for a less overhead press.'], regressions: ['Lighter stack.', 'Seated dumbbell shoulder press with a neutral grip.'], progressions: ['Slower lowering (3 s).', 'Pause just above the chest.'] },
  measure: ['trunkFlexion', 15, 35], cameraOver: { threeQuarter: { yaw: 60, pitch: 14, label: '3/4' } },
});

const b = F.seated({ angle: 65 });
const base = L.clone(b.pose);
const W0 = L.fk(base, b.contacts), S = W0.shoulder_r.p;
const up = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), fwd = V.norm([up[1], -up[0], 0]);
const ANCHOR = [125, 10, 0];
const at = (u, f) => { const p = V.add(S, V.add(V.scale(up, u), V.scale(fwd, f))); return [r1(p[0]), r1(p[1]), K.VBAR.half]; };
const G0 = at(-2, 22), G1 = at(56, 8);
const elbow0 = V.add(S, V.scale(V.norm(V.add(V.scale(up, -0.55), V.scale(fwd, 0.8))), L.UA));
const { keys, err } = K.solveKeys({
  base, contacts: b.contacts, N: 8, guess: { plane: 75, elev: 50, axial: -10, pron: 0, flex: 120 },
  gripAt: (f, k) => { const g = at(-2 + 55 * k, 22 - 18 * k + 12 * Math.sin(Math.PI * k)); return g; }, palmAt: () => [0, 0, -1], elbowAt: (f, k) => (k < 0.3 ? elbow0 : null), wElbowAt: (k) => 0.15,
});
const ex = K.assemble(meta, b.contacts, keys, [b.bench.prop, K.tower(ANCHOR, [12, 0]), K.vbar(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(K.VBAR.len)] });
const Wb = L.fk(keys[0], b.contacts), Wt = L.fk(keys[keys.length - 1], b.contacts);
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Shoulder flexion': [`${K.deg(flexOf(Wb))} from the trunk line`, K.deg(flexOf(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Grip: ['Neutral, palms facing', `Width unchanged (${rep.width.join('-')} cm)`], 'Back support': ['Bench back at 65°, back on the pad', 'Unchanged'],
  Cable: [`Low pulley ${ANCHOR[0]} cm in front, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.vbar.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Incline Close Grip Shoulder Press with V Bar', ex, rep), '\n  err', JSON.stringify(err));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, b.contacts); console.log(require('./families/equip').barAt(W).width.toFixed(2), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
