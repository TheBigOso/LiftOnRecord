// Cable 45 degrees Single Arm Reverse Grip Reverse Fly:
// standing with the cable tower 45 degrees to the front-left, the pulley at shoulder height, feet hip width (planted leg
// contacts), knees soft, left hand on the hip. The right hand holds a D-handle with a reverse (underhand, palm up) grip,
// reaching across the body toward the pulley. With the elbow soft and fixed, the arm sweeps out and back at shoulder
// height (horizontal abduction) until it is in line with the shoulders, then returns slowly across the body.
// Authored right (the player mirrors it). Family build/families/b7-06.js.
const L = require('./lib');
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-45-degrees-single-arm-reverse-grip-reverse-fly';
const meta = K.writeMeta({
  id: ID, name: 'Cable 45 degrees Single Arm Reverse Grip Reverse Fly', url: '',
  aliases: ['Single-arm underhand cable reverse fly', 'Cable rear delt fly, supinated, 45 degree set-up', 'One-arm reverse-grip cable rear delt fly'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Transverse', uni: true,
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['upper_traps*', 'obliques*', 'core', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction of the arm against the cable.', rhomboids_midtrap: 'Draw the shoulder blade back as the arm finishes behind the body.', infraspinatus: 'Works harder with the arm turned out (underhand grip) and helps the posterior deltoid.', lat_deltoid: 'Assists, mostly near the end of the sweep.', upper_traps: 'Holds the shoulder blade; keep the shoulder down.', obliques: 'Resist the cable turning the trunk toward the stack.', core: 'Keeps the trunk still.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you sweep the arm open, breathe in as you return.', 'About 1.5 s out, short pause, 2 s back'],
  rx: ['2-4 per arm', '12-20', '1.5-0.5-2-0.5 (out-hold-back-pause, seconds)', '2-3 times a week', 'Add reps, then load; a longer hold at the end'],
  phases: [
    ['setup', 'Reach across to the pulley', 0.5, 'Stand with the tower 45 degrees to your front-left, pulley at shoulder height. Hold the handle underhand in the right hand, arm reaching across toward the pulley; left hand on the hip.'],
    ['open', 'Sweep the arm open', 1.5, 'Breathe out and sweep the arm out and back at shoulder height, elbow soft and fixed, palm up.'],
    ['hold', 'Arm in line with the shoulders', 0.5, 'Pause with the arm in line with the shoulders; squeeze the back of the shoulder without arching.'],
    ['return', 'Return across the body', 2.0, 'Return slowly across the body toward the pulley, keeping the shoulder down.'],
    ['reset', 'Pause, cable taut', 0.5, 'Brief pause with tension on the cable, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Turning the trunk to swing the arm open', 'Keep the hips and chest facing forward; lighten the stack.'], ['Bending the elbow to row the handle', 'Keep the same soft elbow from start to finish.'], ['Shrugging as the arm opens', 'Keep the shoulder blade down and the neck long.'], ['Sweeping far behind the body', 'Stop with the arm in line with the shoulders.']],
  kin: [['Horizontal abduction', 'From across the body to about the frontal plane (clinical opinion); posterior deltoid activity depends on hand position (Schoenfeld 2013)', ['schoenfeld2013']], ['Shoulder elevation', 'Arm at about shoulder height throughout (clinical opinion)'], ['Elbow flexion', 'Soft, about 10-20 degrees, fixed (clinical opinion)'], ['Grip', 'Underhand (palm up): the shoulder is turned out (clinical opinion)'], ['Cable', 'Pulley at shoulder height, 45 degrees to the front-left (clinical opinion)'], ['Tempo', 'Controlled, slower on the way back (clinical opinion)']],
  sources: ['schoenfeld2013', 'campos2020'],
  safety: { cautions: ['Front-of-shoulder pain with the arm turned out: switch to a neutral grip.'], modify: ['Shorter range, stopping before the arm reaches the frontal plane.'], regressions: ['Lighter stack.', 'Band reverse fly.'], progressions: ['2 s hold at the end.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 30, pitch: 16, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const S = L.fk(base, st.contacts).shoulder_r.p;
const ANCHOR = [L.r1(S[0] + 120), L.r1(S[1]), L.r1(S[2] - 125)]; // 45 degrees front-left, shoulder height
const A = { plane: 125, elev: 88, axial: -75, flex: 14, pron: 0, sc: [10, 0] }, B = { plane: -6, elev: 88, axial: -75, flex: 14, pron: 0, sc: [-12, 2] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.lerp(A, B, f)), 6);
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [10, -10]), K.handle(ANCHOR)]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[6], st.contacts);
const hab = (W) => { const u = L.V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / L.R.DEG; };
K.fill(ex, {
  'Horizontal abduction': [`Upper arm ${K.deg(hab(Wb))} in front of the frontal plane (across the body)`, `${K.deg(Math.abs(hab(Wt)))} ${hab(Wt) < 0 ? 'behind' : 'in front of'} the frontal plane`],
  'Shoulder elevation': [K.deg(K.humElev(Wb)), K.deg(K.humElev(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Grip: ['Underhand, palm up', 'Unchanged'], Cable: [`Pulley ${ANCHOR[1]} cm high, front-left at 45 degrees`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable 45 degrees Single Arm Reverse Grip Reverse Fly', ex, rep));
