// Cable Tuck Reverse Crunch: lying face up on a mat with the
// feet toward a cable tower, hands flat beside the hips (planted arm contacts), an ankle strap on each ankle clipped to
// one low pulley past the feet. From the legs long with the heels hovering, both knees tuck in toward the chest and, at
// the end, the pelvis curls up off the mat (posterior tilt: the root pitches while the lumbar and lower thoracic spine
// flex, so the upper back stays down), then the hips lower and the legs push back out long under control. Distinct from
// the cable lying hip flexion (reverse squat), where the pelvis stays still. Bilateral. Built on the supine base and leg
// path of build/families/b7-05.js lyingHipFlex; family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const S16 = require('./families/b6-16');
const CA = require('./families/core-a');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-tuck-reverse-crunch';
const meta = P.meta({
  id: ID, aliases: ['Cable reverse crunch (ankle straps)', 'Lying cable knee tuck with hip curl', 'Ankle-strap cable reverse crunch'],
  bodyPart: 'Waist', secondary: ['Hip flexors', 'Obliques'], equipment: ['Cable machine (low pulley)', 'Ankle straps (two)', 'Mat'],
  mechanics: 'Compound (trunk flexion with hip flexion)', plane: 'Sagittal', difficulty: 'Intermediate',
  muscles: { target: ['core'], synergist: ['hip_flexors*', 'obliques*'], stabilizer: ['quads*', 'triceps*', 'lats*'] },
  notes: { core: 'Main mover: the rectus abdominis curls the pelvis toward the ribs at the end of the tuck; reverse crunches load the lower abdominal wall (Escamilla 2006).', hip_flexors: 'Draw the knees in against the cable.', obliques: 'Assist the curl and steady the pelvis.', quads: 'Hold the knee angle as the legs push out.', triceps: 'Press the hands into the mat for balance.', lats: 'Press the arms down to anchor the upper body.' },
  breathing: ['Breathe out as you tuck and curl, breathe in as the legs go long.', 'About 1.4 s in, short hold, about 2 s out'],
  rx: ['2-3', '10-15', '1.4-0.5-2-0.5 (in-hold-out-pause, seconds)', '2-3 times a week', 'Add reps, then a plate on the stack'],
  phases: [
    ['setup', 'Legs long', 0.6, 'Lie on your back, feet toward the tower, both ankles strapped to the low pulley, hands flat beside the hips; heels hover just off the mat.'],
    ['tuck', 'Tuck and curl', 1.4, 'Breathe out, draw both knees toward the chest and finish by curling the hips up off the mat.'],
    ['hold', 'Hold', 0.5, 'Hold the curl with the low back rounded and the upper back on the mat.'],
    ['out', 'Lower and extend', 2.0, 'Lower the hips first, then push both legs back out long against the cable.'],
    ['reset', 'Pause', 0.5, 'Heels hover just over the mat; repeat.'],
  ],
  mistakes: [['Swinging the legs to throw the hips up', 'Tuck slowly and curl with the abdominals.'], ['Arching the low back as the legs go out', 'Keep the low back pressed down; shorten the reach.'], ['Pushing hard through the hands', 'Use the hands only for balance.']],
  kin: [['Hip flexion', 'From about 10 degrees (legs long) to about 110-120 degrees (knees at the chest) (clinical opinion)'], ['Pelvic curl', 'Pelvis curls up a few centimetres off the mat at the end; reverse crunches emphasise the lower abdominal wall (Escamilla 2006)', ['escamilla2006']], ['Knee flexion', 'From nearly straight to about 110 degrees (clinical opinion)'], ['Cable line', 'Low pulley past the feet (clinical opinion)'], ['Tempo', 'About 1.4 s in and 2 s out (clinical opinion)']],
  sources: ['escamilla2006', 'axler1997'],
  safety: { cautions: ['Low-back pain: skip the hip curl and keep it a knee tuck.', 'Neck strain: keep the head relaxed on the mat.'], modify: ['Body-weight reverse crunch without the cable.'], regressions: ['Lighter stack.', 'Cable lying knee tuck without the curl.'], progressions: ['Pause 2 s in the curl.', 'Slower 3 s return.'] },
  measure: ['hipFlexion', 100, 130], planted: ['arm_r', 'arm_l'], camera: 'side', cameraOver: { side: { yaw: 10, pitch: 10, label: 'Side' } },
});

