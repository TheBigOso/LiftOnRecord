// Cable Neutral grip Chest Press: standing facing
// away from two cable towers, feet about hip width (planted leg contacts), knees soft, a slight forward lean with the
// trunk braced. One D-handle in each hand from its own pulley at about shoulder height behind (tower_r behind on the
// right, tower_l on the left), neutral grip (palms facing each other, handles upright). From the hands beside the chest
// with the elbows tucked close to the sides, the handles press straight forward to the arms nearly straight in front
// of the chest, pause, and return under control. Differs from the existing pronated standing press (palms down, elbows
// out) by the grip and the tucked elbow path. Bilateral (right arm solved on grip, elbow and palm targets, left
// mirrored). Family build/families/b8-30.js pullMod.
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');

const ID = 'cable-neutral-grip-chest-press';
const meta = K.writeMeta({
  id: ID, name: 'Cable Neutral grip Chest Press', url: '',
  aliases: ['Standing cable chest press, neutral grip', 'Hammer-grip cable press', 'Palms-in standing cable press'],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps', 'Core'], equipment: ['Cable machine (two towers)', 'D-handles'],
  difficulty: 'Beginner', mechanics: 'Compound', plane: 'Sagittal',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'obliques*', 'forearm_flexors*'], lengthened: ['pec*'] },
  notes: { pec: 'Prime mover: pushes the arms forward from the chest (Saeterbakken and Fimland 2013).', ant_deltoid: 'Raises the arms forward; the tucked neutral-grip path leans a little more on it.', triceps: 'Straighten the elbows.', serratus: 'Lets the shoulder blades travel forward at the end of the press.', core: 'Braces the trunk against the cables pulling back.', obliques: 'Help brace the trunk.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you press, breathe in as the handles come back.', 'About 1.2 s out, short pause, 2 s back'],
  rx: ['3', '10-15', '1.2-0.4-2-0.5 (press-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hands at the chest', 0.5, 'Stand facing away from two towers, a handle in each hand with palms facing in, hands beside the chest, elbows close to your sides.'],
    ['press', 'Press forward', 1.2, 'Breathe out and press the handles straight forward until the arms are nearly straight.'],
    ['hold', 'Arms extended', 0.4, 'Pause with the arms extended in front of the chest; ribs down.'],
    ['return', 'Back to the chest', 2.0, 'Let the handles come back slowly, elbows tucked, until the hands are beside the chest.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Elbows flaring out', 'Keep the elbows close to your sides with the palms facing in.'], ['Arching the lower back', 'Brace, ribs down, slight forward lean.'], ['Locking the elbows hard', 'Stop just short of lockout.'], ['Shoulders rolling forward at the back', 'Keep the chest up as the handles return.']],
  kin: [['Elbow flexion', 'From well bent with the hands beside the chest to nearly straight in front (clinical opinion)', ['saeterbakken2013']], ['Elbow flare', 'Elbows tucked about 20-40 degrees from the trunk (clinical opinion)'], ['Grip', 'Neutral: palms facing each other, handles upright (clinical opinion)'], ['Cable', 'One cable per hand from its own pulley behind at about shoulder height (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['saeterbakken2013', 'saeterbakken2011', 'welsch2005'],
  safety: { cautions: ['Shoulder discomfort at the back of the range: shorten the range.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stacks.', 'Neutral-grip push-up on an incline.'], progressions: ['Pause at full extension.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 4, 20], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 14, knee: 10, lean: 12 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
const trunkAt = (f, k) => { const p = clone(base); p.ch.sc_r = { protract: r1(-4 + 12 * k), elevate: -2 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(trunkAt(0, 0), st.contacts), S = W0.shoulder_r.p;
const G0 = [r1(S[0] + 20), r1(S[1] - 14), r1(S[2] + 2)], G1 = [r1(S[0] + 56), r1(S[1] - 6), 11];
const gripAt = (f, k) => B.lerpV(G0, G1, k);
const D0 = V.norm([-0.55, -0.8, 0.3]);
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(D0, L.UA));
const ANCHOR = [r1(S[0] - 40), 138, 84], AL = [ANCHOR[0], ANCHOR[1], -ANCHOR[2]];
const r = P.pullMod({ meta, id: ID, contacts: st.contacts, base, trunkAt, gripAt, elbowAt, wElbowAt: (k) => 0.6 * (1 - k) * (1 - k), palmAt: () => [0, 0, -1], axis: [0, 1, 0], guess: { plane: 40, elev: 40, axial: 0, pron: 90, flex: 110 }, reverse: false, wPalm: 2,
  props: () => [K.tower(ANCHOR, [-8, 10], 'tower_r'), K.tower(AL, [-8, -10], 'tower_l'), K.handle(ANCHOR, 'r'), K.handle(AL, 'l')],
  check: { minLine: 0.5, items: [K.handleClear('r'), K.handleClear('l')] } });
const Wb = L.fk(r.keys[0], st.contacts), Wt = L.fk(r.keys[r.keys.length - 1], st.contacts);
const flare = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p).map((v, i) => (i === 0 ? 0 : v)), [0, -1, 0]);
K.fill(r.ex, {
  'Elbow flexion': [`${K.deg(K.elbowAng(Wb))} with the hands beside the chest`, `${K.deg(K.elbowAng(Wt))} with the arms extended`],
  'Elbow flare': [`${K.deg(flare(Wb))} out from the trunk (front view)`, '–'],
  Grip: ['Neutral, palms facing in, handles upright', 'Unchanged'],
  Cable: [`Pulleys ${ANCHOR[1]} cm high, ${-ANCHOR[0] + r1(S[0])} cm behind the shoulders, ${2 * ANCHOR[2]} cm apart`, `Both cables clear of the body by at least ${Math.min(r.rep.lines.handle_r.d, r.rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Neutral grip Chest Press', r.ex, r.rep), '\n  grip err', r.worst);
