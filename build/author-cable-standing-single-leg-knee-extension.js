// Cable Standing Single Leg Knee Extension: an ankle strap
// (the gear-pack cuff, body-mounted on the right ankle) clipped to a low pulley behind the athlete. Standing tall on the
// left leg (planted contact), hands on the hips, the right thigh raised in front to about 60 degrees of hip flexion and
// held there; from the knee bent about 95 degrees the shin swings forward until the knee is straight, pauses, and bends
// back slowly against the cable pulling the ankle back. Authored on the right leg (the player mirrors it).
// Gear: GA.ankleStrap (src/gear/attach.js) and the tower; family build/families/b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const K = require('./families/b7-06');

const ID = 'cable-standing-single-leg-knee-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Single Leg Knee Extension', url: '',
  aliases: ['Standing cable leg extension', 'Single-leg cable knee extension with ankle strap', 'Standing cable quad extension'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors (isometric)', 'Hips (stance-side stability)'], equipment: ['Cable machine', 'Ankle strap'],
  difficulty: 'Intermediate', mechanics: 'Isolation (knee)', plane: 'Sagittal', uni: true,
  muscles: { target: ['quads*'], synergist: ['hip_flexors*'], stabilizer: ['glute_med*', 'core', 'calves*', 'adductors*'] },
  notes: { quads: 'Prime mover: straighten the knee against the cable pulling the ankle back; open-chain knee extension loads the quadriceps most near full extension (Escamilla 1998).', hip_flexors: 'Hold the thigh up in front.', glute_med: 'The stance-side glute keeps the pelvis level on one leg.', core: 'Keeps the trunk tall.', calves: 'Balance on the stance foot.', adductors: 'Steady the stance hip.' },
  breathing: ['Breathe out as you straighten the knee, breathe in as it bends back.', 'About 1.2 s out, short hold, 2 s back'],
  rx: ['2-3 per leg', '12-15', '1.2-0.5-2-0.5 (extend-hold-bend-pause, seconds)', '1-2 times a week', 'Add reps, then load; longer hold at the top'],
  phases: [
    ['setup', 'Thigh up, knee bent', 0.6, 'Strap the right ankle to a low pulley behind you. Stand tall on the left leg, hands on the hips, the right thigh raised in front with the knee bent.'],
    ['extend', 'Straighten the knee', 1.2, 'Breathe out and straighten the knee, swinging the shin forward; keep the thigh still.'],
    ['hold', 'Knee straight', 0.5, 'Squeeze the front of the thigh with the knee straight.'],
    ['bend', 'Bend back', 2.0, 'Bend the knee slowly as the cable pulls the ankle back.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch legs after the set.'],
  ],
  mistakes: [['Dropping the thigh as the knee straightens', 'Hold the thigh at the same height throughout.'], ['Leaning back to lift the leg', 'Stand tall over the stance foot.'], ['Snapping the knee straight', 'Extend smoothly and hold briefly.'], ['Hip of the stance side dropping', 'Keep the pelvis level; hold the tower if needed.']],
  kin: [['Knee flexion', 'From about 95 degrees to nearly straight; open-chain knee extension loads the quadriceps most near extension (Escamilla 1998)', ['escamilla1998']], ['Hip flexion', 'Thigh held at about 60 degrees of hip flexion (clinical opinion)'], ['Stance', 'Single leg, pelvis level (clinical opinion)'], ['Cable', 'Low pulley behind; the cable runs under the thigh to the ankle strap (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['escamilla1998'],
  safety: { cautions: ['Pain at the front of the knee: shorten the range near full extension.', 'Hold the tower for balance if the stance is unsteady.'], modify: ['Lower thigh position (less hip flexion).'], regressions: ['Seated cable leg extension.', 'Lighter stack.'], progressions: ['Longer hold at the top.', 'Slower return (3 s).'] },
  planted: ['leg_l'], measure: ['kneeFlexion', 85, 105], cameraOver: { threeQuarter: { yaw: 60, pitch: 10, label: '3/4' } },
});

const TOE = 4, HALF = 9, HIPF = 60;
const contacts = [H.legC('l', { rot: H.footQ(0, TOE) })];
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const FOOT_L = [0, L.ANKLE_H, -HALF];
const PULLEY = [-60, 14, 12];
function poseAt(f) {
  const p = clone(st);
  p.root.pos = [0, 90, -2.5]; p.root.rot = { pitch: -2 };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: 0 };
  p.ch.hip_r = { flex: HIPF, abd: 2, rot: 0 }; p.ch.knee_r = { flex: r1(95 + (4 - 95) * f) }; p.ch.ankle_r = { dorsi: 0 };
  p.ik = { leg_l: { target: FOOT_L.slice(), weight: 1 } };
  let a = 70, b = 100;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, contacts), 'l') > 5) a = y; else b = y; }
  p.root.pos[1] = r1((a + b) / 2);
  Object.assign(p.ch, H.handsOnHips(p).ch);
  return H.fitLeg(p, 'l', contacts[0], FOOT_L, { rot: -TOE });
}
const keys = K.seq(poseAt, 6);
const Wm = L.fk(keys[3], contacts), an = Wm.ankle_r.p, dir = V.norm(V.sub(PULLEY, an));
const ring = V.sub(GA.toFrame(Wm, 'ankle_r', V.add(an, dir)), GA.toFrame(Wm, 'ankle_r', an));
const strap = GA.ankleStrap(PULLEY, { side: 'r', id: 'strap', ring });
const ex = K.assemble(meta, contacts, keys, [K.tower(PULLEY, [-8, 12]), strap]);
let footMin = 1e9;
const rep = K.check(ID, ex, { minLine: 1, probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
if (footMin < 1) { console.error(`FAIL ${ID}: strapped foot touches the floor ${footMin}`); process.exitCode = 1; }
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[6], contacts);
K.fill(ex, {
  'Knee flexion': [`≈${Math.round(H.kneeOf(Wb, 'r'))}°`, `≈${Math.round(H.kneeOf(Wt, 'r'))}°`], 'Hip flexion': [`≈${HIPF}° (joint channel)`, 'Unchanged'],
  Stance: ['Left leg, knee soft', 'Unchanged'], Cable: [`Low pulley ${-PULLEY[0]} cm behind, ${PULLEY[1]} cm high`, `Clear of the body by at least ${rep.lines.strap.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Single Leg Knee Extension', ex, rep), '\n  footMin', r1(footMin));