const sp = S16.supine(), base = sp.base, contacts = sp.HC;
const rest = CA.setLeg(base, 'r', { heel: 4, knee: 4, dorsi: 0, abd: 2 });
const h0 = rest.ch.hip_r.flex, HIP1 = 102, KNEE1 = 112, PITCH0 = base.root.rot.pitch, Y0 = base.root.pos[1];
const backLow = (W) => Math.min(H.bottomOf(W, 'chest'), H.bottomOf(W, 'abdomen'));
const back0 = backLow(L.fk(base, contacts));
const curlOf = (f) => (f < 0.6 ? 0 : (f - 0.6) / 0.4);
const poseAt = (f) => {
  const q = clone(base), c = curlOf(f), k = 4 + (KNEE1 - 4) * Math.min(1, f * 1.15), h = h0 + (HIP1 - h0) * Math.min(1, f / 0.75);
  for (const s of ['r', 'l']) { q.ch[`hip_${s}`] = { flex: r1(h + 8 * c), abd: r1(2 + 3 * f), rot: 0 }; q.ch[`knee_${s}`] = { flex: r1(k) }; q.ch[`ankle_${s}`] = { dorsi: 0 }; }
  // pelvic curl: the root pitches up (hips roll toward the chest) while the lower spine flexes to keep the back down
  q.root.rot = { pitch: r1(PITCH0 + 22 * c) };
  q.ch.spine_l5 = { rot: 0, flex: r1(16 * c), latFlex: 0 }; q.ch.spine_t12 = { rot: 0, flex: r1(6 * c), latFlex: 0 };
  // lift the root until the back sits where it did (the pelvis rises off the mat)
  let a = Y0, b = Y0 + 25;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.root.pos = [base.root.pos[0], m, base.root.pos[2]]; if (backLow(L.fk(q, contacts)) < back0) a = m; else b = m; }
  q.root.pos[1] = r1(b);
  // heels never below the hover height
  const lift = (qq) => { const W = L.fk(qq, contacts); return Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'shank_l')); };
  if (lift(q) < 1.2) { let lo = q.ch.hip_r.flex, hi = lo + 30; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; q.ch.hip_r.flex = m; q.ch.hip_l.flex = m; if (lift(q) < 1.2) lo = m; else hi = m; } q.ch.hip_r.flex = r1(hi + 0.2); q.ch.hip_l.flex = q.ch.hip_r.flex; }
  return q;
};
const keys = K.seq(poseAt, 10);
const W0 = L.fk(keys[0], contacts), Wt = L.fk(keys[10], contacts);
const pulley = [r1(W0.ankle_r.p[0] + 70), 14, 0];
const strapR = GA.ankleStrap([pulley[0], pulley[1], 3], { side: 'r', ring: [1, 0, 0], id: 'strap_r', schemaAttachment: 'ankle_strap' });
const strapL = GA.ankleStrap([pulley[0], pulley[1], -3], { side: 'l', ring: [1, 0, 0], id: 'strap_l', schemaAttachment: 'ankle_strap' });
const ex = K.assemble(meta, contacts, keys, [{ id: 'mat', kind: 'mat', center: [15, 0, 0], size: [190, 0.6, 70] }, EQ.cableTower(pulley, { offset: [12, 0], id: 'tower' }), strapR, strapL]);
const rep = K.check(ID, ex, { minLine: 0.5, planted: ['arm_r', 'arm_l'] });
const lift = H.bottomOf(Wt, 'buttock_r') - H.bottomOf(W0, 'buttock_r');
K.fill(ex, {
  'Hip flexion': [`${P.deg(keys[0].ch.hip_r.flex)} (heels hovering)`, P.deg(keys[10].ch.hip_r.flex)], 'Pelvic curl': ['Pelvis on the mat', `Buttocks ${lift.toFixed(1)} cm off the mat, upper back down`],
  'Knee flexion': [P.deg(H.kneeOf(W0, 'r')), P.deg(H.kneeOf(Wt, 'r'))], 'Cable line': [`Pulley ${pulley[1]} cm high, ${Math.round(pulley[0] - W0.ankle_r.p[0])} cm past the ankles`, `Clear of the body by at least ${Math.min(rep.lines.strap_r.d, rep.lines.strap_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Tuck Reverse Crunch', ex, rep), '\n  lift', lift.toFixed(1));
