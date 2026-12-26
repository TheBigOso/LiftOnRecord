// Stick Standing Upright Row: standing
// tall, feet hip width (planted), knees soft, a light stick (dowel) held in front of the thighs with an overhand grip
// about shoulder width (palms facing the body). Pull the stick straight up close to the body, elbows leading up and out,
// until it reaches the lower chest with the elbows at about shoulder height; short pause, lower it to the thighs. Bilateral.
// The stick centre rises on a line just in front of the body; both hands are solved onto it with b7-31 twoGrip (grip
// points a constant width apart, handle axes along the stick, palms back) with elbow hints that lift the elbows out to the
// sides. Gear: held 'stick' (src/gear/b7-31-stick.js). Elbows kept at or just below shoulder height (Schoenfeld 2011).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b8-28-meta').derive('stick-standing-front-raise', {
  id: 'stick-standing-upright-row', name: 'Stick Standing Upright Row', url: '',
  aliases: ['Dowel upright row', 'PVC pipe upright row', 'Stick upright row'],
  ex: { bodyPart: 'Shoulders (lateral deltoid)', secondaryBodyParts: ['Upper trapezius', 'Arms (biceps)', 'Anterior deltoid'], mechanics: 'Compound (shoulder abduction with elbow flexion)', plane: 'Frontal',
    muscles: { target: ['lat_deltoid_r', 'lat_deltoid_l', 'upper_traps_r', 'upper_traps_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
    breathing: { pattern: 'Breathe out as the stick rises, breathe in as it lowers.', cadence: 'About 1.4 s up, short pause, about 1.8 s down' },
    prescription: { sets: '2-3', reps: '12-15', load: 'A light stick (warm-up or technique work); a barbell or cable for strength', tempo: '1.4-0.4-1.8-0.4 (up-pause-down-pause, seconds)', frequency: '2-3 times a week', progression: 'Barbell, EZ bar or cable upright row' } },
  phases: [['Stick at the thighs', 0.6, 'natural', 'Stand tall, feet hip width, knees soft. Hold the stick in front of the thighs, hands about shoulder width, palms facing you.'],
    ['Pull up', 1.4, 'exhale', 'Pull the stick straight up close to the body, elbows leading up and out to the sides.'],
    ['Lower chest', 0.4, 'hold', 'Stick at the lower chest, elbows at about shoulder height and above the wrists; shoulders down.'],
    ['Lower', 1.8, 'inhale', 'Lower the stick with control back to the thighs.'],
    ['Pause', 0.4, 'natural', 'Brief pause at the thighs, then repeat.']],
  mistakes: [['Pulling the elbows above shoulder height', 'Stop with the elbows at about shoulder height (less risk of shoulder impingement, Schoenfeld 2011).'], ['Swinging the stick away from the body', 'Keep it close, brushing the front of the body.'], ['Leaning back or shrugging only', 'Stand tall; lead with the elbows.']],
  kin: [['Shoulder abduction', 'Upper arm rises to about 80-90 degrees, elbows at about shoulder height (Schoenfeld 2011)', ['schoenfeld2011']], ['Grip', 'Overhand, about shoulder width; a wider grip raises deltoid and trapezius activity (McAllister 2013)', ['mcallister2013']], ['Elbow flexion', 'From nearly straight to about 100-130 degrees at the top (clinical opinion)'], ['Trunk', 'Upright (clinical opinion)'], ['Tempo', 'About 1.4 s up, short pause, about 1.8 s down (clinical opinion)']],
  sources: ['schoenfeld2011', 'mcallister2013'],
  mod: (m) => { const a = m.activation, f = (k, s) => a[k].map(([t, v]) => [t, +Math.min(0.85, v * s).toFixed(2)]);
    m.activation = { lat_deltoid_r: f('ant_deltoid_r', 0.95), lat_deltoid_l: f('ant_deltoid_l', 0.95), upper_traps_r: f('upper_traps_r', 1.4), upper_traps_l: f('upper_traps_l', 1.4), ant_deltoid_r: f('ant_deltoid_r', 0.55), ant_deltoid_l: f('ant_deltoid_l', 0.55), biceps_r: f('ant_deltoid_r', 0.4), biceps_l: f('ant_deltoid_l', 0.4), serratus_r: a.serratus_r, serratus_l: a.serratus_l, forearm_flexors_r: a.forearm_flexors_r, forearm_flexors_l: a.forearm_flexors_l, core: a.core, spinal_extensors_r: a.spinal_extensors_r, spinal_extensors_l: a.spinal_extensors_l };
    m.exercise.muscleNotes = { lat_deltoid_r: 'Abducts the upper arm as the elbows rise (McAllister 2013).', lat_deltoid_l: 'Abducts the upper arm as the elbows rise (McAllister 2013).', upper_traps_r: 'Elevates and upwardly rotates the shoulder blade near the top.', upper_traps_l: 'Elevates and upwardly rotates the shoulder blade near the top.', biceps_r: 'Bends the elbow as the stick rises.', biceps_l: 'Bends the elbow as the stick rises.' };
    m.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: m.timeline.phases[0].end, to: m.timeline.phases[1].end, label: 'Stick straight up close to the body' }]; },
});
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const HW = +(process.env.HW || 18), N = +(process.env.N || 16);
const W0 = L.fk(base.pose, base.contacts), S = W0.shoulder_r.p;
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 88, elev: 90, axial: 0 }; ref.ch.elbow_r = { flex: 6 }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; ref.ch.sc_r = { protract: 2, elevate: 0 };
const Wr = L.fk(ref, base.contacts), REACH = V.len(V.sub(B.EQ.gripPoint(Wr, 'r').p, Wr.shoulder_r.p));
const X0 = 15, X1 = +(process.env.X1 || 18.5);
const Y0 = S[1] - Math.sqrt(REACH * REACH - (X0 - S[0]) ** 2 - (HW - S[2]) ** 2) + 1.5, Y1 = S[1] - +(process.env.TOP || 8);
const poses = {}, err = {};
let prev = null;
B.fsOf(N).forEach((f, i) => {
  const g = f * f * (3 - 2 * f), y = Y0 + (Y1 - Y0) * f, c = [X0 + (X1 - X0) * Math.min(1, f * 1.4), y, 0], palm = [-1, 0, 0];
  const p = clone(base.pose); p.ch.sc_r = { protract: r1(2 + 2 * g), elevate: r1(14 * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  // elbow hints: up and out, reaching about shoulder height at the top
  const eh = (s) => ({ elbow: [S[0] - 4 * g, Y0 + 20 + (S[1] + 1 - Y0 - 20) * g, (s === "r" ? 1 : -1) * (S[2] + 6 + 18 * g)], wElbow: 0.15 + 0.6 * g });
  const q = B.twoGrip(p, { r: Object.assign({ g: V.add(c, [0, 0, HW]), axis: [0, 0, 1], palm }, eh('r')), l: Object.assign({ g: V.add(c, [0, 0, -HW]), axis: [0, 0, 1], palm }, eh('l')) }, { guess: prev, seeds: [[90, 10, 0, 10, 90], [80, 15, -20, 15, 60], [100, 12, 20, 10, 120]], contacts: base.contacts });
  err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q;
});
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
const stick = B.stickProp({ length: 120 });
ex.props = [stick];
const Wa = L.fk(poses.k0, base.contacts), Wb = L.fk(poses[`k${N}`], base.contacts);
const abd = (W, s) => V.angle(V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p), [0, -1, 0]);
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(abd(Wa, 'r'))} (stick at the thighs)`, `${B.deg(abd(Wb, 'r'))}; elbow ${r1(Wb.elbow_r.p[1] - Wb.shoulder_r.p[1])} cm relative to the shoulder`],
  Grip: [`Overhand, ${r1(2 * HW)} cm between the grip points`, 'Unchanged (palms facing the body)'],
  'Elbow flexion': [B.deg(B.elbowAng(Wa)), B.deg(B.elbowAng(Wb))],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.6 s at the thighs', '1.4 s up, 0.4 s pause, 1.8 s down'],
});
B.fitMeasure(ex);
const elbowHigh = Wb.elbow_r.p[1] - Wb.shoulder_r.p[1];
B.finish2(ID, ex, { geom: (W) => B.stickGeom(W, stick), log: { err, Y0: r1(Y0), Y1: r1(Y1), HW, elbowHigh: r1(elbowHigh), abd: r1(abd(Wb, 'r')) } });
const maxErr = Math.max(...Object.values(err)); if (maxErr > 1) { console.error(`FAIL ${ID}: grip off the stick path ${maxErr}`); process.exitCode = 1; }
if (elbowHigh > 6) { console.error(`FAIL ${ID}: elbows well above the shoulders ${elbowHigh}`); process.exitCode = 1; }
