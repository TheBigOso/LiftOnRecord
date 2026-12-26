// Resistance Band Standing Shoulder Internal Rotation.
// Standing tall, feet hip width
// (planted leg contacts), side-on to a rack: the band is looped round the upright on the athlete's right at elbow height,
// the right hand holds the other end. The right upper arm stays by the side (elbow a fist's width from the ribs, bent 90
// degrees, thumb up); the forearm swings in about the upper arm from about 45 degrees out to the side to across the front
// of the belly while the elbow stays put, then returns slowly against the band. Left arm relaxed. The mirror of
// author-resistance-band-standing-external-rotation.js. authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F3 = require('./families/b3-shoulders');
const B = require('./families/b5-bandpull');
const BC = require('./families/b5-bandcore');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');

const m = K.meta({
  id: 'resistance-band-standing-shoulder-internal-rotation', name: 'Resistance Band Standing Shoulder Internal Rotation', url: '',
  aliases: ['Band internal rotation', 'Standing banded shoulder internal rotation', 'Elbow-at-side band internal rotation'], bodyPart: 'Shoulders (rotator cuff, subscapularis)', secondary: ['Chest'],
  equipment: ['Resistance band', 'Rack (band anchor)'], mechanics: 'Isolation (shoulder internal rotation)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['pec_r', 'ant_deltoid_r'], synergist: ['lats_r'], stabilizer: ['infraspinatus_r', 'rhomboids_midtrap_r', 'forearm_flexors_r', 'core'] },
  notes: { pec_r: 'Internal rotator of the shoulder alongside subscapularis, which the rig has no separate group for (clinical opinion).', ant_deltoid_r: 'Assists internal rotation (clinical opinion).', lats_r: 'Assists internal rotation (clinical opinion).', infraspinatus_r: 'Controls the return as the band pulls the arm out (Reinold 2004).', rhomboids_midtrap_r: 'Hold the shoulder blade set (clinical opinion).', core: 'Keeps the trunk square to the band (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the hand turns in, breathe in as it returns.', cadence: 'About 1.6 s in, 0.5 s hold, 2 s out' },
  rx: { reps: '12-20 per side', tempo: '2-0-2-0', progression: 'Stronger band, or step farther from the rack' },
  ph: [['Set the elbow', 0.6, 'Side-on to the rack, band at elbow height on your right; elbow bent 90 degrees at the side, hand turned out.'], ['Rotate in', 1.6, 'Breathe out and swing the hand in across the belly; the elbow stays by the ribs.'], ['Hold', 0.5, 'Pause with the forearm across the belly.'], ['Return', 2.0, 'Breathe in and let the hand turn back out slowly against the band.'], ['Reset', 0.4, 'Stop at about 45 degrees out; repeat, then switch sides.']],
  mistakes: [['Elbow drifting away from the side', 'Keep the elbow a fist width from the ribs; a rolled towel helps.'], ['Turning the trunk', 'Only the forearm swings; hips and shoulders stay square.'], ['Wrist bending', 'Keep the wrist straight, thumb up.']],
  kin: [['Upper arm', 'By the side, elbow bent 90 degrees (clinical opinion)', []], ['Internal rotation', 'From about 45 degrees out to the forearm across the belly; elastic rotator cuff work is standard rehab practice (Reinold 2004)', ['reinold2004']], ['Elbow flexion', 'About 90 degrees, held (clinical opinion)', []], ['Band', 'Elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { modify: ['Pain at the front of the shoulder: make the arc smaller.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Arm abducted to 90 degrees (advanced).'] },
  act: { pec_r: [0.1, 0.55], ant_deltoid_r: [0.1, 0.35], lats_r: [0.1, 0.3], infraspinatus_r: [0.1, 0.25], rhomboids_midtrap_r: [0.1, 0.2], forearm_flexors_r: [0.2, 0.3], core: [0.1, 0.2] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Hand turns in across the belly' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const base = F3.standing({ stance: 12, knee: 6 });
const P0 = clone(base.pose);
P0.ch.sc_r = { protract: 0, elevate: 0 };
P0.ch.shoulder_l = { plane: 10, elev: 8, axial: 10 }; P0.ch.elbow_l = { flex: 12 }; P0.ch.wrist_l = { pron: 80, flex: 0, dev: 0 };
const D2R = Math.PI / 180, S = L.fk(P0, base.contacts).shoulder_r.p;
const u = V.norm([0.05, -1, 0.17]), E = V.add(S, V.scale(u, L.UA - 0.05));
const fwd = V.norm(V.sub([1, 0, 0], V.scale(u, u[0]))), out = V.norm(V.cross(fwd, u)).map((v) => -v);
const ROT = [ENV('R0', 45), 26, 5, -18, ENV('R1', -40)]; // forearm angle from straight ahead (deg, + = out to the side)
const keys = [], err = [];
let g = { plane: 40, elev: 12, axial: 0, flex: 90, pron: 90 };
for (const phi of ROT) {
  const d = V.add(V.scale(fwd, Math.cos(phi * D2R)), V.scale(out, Math.sin(phi * D2R))), palm = V.norm(V.cross([0, 1, 0], d));
  const q = F3.solveArm(P0, { wrist: V.add(E, V.scale(d, L.FA - 0.3)), elbow: E, palm, wPalm: 5, guess: g });
  err.push(q.__err); delete q.__err; g = F3.armGuess(q); keys.push(q);
}
const FS = [0, 0.25, 0.5, 0.75, 1];
const { poses, keyframes } = G10.repKeys(m, keys, FS);
const W0 = L.fk(poses.k0, base.contacts), g0 = B.feetStrands(W0)[0][1];
const AX = r1(g0[0] + ENV('AXD', -4)), AZ = ENV('AZ', 70), AY = r1(g0[1]);
const rk = BC.uprightZ(AX, AZ, { toward: 1, hookY: 140 }), ANCHOR = rk.anchor(AY);
const ex = H.module_(m, base.contacts, poses, keyframes);
ex.props = [rk.prop, BC.band('band', { joint: 'wrist_r' }, ANCHOR)];
const rep = G10.bandCheck(m.exercise.id, ex, { minLine: 0.3 });
let elbowMove = 0; for (const k of Object.keys(poses)) elbowMove = Math.max(elbowMove, V.len(V.sub(L.fk(poses[k], base.contacts).elbow_r.p, W0.elbow_r.p)));
if (elbowMove > 1) { console.error(`FAIL: elbow moves ${elbowMove.toFixed(2)} cm`); process.exitCode = 1; }
const hc = K.minProbe((W) => K.handClear(W, 'r', { r: 1.5 })); H.loopReport(ex, { probe: hc.probe });
if (hc.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(hc)}`); process.exitCode = 1; }
const Wt = L.fk(poses.k4, base.contacts), set = H.setKin(ex);
const foreOut = (W) => { const v = V.sub(W.wrist_r.p, W.elbow_r.p); return Math.round(Math.atan2(v[2], v[0]) / D2R); };
set('Upper arm', 'setup', `By the side, ${K.d0(K.humElev(W0))} from the trunk line`); set('Upper arm', 'peak', `Unchanged (elbow moves ${elbowMove.toFixed(1)} cm)`);
set('Internal rotation', 'setup', `Forearm ${foreOut(W0)}° out from straight ahead`); set('Internal rotation', 'peak', `Forearm ${-foreOut(Wt)}° across the belly`);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(W0))}`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))}`);
set('Band', 'setup', `Looped round the rack upright on the right at ${AY} cm (hand height), ${AZ} cm right of the midline; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm with the forearm across the belly; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s turned out'); set('Tempo', 'peak', '1.6 s in, 0.5 s hold, 2.0 s back');
console.log(`Band Standing Internal Rotation: wrote ${K.finish(ex, rep)}\n  ${JSON.stringify({ err, elbowMove: +elbowMove.toFixed(2), anchor: ANCHOR, hand: hc.d, ...rep })}`);
