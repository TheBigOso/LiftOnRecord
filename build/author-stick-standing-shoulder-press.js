// Stick Standing Shoulder Press: standing
// tall, feet hip width (planted), knees soft, a light stick (dowel) held in front of the shoulders (front rack) with an
// overhand grip a little wider than the shoulders, palms forward, elbows down and slightly in front. Press the stick
// straight up, the head easing back so the stick passes in front of the face, to straight arms overhead with the stick
// over the crown; lower it back to the front of the shoulders. Bilateral. The stick centre follows a path in the
// mid-sagittal plane (clear of the chin and nose); both hands are solved onto it with b7-31 twoGrip (grip points a
// constant width apart, handle axes along the stick, palms forward). Gear: held 'stick' (src/gear/b7-31-stick.js).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b8-28-meta').derive('stick-standing-front-raise', {
  id: 'stick-standing-shoulder-press', name: 'Stick Standing Shoulder Press', url: '',
  aliases: ['Dowel overhead press', 'PVC pipe shoulder press', 'Stick military press'],
  ex: { bodyPart: 'Shoulders (anterior and lateral deltoid)', secondaryBodyParts: ['Arms (triceps)', 'Upper trapezius', 'Serratus anterior'], mechanics: 'Compound (overhead press)', plane: 'Sagittal',
    muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['triceps_r', 'triceps_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
    breathing: { pattern: 'Breathe out as the stick goes up, breathe in as it comes down.', cadence: 'About 1.4 s up, short hold, about 1.8 s down' },
    prescription: { sets: '2-3', reps: '10-15', load: 'A light stick (warm-up or technique work); a barbell for strength', tempo: '1.4-0.4-1.8-0.4 (up-hold-down-pause, seconds)', frequency: '2-3 times a week', progression: 'Barbell or dumbbell overhead press' } },
  phases: [['Stick at the shoulders', 0.6, 'natural', 'Stand tall, feet hip width, knees soft. Hold the stick in front of the shoulders, hands a little wider than the shoulders, palms forward, elbows down.'],
    ['Press', 1.4, 'exhale', 'Press the stick straight up, easing the head back so it passes in front of the face.'],
    ['Overhead', 0.4, 'hold', 'Arms straight overhead, stick over the crown, ribs down, head back through the arms.'],
    ['Lower', 1.8, 'inhale', 'Lower the stick with control back to the front of the shoulders.'],
    ['Pause', 0.4, 'natural', 'Brief pause at the shoulders, then repeat.']],
  mistakes: [['Arching the low back to get the stick overhead', 'Ribs down, glutes lightly braced.'], ['Pressing the stick forward around the face', 'Press straight up; move the head back, not the stick forward.'], ['Shrugging hard', 'Let the shoulder blades rotate up but keep the neck long.']],
  kin: [['Shoulder flexion', 'From about 30-40 degrees in the front rack to about 160-180 degrees overhead (clinical opinion; overhead press EMG, Saeterbakken 2013)', ['saeterbakken2013']], ['Grip', 'Overhand, a little wider than the shoulders (clinical opinion)'], ['Elbow flexion', 'From about 110-130 degrees at the shoulders to straight overhead (clinical opinion)'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Tempo', 'About 1.4 s up, short hold, about 1.8 s down (clinical opinion)']],
  sources: ['saeterbakken2013', 'coratella2020'],
  mod: (m) => { const a = m.activation, f = (k, s) => a[k].map(([t, v]) => [t, +Math.min(0.85, v * s).toFixed(2)]); m.activation = { ant_deltoid_r: f('ant_deltoid_r', 0.9), ant_deltoid_l: f('ant_deltoid_l', 0.9), lat_deltoid_r: f('lat_deltoid_r', 1.4), lat_deltoid_l: f('lat_deltoid_l', 1.4), triceps_r: f('ant_deltoid_r', 0.7), triceps_l: f('ant_deltoid_l', 0.7), upper_traps_r: a.upper_traps_r, upper_traps_l: a.upper_traps_l, serratus_r: a.serratus_r, serratus_l: a.serratus_l, forearm_flexors_r: a.forearm_flexors_r, forearm_flexors_l: a.forearm_flexors_l, core: a.core, spinal_extensors_r: a.spinal_extensors_r, spinal_extensors_l: a.spinal_extensors_l };
    m.exercise.muscleNotes = { ant_deltoid_r: 'Prime mover of the overhead press (Saeterbakken 2013).', ant_deltoid_l: 'Prime mover of the overhead press (Saeterbakken 2013).', triceps_r: 'Straightens the elbow to finish the press.', triceps_l: 'Straightens the elbow to finish the press.' };
    m.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: m.timeline.phases[0].end, to: m.timeline.phases[1].end, label: 'Stick straight up past the face' }]; },
});
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const HW = 26, N = +(process.env.N || 16);
const W0 = L.fk(base.pose, base.contacts), S = W0.shoulder_r.p;
// overhead grip height: straight arm (elbow 8) from the shoulder with the hands HW out
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 80, elev: 170, axial: 0 }; ref.ch.elbow_r = { flex: 8 }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; ref.ch.sc_r = { protract: 6, elevate: 22 };
const Wr = L.fk(ref, base.contacts), REACH = V.len(V.sub(B.EQ.gripPoint(Wr, 'r').p, Wr.shoulder_r.p)) + V.len(V.sub(Wr.shoulder_r.p, S)) * 0.6;
const Y0 = S[1] + 2, Y1 = S[1] + Math.sqrt(REACH * REACH - (HW - S[2]) ** 2) - 3;
// stick-centre path: x as a function of height (in front of the chest, clear of the chin and nose, then over the crown)
const XS = [[Y0, 18.5], [S[1] + 12, 20.5], [S[1] + 20, 21.5], [S[1] + 32, 15], [Y1, 0]];
const xAt = (y) => { for (let i = 1; i < XS.length; i++) if (y <= XS[i][0]) { const f = (y - XS[i - 1][0]) / (XS[i][0] - XS[i - 1][0]); return XS[i - 1][1] + (XS[i][1] - XS[i - 1][1]) * f; } return XS[XS.length - 1][1]; };
const poses = {}, err = {};
let prev = null;
B.fsOf(N).forEach((f, i) => {
  const y = Y0 + (Y1 - Y0) * f, c = [xAt(y), y, 0], palm = [1, 0, 0];
  const p = clone(base.pose); p.ch.sc_r = { protract: r1(4 + 2 * f), elevate: r1(2 + 20 * f * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  // the head eases back as the stick passes the face, then forward through the arms at the top
  const hb = Math.sin(Math.PI * Math.min(1, f * 1.6)) * (f < 0.62 ? 1 : 0.5); p.ch.neck_c7 = { rot: 0, flex: r1(-6 * hb) }; p.ch.head_c1 = { rot: 0, flex: r1(-8 * hb) };
  const q = B.twoGrip(p, { r: { g: V.add(c, [0, 0, HW]), axis: [0, 0, 1], palm }, l: { g: V.add(c, [0, 0, -HW]), axis: [0, 0, 1], palm } }, { guess: prev, seeds: [[70, 50, 0, 120, 90], [90, 40, -30, 130, 60], [60, 60, 30, 110, 120]], contacts: base.contacts });
  err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q;
});
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
const stick = B.stickProp({ length: 120 });
ex.props = [stick];
const Wa = L.fk(poses.k0, base.contacts), Wb = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(Wa))} (stick at the shoulders)`, `${B.deg(B.humElev(Wb))} (stick overhead)`],
  Grip: [`Overhand, ${r1(2 * HW)} cm between the grip points`, 'Unchanged (palms forward)'],
  'Elbow flexion': [B.deg(B.elbowAng(Wa)), B.deg(B.elbowAng(Wb))],
  Trunk: ['Upright, knees soft', 'Unchanged; the head eases back as the stick passes the face'],
  Tempo: ['Pause 0.6 s at the shoulders', '1.4 s up, 0.4 s hold, 1.8 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => B.stickGeom(W, stick), log: { err, Y0: r1(Y0), Y1: r1(Y1), HW } });
const maxErr = Math.max(...Object.values(err)); if (maxErr > 1) { console.error(`FAIL ${ID}: grip off the stick path ${maxErr}`); process.exitCode = 1; }
