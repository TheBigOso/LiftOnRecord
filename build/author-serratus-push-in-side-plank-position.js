// Serratus Push in Side Plank Position:
// a straight-arm side plank on the right hand (hand under the shoulder, feet stacked, body in one line). With
// the elbow straight, let the chest sink toward the hand as the shoulder blade slides in toward the spine, then push the
// floor away so the blade wraps around the ribs and the body rises a few cm; repeat. Authored on the right side (the
// player mirrors). Frame from b7-38 sidePlank (support 'hand'); each key fixes the support shoulder blade channels and
// solves the root so the straight support arm keeps its hand on the planted point and the feet stay within reach.
const F = require('./families/b7-38');
const { L, R, V, r1, clone } = F;
const F8 = require('./families/b8-63');

const ID = 'serratus-push-in-side-plank-position';
const meta = F8.spec({
  id: ID, name: 'Serratus Push in Side Plank Position', url: '', camera: 'threeQuarter',
  aliases: ['Side plank scapular push-up', 'Side plank serratus press', 'Straight-arm side plank protraction'], bodyPart: 'Chest (serratus anterior)', secondary: ['Waist (obliques)', 'Shoulders'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Isolation (scapular protraction with a straight arm in a side plank)', plane: 'Frontal', laterality: 'Unilateral (authored on the right hand)', side: 'right',
  muscles: { target: ['serratus_r'], synergist: ['obliques_r', 'obliques_l', 'pec_r'], stabilizer: ['core', 'glute_med_r', 'triceps_r', 'ant_deltoid_r', 'lat_deltoid_r', 'infraspinatus_r'] },
  level: { serratus: 0.75, obliques: 0.5 },
  notes: { serratus_r: 'Main mover: wraps the support shoulder blade around the ribs as the hand pushes the floor away (push-up plus action; Ludewig 2004).', obliques_r: 'Hold the hips up in the side plank.', obliques_l: 'Hold the trunk side-on.', pec_r: 'Pec minor helps draw the blade forward.', core: 'Keeps the body in one line.', glute_med_r: 'Holds the pelvis up off the floor.', triceps_r: 'Holds the elbow straight.', ant_deltoid_r: 'Steadies the support shoulder.', lat_deltoid_r: 'Steadies the support shoulder.', infraspinatus_r: 'Centres the arm in the socket as the blade moves.' },
  breathing: ['Breathe in as the chest sinks, breathe out as you push the floor away.', 'About 1 s each way'],
  rx: ['2-3', '8-12 each side', '1-1-1-1', '2-3 times a week', 'Longer holds at the top, then a top foot lift'],
  phases: [
    ['setup', 'Side plank on the hand', 0, 0.6, 'natural', 0.4, 'Right hand under the shoulder, arm straight, feet stacked, body in one line, top hand on the hip.'],
    ['sink', 'Sink', 0.6, 1.6, 'inhale', 0.5, 'Keep the arm straight and let the chest sink toward the hand as the shoulder blade slides in.'],
    ['low', 'Hold', 1.6, 1.9, 'hold', 0.55, 'Short pause, body still in one line.'],
    ['push', 'Push the floor away', 1.9, 3.0, 'exhale', 0.95, 'Push the floor away so the shoulder blade wraps around the ribs and the body rises.'],
    ['top', 'Hold', 3.0, 3.6, 'natural', 0.7, 'Hold the push, then repeat.'],
  ],
  kin: [['Elbow', 'Straight throughout (from the exercise name)'], ['Scapular travel', 'Retraction to full protraction of the support blade (clinical opinion; Ludewig 2004 for the push-up plus)', ['ludewig2004']], ['Body rise', 'The trunk lifts slightly away from the hand as the blade wraps forward (clinical opinion)'], ['Body line', 'Head, trunk, hips and feet in one line (clinical opinion)'], ['Tempo', 'About 1 s each way (clinical opinion)']],
  mistakes: [['Bending the elbow', 'Keep the support arm straight; only the shoulder blade moves.'], ['Hips dropping', 'Keep the hips lifted in line with the shoulders and feet.'], ['Shrugging toward the ear', 'Keep the support shoulder away from the ear.'], ['Hand too far from under the shoulder', 'Set the hand right under the shoulder.']],
  sources: ['ludewig2004', 'mcgill1998'], planted: ['arm_r', 'leg_r', 'leg_l'], measure: 'rootTravel',
  safety: { cautions: ['Wrist pain: do it on the forearm, or make a fist.', 'Shoulder pain: make the range smaller or do the scapular push on the knees.'], regressions: ['Kneeling side plank serratus push.', 'Incline scapula push-up.'], progressions: ['Hold the top 3 s.', 'Lift the top leg.'] },
});
const HOH = (() => { const st = clone(L.POSES.standing().pose); delete st.ik; return F.H.handsOnHips(st).ch; })();
const S = F.sidePlank({ support: 'hand', feet: 'stack', topArm: { shoulder_l: clone(HOH.shoulder_l), elbow_l: clone(HOH.elbow_l), wrist_l: clone(HOH.wrist_l) } });
const W0 = L.fk(S.hold, S.contacts), hip0 = S.lowHip(W0);
const TH = V.len(L.rig.byId.knee_r.offset), SH = V.len(L.rig.byId.ankle_r.offset);
const legD = (W, s) => V.len(V.sub(W[`hip_${s}`].p, S.AT[s])), L0 = { r: legD(W0, 'r'), l: legD(W0, 'l') };
const armCh = { shoulder_r: clone(S.hold.ch.shoulder_r), elbow_r: clone(S.hold.ch.elbow_r), wrist_r: clone(S.hold.ch.wrist_r) };
function key(sc) {
  const p = clone(S.hold); Object.assign(p.ch, clone(armCh)); p.ch.sc_r = { protract: sc.protract, elevate: sc.elevate }; S.setSag(p, sc.sag || 0);
  const ikSave = p.ik; p.ik = { leg_r: ikSave.leg_r, leg_l: ikSave.leg_l }; // arm solved by its contact after the root solve
  const objs = [(W) => [(W.shoulder_r.p[0] - S.WT[0]) * 3, (W.shoulder_r.p[2] - S.WT[2]) * 3, (V.len(V.sub(W.shoulder_r.p, S.WT)) - L.reach(8)) * 25], (W) => ['r', 'l'].flatMap((s) => [(legD(W, s) - L0[s]) * 1, Math.max(0, legD(W, s) - L0[s] + 0.3) * 12]), (W, q) => [(q.root.rot.roll - S.hold.root.rot.roll) * 0.02]];
  let q = F.solveX(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.roll'], objs, S.contacts, 500).pose;
  q.ik = ikSave;
  return S.finish(q);
}
const sc0 = S.hold.ch.sc_r;
const SC = { sink: { protract: -14, elevate: -3, sag: 0 }, mid: { protract: sc0.protract, elevate: sc0.elevate, sag: 0 }, push: { protract: 26, elevate: -5, sag: 0 } };
const lerpSc = (a, b, f) => ({ protract: r1(a.protract + (b.protract - a.protract) * f), elevate: r1(a.elevate + (b.elevate - a.elevate) * f), sag: r1(a.sag + (b.sag - a.sag) * f) });
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const poses = {}, keyframes = [];
const add = (t, n, sc) => { if (sc) poses[n] = key(sc); keyframes.push({ t: +t.toFixed(3), pose: n }); };
add(0, 'push', SC.push); add(ph[0] * 0.5, 'p1', lerpSc(SC.push, SC.mid, 0.5)); add(ph[0], 'mid', SC.mid);
for (let i = 1; i < 4; i++) add(ph[0] + ((ph[1] - ph[0]) * i) / 4, `s${i}`, lerpSc(SC.mid, SC.sink, F.ease(i / 4)));
add(ph[1], 'sink', SC.sink); add((ph[1] + ph[2]) / 2, 'sinkH', lerpSc(SC.sink, SC.mid, 0.03)); add(ph[2], 'sink');
for (let i = 1; i < 6; i++) add(ph[2] + ((ph[3] - ph[2]) * i) / 6, `u${i}`, lerpSc(SC.sink, SC.push, F.ease(i / 6)));
add(ph[3], 'push'); add((ph[3] + D) / 2, 'pushH', lerpSc(SC.push, SC.mid, 0.03)); add(D, 'push');
for (const p of Object.values(poses)) p.root.rot = Object.assign({ yaw: -90, pitch: 0, roll: 0 }, p.root.rot);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const Ws = L.fk(poses.sink, S.contacts), Wp = L.fk(poses.push, S.contacts);
const rise = Wp.spine_t6.p[1] - Ws.spine_t6.p[1];
const elbowOf = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const line = (Wx) => V.angle(V.sub(Wx.neck_c7.p, Wx.pelvis.p), V.sub(Wx.pelvis.p, V.scale(V.add(Wx.ankle_r.p, Wx.ankle_l.p), 0.5)));
const set = F8.trySet(ex);
set('Elbow', 'setup', `≈${Math.round(elbowOf(Ws))}° (straight)`); set('Elbow', 'peak', `≈${Math.round(elbowOf(Wp))}° (unchanged)`);
set('Scapular travel', 'setup', `Blade drawn in (protraction channel ${SC.sink.protract}°)`); set('Scapular travel', 'peak', `Blade around the ribs (protraction ${SC.push.protract}°)`);
set('Body rise', 'setup', 'Chest sunk toward the hand'); set('Body rise', 'peak', `The rig's shoulder blade glides forward around the ribs (support shoulder ${r1(V.len(V.sub(Wp.shoulder_r.p, Wp.neck_c7.p)) - V.len(V.sub(Ws.shoulder_r.p, Ws.neck_c7.p)))} cm farther from the base of the neck); the trunk turns ${Math.round(Math.abs(poses.push.root.rot.roll - poses.sink.root.rot.roll))}° over the hand; it does not lift (rig limit)`);
set('Body line', 'setup', `${F.deg(line(Ws))} off straight`); set('Body line', 'peak', `${F.deg(line(Wp))} off straight`);
set('Tempo', 'setup', `${ph[0]} s settle`); set('Tempo', 'peak', '1 s sink, 0.3 s pause, 1.1 s push, 0.6 s hold');
F.finish(ex, ID, { measure: 'rootTravel', bad: [] });
console.log('  rise', r1(rise), 'elbow', r1(elbowOf(Wp)), 'lines', r1(line(Ws)), r1(line(Wp)));
