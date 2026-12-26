// Side Plank Supported Wall: a
// forearm side plank with the feet braced against a wall. Right side down (the player mirrors): right elbow under the
// shoulder, legs straight and stacked, the soles of both feet pressed flat against the wall behind them, top hand on the
// hip. The wall steadies the stacked feet so the hips can lift into one straight line and hold (two breathing settles),
// then lower. Contacts: right forearm (wrist IK target, elbow kept on its mat point by the root solve) and both feet
// (planted against the wall face). Built on the b7-38 side plank engine; the wall face is placed at the soles.
const F = require('./families/b7-38');
const { L, V, r1 } = F;
const meta = require('./families/b8-28-meta').derive('side-plank', {
  id: 'side-plank-supported-wall', name: 'Side Plank Supported Wall', url: '',
  aliases: ['Wall-supported side plank', 'Side plank with feet against the wall', 'Feet-braced side plank'],
  ex: { equipment: ['Body weight', 'Mat', 'Wall'], difficulty: 'Beginner', mechanics: 'Isometric (anti-lateral flexion) with the feet braced on a wall',
    prescription: { sets: '2-4 per side', reps: '1 hold per set', tempo: 'Hold 10-30 s per side', frequency: '2-4 times a week', progression: 'Longer holds, then the side plank without the wall' } },
  phases: [['Hips on the mat', 1.0, 'natural', 'Lie on your right side with the soles of both feet flat against a wall, right elbow under the shoulder, legs straight and stacked.'],
    ['Hips up', 1.2, 'exhale', 'Push the feet into the wall and the forearm into the mat and lift the hips until the body is one straight line.'],
    ['Hold', 4.0, 'natural', 'Hips high and square, feet pressing the wall, shoulder away from the ear; breathe steadily.'],
    ['Lower', 1.0, 'inhale', 'Lower the hips to the mat under control.'],
    ['Rest', 0.8, 'natural', 'Rest, then repeat; switch sides.']],
  mistakes: [['Hips sagging toward the mat', 'Lift the bottom hip; shorten the hold.'], ['Feet sliding off the wall', 'Press both soles flat into the wall the whole time.'], ['Elbow out of line with the shoulder', 'Elbow directly under the shoulder.'], ['Shoulder shrugged up to the ear', 'Push the floor away and draw the shoulder down.']],
  mod: (m) => { m.exercise.safety.regressions = ['Knee side plank.', 'Shorter holds.']; m.exercise.safety.progressions = ['Side plank without the wall.', 'Longer holds.']; m.guides = m.guides.filter((g) => g.kind === 'path'); },
});

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const N = 12, lift = [];
for (let i = 1; i < N; i++) lift.push(S.between(F.ease(i / N)));
const settle = S.key(Object.assign({}, S.holdK, { hip: S.holdK.hip - 0.6 }), S.hold);
const list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
lift.forEach((p, i) => list.push([ph.setup + (ph.lift - ph.setup) * (i + 1) / N, `lift${i + 1}`, p]));
list.push([ph.lift, 'hold', S.hold]);
const hd = ph.hold - ph.lift;
list.push([ph.lift + hd * 0.25, 'settle', settle], [ph.lift + hd * 0.5, 'hold'], [ph.lift + hd * 0.75, 'settle'], [ph.hold, 'hold']);
for (let i = N - 1; i >= 1; i--) list.push([ph.hold + (ph.lower - ph.hold) * (N - i) / N, `lift${i}`]);
list.push([ph.lower, 'setup'], [ph.reset, 'setup']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
// the wall face at the soles (feet planted: constant over the loop)
const Wh = L.fk(S.hold, S.contacts), Wsu = L.fk(S.setup, S.contacts);
const sole = (W) => Math.max(F.H.frontOf(W, 'foot_r'), F.H.frontOf(W, 'foot_l'));
const WALL = r1(Math.max(sole(Wh), sole(Wsu)) + 0.3);
ex.props = ex.props.concat([{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 120, 140] }]);
let pen = -1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const Wx = L.R.evalPose(L.rig, tl.pose(tl.duration * i / 200), S.contacts); for (const sh of L.rig.shapes) for (const id of sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]) pen = Math.max(pen, F.H.frontOf(Wx, id) - WALL); } }
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, mid('ankle_r', 'ankle_l'))); };
const set = F.H.setKin(ex);
set('Body line (frontal plane)', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line (frontal plane)', 'peak', `${F.deg(line(Wh))} off straight in the hold`);
set('Elbow position', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Elbow position', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Elbow flexion', 'setup', F.deg(F.P.elbowAngle(Wsu, 'r'))); set('Elbow flexion', 'peak', F.deg(F.P.elbowAngle(Wh, 'r')));
set('Pelvis lift', 'setup', `Pelvis ${r1(S.lowHip(Wsu))} cm (resting)`); set('Pelvis lift', 'peak', `${r1(S.lowHip(Wh))} cm off the mat in the hold`);
set('Trunk lateral bend', 'setup', 'Side-bent toward the ceiling'); set('Trunk lateral bend', 'peak', 'Straight');
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', `1.2 s lift, ${r1(hd)} s hold with two breaths, 1 s lower`);
F.finish(ex, 'side-plank-supported-wall', { measure: 'rootTravel', bad: [sw.drift > 0.3 && `elbow drifts ${sw.drift}`, pen > 0.05 && `body into the wall ${pen.toFixed(2)}`].filter(Boolean) });
console.log('  wall', WALL, 'pen', pen.toFixed(2), 'drift', sw.drift);
