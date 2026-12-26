// Stick Standing Rear Delt Raise:
// standing tall, feet hip width (planted), knees soft, a light stick (dowel) held behind the body in both hands, hands
// about shoulder width, overhand (knuckles back, palms facing the body), arms long. Keeping the chest up and the elbows
// soft and fixed, lift the stick back and up away from the buttocks (shoulder extension: rear deltoids, with the lats
// and triceps long head), short squeeze of the shoulder blades, lower slowly. Bilateral. Built as
// author-stick-standing-front-raise.js: the stick centre travels on a circle about the shoulder line in the mid-sagittal
// plane, behind the body; both hands are solved onto it with B.twoGrip. Gear: held 'stick' (src/gear/b7-31-stick.js).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const M = require('./families/b8-26');
const meta = M.metaFrom('stick-standing-front-raise', {
  id: 'stick-standing-rear-delt-raise', name: 'Stick Standing Rear Delt Raise', url: '',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Stick lifts back' }],
  mechanics: 'Isolation (shoulder extension)', breathing: { pattern: 'Breathe out as the stick lifts back, breathe in as it lowers.', cadence: 'About 1.6 s up, short squeeze, about 2 s down' },
  rx: { reps: '12-15', progression: 'Add reps, then a pause at the top, then a light band', load: 'A light stick (warm-up, posture or technique work)' },
  aliases: ['Standing stick rear raise', 'Behind-the-back stick raise', 'Dowel shoulder extension raise'],
  bodyPart: 'Shoulders (rear deltoids)', secondary: ['Back (lats, rhomboids, mid trapezius)', 'Upper arms (triceps long head)'],
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l'], synergist: ['lats_r', 'lats_l', 'triceps_r', 'triceps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: {
    post_deltoid_r: 'Prime mover: extends the shoulder, lifting the stick back.', post_deltoid_l: 'Prime mover: extends the shoulder, lifting the stick back.',
    lats_r: 'Help draw the arm back (shoulder extension).', lats_l: 'Help draw the arm back (shoulder extension).',
    triceps_r: 'The long head helps extend the shoulder and keeps the elbow long.', triceps_l: 'The long head helps extend the shoulder and keeps the elbow long.',
    rhomboids_midtrap_r: 'Draw the shoulder blades together at the top.', rhomboids_midtrap_l: 'Draw the shoulder blades together at the top.',
    forearm_flexors_r: 'Grip the stick.', forearm_flexors_l: 'Grip the stick.', core: 'Stops the trunk tipping forward as the arms go back.',
    spinal_extensors_r: 'Hold the chest up.', spinal_extensors_l: 'Hold the chest up.', pec_r: 'Stretched across the front of the shoulder at the top.', pec_l: 'Stretched across the front of the shoulder at the top.',
    ant_deltoid_r: 'Lengthens as the arm goes back.', ant_deltoid_l: 'Lengthens as the arm goes back.',
  },
  labels: { setup: 'Stick behind the hips', raise: 'Lift back', top: 'Squeeze', lower: 'Lower slowly', reset: 'Pause' },
  cues: {
    setup: 'Stand tall, feet hip width, knees soft. Hold the stick behind the hips, hands shoulder width, knuckles facing back.',
    raise: 'Breathe out and lift the stick back and up away from the body with long arms; chest stays up.',
    top: 'Squeeze the shoulder blades together; shoulders down, no leaning forward.',
    lower: 'Lower the stick slowly back toward the buttocks.',
    reset: 'Brief pause without resting the stick on the body, then repeat.',
  },
  mistakes: [['Leaning forward to lift the stick higher', 'Keep the chest tall; the range is short.'], ['Shrugging', 'Shoulders down away from the ears.'], ['Bending the elbows', 'Arms long, elbows soft and fixed.'], ['Swinging', 'Lift for about 1.5 s and lower for 2 s.']],
  kin: { 'Shoulder flexion': ['Shoulder extension', 'From the arms by the sides to about 40-50 degrees of extension behind the body (clinical opinion)'] },
  safety: { modify: ['Front of the shoulder uncomfortable: lift only a few centimetres.'], regressions: ['No stick, arms only.', 'Smaller range.'], progressions: ['Light band held behind the back.', 'Pause at the top.'] },
});
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const E0 = -17, E1 = -46, N = 8, FLEX = 8;
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 88, elev: 90, axial: 0 }; ref.ch.elbow_r = { flex: FLEX }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; ref.ch.sc_r = { protract: 4, elevate: 4 };
const Wr = L.fk(ref, base.contacts), gR = B.EQ.gripPoint(Wr, 'r').p, S = Wr.shoulder_r.p;
const HW = 22, REACH = V.len(V.sub(gR, S)), RAD = Math.sqrt(REACH * REACH - (HW - S[2]) ** 2) - 1.5;
const stickAt = (e) => { const a = e * B.D2R; return [S[0] + RAD * Math.sin(a), S[1] - RAD * Math.cos(a), 0]; };
const poses = {}, err = {};
let prev = null;
B.fsOf(N).forEach((f, i) => {
  const e = E0 + (E1 - E0) * f, a = e * B.D2R, c = stickAt(e), palm = [Math.cos(a), Math.sin(a), 0];
  const p = clone(base.pose); p.ch.sc_r = { protract: r1(-3 - 9 * f), elevate: r1(-1 * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = B.twoGrip(p, { r: { g: V.add(c, [0, 0, HW]), axis: [0, 0, 1], palm }, l: { g: V.add(c, [0, 0, -HW]), axis: [0, 0, 1], palm } }, { guess: prev, seeds: [[90, 15, 0, 10, -90], [100, 25, 20, 10, -60], [80, 20, -20, 10, 90]], contacts: base.contacts });
  err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q;
});
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
const stick = B.stickProp({ length: 120 });
ex.props = [stick];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder extension': [`${B.deg(-E0)} behind the body (stick just off the buttocks)`, `${B.deg(-E1)} behind the body`],
  Grip: [`Overhand behind the back, ${r1(2 * HW)} cm between the grip points`, 'Unchanged'],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.6 s', '1.6 s up, 0.4 s squeeze, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => B.stickGeom(W, stick), log: { err, RAD: r1(RAD), HW } });
