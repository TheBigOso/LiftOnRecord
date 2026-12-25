// Cable Upright Row (SZ Bar): standing tall facing
// a low pulley, feet about hip width (planted leg contacts), knees soft, an SZ (EZ) bar on the cable held overhand on the
// inner angled grips (hands about 24 cm apart), arms long with the bar in front of the thighs. Leading with the elbows,
// the bar travels up close to the body to the lower chest while the elbows rise out to the sides to about shoulder
// height, above the wrists; short pause; lower along the same path. Trunk tall and still. Bilateral (right arm solved
// on grip, elbow and palm targets, left mirrored). Family build/families/b8-30.js pullMod and szBar.
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');

const ID = 'cable-upright-row-sz-bar';
const meta = K.writeMeta({
  id: ID, name: 'Cable Upright Row (SZ Bar)', url: '',
  aliases: ['Standing cable upright row with EZ bar', 'Low-pulley SZ-bar upright row', 'Cable EZ-bar upright row'],
  bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper trapezius', 'Biceps'], equipment: ['Cable machine (low pulley)', 'SZ (EZ) cable bar'],
  difficulty: 'Intermediate', mechanics: 'Compound', plane: 'Multiplanar',
  muscles: { target: ['lat_deltoid*', 'upper_traps*'], synergist: ['ant_deltoid*', 'biceps*', 'forearm_flexors*'], stabilizer: ['core', 'rhomboids_midtrap*', 'serratus*'], lengthened: [] },
  notes: { lat_deltoid: 'Prime mover: lifts the upper arms out to the sides as the elbows rise (Campos et al. 2020).', upper_traps: 'Lifts and rotates the shoulder blades as the elbows pass chest height (Ekstrom et al. 2003).', ant_deltoid: 'Helps lift the arms.', biceps: 'Bends the elbows as the bar rises.', forearm_flexors: 'Grip the bar.', core: 'Keeps the trunk tall and still.', rhomboids_midtrap: 'Steady the shoulder blades.', serratus: 'Rotates the shoulder blades upward with the trapezius.' },
  breathing: ['Breathe out as you pull the bar up, breathe in as you lower it.', 'About 1.3 s up, short pause, 2 s down'],
  rx: ['3', '10-15', '1.3-0.4-2-0.5 (up-hold-down-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar at the thighs', 0.5, 'Stand tall facing a low pulley, the SZ bar overhand on the inner grips, arms long, bar in front of the thighs.'],
    ['pull', 'Elbows lead up', 1.3, 'Breathe out and lead with the elbows, drawing the bar up close to the body to the lower chest.'],
    ['hold', 'Elbows high', 0.4, 'Pause with the elbows about shoulder height, above the wrists.'],
    ['lower', 'Lower under control', 2.0, 'Lower the bar along the same path until the arms are long.'],
    ['reset', 'Arms long', 0.5, 'Shoulders down, then repeat.'],
  ],
  mistakes: [['Pulling the elbows above shoulder height', 'Stop with the elbows about level with the shoulders.'], ['Bar drifting away from the body', 'Keep the bar close, brushing up the front of the body.'], ['Leaning back or shrugging first', 'Stand tall; let the elbows lead.'], ['Wrists higher than the elbows', 'Keep the elbows above the wrists throughout.']],
  kin: [['Shoulder abduction', 'Elbows rise to about shoulder level (clinical opinion; staying at or below shoulder height limits impingement risk)', ['campos2020']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees at the top (clinical opinion)'], ['Grip', 'Overhand on the inner SZ grips, narrower than shoulder width (clinical opinion)'], ['Cable', 'Low pulley in front of the feet (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['campos2020', 'ekstrom2003'],
  safety: { cautions: ['Shoulder pinching at the top: stop lower or use a wider grip.'], modify: ['Wider grip for comfort.'], regressions: ['Lighter stack.', 'Dumbbell lateral raise.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 2, 14],
});

const st = F.standing({ stance: 12, knee: 5 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const HALF = 12.5;
const trunkAt = (f, k) => { const p = clone(base); p.ch.sc_r = { protract: r1(2 - 4 * k), elevate: r1(-2 + 14 * k) }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(trunkAt(0, 0), st.contacts), W1 = L.fk(trunkAt(1, 1), st.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const chest = B.extreme(W1, 'chest', [1, 0, 0])[0];
const G0 = [r1(S0[0] + 12), r1(S0[1] - 55), HALF], G1 = [r1(Math.max(chest + 5, S1[0] + 15)), r1(S1[1] - 6), HALF];
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 3 * Math.sin(Math.PI * k); return g; };
const D0 = V.norm([0.12, -1, 0.12]), D1 = V.norm([0.25, 0, 1]);
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k) => V.norm([-1, -1.2 * k, 0]);
const A = [r1(G0[0] + 55), 14, 0];
const r = P.pullMod({ N: 16, meta, id: ID, contacts: st.contacts, base, trunkAt, gripAt, elbowAt, wElbowAt: (k) => 0.1 + 0.6 * k, wPalm: 0.8, palmAt, guess: { plane: 19, elev: 78, axial: 10, pron: 64, flex: 143 }, axis: null, reverse: true,
  props: (keys) => [K.tower(A, [-10, 0]), P.szBar(A, 2 * HALF, 60)], check: { minLine: 1, width: true, items: [K.barClear(60, 1.5)] } });
const Wb = L.fk(r.keys[0], st.contacts), Wt = L.fk(r.keys[r.keys.length - 1], st.contacts);
K.fill(r.ex, {
  'Shoulder abduction': [`${K.deg(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), [0, -1, 0]))} (arms long)`, `${K.deg(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]))} from vertical; elbow ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Grip: [`Overhand, ${Math.round(2 * HALF)} cm between the hands (inner SZ grips)`, `Unchanged (${r.rep.width.join('-')} cm)`],
  Cable: [`Low pulley ${Math.round(A[0] - G0[0])} cm in front of the bar, ${A[1]} cm high`, `Clear of the body by at least ${r.rep.lines.bar.d} cm; bar ${r.rep.item.d} cm clear`],
  Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Upright Row (SZ Bar)', r.ex, r.rep), '\n  grip err', r.worst, JSON.stringify(r.err.end));
if (process.env.DBG) r.keys.forEach((k, i) => { const W = L.fk(k, st.contacts); console.log(i, JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r), r1(require('./families/equip').barAt(W).width), JSON.stringify(r.err[i === 0 ? 'start' : i === r.keys.length - 1 ? 'end' : 'k' + i])); });
