// Cable Seated Horizontal Shrug: seated on a
// box at a low-row station, feet braced on the foot plate (planted leg contacts), knees bent, trunk upright. A close-grip
// V-handle (cable 'bar' 20 cm, neutral grip, grip points 16 cm apart) is held with the arms straight in front at about
// stomach height. Without bending the elbows or leaning, the shoulder blades glide from fully forward (protracted, the
// arms reaching) to fully back (retracted, squeezed together) and return: a scapular retraction "row" with straight arms.
// The grip follows the shoulders (each grip point keeps its offset from its shoulder), so the arms stay straight.
// Bilateral (right arm solved on grip targets, left mirrored). Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-seated-horizontal-shrug';
const meta = P.meta({
  id: ID, aliases: ['Seated cable scapular retraction', 'Straight-arm cable row shrug', 'Seated cable scap pull'],
  bodyPart: 'Back', secondary: ['Upper back (middle trapezius, rhomboids)', 'Serratus anterior (on the return)'], equipment: ['Cable machine (low pulley)', 'V-handle (close neutral grip)', 'Box seat and foot plate'],
  mechanics: 'Isolation (shoulder blades)', plane: 'Transverse',
  muscles: { target: ['rhomboids_midtrap*'], synergist: ['post_deltoid*', 'lats*', 'upper_traps*'], stabilizer: ['forearm_flexors*', 'triceps*', 'core', 'spinal_extensors*', 'serratus*'] },
  notes: { rhomboids_midtrap: 'Main movers: draw the shoulder blades back together (retraction); retraction work loads the middle trapezius well (Ekstrom 2003).', post_deltoid: 'Steadies the arms as the shoulder blades move.', lats: 'Assist the pull with the arms straight.', upper_traps: 'Help retract; keep them from shrugging up.', forearm_flexors: 'Grip the handle.', triceps: 'Keep the elbows straight.', core: 'Holds the trunk upright and still.', spinal_extensors: 'Keep the chest tall.', serratus: 'Controls the shoulder blades forward on the return.' },
  breathing: ['Breathe out as you squeeze back, breathe in as the shoulder blades reach forward.', 'About 1 s back, 1 s squeeze, about 1.5 s forward'],
  rx: ['2-3', '12-15', '1-1-1.5-0.5 (back-squeeze-forward-pause, seconds)', '2-3 times a week', 'Add reps and a longer squeeze, then load'],
  phases: [
    ['setup', 'Shoulders forward', 0.5, 'Sit tall at a low-row station, feet on the plate, knees bent. Hold the V-handle with straight arms in front at stomach height and let the shoulder blades reach forward.'],
    ['pull', 'Squeeze back', 1.0, 'Breathe out and pull the shoulder blades back together without bending the elbows or leaning back.'],
    ['squeeze', 'Hold', 1.0, 'Hold the squeeze with the shoulders down, away from the ears.'],
    ['return', 'Reach forward', 1.5, 'Let the shoulder blades glide forward under control, arms still straight.'],
    ['reset', 'Pause', 0.5, 'Short pause in the reach, then squeeze again.'],
  ],
  mistakes: [['Bending the elbows and turning it into a row', 'Keep the arms straight; only the shoulder blades move.'], ['Leaning back to move the handle', 'Keep the trunk upright and still.'], ['Shrugging up toward the ears', 'Squeeze back and down.']],
  kin: [['Shoulder blades', 'From protracted to retracted, a few centimetres each way (clinical opinion); retraction exercises load the middle trapezius (Ekstrom 2003)', ['ekstrom2003']], ['Elbow flexion', 'Arms straight throughout (clinical opinion)'], ['Trunk', 'Upright and still (clinical opinion)'], ['Handle travel', 'Short, about 10 cm (clinical opinion)'], ['Tempo', 'Slow, with a 1 s squeeze (clinical opinion)']],
  sources: ['ekstrom2003', 'fenwick2009'],
  safety: { cautions: ['Neck discomfort: keep the shoulders down and lighten the stack.'], modify: ['Stand facing a waist-high pulley if the seat is not available.'], regressions: ['Lighter stack.', 'Band pull-apart.'], progressions: ['2-3 s squeeze.', 'Follow with a full seated row.'] },
  measure: ['trunkFlexion', 0, 12], cameraOver: { threeQuarter: { yaw: 50, pitch: 22, label: '3/4' } },
});

const base = B.seatedBox({ toeUp: 90, dorsi: 28, knee: 25 });
const plate = base.plate, top = plate.size[1];
const ANCHOR = [r1(plate.center[0] + plate.size[0] / 2 + 6), r1(top + 5), 0];
const trunkAt = (f, k) => {
  const p = B.leanTo(base, 2);
  p.ch.sc_r = { protract: r1(16 - 32 * k), elevate: r1(1 - 4 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -1 }; p.ch.head_c1 = { rot: 0, flex: 0 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), S0 = W0.shoulder_r.p, HALF = K.VBAR.half;
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]), REACH = L.reach(6) + 6;
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2))), OFF = V.sub(G0, S0);
const { keys, err } = K.solveKeys({
  base: base.pose, contacts: base.contacts, trunkAt, N: 8, guess: { plane: 85, elev: 60, axial: -10, pron: 90, flex: 6 },
  gripAt: (f, k, W) => { const s = W.shoulder_r.p; return [s[0] + OFF[0], s[1] + OFF[1], HALF]; }, palmAt: () => [0, 0, -1], flexAt: () => 6, wPalm: 2,
});
const ex = K.assemble(meta, base.contacts, keys, [base.seat, plate, K.tower(ANCHOR, [12, 0]), K.vbar(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(K.VBAR.len)] });
const Ws = L.fk(keys[0], base.contacts), We = L.fk(keys[keys.length - 1], base.contacts);
const travel = V.len(V.sub(require('./families/equip').barAt(We).c, require('./families/equip').barAt(Ws).c));
K.fill(ex, {
  'Shoulder blades': ['Protracted (reaching forward)', 'Retracted (squeezed together)'], 'Elbow flexion': [P.deg(K.elbowAng(Ws)), P.deg(K.elbowAng(We))],
  Trunk: [K.leanText(Ws), 'Unchanged'], 'Handle travel': ['Start', `${travel.toFixed(1)} cm back`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Seated Horizontal Shrug', ex, rep), '\n  err', JSON.stringify(err).slice(0, 300));
