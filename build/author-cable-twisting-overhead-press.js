// Cable Twisting Overhead Press: standing tall with a low
// pulley about a metre out to the right and a little behind, feet hip width (planted leg contacts), knees soft, left hand
// on the hip. The right hand holds a D-handle at the front of the right shoulder, palm turned half in, the trunk turned
// about 25 degrees toward the pulley (spine rotation; pelvis and feet still). The hand presses up while the trunk turns
// back through square to about 25 degrees the other way, so the arm finishes long overhead, reaching slightly across;
// then it lowers and turns back under control. Authored right (the player mirrors it). Family build/families/b8-08.js on
// b7-06.js (set-up of author-cable-single-arm-military-press.js with the twist added).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const S2 = require('./families/b4-shoulders2');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-twisting-overhead-press';
const meta = P.meta({
  id: ID, aliases: ['Cable rotational shoulder press', 'Single-arm cable press with rotation', 'Cable twist-and-press'],
  bodyPart: 'Shoulders', secondary: ['Obliques', 'Triceps', 'Upper trapezius'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  mechanics: 'Compound (push with trunk rotation)', plane: 'Multiplanar', uni: true, difficulty: 'Intermediate',
  muscles: { target: ['ant_deltoid_r', 'lat_deltoid_r'], synergist: ['triceps_r', 'upper_traps_r', 'serratus_r', 'obliques*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*', 'forearm_flexors_r', 'infraspinatus_r'] },
  notes: { ant_deltoid: 'Main mover of the press (Campos 2020).', lat_deltoid: 'Helps raise the arm overhead.', triceps: 'Straightens the elbow to finish.', upper_traps: 'Rotates the shoulder blade up as the arm goes overhead.', serratus: 'Rotates the shoulder blade up and around.', obliques: 'Turn the trunk away from the pulley and control the turn back (McGill 1998 on trunk rotators).', core: 'Braces the trunk through the turn.', spinal_extensors: 'Keep the trunk tall while it turns.', glute_med: 'Keeps the pelvis level and still.', forearm_flexors: 'Grip the handle.', infraspinatus: 'Rotator cuff: centres the shoulder overhead.' },
  breathing: ['Breathe out as you press and turn, breathe in as you lower and turn back.', 'About 1.5 s up, short pause, about 2 s down'],
  rx: ['2-3 per side', '8-12', '1.5-0.3-2-0.5 (press-pause-lower-pause, seconds)', '1-2 times a week', 'Add reps, then load; keep the turn smooth'],
  phases: [
    ['setup', 'Handle at the shoulder, turned to the pulley', 0.5, 'Stand with a low pulley out to your right and a little behind, feet hip width, left hand on the hip. Hold the handle at the front of the right shoulder and turn the chest toward the pulley.'],
    ['press', 'Press and turn', 1.5, 'Breathe out and press the handle up as the chest turns away from the pulley, finishing with the arm long overhead.'],
    ['top', 'Arm overhead', 0.3, 'Brief pause, ribs down, hips still and facing forward.'],
    ['lower', 'Lower and turn back', 2.0, 'Lower the handle to the shoulder as the chest turns back toward the pulley.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then press again; switch sides after the set.'],
  ],
  mistakes: [['Turning from the hips and feet', 'Keep the pelvis and feet still; turn the chest.'], ['Leaning away from the pulley', 'Stay tall; the trunk turns, it does not tip.'], ['Arching the low back overhead', 'Ribs down and glutes braced.']],
  kin: [['Shoulder elevation', 'From about 70-90 degrees at the shoulder to about 160-170 degrees overhead (clinical opinion)'], ['Elbow flexion', 'From about 100 degrees to nearly straight (clinical opinion)'], ['Trunk rotation', 'About 25 degrees toward the pulley to about 25 degrees away, pelvis still; the obliques drive and brake the turn (McGill 1998)', ['mcgill1998']], ['Cable', 'Low pulley out to the side and a little behind (clinical opinion)'], ['Tempo', 'About 1.5 s up and 2 s down (clinical opinion)']],
  sources: ['campos2020', 'mcgill1998'],
  safety: { cautions: ['Low-back pain with loaded twisting: shorten the turn and keep it in the upper back (clinical opinion).', 'Shoulder pain overhead: stop short of full lockout.'], modify: ['Half-kneel to keep the pelvis still.'], regressions: ['Lighter stack.', 'Cable single-arm press without the twist.'], progressions: ['Slower 3 s lowering.', 'Split stance with the opposite foot forward.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 35, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const ROT0 = 26, ROT1 = -26;
const trunkAt = (f, k) => {
  const p = clone(base), r = ROT0 + (ROT1 - ROT0) * k;
  p.ch.spine_l5 = { rot: r1(r * 0.12), flex: 0, latFlex: 0 }; p.ch.spine_t12 = { rot: r1(r * 0.44), flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: r1(r * 0.44), flex: 0, latFlex: 0 };
  p.ch.neck_c7 = { rot: r1(-r * 0.4), flex: 0 };
  p.ch.sc_r = { protract: r1(6 - 6 * k), elevate: r1(12 * k) };
  return p;
};
const frame = (W) => { const lat = V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)), up = [0, 1, 0], fwd = V.norm([lat[2], 0, -lat[0]]); return { lat, up, fwd }; };
const OFF0 = [16, 12, 10], OFF1 = [6, 58, -6];
const ANCHOR = [-15, 10, 110];
const E0off = [14, -14, 8];
const { keys, err } = K.solveKeys({
  base, contacts: st.contacts, trunkAt, N: 12, mirror: false, guess: { plane: 50, elev: 35, axial: -80, pron: 90, flex: 125 },
  gripAt: (f, k, W) => { const fr = frame(W), o = K.lerp(OFF0, OFF1, k), S = W.shoulder_r.p; return V.add(S, V.add(V.scale(fr.fwd, o[0] + 4 * Math.sin(Math.PI * k)), V.add(V.scale(fr.up, o[1]), V.scale(fr.lat, o[2])))); },
  palmAt: (f, k, W) => { const fr = frame(W); return V.norm(V.add(V.scale(fr.fwd, 0.6), V.scale(fr.lat, -1))); }, wPalm: 1.5,
  elbowAt: (f, k, W) => { if (k > 0.25) return null; const fr = frame(W), S = W.shoulder_r.p; return V.add(S, V.add(V.scale(fr.fwd, E0off[0]), V.add(V.scale(fr.up, E0off[1]), V.scale(fr.lat, E0off[2])))); }, wElbowAt: () => 0.3,
});
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-8, 12]), K.handle(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const rotOf = (W) => { const l = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-l[0], l[2]) / L.R.DEG; };
K.fill(ex, {
  'Shoulder elevation': [P.deg(K.humElev(Wb)), P.deg(K.humElev(Wt))], 'Elbow flexion': [P.deg(K.elbowAng(Wb)), P.deg(K.elbowAng(Wt))],
  'Trunk rotation': [`Shoulders turned ${P.deg(Math.abs(rotOf(Wb)))} toward the pulley`, `${P.deg(Math.abs(rotOf(Wt)))} away from the pulley (pelvis still)`],
  Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Twisting Overhead Press', ex, rep), '\n  err', JSON.stringify(err).slice(0, 500), rotOf(Wb).toFixed(1), rotOf(Wt).toFixed(1));
if (process.env.DBG) keys.forEach((q, i) => { const W = L.fk(q, st.contacts); console.log(i, 'S', W.shoulder_r.p.map(r1), 'E', W.elbow_r.p.map(r1), 'G', require('./families/equip').gripPoint(W, 'r').p.map(r1)); });
