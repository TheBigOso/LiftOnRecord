// Cable Standing Tate Press (V bar): standing tall
// facing a high pulley, feet hip width (planted leg contacts), knees soft, slight forward lean. A V-handle (drawn with
// the cable 'bar' attachment, grip points 16 cm apart; build/families/b6-08.js VBAR) is held overhand at the upper chest
// with the elbows flared out wide and high, as in a Tate press. The elbows straighten and press the handle down and
// forward, the elbows coming in as the arms extend, until the arms are long in front of the thighs, then the handle
// returns to the chest with the elbows flaring out again. Bilateral (right arm solved, left mirrored). Family
// build/families/b7-06.js (writeMeta, solveKeys, assemble, check).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const ID = 'cable-standing-tate-press-v-bar';
const E = (k, d) => +(process.env[k] ?? d);
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Tate Press (V bar)', url: '',
  aliases: ['Cable Tate press with a V-bar', 'Elbows-out cable press-down (V-bar)', 'Standing cable Tate extension'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (posterior deltoid)'], equipment: ['Cable machine (high pulley)', 'V-bar attachment'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['post_deltoid*', 'lats*'], stabilizer: ['core', 'forearm_flexors*', 'forearm_extensors*'] },
  notes: { triceps: 'Prime mover: straightens the elbow from the deep bend with the elbows flared; the flared start loads the lateral and medial heads (common coaching).', post_deltoid: 'Holds the elbows out at the start.', lats: 'Bring the upper arms in and down as the arms extend.', core: 'Keeps the trunk still.', forearm_flexors: 'Grip the handle.', forearm_extensors: 'Keep the wrists straight.' },
  breathing: ['Breathe out as you press down, breathe in as the handle comes back up.', 'About 1.2 s down, short squeeze, about 2 s up'],
  rx: ['3', '10-15', '1.2-0.3-2-0.5 (press-squeeze-return-pause, seconds)', '1-2 times a week', 'Add reps, then stack weight in small steps'],
  phases: [
    ['setup', 'Handle at the chest, elbows out', 0.5, 'Stand facing a high pulley, feet hip width, slight forward lean. Hold the V-bar overhand at the upper chest with the elbows flared out wide and high.'],
    ['press', 'Press down', 1.2, 'Breathe out and straighten the elbows, pressing the handle down and forward as the elbows come in.'],
    ['top', 'Arms long', 0.3, 'Arms long in front of the thighs; squeeze the triceps.'],
    ['return', 'Back to the chest', 2.0, 'Breathe in and let the handle rise back to the upper chest, elbows flaring out again.'],
    ['reset', 'Pause', 0.5, 'Brief pause at the chest with the elbows out and the cable taut.'],
  ],
  mistakes: [['Leaning over the handle to push with the body', 'Stay tall with a slight lean; only the arms move.'], ['Shrugging as the handle comes up', 'Keep the shoulders down.'], ['Wrists bending back', 'Keep the knuckles in line with the forearms.'], ['Letting the handle snap back to the chest', 'Return in about 2 s.']],
  kin: [['Elbow flexion', 'From deeply bent at the chest to nearly straight (clinical opinion)'], ['Elbow flare', 'Elbows out wide at the start and in at the finish: the Tate press position (common coaching)'], ['Grip', 'Overhand on the V-bar, hands close (clinical opinion)'], ['Cable', 'High pulley in front (clinical opinion)'], ['Trunk', 'Slight forward lean, still (clinical opinion)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Elbow pain with the elbows flared: reduce the flare or the load.'], modify: ['Less elbow flare (closer to a normal press-down).'], regressions: ['Lighter stack.', 'Cable pushdown.'], progressions: ['Slower return (3 s).', 'Pause at the bottom.'] },
  measure: ['kneeFlexion', 3, 15], cameraOver: { threeQuarter: { yaw: 130, pitch: 14, label: '3/4' } }, camera: 'threeQuarter',
});
const st = F.standing({ stance: 13, knee: 8, lean: E('LEAN', 12) });
const base = clone(st.pose); base.ch.sc_r = { protract: 4, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, H8 = K.VBAR.half;
const ANCHOR = [r1(S[0] + E('AX', 55)), E('AY', 205), 0];
const G0 = [r1(S[0] + E('G0X', 16)), r1(S[1] - E('G0D', 10)), H8], G1 = [r1(S[0] + E('G1X', 24)), r1(S[1] - E('G1D', 52)), H8];
const D0 = V.norm(B.armDir(E('P0', 40), E('EL0', 75))), D1 = V.norm(B.armDir(70, 22));
const { keys, err } = K.solveKeys({
  base, contacts: st.contacts, N: 10, guess: { plane: 40, elev: 75, axial: -70, pron: 160, flex: 140 },
  gripAt: (f, k) => B.lerpV(G0, G1, k), palmAt: (f, k) => V.norm(B.lerpV([0.25, -0.85, -0.45], [-0.8, -0.2, -0.5], k)), wPalm: 1,
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: () => 0.6,
});
const props = [K.tower(ANCHOR, [12, 0]), K.vbar(ANCHOR)];
const ex = K.assemble(meta, st.contacts, keys, props, { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(K.VBAR.len)] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const flare = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p).map((v, i) => (i === 1 ? 0 : v)), [1, 0, 0]);
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Elbow flare': [`Elbows ${Math.round(Wb.elbow_r.p[2] - Wb.shoulder_r.p[2])} cm out from the shoulders, ${K.deg(K.humElev(Wb))} from the trunk`, `Elbows ${Math.round(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out, ${K.deg(K.humElev(Wt))} from the trunk`],
  Grip: ['Overhand on the V-bar', `Width unchanged (${rep.width.join('-')} cm)`], Cable: [`High pulley ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - S[0])} cm in front of the shoulders`, `Clear of the body by at least ${rep.lines.vbar.d} cm`],
  Trunk: [K.leanText(Wb), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(meta.exercise.name, ex, rep), '\n  err', JSON.stringify(err), flare(Wb));
