// Machine T bar Scapular Retraction Shrug (chest supported):
// face down on the chest-supported T-bar row machine (set-up of author-lever-lying-t-bar-row.js via
// b7-01 proneRow: chest on the 40 degree pad, chin over its top edge, balls of the feet planted), neutral handles, arms
// hanging straight. Only the shoulder blades move: from spread forward (protracted) they squeeze together (retracted) and
// a little down, lifting the lever a few centimetres with the elbows staying straight, then spread again. The arms are
// re-solved per key so the hands stay on the lever arc (pivot fitted through the hang and the squeezed hand positions).
// Bilateral. Family b7-01 proneRow (machine and body) with own scapula keys; meta from the lying T-bar row (metaFrom).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const EQ = require('./families/equip');
const B7 = require('./families/b7-01');
const ID = 'lever-t-bar-scapular-retraction-shrug-chest-supported';
const meta = B7.metaFrom({
  id: ID, name: 'Machine T bar Scapular Retraction Shrug (chest supported)', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Chest-supported scapular retraction', 'T-bar scap retraction (chest supported)', 'Prone lever scapular squeeze'],
  cues: ['Lie face down on the incline pad with the chest supported and the balls of the feet planted; take the handles, arms hanging straight and the shoulder blades spread.',
    'Breathe out and squeeze the shoulder blades together and slightly down; the elbows stay straight and the lever rises a little.',
    'Hold the squeeze for a moment with the chest on the pad.',
    'Breathe in and let the shoulder blades spread forward again under control.',
    'Let the lever settle with the arms long, then squeeze again.'],
  phaseLabels: ['Arms hanging, blades spread', 'Squeeze the blades', 'Hold', 'Spread', 'Reset'],
  mistakes: [['Bending the elbows (turning it into a row)', 'Keep the arms straight; only the shoulder blades move.'], ['Shrugging up toward the ears', 'Squeeze back and slightly down.'], ['Chest lifting off the pad', 'Keep the chest on the pad.'], ['Tiny, rushed reps', 'Move the shoulder blades through their whole range and pause.']],
  set: {
    'exercise.bodyPart': 'Back (rhomboids, middle trapezius)', 'exercise.secondaryBodyParts': ['Shoulders (posterior deltoid)'],
    'exercise.difficulty': 'Beginner', 'exercise.mechanics': 'Isolation (shoulder girdle)',
    'exercise.equipment': ['Chest-supported T-bar row machine (incline chest pad, plate-loaded lever with handles)', 'Weight plates'],
    'exercise.muscles': { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['upper_traps_r', 'upper_traps_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'triceps_r', 'triceps_l', 'lats_r', 'lats_l'], lengthened: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'] },
    'exercise.muscleNotes': { rhomboids_midtrap_r: 'Prime movers: draw the shoulder blade toward the spine; retraction exercises drive the middle trapezius and rhomboids (Oyama 2010 for retraction drills; Lehman 2004 for row muscle activity).', rhomboids_midtrap_l: 'Prime movers: draw the shoulder blade toward the spine; retraction exercises drive the middle trapezius and rhomboids (Lehman 2004 for row muscle activity).', upper_traps_r: 'Help retract; keep them from shrugging the shoulder up.', upper_traps_l: 'Help retract; keep them from shrugging the shoulder up.', post_deltoid_r: 'Holds the arm in line as the shoulder moves back.', post_deltoid_l: 'Holds the arm in line as the shoulder moves back.', forearm_flexors_r: 'Grip the handles.', forearm_flexors_l: 'Grip the handles.', triceps_r: 'Keep the elbow straight.', triceps_l: 'Keep the elbow straight.', lats_r: 'Steady the shoulder and help draw the blade down.', lats_l: 'Steady the shoulder and help draw the blade down.' },
    'exercise.safety.progressions': ['Pause 2 s in the squeeze.', 'Progress to the chest-supported T-bar row.'],
    'exercise.safety.regressions': ['Lighter plates.', 'Prone scapular squeeze without load.'],
  },
  kin: [
    ['Shoulder blades', 'From protracted (spread) to retracted and slightly depressed (clinical opinion)'],
    ['Elbow flexion', 'Arms stay straight; the hands move only with the shoulder blades (clinical opinion)'],
    ['Grip', 'Neutral handles about shoulder width (clinical opinion)'],
    ['Lever', 'The handles rise a few centimetres along the lever arc (machine design)'],
    ['Trunk', 'Chest supported on the pad: little spinal load (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1 s squeeze, 1 s hold, 1.5-2 s release (clinical opinion)'],
  ],
});
// machine and body: proneRow with a short arc (re-fitted below); its hanging key gives the arm
const RR = B7.proneRow(meta, { ANG: 40, handles: 'neutral', GZ: 3, NK: 10, drop: +(process.env.DROP ?? 55) });
const contacts = RR.st.contacts, body = RR.base;
const hang = clone(RR.poses.top);
const SC0 = { protract: 10, elevate: 1 }, SC1 = { protract: -16, elevate: -4 };
const withSc = (p, k) => { const q = clone(p); q.ch.sc_r = { protract: r1(SC0.protract + (SC1.protract - SC0.protract) * k), elevate: r1(SC0.elevate + (SC1.elevate - SC0.elevate) * k) }; q.ch.sc_l = clone(q.ch.sc_r); return q; };
const Sh = (k) => L.fk(withSc(hang, k), contacts).shoulder_r.p;
const g1 = EQ.gripPoint(L.fk(withSc(hang, 0), contacts), 'r').p, g0 = V.add(g1, V.sub(Sh(1), Sh(0))); // the arm keeps its hang: the hand moves with the shoulder
// lever: same type and params as proneRow, pivot through the squeezed (g0) and hanging (g1) hand points
const P0 = { arms: 'split', endRot: [-90, 70, 0], endSize: [12, 1.6], pads: [], seat: null, back: null, load: 'plates', plateAt: 0.6 };
const M0 = GL.machine('seated_row', P0), pv = GL.pivotThrough(M0, g0, g1, 110, 1);
const M1 = GL.machine('seated_row', { ...P0, pivot: pv.pivot, end: pv.end, range: [-179, 179] });
const A1 = r1(GL.G.leverAngle(M1.P, M1.arms[0], M1.toLocal(g1)));
const M = GL.machine('seated_row', { ...P0, pivot: pv.pivot, end: pv.end, range: G3.rangeOf(0, A1, 3) });
// keys: f = 0 squeezed (on the arc at 0) .. 1 hanging (A1); each arm re-solved onto the arc, elbow kept straight
const N = 6, path = [];
let g = C.guessOf(hang);
for (let i = 0; i <= N; i++) {
  const f = i / N, p0 = withSc(hang, 1 - f), tgt = GL.endAt(M, M.arms[0], A1 * f);
  const W = L.fk(p0, contacts), E = V.add(W.shoulder_r.p, V.scale(V.norm(V.sub(L.fk(hang, contacts).elbow_r.p, L.fk(hang, contacts).shoulder_r.p)), L.UA));
  const q = C.armR(p0, contacts, { grip: tgt, wGrip: 4, palm: [0, 0, -1], wPalm: 1, elbow: E, wElbow: 0.5, guess: g, axialRef: g.axial, wAxial: 0.01 });
  g = C.guessOf(q); path.push({ f, pose: C.mirrorArm(CH.strip(q)) });
}
const T = CH.phaseT(meta), { poses, keyframes } = CH.repKeys(path, T, null);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [RR.bench.prop, M.prop, ...GL.handProps(['r', 'l'])];
const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], partSkip: {} });
G3.gateArms(ID, rep, { maxOffArc: 0.8 });
C.limits(ex.poses);
const set = H.setKin(ex), Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), d = G3.deg;
set('Shoulder blades', 'setup', `Protracted (${SC0.protract}° forward)`); set('Shoulder blades', 'peak', `Retracted ${Math.abs(SC1.protract)}° and depressed ${Math.abs(SC1.elevate)}°`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arms straight)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (unchanged)`);
set('Grip', 'setup', 'Neutral handles'); set('Grip', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high`); set('Lever', 'peak', `Handles rise ${r1(V.len(V.sub(g0, g1)))} cm (${Math.abs(A1)}° of lever swing)`);
set('Trunk', 'setup', 'Chest on the 40° pad, feet planted'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the arms hanging'); set('Tempo', 'peak', `${r1(T.r - T.p)} s squeeze, ${r1(T.p - T.b)} s hold, ${r1(T.b - T.h)} s release`);
G3.fillDash(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rise ${V.len(V.sub(g0, g1)).toFixed(1)} A1 ${A1} ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms })}`);
