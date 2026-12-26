// Cable Supported Single Leg Hamstrings Concentration Curl:
// an ankle strap (the gear-pack cuff, body-mounted on the right ankle) clipped to a low pulley in front of the
// athlete. Standing on the left leg (planted contact) facing the tower, the trunk leaning forward about 20 degrees, both
// hands holding the tower column for support. The right thigh hangs about vertical and stays still while the knee curls
// the heel up toward the buttock against the cable, pauses, and straightens slowly. Authored on the right leg (the player
// mirrors it). Gear: GA.ankleStrap (src/gear/attach.js) and the tower; family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, H, K } = X;
const GA = require('./families/gear-attach');

const ID = 'cable-supported-single-leg-hamstrings-concentration-curl';
const meta = K.writeMeta({
  id: ID, name: 'Cable Supported Single Leg Hamstrings Concentration Curl', url: '',
  aliases: ['Standing cable leg curl, hands on the tower', 'Supported single-leg cable hamstring curl', 'Standing ankle-strap cable leg curl'],
  bodyPart: 'Thighs (hamstrings)', secondary: ['Calves (gastrocnemius)', 'Hips (stance-side stability)'], equipment: ['Cable machine (low pulley)', 'Ankle strap'],
  difficulty: 'Beginner', mechanics: 'Isolation (knee)', plane: 'Sagittal', uni: true,
  muscles: { target: ['hamstrings*'], synergist: ['calves*'], stabilizer: ['glute_max*', 'glute_med*', 'core', 'forearm_flexors*'] },
  notes: { hamstrings: 'Prime mover: knee flexion against the cable pulling the ankle forward; isolated knee-flexion exercises load the hamstrings (Bourne 2017).', calves: 'The gastrocnemius helps bend the knee.', glute_max: 'Holds the hip of the working leg still.', glute_med: 'The stance-side glute keeps the pelvis level.', core: 'Keeps the trunk still.', forearm_flexors: 'Hold the tower for support.' },
  breathing: ['Breathe out as the heel curls up, breathe in as the leg straightens.', 'About 1.2 s up, short hold, 2 s down'],
  rx: ['2-3 per leg', '12-15', '1.2-0.5-2-0.5 (curl-hold-lower-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Leg long, hands on the tower', 0.5, 'Strap the right ankle to a low pulley in front. Hold the tower with both hands, lean forward a little and stand on the left leg, the right leg long under the hip.'],
    ['curl', 'Curl the heel up', 1.2, 'Breathe out and curl the right heel up toward the buttock; keep the thigh still.'],
    ['hold', 'Heel high', 0.5, 'Squeeze the back of the thigh.'],
    ['lower', 'Lower slowly', 2.0, 'Straighten the knee slowly against the cable.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch legs after the set.'],
  ],
  mistakes: [['Swinging the thigh forward', 'Keep the knee pointing at the floor; only the shin moves.'], ['Arching the low back', 'Brace the abs; keep the lean small.'], ['Hips twisting open', 'Keep the pelvis square to the tower.'], ['Dropping the leg fast', 'Take about 2 s to straighten.']],
  kin: [['Knee flexion', 'From nearly straight to about 110-120 degrees (clinical opinion; Bourne 2017 for knee-flexion loading)', ['bourne2017']], ['Hip', 'Thigh about vertical, held still (clinical opinion)'], ['Trunk', 'Leaning forward about 20 degrees, hands on the tower (clinical opinion)'], ['Cable', 'Low pulley in front, strap at the ankle (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['bourne2017'],
  safety: { cautions: ['Cramping in the back of the thigh: stop and stretch, lighten the stack.'], modify: ['Smaller range near the top.'], regressions: ['Lying band leg curl.', 'Lighter stack.'], progressions: ['Longer hold at the top.', 'Slower lower (3 s).'] },
  planted: ['leg_l'], measure: ['kneeFlexion', 0, 0], camera: 'side', cameraOver: { side: { yaw: -8, pitch: 6, label: 'Side' } },
});

const TOE = 4, HALF = 9, LEAN = 20, HIPF = 26;
const contacts = [H.legC('l', { rot: H.footQ(0, TOE) })];
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const FOOT_L = [0, L.ANKLE_H, -HALF];
const TOWER_X = 64, PULLEY = [TOWER_X - 9, 12, 10];
function body(f) {
  const p = clone(st);
  p.root.pos = [-4, 90, -2.5]; p.root.rot = { pitch: -LEAN };
  Object.assign(p.ch, { spine_l5: X.zero(), spine_t12: X.zero(), spine_t6: { rot: 0, flex: 4, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: -8 }; p.ch.head_c1 = { rot: 0, flex: -6 }; p.ch.sc_r = { protract: 6, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.hip_r = { flex: HIPF, abd: 2, rot: 0 }; p.ch.knee_r = { flex: r1(14 + 104 * f) }; p.ch.ankle_r = { dorsi: 22 };
  p.ik = { leg_l: { target: FOOT_L.slice(), weight: 1 } };
  let a = 70, b = 100;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, contacts), 'l') > 6) a = y; else b = y; }
  p.root.pos[1] = r1((a + b) / 2);
  return H.fitLeg(p, 'l', contacts[0], FOOT_L, { rot: -TOE });
}
const HAND_Y = 112;
const { keys, worst } = X.keys({
  N: 8, base: (f, k) => body(k), contacts, gR: { plane: 85, elev: 70, axial: 0, pron: 0, flex: 30 }, gL: { plane: 85, elev: 70, axial: 0, pron: 0, flex: 30 },
  r: () => ({ grip: [TOWER_X - 9, HAND_Y, 5], palm: [1, 0, 0], axis: [0, 1, 0], wPalm: 2 }),
  l: () => ({ grip: [TOWER_X - 9, HAND_Y, -5], palm: [1, 0, 0], axis: [0, 1, 0], wPalm: 2 }),
});
const Wm = L.fk(keys[4], contacts), an = Wm.ankle_r.p, dir = V.norm(V.sub(PULLEY, an));
const ring = V.sub(GA.toFrame(Wm, 'ankle_r', V.add(an, dir)), GA.toFrame(Wm, 'ankle_r', an));
const strap = GA.ankleStrap(PULLEY, { side: 'r', id: 'strap', ring });
const props = [EQ_tower()];
function EQ_tower() { return K.tower(PULLEY, [9, -10]); }
props.push(strap);
let footMin = 1e9;
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
if (footMin < 1) X.fail(ID, `strapped foot touches the floor ${footMin}`);
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[8], contacts);
K.fill(ex, {
  'Knee flexion': [X.deg(H.kneeOf(Wa, 'r')), X.deg(H.kneeOf(Wb, 'r'))], Hip: [`Thigh ${X.deg(V.angle(V.sub(Wa.knee_r.p, Wa.hip_r.p), [0, -1, 0]))} from vertical`, 'Unchanged'],
  Trunk: [`${X.deg(X.trunkFwd(Wa))} forward lean, hands on the tower at ${HAND_Y} cm`, 'Unchanged'], Cable: [`Low pulley ${PULLEY[1]} cm high in front`, `Clear of the body by at least ${rep.lines.strap.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst, 'footMin', r1(footMin));
