// Bar Band Side Bend Press.
// Standing on
// the bands, feet a little wider than the hips, knees soft (planted leg contacts); a light bar held overhand at the front
// of the shoulders, a band running from under each foot up to each end of the bar. The bar is pressed overhead while the
// trunk bends sideways to the left (a bent-press style side lean, about 18 degrees), finishing with the arms straight
// over the shoulders in line with the leaning trunk; then the trunk straightens as the bar returns to the shoulders. The
// hands are placed in the upper-trunk frame so the bar stays square to the trunk (right arm solved, left mirrored;
// b7-07 build on a body that changes with the rep). authoredSide 'right' (lean to the left; the player mirrors).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const B8 = require('./families/b8-36');
const ID = 'bar-band-side-bend-press';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B8.meta({
  id: ID, name: 'Bar Band Side Bend Press', url: '',
  aliases: ['Band bar side-lean press', 'Band bar bent press', 'Resistance band bar lateral lean overhead press'],
  bodyPart: 'Shoulders', secondary: ['Waist (obliques)', 'Upper Arms (triceps)'], equipment: ['Band bar (light bar)', 'Resistance band (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder flexion and abduction, elbow extension, trunk lateral flexion)', plane: 'Frontal', laterality: 'Unilateral lean (to the left; mirrored for the right)', side: 'right',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'obliques_l'], stabilizer: ['obliques_r', 'core', 'spinal_extensors*', 'glute_med*', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Press the bar overhead (Campos 2020).', lat_deltoid: 'Abduct the arms as the elbows rise.', triceps: 'Straighten the elbows to lock out.', upper_traps: 'Rotate the shoulder blades upward.', serratus: 'Rotates the shoulder blades upward with the trapezius.', obliques_l: 'Bends the trunk to the left as the bar goes up.', obliques_r: 'Controls the lean and brings the trunk back upright.', core: 'Braces the trunk.', spinal_extensors: 'Hold the back long.', glute_med: 'Keeps the pelvis level over the feet.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Brace and breathe out as you press and lean, breathe in as the bar returns.', 'About 1.2 s up, short pause, about 1.8 s down'],
  rx: ['3', '8-12 each side', '1 s up, pause, 2 s down', '2 times a week', 'Heavier bands, then a slower return'],
  phases: B8.phases5(['Bar at the shoulders', 'Press and lean', 'Lockout', 'Return', 'Reset'], [
    'Stand on the bands, feet a little wider than the hips; bar at the front of the shoulders, hands a little wider than the shoulders.',
    'Press the bar overhead while bending the trunk sideways to the left.',
    'Arms straight over the shoulders in line with the trunk; ribs down, no twisting.',
    'Straighten the trunk as the bar comes back to the shoulders under control.',
    'Stand tall, bands still taut; switch sides after the set.'], { t: [0.6, 1.2, 0.4, 1.8, 0.5] }),
  mistakes: [['Twisting instead of bending sideways', 'Keep the chest facing forward; bend straight to the side.'], ['Leaning back', 'Ribs down, glutes braced.'], ['Bar drifting forward of the head', 'Finish with the arms in line with the trunk.'], ['Letting the bands yank the bar down', 'Lower over about 2 s.']],
  kin: [['Shoulder elevation', 'From about 80-90 degrees at the shoulders to about 165-175 degrees overhead (common coaching)'], ['Trunk lateral flexion', 'About 15-20 degrees to the side at lockout (common coaching)'], ['Elbow flexion', 'About 90-110 degrees at the bottom to nearly straight (common coaching)'], ['Band', 'From under each foot to each end of the bar; tension rises toward lockout (Andersen 2010)', ['andersen2010']], ['Deltoids', 'Overhead presses load the anterior and lateral deltoid (Campos 2020)', ['campos2020']], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)']],
  sources: ['andersen2010', 'campos2020'],
  safety: { cautions: ['Keep the bands under the balls of the feet so they cannot slip out.', 'Low-back or shoulder pain: press straight up without the lean (clinical opinion).'], modify: ['Smaller lean.', 'Lighter bands.'], regressions: ['Resistance band overhead shoulder press.'], progressions: ['Heavier bands.', 'Kettlebell bent press.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'shoulderLineIncl',
});
const st = F.standing({ stance: 15, knee: 8 }), contacts = st.contacts;
const LAT = ENV('LAT', 18), HALF = ENV('HALF', 9), S0z = L.fk(st.pose, contacts).shoulder_r.p[2];
const bodyAt = (f) => { const p = clone(st.pose), e = G.ease(f); p.ch.spine_l5 = { rot: 0, flex: 1, latFlex: r1(-LAT * 0.3 * e) }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: r1(-LAT * 0.4 * e) }; p.ch.spine_t6 = { rot: 0, flex: 0, latFlex: r1(-LAT * 0.3 * e) }; p.ch.neck_c7 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.head_c1 = { rot: 0, flex: 0 }; return p; };
const grip = (f) => (W) => {
  const S = W.shoulder_r.p, q = W.spine_t6.q, at = (v) => V.add(S, Q.rot(q, v)), e = G.ease(f);
  const g0 = at([ENV('FX', 12) + 5, -8, HALF]), g1 = at([4, L.reach(6) + 6, HALF]);
  const g = V.add(G.lerp(g0, g1, e), Q.rot(q, [ENV('BOW', 9) * Math.sin(Math.PI * e), 0, 0]));
  return { grip: g, axis: Q.rot(q, [0, 0, 1]), palm: Q.rot(q, [1, 0.3 * e, 0]), wPalm: 1.5, elbow: F.elbowFor(S, V.sub(g, Q.rot(q, [0, 6, 0])), Q.rot(q, G.lerp([0.3, -1, 0.5], [0, 0.2, 1], e))), wElbow: 0.4, guess: { plane: 40, elev: 80 + 90 * f, axial: 30, flex: 110 - 100 * f, pron: 0 } };
};
const { ex } = B8.gripBuild(meta, {
  bodyAt, contacts, grip, FS: Array.from({ length: 17 }, (_, i) => i / 16), sc: (f) => ({ protract: 4, elevate: r1(2 + 14 * G.ease(f)) }),
  props: () => [B8.bandBar({ length: 140 })],
  rows: (set, { W0, WN, keys, rep }) => {
    set('Shoulder elevation', 'setup', `${X.d0(G.humElev(W0))} from the trunk`); set('Shoulder elevation', 'peak', `${X.d0(G.humElev(WN))} from the trunk`);
    set('Trunk lateral flexion', 'setup', 'Upright'); set('Trunk lateral flexion', 'peak', `${LAT}° to the left (spine channels L5 / T12 / T6)`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Deltoids', 'setup', 'Bar at the front of the shoulders'); set('Deltoids', 'peak', 'Arms straight overhead');
    set('Tempo', 'setup', 'Pause 0.6 s at the shoulders'); set('Tempo', 'peak', '1.2 s up, 0.4 s lockout, 1.8 s down');
  },
});
// bands from under each foot to each end of the bar (offset out along the bar from the hand: the little-finger side)
const BARL = 140, EDGE = BARL / 2 - 3, OUT = r1(EDGE - (S0z + HALF));
ex.props.push(...['r', 'l'].map((s) => ({ id: `band_${s}`, kind: 'band', color: B5.COLOR.medium, attach: { joint: `wrist_${s}`, grip: 'handle', offset: [7.2, 2.2, OUT] }, anchorJoint: `toe_${s}` })));
const EQ = require('./families/equip'), H = require('./families/hips');
let bl = { d: 1e9 }, blen = [1e9, -1e9];
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const t = ex.timeline.duration * i / 200, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), b = EQ.barAt(W, 'handle');
  for (const [s, sg] of [['r', 1], ['l', -1]]) { const end = V.add(b.c, V.scale(b.ax, sg * EDGE)), a = W[`toe_${s}`].p, c = EQ.lineClear(W, a, end, 0.6, { skip: /^(foot|toe)_/ }); if (c.d < bl.d) bl = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; const l = V.len(V.sub(end, a)); blen = [Math.min(blen[0], l), Math.max(blen[1], l)]; } } }
H.setKin(ex)('Band', 'setup', `From under each foot to each end of the bar (${EDGE} cm from its centre); ${r1(blen[0])} cm`); H.setKin(ex)('Band', 'peak', `${r1(blen[1])} cm at lockout; at least ${bl.d} cm from the body`);
L.write(ex);
console.log(`  bands ${JSON.stringify(bl)} len ${blen.map(r1)}`);
if (bl.d < 0.3) { console.error(`FAIL ${ID}: band through the body`); process.exitCode = 1; }
const exw = require(`../src/exercises/${ID}.json`), bc = B8.barClear(exw, { length: BARL });
console.log(`  bar clearance ${JSON.stringify(bc)}`);
if (bc.d < 0) { console.error(`FAIL ${ID}: bar through the body`); process.exitCode = 1; }
