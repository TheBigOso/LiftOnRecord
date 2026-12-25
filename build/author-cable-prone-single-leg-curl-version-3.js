// Cable Prone Single Leg Curl (VERSION 3): lying face down
// on a mat with the feet toward a cable tower, arms folded overhead with the forehead resting on them, an ankle strap on
// the right ankle clipped to a low pulley past the feet. The left leg stays long on the mat; the right heel curls toward
// the glutes against the cable to about 110 degrees of knee flexion, the foot flexed, and lowers slowly back to just off
// the mat. Hips stay pressed down. Authored right (the player mirrors it). Prone base: build/families/gear-g3attach.js
// (proneLie, armsOverhead, as author-band-lying-leg-curl.js); family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-prone-single-leg-curl-version-3';
const meta = P.meta({
  id: ID, aliases: ['Cable lying single-leg curl', 'Prone ankle-strap hamstring curl', 'Face-down cable leg curl (one leg)'],
  bodyPart: 'Thighs', secondary: ['Calves'], equipment: ['Cable machine (low pulley)', 'Ankle strap', 'Mat'],
  mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', uni: true,
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['glute_max_r', 'core', 'spinal_extensors*'], lengthened: ['quads_r'] },
  notes: { hamstrings: 'Main mover: bends the knee against the cable; lying leg curls load the hamstrings strongly (McAllister 2014).', calves: 'The gastrocnemius assists knee flexion, more with the foot flexed.', glute_max: 'Keeps the hip pressed into the mat.', core: 'Stops the low back arching as the heel comes up.', spinal_extensors: 'Hold the trunk still on the mat.' },
  breathing: ['Breathe out as the heel curls in, breathe in as it lowers.', 'About 1.2 s in, short squeeze, about 2 s down'],
  rx: ['2-3 per leg', '10-15', '1.2-0.5-2-0.5 (in-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Lie face down, strap on', 0.6, 'Lie face down with the feet toward the tower, right ankle strapped to the low pulley, forehead on the folded arms, legs long.'],
    ['curl', 'Curl the heel in', 1.2, 'Breathe out and curl the right heel toward the glutes, foot flexed; the hips stay down.'],
    ['hold', 'Squeeze', 0.5, 'Squeeze the hamstrings at the top.'],
    ['lower', 'Lower slowly', 2.0, 'Breathe in and lower the leg slowly against the cable.'],
    ['reset', 'Pause', 0.5, 'Stop just before the foot touches; repeat, then switch legs.'],
  ],
  mistakes: [['Hips lifting off the mat', 'Press the hips down and shorten the range.'], ['Arching the low back', 'Brace the abdominals; lighten the stack.'], ['Dropping the leg fast', 'Lower for about 2 s.']],
  kin: [['Knee flexion', 'From nearly straight to about 105-120 degrees (clinical opinion); leg curls load the hamstrings strongly (McAllister 2014)', ['mcallister2014']], ['Hips', 'Pelvis and thighs on the mat (clinical opinion)'], ['Ankle', 'Foot flexed (dorsiflexed) (clinical opinion)'], ['Cable line', 'Low pulley past the feet (clinical opinion)'], ['Tempo', 'About 1.2 s in and 2 s down (clinical opinion)']],
  sources: ['mcallister2014'],
  safety: { cautions: ['Hamstring cramping: lighten the stack and shorten the squeeze.'], modify: ['Place a small pad under the hips if the low back arches.'], regressions: ['Lighter stack.', 'Band lying leg curl.'], progressions: ['Pause 2 s at the top.', 'Slower 3 s lowering.'] },
  measure: ['kneeFlexion', 104, 118], planted: [], still: ['pelvis'], camera: 'side', cameraOver: { side: { yaw: -10, pitch: 12, label: 'Side' } },
});

const KTOP = 111;
const base = G.armsOverhead(G.proneLie());
const K0 = base.ch.knee_r.flex, A0 = base.ch.ankle_r.dorsi, LIFT = 0.12;
const poseAt = (f) => { const p = clone(base), e = LIFT + (1 - LIFT) * f; p.ch.knee_r = { flex: r1(K0 + (KTOP - K0) * e) }; p.ch.ankle_r = { dorsi: r1(A0 + (5 - A0) * Math.min(1, e / 0.6)) }; return p; };
const keys = K.seq(poseAt, 8);
const W0 = L.fk(keys[0]);
const pulley = [r1(W0.ankle_r.p[0] - 75), 14, r1(W0.ankle_r.p[2] + 4)];
const strap = GA.ankleStrap(pulley, { side: 'r', ring: [1, 0, 0], id: 'strap', schemaAttachment: 'ankle_strap' });
const mat = { id: 'mat', kind: 'mat', center: [r1((W0.head_c1.p[0] + W0.ankle_r.p[0]) / 2), 0, 0], size: [190, 0.6, 70] };
const ex = K.assemble(meta, [], keys, [mat, EQ.cableTower(pulley, { offset: [-12, 0], id: 'tower' }), strap]);
const rep = K.check(ID, ex, { minLine: 0.5, planted: [] });
const Wt = L.fk(keys[8]);
K.fill(ex, {
  'Knee flexion': [`${P.deg(H.kneeOf(W0, 'r'))} (foot just off the mat)`, P.deg(H.kneeOf(Wt, 'r'))], Hips: ['Pelvis and thighs on the mat', 'Unchanged (only the knee moves)'], Ankle: [`Dorsiflexion ${P.deg(keys[0].ch.ankle_r.dorsi)}`, `Dorsiflexion ${P.deg(keys[8].ch.ankle_r.dorsi)}`],
  'Cable line': [`Pulley ${pulley[1]} cm high, ${Math.round(W0.ankle_r.p[0] - pulley[0])} cm past the ankle`, `Clear of the body by at least ${rep.lines.strap.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Prone Single Leg Curl (VERSION 3)', ex, rep));
