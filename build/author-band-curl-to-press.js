// Band Curl to Press: standing tall on the band, feet hip
// width (planted leg contacts), one band per hand under the ball of each foot. Arms long, palms forward; curl both hands to
// the shoulders with the elbows by the sides, then turn the palms forward as the elbows come up a little in front, and
// press both hands overhead to nearly straight arms; reverse the path back down (lower from the press to the shoulders,
// uncurl to the thighs). Right arm solved on one continuous path (curl about a near-fixed elbow, a short turn, then the
// b4-shoulders2 press path), left mirrored. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const B5 = require('./families/b5-bandpush');
const B6 = require('./families/b6-11');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'band-curl-to-press', name: 'Band Curl to Press', url: '',
  aliases: ['Band biceps curl to shoulder press', 'Resistance band curl and press', 'Band curl press combo'], bodyPart: 'Shoulders and upper arms', secondary: ['Biceps', 'Triceps', 'Upper back'],
  equipment: ['Resistance band (two, or one long band under both feet)'], mechanics: 'Compound (elbow, then shoulder and elbow)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: both('biceps', 'ant_deltoid', 'lat_deltoid'), synergist: both('triceps', 'forearm_flexors', 'upper_traps', 'serratus'), stabilizer: [...both('obliques', 'forearm_extensors'), 'core'] },
  notes: { biceps_r: 'Curls the band to the shoulders (Coratella 2023).', ant_deltoid_r: 'Main mover of the press (Saeterbakken 2013).', lat_deltoid_r: 'Assists the press (Saeterbakken 2013).', triceps_r: 'Extends the elbows overhead (clinical opinion).', upper_traps_r: 'Upwardly rotate the shoulder blades (clinical opinion).', serratus_r: 'Upwardly rotates the shoulder blades (clinical opinion).', core: 'Keeps the ribs down overhead (clinical opinion).' },
  breathing: { pattern: 'Breathe out through the curl and press, breathe in on the way down.', cadence: 'About 2.2 s up (curl and press), 0.4 s at the top, 2.6 s down' },
  rx: { reps: '8-12', tempo: '2-0-3-0', progression: 'Stronger band' },
  ph: [['Arms long', 0.6, 'Stand on the bands, feet a little wider than the hips; hands in front of the thighs, palms forward.'], ['Curl, then press', 2.2, 'Breathe out, curl the hands to the shoulders, turn the palms forward and press straight overhead.'], ['Top', 0.4, 'Arms nearly straight overhead, ribs down.'], ['Lower and uncurl', 2.6, 'Breathe in, lower the hands to the shoulders, then uncurl them slowly to the thighs.'], ['Reset', 0.4, 'Arms long; repeat.']],
  mistakes: [['Arching the low back overhead', 'Brace and squeeze the glutes; ribs down.'], ['Swinging the curl', 'Keep the elbows by the sides for the curl.'], ['Pressing forward', 'Finish with the hands over the shoulders.'], ['Rushing the lowering', 'Control the band all the way down.']],
  kin: [['Elbow flexion', 'Curl to about 130 degrees, then extend overhead (Coratella 2023)', ['coratella2023']], ['Shoulder elevation', 'From the side to about 160 degrees overhead (Saeterbakken 2013)', ['saeterbakken2013']], ['Band', 'Under the balls of the feet; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { modify: ['Shoulder discomfort overhead: stop the press at forehead height.'], regressions: ['Band standard biceps curl and band overhead press done separately.'], progressions: ['Stronger band.'] },
  act: { biceps_r: [0.15, 0.6], biceps_l: [0.15, 0.6], ant_deltoid_r: [0.15, 0.8], ant_deltoid_l: [0.15, 0.8], lat_deltoid_r: [0.12, 0.7], lat_deltoid_l: [0.12, 0.7], triceps_r: [0.12, 0.7], triceps_l: [0.12, 0.7], forearm_flexors_r: [0.25, 0.5], forearm_flexors_l: [0.25, 0.5], upper_traps_r: [0.12, 0.45], upper_traps_l: [0.12, 0.45], serratus_r: [0.12, 0.4], serratus_l: [0.12, 0.4], obliques_r: [0.12, 0.25], obliques_l: [0.12, 0.25], forearm_extensors_r: [0.15, 0.3], forearm_extensors_l: [0.15, 0.3], core: [0.2, 0.35] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Curl to the shoulders, then press overhead' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const st = F.standing({ stance: 17, knee: 6 });
const base = clone(st.pose); base.ch.sc_r = { protract: -2, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const S0 = L.fk(base, st.contacts).shoulder_r.p;
const E0 = V.add(S0, V.scale(V.norm([0.08, -1, 0.08]), L.UA)), E1 = V.add(S0, V.scale(V.norm([0.25, -1, 0.1]), L.UA));
const curl = G10.curlPath({ elbow0: E0, elbow1: E1, a0: 18, a1: 132, fwd: [1, 0, 0], palm: 'sup' });
// press phase as in author-resistance-band-overhead-shoulder-press.js: hands start in front of the shoulders, a little
// wider than them, and rise nearly straight up, drifting back over the shoulders at the end
const WZ = ENV('WZ', 15), WX = ENV('WX', 14), TOPZ = ENV('TOPZ', 9), TOPX = ENV('TOPX', 4);
const BP = require('./families/b5-bandpull');
function press(S, f) {
  const e = G10.ease(f), w0 = V.add(S, [WX, 1, WZ]), w1 = V.add(S, [TOPX, Math.sqrt(L.reach(9) ** 2 - TOPX ** 2 - TOPZ ** 2), TOPZ]);
  const wrist = [w0[0] + (w1[0] - w0[0]) * Math.pow(f, 2.2), w0[1] + (w1[1] - w0[1]) * e, w0[2] + (w1[2] - w0[2]) * Math.pow(f, 2)];
  return { wrist, elbow: F.elbowFor(S, wrist, V.norm(G10.lerp([0.35, -1, 0.5], [0.05, -0.2, 1], f))), wElbow: 1, palm: [1, 0, 0], wPalm: 2 };
}
const C1 = 0.42, P0 = 0.6; // curl ends, press starts
const ease = (u) => u * u * (3 - 2 * u);
function at(S, f) {
  if (f <= C1) return curl(S, f / C1);
  if (f >= P0) return press(S, (f - P0) / (1 - P0));
  // turn: palms rotate from facing back (top of the curl) through facing in to facing forward, elbows come up and out
  const c = curl(S, 1), p = press(S, 0), u = ease((f - C1) / (P0 - C1));
  const palm = u < 0.5 ? BP.slerp(c.palm, [0, 0, -1], u * 2) : BP.slerp([0, 0, -1], [1, 0, 0], u * 2 - 1);
  return { wrist: V.lerp(c.wrist, p.wrist, u), elbow: V.lerp(c.elbow, p.elbow, u), wElbow: 1, palm, wPalm: 2 };
}
const FS = [0, 0.105, 0.21, 0.315, 0.42, 0.465, 0.51, 0.555, 0.6, 0.7, 0.8, 0.9, 1];
const hc = K.minProbe((W) => K.handClear(W, 'r', { r: 2 }));
const R = K.armMod(m, {
  base: { pose: base, contacts: st.contacts }, FS, guess: { plane: 60, elev: 8, axial: -30, flex: 16, pron: 0 },
  spec: (f) => ({ sc: { protract: r1(-2 + 5 * Math.max(0, f - C1)), elevate: r1(12 * Math.max(0, (f - P0) / (1 - P0)) ** 2) }, at: (S) => at(S, f) }),
  props: () => B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.light }), skip: B6.FEET_SKIP, probe: hc.probe, maxJump: 5,
});
if (hc.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(hc)}`); process.exitCode = 1; }
const { ex, rep, Wb, Wt } = R, set = H.setKin(ex), Wc = L.fk(ex.poses.k4, st.contacts);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))} (arms long)`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wc))} at the top of the curl, ${K.d0(K.elbowAng(Wt))} overhead`);
set('Shoulder elevation', 'setup', `${K.d0(K.humElev(Wb))}`); set('Shoulder elevation', 'peak', `${K.d0(K.humElev(Wt))} overhead`);
set('Band', 'setup', `One band per hand under the ball of each foot; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm overhead; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms long'); set('Tempo', 'peak', '2.2 s curl and press, 0.4 s at the top, 2.6 s down, 0.4 s pause');
console.log(`Band Curl to Press: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(R.err)} hand ${JSON.stringify(hc)}\n  ${JSON.stringify(rep)}`);
