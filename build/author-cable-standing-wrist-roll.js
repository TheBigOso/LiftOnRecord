// Cable Standing Wrist Roll: standing facing a low pulley,
// feet hip width and knees soft (planted leg contacts), a straight bar on the cable held overhand about shoulder width
// with the arms straight out in front a little below shoulder height. The arms stay still while the wrists roll the bar
// like a wrist roller, one hand bending back while the other bends down, then the other way. Bilateral (alternating
// wrists): the upper arms are solved once onto the bar, then only the wrist flexion changes. Family
// build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;

const ID = 'cable-standing-wrist-roll';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Wrist Roll', url: '',
  aliases: ['Cable wrist roller', 'Standing cable bar wrist roll', 'Alternating cable wrist flexion and extension'],
  bodyPart: 'Forearms (wrist flexors and extensors)', secondary: ['Shoulders (isometric)'], equipment: ['Cable machine (low pulley)', 'Straight bar'],
  difficulty: 'Beginner', mechanics: 'Isolation (wrist)', plane: 'Sagittal', laterality: 'Bilateral, alternating',
  muscles: { target: ['forearm_extensors*', 'forearm_flexors*'], synergist: [], stabilizer: ['ant_deltoid*', 'serratus*', 'upper_traps*', 'core'] },
  notes: { forearm_extensors: 'Bend the wrist back against the cable (wrist extension).', forearm_flexors: 'Bend the wrist down and grip the bar (wrist flexion).', ant_deltoid: 'Hold the arms out in front.', serratus: 'Keeps the shoulder blades steady.', upper_traps: 'Supports the raised arms.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe steadily throughout; do not hold the breath.', 'About 1 s each way'],
  rx: ['2-3', '20-30 rolls', '1-0.3-1-0.3 (roll-hold-roll back-pause, seconds)', '2-3 times a week', 'Add rolls, then load'],
  phases: [
    ['setup', 'Arms out, bar level', 0.5, 'Stand facing a low pulley, holding the bar overhand about shoulder width, arms straight out in front.'],
    ['roll', 'Roll one way', 1.0, 'Bend the right wrist back while the left wrist bends down, rolling the bar.'],
    ['hold', 'Hold', 0.3, 'Pause briefly at the end of the roll.'],
    ['rollback', 'Roll the other way', 1.0, 'Roll back: the right wrist bends down while the left bends back.'],
    ['reset', 'Pause', 0.3, 'Short pause, then keep rolling.'],
  ],
  breaths: ['natural', 'natural', 'natural', 'natural', 'natural'], efforts: [0.3, 0.9, 1, 0.9, 0.3],
  mistakes: [['Dropping the arms', 'Keep the arms still and straight out in front.'], ['Moving the elbows', 'Only the wrists move.'], ['Shrugging', 'Keep the shoulders down.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Wrist flexion', 'About 30 degrees each way, alternating hands (clinical opinion)'], ['Arms', 'Straight, a little below shoulder height (clinical opinion)'], ['Grip', 'Overhand, about shoulder width (clinical opinion)'], ['Trunk', 'Upright, knees soft (clinical opinion)'], ['Tempo', 'Steady rolls (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Wrist or elbow pain: use a lighter stack or bend the elbows to rest the arms on the body.'], modify: ['Elbows bent at the sides.'], regressions: ['Lighter stack.', 'Dumbbell wrist curls.'], progressions: ['More rolls per set.', 'Slower rolls.'] },
  measure: ['kneeFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 40, pitch: 10, label: '3/4' } },
});

const st = X.standing({ stance: 14, knee: 8, lean: 2 }), contacts = st.contacts;
const base = clone(st.pose); base.ch.sc_r = { protract: 8, elevate: 4 }; base.ch.sc_l = clone(base.ch.sc_r); base.ch.head_c1 = { rot: 0, flex: 6 };
const S = L.fk(base, contacts).shoulder_r.p, HALF = 19, REACH = L.reach(6) + 7;
const G = V.add([S[0], S[1], HALF], V.scale(V.norm([1, -0.18, 0]), Math.sqrt(REACH * REACH - (S[2] - HALF) ** 2)));
const a = X.arm(base, 'r', { grip: G, axis: [0, 0, 1], palm: [0, -1, 0], wPalm: 3, flex: 6, guess: { plane: 85, elev: 80, axial: 0, pron: 90, flex: 6 } });
X.setA(base, 'r', a); X.copyArm(base, 'r', 'l');
const AMP = 30, N = 6;
const keys = Array.from({ length: N + 1 }, (_, i) => { const k = X.ease(i / N), p = clone(base); p.ch.wrist_r = { ...p.ch.wrist_r, flex: r1(a.wrist.flex + AMP - 2 * AMP * k) }; p.ch.wrist_l = { ...p.ch.wrist_l, flex: r1(a.wrist.flex - AMP + 2 * AMP * k) }; return p; });
const W0 = L.fk(keys[0], contacts), c0 = X.EQ.barAt(W0).c;
const ANCHOR = [r1(S[0] + 120), 14, 0];
const props = [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, 120)];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, width: true, items: [K.barClear(120)] });
const Wb = L.fk(keys[N], contacts);
K.fill(ex, {
  'Wrist flexion': [`Right ${X.deg(keys[0].ch.wrist_r.flex)}, left ${X.deg(keys[0].ch.wrist_l.flex)} (channel)`, `Right ${X.deg(keys[N].ch.wrist_r.flex)}, left ${X.deg(keys[N].ch.wrist_l.flex)}`],
  Arms: [`Straight (elbow ${X.deg(X.elbowAng(W0))}), bar ${Math.round(c0[1])} cm high`, 'Unchanged'], Grip: [`Overhand, ${Math.round(rep.width[0])} cm between the hands`, `${rep.width.join('-')} cm through the roll`], Trunk: [K.leanText(W0), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  arm', JSON.stringify(a.err), JSON.stringify(Wb.wrist_r.p.map(r1)));
