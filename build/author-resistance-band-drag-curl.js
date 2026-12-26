// Resistance Band Drag Curl: standing tall on the band,
// feet hip width (planted leg contacts), one band per hand under the ball of each foot. Hands start in front of the thighs,
// palms forward. Instead of pivoting about a fixed elbow, the elbows travel back as the hands "drag" straight up close to
// the front of the body to the lower chest, then lower the same way. Wrist path set directly (rising along the body), the
// elbow placed behind (b3-shoulders elbowFor), palm on the flexion side of the forearm. Bilateral (right solved, mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'resistance-band-drag-curl', name: 'Resistance Band Drag Curl', url: '',
  aliases: ['Band drag curl', 'Banded drag curl', 'Elbows-back band curl'], bodyPart: 'Upper Arms (biceps)', secondary: ['Forearms', 'Rear of the shoulders'],
  equipment: ['Resistance band (two, or one long band under both feet)'], mechanics: 'Isolation (elbow) with shoulder extension', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: both('biceps'), synergist: both('forearm_flexors', 'post_deltoid'), stabilizer: [...both('forearm_extensors', 'rhomboids_midtrap'), 'core'] },
  notes: { biceps_r: 'Flexes the elbow; with the elbows drawn back the long head works from a lengthened shoulder position (Oliveira 2009).', post_deltoid_r: 'Draws the elbows back (clinical opinion).', forearm_flexors_r: 'Grip and assist elbow flexion (Marcolin 2018).', rhomboids_midtrap_r: 'Hold the shoulder blades back (clinical opinion).', core: 'Keeps the trunk upright (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the hands drag up, breathe in as they lower.', cadence: 'About 1.2 s up, 0.4 s squeeze, 1.8 s down' },
  rx: { reps: '10-15', tempo: '1-0-2-0', progression: 'Stronger band' },
  ph: [['Arms long', 0.6, 'Stand on the bands, hands in front of the thighs, palms forward.'], ['Drag up', 1.2, 'Breathe out and drag the hands straight up the front of the body as the elbows travel back.'], ['Squeeze', 0.4, 'Hands at the lower chest, elbows behind you; squeeze.'], ['Lower', 1.8, 'Breathe in and lower the hands the same way, close to the body.'], ['Reset', 0.4, 'Arms long; repeat.']],
  mistakes: [['Elbows flaring out', 'Drive the elbows straight back, not out to the sides.'], ['Hands drifting away from the body', 'Keep the hands close, as if dragging them up the shirt.'], ['Shrugging', 'Keep the shoulders down and the chest proud.'], ['Leaning back', 'Stay tall; use a lighter band.']],
  kin: [['Elbow flexion', 'About 20 to 120 degrees (clinical opinion); elbow flexion with a supinated grip loads the biceps (Coratella 2023)', ['coratella2023']], ['Elbow position', 'Elbows travel behind the trunk line as the hands rise (shoulder extension biases the long head, Oliveira 2009)', ['oliveira2009']], ['Hand path', 'Close to the front of the body (clinical opinion)', []], ['Band', 'Elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { modify: ['Front of the shoulder uncomfortable: stop the elbows at the trunk line.'], regressions: ['Band standard biceps curl.'], progressions: ['Stronger band.', 'Pause 2 s at the top.'] },
  act: { biceps_r: [0.2, 0.85], biceps_l: [0.2, 0.85], forearm_flexors_r: [0.3, 0.6], forearm_flexors_l: [0.3, 0.6], post_deltoid_r: [0.1, 0.4], post_deltoid_l: [0.1, 0.4], forearm_extensors_r: [0.2, 0.35], forearm_extensors_l: [0.2, 0.35], rhomboids_midtrap_r: [0.1, 0.3], rhomboids_midtrap_l: [0.1, 0.3], core: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Hands drag up the body' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const st = F.standing({ stance: 12, knee: 6 });
const base = clone(st.pose); base.ch.sc_r = { protract: -2, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const S0 = L.fk(base, st.contacts).shoulder_r.p;
const E0 = V.add(S0, V.scale(V.norm([0.05, -1, -0.03]), L.UA)), W0 = V.add(E0, V.scale(V.norm([0.3, -1, -0.02]), L.FA - 0.3));
const W1 = [S0[0] + ENV('TX', 13), S0[1] - ENV('TY', 22), S0[2] - 3];
const wristAt = (f) => { const k = G => G; const w = V.lerp(W0, W1, f); w[0] += ENV('BOW', 4) * Math.sin(Math.PI * f); return w; };
const probe = K.minProbe((W) => K.handClear(W, 'r', { r: 2 }));
const R = K.armMod(m, {
  base: { pose: base, contacts: st.contacts }, guess: { plane: -40, elev: 10, axial: 20, flex: 16, pron: 0 },
  spec: (f) => ({ sc: { protract: r1(-2 - 6 * f), elevate: 0 }, at: (S) => { const w = wristAt(f), e = F.elbowFor(S, w, [-1, -0.4, ENV('HZ', 0.6)]); return { wrist: w, elbow: e, wElbow: 1, palm: K.sagPalm(V.sub(w, e)), wPalm: 3 }; } }),
  props: () => B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium }), skip: /^(hand|thumb|forearm|foot)_/, probe: probe.probe,
});
if (probe.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(probe)}`); process.exitCode = 1; }
const { ex, rep, Wb, Wt } = R, set = H.setKin(ex);
const back = (W) => r1(W.elbow_r.p[0] - W.shoulder_r.p[0]);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))} (arms nearly straight)`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))} at the top`);
set('Elbow position', 'setup', `Elbow ${back(Wb)} cm in front of the shoulder joint`); set('Elbow position', 'peak', `Elbow ${-back(Wt)} cm behind the shoulder joint`);
set('Hand path', 'setup', 'In front of the thighs'); set('Hand path', 'peak', `At the lower chest; hands at least ${r1(probe.d + 2)} cm off the body over the loop`);
set('Band', 'setup', `One band per hand under the ball of each foot; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the top; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms long'); set('Tempo', 'peak', '1.2 s up, 0.4 s squeeze, 1.8 s down, 0.4 s pause');
console.log(`Resistance Band Drag Curl: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(R.err)} probe ${JSON.stringify(probe)}\n  ${JSON.stringify(rep)}`);
