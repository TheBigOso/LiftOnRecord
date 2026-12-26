// Cable Fly with Chest Supported: face down on an
// incline bench set at 40 degrees between two cable towers (body set-up of author-lever-lying-t-bar-row.js via b7-01
// proneRow: chest on the pad, chin over its top edge, balls of the feet planted behind). A D-handle in each hand on a cable
// from a pulley high and out to the side. From the arms open wide, out to the sides at about shoulder level with the elbows
// softly bent, the arms sweep down and together under the chest (a fly with the chest supported, the cables pulling the
// arms up and out), then open again under control. Arms posed directly (shoulder plane sweeping at a fixed elevation,
// elbow fixed), left mirrored. Family build/families/b7-06.js (writeMeta, assemble, check).
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const B7 = require('./families/b7-01');
const ID = 'cable-fly-with-chest-supported';
const E = (k, d) => +(process.env[k] ?? d);
const meta = K.writeMeta({
  id: ID, name: 'Cable Fly with Chest Supported', url: '',
  aliases: ['Chest-supported cable fly', 'Prone incline cable fly', 'Face-down cable fly on an incline bench'],
  bodyPart: 'Chest', secondary: ['Shoulders (anterior deltoid)'], equipment: ['Cable machine (two towers, pulleys high)', 'Two D-handles', 'Adjustable bench (incline)'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Transverse',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['biceps*', 'forearm_flexors*', 'core'] },
  notes: { pec: 'Prime mover: brings the arms together (horizontal adduction) against the cables pulling them up and out.', ant_deltoid: 'Helps bring the arms together.', serratus: 'Keeps the shoulder blades on the rib cage as the arms meet.', biceps: 'Holds the soft elbow bend.', forearm_flexors: 'Grip the handles.', core: 'Keeps the chest on the pad.' },
  breathing: ['Breathe out as the arms come together, breathe in as they open.', 'About 1.5 s together, short squeeze, about 2 s open'],
  rx: ['3', '12-15', '1.5-0.5-2-0.5 (together-squeeze-open-pause, seconds)', '1-2 times a week', 'Add reps, then stack weight in small steps'],
  phases: [
    ['setup', 'Arms open', 0.5, 'Lie face down on an incline bench between two towers with the pulleys high, chest on the pad and the balls of the feet planted; a handle in each hand, arms open wide at about shoulder level, elbows soft.'],
    ['together', 'Bring the arms together', 1.5, 'Breathe out and sweep the arms down and together under the chest, keeping the elbows softly bent.'],
    ['squeeze', 'Squeeze', 0.5, 'Hands meet under the chest; squeeze the chest with the chest still on the pad.'],
    ['open', 'Open the arms', 2.0, 'Breathe in and let the arms open back out and up under control.'],
    ['reset', 'Pause', 0.5, 'Brief pause with the arms open and the cables taut.'],
  ],
  mistakes: [['Bending the elbows to press the handles', 'Keep the same soft bend; it is a fly.'], ['Chest lifting off the pad', 'Keep the chest on the pad; lighten the stack.'], ['Letting the cables yank the arms open', 'Open in about 2 s and stop at shoulder level.'], ['Shrugging', 'Keep the shoulders down away from the ears.']],
  kin: [['Horizontal adduction', 'From the arms out to the sides to the hands together under the chest (clinical opinion)'], ['Elbow', 'Held softly bent, about 15-25 degrees (clinical opinion)'], ['Trunk', 'Chest on the incline pad, feet planted (clinical opinion)'], ['Cable', 'Pulleys high and out to the sides (clinical opinion)'], ['Tempo', 'Controlled, slower opening (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Shoulder pain at the open position: open less.'], modify: ['Smaller range at the open position.'], regressions: ['Lighter stack.', 'Standing cable fly.'], progressions: ['Slower opening (3 s).', 'Pause 1 s in the squeeze.'] },
  planted: ['leg_r', 'leg_l'], measure: ['hipFlexion', 15, 60], cameraOver: { threeQuarter: { yaw: 120, pitch: 22, label: '3/4' } }, camera: 'threeQuarter',
});
// body: the chest-supported row set-up (proneRow builds it with its row lever; only the body, contacts and bench are used)
const RR = B7.proneRow(require('./meta/lever-lying-t-bar-row.json'), { ANG: 40 });
const contacts = RR.st.contacts, base = clone(RR.base);
const EL = E('EL', 82), ELB = 20, P0 = E('P0', 8), P1 = E('P1', 96), N = 8;
const EL1 = E('EL1', 112);
const at = (plane, f) => { const p = clone(base); p.ch.shoulder_r = { plane: r1(plane), elev: r1(EL + (EL1 - EL) * f * f), axial: E('AX', -60) }; p.ch.elbow_r = { flex: ELB }; p.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; return K.mirrorArm(p); };
const keys = K.seq((f) => at(P0 + (P1 - P0) * f, f), N);
const W0 = L.fk(keys[0], contacts), Wt = L.fk(keys[N], contacts), S = W0.shoulder_r.p;
const AR = [r1(S[0] + E('AXX', 0)), E('AY', 175), E('AZ', 95)], AL = [AR[0], AR[1], -AR[2]];
const props = [RR.bench.prop, K.tower(AR, [0, 12], 'tower_r', 215), K.tower(AL, [0, -12], 'tower_l', 215), K.handle(AR, 'r'), K.handle(AL, 'l')];
const ex = K.assemble(meta, contacts, keys, props);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const gap = (W) => r1(W.wrist_r.p[2] - W.wrist_l.p[2]);
K.fill(ex, {
  'Horizontal adduction': [`Shoulder plane ${K.deg(P0)}, hands ${gap(W0)} cm apart`, `Shoulder plane ${K.deg(P1)}, hands ${gap(Wt)} cm apart under the chest`],
  Elbow: [`${K.deg(ELB)} (soft bend)`, 'Unchanged'], Trunk: ['Chest on the 40° pad, feet planted', 'Unchanged'],
  Cable: [`Pulleys ${AR[1]} cm high, ${AR[2]} cm out to each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary(meta.exercise.name, ex, rep), 'gap', gap(W0), gap(Wt), 'hand y', r1(W0.wrist_r.p[1]), r1(Wt.wrist_r.p[1]), 'S', S.map(r1));
