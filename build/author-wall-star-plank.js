// Wall Star Plank: the standing
// side plank against a wall (as author-side-wall-plank.js: right side to the wall, the player mirrors; body straight and
// leaning about 24 degrees into the wall, right forearm on the wall, feet staggered heel-to-toe and rolled onto their
// edges) opened into a star: the top arm rises to point at the ceiling and the top leg lifts out to the side (hip
// abduction), held with steady breathing, then both come back down. Contacts: both feet planted; the top foot's contact
// is released (weight 0, channels set) while the leg is up. Arms FK on their targets (b7-38 armTo, b8-28 sideWall).
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const W8 = require('./families/b8-28');
const CAM = { default: 'threeQuarter', presets: { threeQuarter: { yaw: 60, pitch: 12, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 180, pitch: 6, label: 'Side' }, back: { yaw: -90, pitch: 14, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } };
const meta = require('./families/b8-28-meta').derive('star-plank', {
  id: 'wall-star-plank', name: 'Wall Star Plank', url: '',
  aliases: ['Standing star side plank on the wall', 'Wall side star plank', 'Wall-supported star plank'],
  ex: { equipment: ['Wall'], difficulty: 'Beginner', mechanics: 'Isometric (anti-lateral flexion) against a wall with the top arm and leg raised',
    prescription: { sets: '2-3 per side', reps: '1 hold per set', tempo: 'Hold 10-30 s per side', frequency: '2-3 times a week', progression: 'Feet further from the wall, then the floor star plank' } },
  phases: [['Wall side plank', 1.0, 'natural', 'Stand side-on to a wall, right forearm on the wall just below shoulder height, feet staggered and out from the wall, body in one straight line leaning into the wall.'],
    ['Arm and leg up', 1.2, 'exhale', 'Raise the top arm to the ceiling and lift the top leg out to the side into a star.'],
    ['Star hold', 3.0, 'natural', 'Hold the star: hips lifted away from the wall, body straight, breathe steadily.'],
    ['Arm and leg down', 1.2, 'inhale', 'Lower the leg to the floor and bring the hand back to the hip.'],
    ['Wall side plank', 0.6, 'natural', 'Stand side-on to a wall, right forearm on the wall just below shoulder height, feet staggered and out from the wall, body in one straight line leaning into the wall.']],
  mistakes: [['Hips sagging toward the wall when the leg lifts', 'Lift only as high as you can keep the body straight.'], ['Leg swinging forward', 'Lift the leg straight out to the side, toes forward.'], ['Shoulder shrugged up to the ear', 'Push the wall away and draw the shoulder down.']],
  kin: [['Body line', 'Straight line from head through hips to the supporting foot (clinical opinion)'], ['Support', 'Forearm on the wall, upper arm square to the trunk (clinical opinion)'], ['Top arm and leg', 'Arm vertical, top leg abducted about 25-40 degrees (clinical opinion)'], ['Tempo', 'Hold 10-30 s (clinical opinion)']],
  mod: (m) => { const mu = m.exercise.muscles; mu.stabilizer = mu.stabilizer.filter((x) => x !== 'triceps_r'); delete m.activation.triceps_r; m.camera = CAM; m.checks.plantedContacts = ['leg_r']; },
});

const SW = W8.sideWall({ lean: +(process.env.LEAN || 24) });
const ph = F.phaseEnds(meta);
const ABD = +(process.env.ABD || 30);
let base = clone(SW.base); base.ch.sc_r = { protract: 4, elevate: -2 };
base = SW.fitLegs(base); base = SW.supportArm(base); let err = base.__err; delete base.__err; base = SW.handOnHip(base);
const W0 = L.fk(base, SW.contacts);
function star(f) {
  let p = clone(base);
  const h = p.ch.hip_l; p.ch.hip_l = { flex: r1(h.flex * (1 - 0.6 * f)), abd: r1(h.abd + (ABD - h.abd) * f), rot: r1(h.rot) };
  p.ch.knee_l = { flex: r1(p.ch.knee_l.flex) }; p.ch.ankle_l = { dorsi: r1(p.ch.ankle_l.dorsi - 6 * f) };
  p.ik.leg_l = Object.assign({}, p.ik.leg_l, { weight: f > 0 ? 0 : 1 });
  if (f > 0) {
    const W = L.fk(p, SW.contacts), S0 = W.shoulder_l.p, w0 = W0.wrist_l.p, up = V.add(S0, [0, L.reach(6), 0]);
    const d0 = V.sub(w0, S0), d1 = V.sub(up, S0), a = V.norm(V.add(V.scale(V.norm(d0), 1 - f), V.scale(V.norm(d1), f))), len = V.len(d0) * (1 - f) + V.len(d1) * f;
    const tgt = V.add(V.add(S0, V.scale(a, len)), [0, 0, -8 * Math.sin(Math.PI * f)]);
    p = F.armTo(p, 'l', tgt, { elbow: 8, palm: f > 0.6 ? [1, 0, 0] : null, palmW: 0.5, guess: [{ plane: 0, elev: 30 + 140 * f, axial: 0, elbow: 10 }, F.armOf(base, 'l')] });
    delete p.__cost;
  }
  return p;
}
const fsq = [0.25, 0.5, 0.75, 1], sk = fsq.map(star);
// breathing settle in the hold: the shoulder blade presses the wall a little
const settle = (() => { let p = clone(sk[3]); p.ch.sc_r = { protract: 6, elevate: -3 }; p = SW.supportArm(p); err = Math.max(err, p.__err); delete p.__err; return p; })();
const list = [[0, 'plank', base], [ph.plank, 'plank']];
fsq.forEach((f, i) => list.push([ph.plank + (ph.star - ph.plank) * F.ease(f), `s${i + 1}`, sk[i]]));
list.push([ph.star + 0.75, 'b1', settle], [ph.star + 1.5, 's4'], [ph.star + 2.25, 'b1'], [ph.hold, 's4']);
[0.75, 0.5, 0.25].forEach((f) => list.push([ph.hold + (ph.return - ph.hold) * F.ease(1 - f), `s${fsq.indexOf(f) + 1}`]));
list.push([ph.return, 'plank'], [ph.reset, 'plank']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, SW.contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, r1(SW.WALLZ - 40)], size: [100, 0.6, 90] }, SW.wallProp(0)];
const gap = Math.min(...Object.values(poses).map((p) => SW.wallGap(L.fk(p, SW.contacts)).d));
const Ws = L.fk(poses.s4, SW.contacts);
// lifted foot clears the floor and the standing leg
let footMin = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const t = tl.duration * i / 200, pz = tl.pose(t); if ((pz.ik.leg_l.weight ?? 1) > 0.999) continue; const Wx = L.R.evalPose(L.rig, pz, SW.contacts); footMin = Math.min(footMin, F.P.bottomOf(Wx, 'foot_l')); } }
const line = (Wx) => V.angle(V.sub(Wx.neck_c7.p, Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p));
const set = F.H.setKin(ex);
set('Body line', 'setup', `${F.deg(line(W0))} off straight; lean ${F.deg(SW.leanOf(W0))} toward the wall`); set('Body line', 'peak', `${F.deg(line(Ws))} off straight in the star`);
set('Support', 'setup', `Elbow ${r1(W0.shoulder_r.p[1] - SW.E[1])} cm below the shoulder on the wall`); set('Support', 'peak', `Unchanged (forearm within ${r1(err)} cm of its wall points)`);
set('Top arm and leg', 'setup', 'Hand on the hip, feet staggered on the floor'); set('Top arm and leg', 'peak', `Arm ${F.deg(V.angle(V.sub(Ws.wrist_l.p, Ws.shoulder_l.p), [0, 1, 0]))} from vertical; hip abduction ${F.deg(poses.s4.ch.hip_l.abd)}, top foot ${r1(F.P.bottomOf(Ws, 'foot_l'))} cm off the floor`);
set('Tempo', 'setup', `${ph.plank} s wall side plank`); set('Tempo', 'peak', '1.2 s into the star, 3 s hold with breathing settles, 1.2 s down');
F.finish(ex, 'wall-star-plank', { measure: 'trunkFlexion', bad: [err > 2 && `forearm off its wall points (${err.toFixed(1)} cm)`, gap < 0 && `body into the wall (${gap})`, footMin < -0.3 && `lifted foot into the floor ${footMin.toFixed(2)}`].filter(Boolean) });
console.log('  err', err.toFixed(2), 'gap', gap, 'footMin', footMin.toFixed(2), 'arm', JSON.stringify(F.armOf(poses.s4, 'l')));
