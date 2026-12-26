// Side Plank March: forearm side
// plank on the right side (the player mirrors), right elbow under the shoulder, legs straight and stacked. From the hips
// resting on the mat the hips lift into one straight line; holding that line, the top (left) knee drives forward toward the
// chest (hip and knee flexion, a march) and back to the stack, twice, then the hips lower. Contacts: right forearm (wrist IK
// target, elbow kept on its mat point by the root solve) and both feet; the top foot's contact is released (weight 0,
// channels fitted) while the knee drives. Built on the b7-38 side plank engine, as author-side-plank-leg-lift.js.
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const meta = require('./families/b8-28-meta').derive('side-plank-leg-lift', {
  id: 'side-plank-march', name: 'Side Plank March', url: '',
  aliases: ['Side plank knee drive', 'Side plank with knee tuck', 'Forearm side plank march'],
  ex: { mechanics: 'Isometric trunk hold (side plank) with dynamic hip flexion of the top leg', plane: 'Frontal', secondaryBodyParts: ['Hips (hip flexors, gluteus medius)', 'Shoulder (supporting side)'],
    breathing: { pattern: 'Exhale as the knee drives in, inhale as the leg returns; keep breathing.', cadence: 'One breath per knee drive' },
    prescription: { sets: '2-3 per side', reps: '6-10 knee drives per side', tempo: '1 s in, 1 s out', frequency: '2-3 times a week', progression: 'Pause 2 s with the knee in, then a straight-arm side plank march' } },
  phases: [['Hips on the mat', 0.8, 'natural', 'Lie on your right side on the forearm, elbow under the shoulder, legs straight and stacked.'],
    ['Hips up', 1.2, 'exhale', 'Press the forearm into the mat and lift the hips into one straight line.'],
    ['Knee drives in', 0.9, 'exhale', 'Keep the hips high and drive the top knee forward toward the chest.'],
    ['Leg back', 0.9, 'inhale', 'Straighten the leg back onto the bottom foot with control.'],
    ['Knee drives in', 0.9, 'exhale', 'Keep the hips high and drive the top knee forward toward the chest.'],
    ['Leg back', 0.9, 'inhale', 'Straighten the leg back onto the bottom foot with control.'],
    ['Hips down', 1.0, 'inhale', 'Lower the hips to the mat, rest, repeat; then switch sides.'],
    ['Rest', 0.6, 'natural', 'Lower the hips to the mat, rest, repeat; then switch sides.']],
  mistakes: [['Hips sag or pike as the knee drives', 'Keep the bottom hip lifted; make the knee drive smaller.'], ['Rolling the chest toward the floor', 'Keep the hips and shoulders stacked, chest facing forward.'], ['Rushing the march', 'Drive the knee in and back with control, about 1 s each way.']],
  kin: [['Body line (frontal plane)', 'Straight line from head through hips to feet (clinical opinion)'], ['Support', 'Elbow directly under the shoulder (clinical opinion)'], ['Top leg', 'Knee drives to about 80-90 degrees of hip flexion with the hips stacked (clinical opinion)'], ['Tempo', 'Controlled, about 1 s in and 1 s out (clinical opinion)']],
  mod: (m) => { const mu = m.exercise.muscles; mu.target = ['obliques_r', 'glute_med_r', 'hip_flexors_l']; mu.stabilizer.push('glute_med_l'); m.activation.hip_flexors_l = m.activation.glute_med_l; m.activation.glute_med_l = m.activation.glute_med_r.map(([t, v]) => [t, +(v * 0.5).toFixed(2)]);
    m.exercise.muscleNotes = { hip_flexors_l: 'Drive the top knee forward against gravity-free side-lying resistance while the trunk holds (clinical opinion).', glute_med_r: 'The bottom hip abductors hold the pelvis up off the mat (clinical opinion).', obliques_r: 'The bottom-side obliques carry the trunk as in the side plank (Escamilla 2016).' };
    m.guides[0].label = 'Top knee drives in and back'; },
});

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const HIP = +(process.env.HIP || 85), KNEE = +(process.env.KNEE || 95);
// top leg: hip flexion and knee flexion from the stacked hold (a march), a little abduction so the knee clears the bottom leg
const knee = (p, f) => { const q = clone(p), h = q.ch.hip_l; q.ch.hip_l = { flex: r1(h.flex + (HIP - h.flex) * f), abd: r1(h.abd + 9 * Math.sin(Math.PI * Math.min(1, f) * 0.5)), rot: r1(h.rot) }; q.ch.knee_l = { flex: r1(q.ch.knee_l.flex + (KNEE - q.ch.knee_l.flex) * f) }; q.ch.ankle_l = { dorsi: r1(q.ch.ankle_l.dorsi + 10 * f) }; q.ik.leg_l = Object.assign({}, q.ik.leg_l, { weight: f > 0 ? 0 : 1 }); return q; };
const hold = S.hold;
const N = 12, lift = [];
for (let i = 1; i < N; i++) lift.push(S.between(F.ease(i / N)));
const list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
lift.forEach((p, i) => list.push([ph.setup + (ph.lift - ph.setup) * (i + 1) / N, `lift${i + 1}`, p]));
list.push([ph.lift, 'hold', hold]);
const up = [0.3, 0.7, 1].map((f) => knee(hold, F.ease(f)));
for (const [a, b, c] of [[ph.lift, ph.raise, ph.lower], [ph.lower, ph.raise2, ph.lower2]]) {
  list.push([a + (b - a) * 0.35, 'up1', up[0]], [a + (b - a) * 0.7, 'up2', up[1]], [b, 'top', up[2]], [b + (c - b) * 0.3, 'up2'], [b + (c - b) * 0.65, 'up1'], [c, 'hold']);
}
for (let i = N - 1; i >= 1; i--) list.push([ph.lower2 + (ph.down - ph.lower2) * (N - i) / N, `lift${i}`]);
list.push([ph.down, 'setup'], [ph.rest, 'setup']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const W = (n) => L.fk(poses[n], S.contacts);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p)); };
const set = F.H.setKin(ex), Wh = W('hold'), Wt = W('top');
// knee-to-knee clearance at the top (the driving knee passes over the bottom leg)
const legGap = (() => { const a = Wt.knee_l.p, b = Wt.knee_r.p, c = Wt.ankle_r.p, ab = V.sub(c, b), t = Math.max(0, Math.min(1, V.dot(V.sub(a, b), ab) / V.dot(ab, ab))); return V.len(V.sub(a, V.add(b, V.scale(ab, t)))); })();
set('Body line (frontal plane)', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line (frontal plane)', 'peak', `${F.deg(line(Wh))} off straight (shoulders-pelvis vs pelvis-ankle) in the hold`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Top leg', 'setup', 'Stacked on the bottom leg'); set('Top leg', 'peak', `Hip flexion ${F.deg(poses.top.ch.hip_l.flex)}, knee ${F.deg(poses.top.ch.knee_l.flex)} (knee ${r1(legGap)} cm clear of the bottom leg)`);
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', '1.2 s lift; two knee drives of 0.9 s in and 0.9 s out; 1 s lower, 0.6 s rest');
F.finish(ex, 'side-plank-march', { measure: 'rootTravel', bad: [sw.drift > 0.3 && `elbow drifts ${sw.drift}`, legGap < 9 && `knee too close to the bottom leg ${legGap.toFixed(1)}`].filter(Boolean) });
console.log('  legGap', r1(legGap));
