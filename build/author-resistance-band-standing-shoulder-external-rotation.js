// Resistance Band Standing Shoulder External Rotation.
// Standing tall, feet hip width (planted leg contacts). Both upper arms by
// the sides (elbows a fist's width from the ribs, bent 90 degrees), forearms pointing forward, a band held between the
// hands. The forearms swing out about the still upper arms like opening doors, stretching the band, to about 45 degrees
// out, then return slowly. Bilateral (right arm solved, left mirrored). Arm geometry as in
// author-resistance-band-standing-external-rotation.js.
const L = require('./lib');
const { V, R, r1, clone } = L;
const F3 = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const BC = require('./families/b5-bandcore');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-standing-shoulder-external-rotation.json');
const ROT = [4, 46]; // forearm angle out from straight ahead (deg)
const st = F3.standing({ stance: 12, knee: 6 });
const P0 = clone(st.pose); P0.ch.sc_r = { protract: 0, elevate: 0 }; P0.ch.sc_l = { protract: 0, elevate: 0 };
const spec = (f) => ({
  at: (S) => {
    const u = V.norm([0.05, -1, 0.17]), E = V.add(S, V.scale(u, L.UA - 0.05));
    const fwd = V.norm(V.sub([1, 0, 0], V.scale(u, u[0]))), out = V.norm(V.cross(fwd, u)).map((v) => -v);
    const phi = (ROT[0] + (ROT[1] - ROT[0]) * f) * R.DEG, d = V.add(V.scale(fwd, Math.cos(phi)), V.scale(out, Math.sin(phi)));
    return { wrist: V.add(E, V.scale(d, L.FA - 0.3)), elbow: E, wElbow: 5, palm: V.norm(V.cross([0, 1, 0], d)), wPalm: 4, guess: { plane: 40, elev: 12, axial: 0, flex: 90, pron: 90 } };
  },
});
let span = [1e9, -1e9], bandClear = { d: 1e9 };
X.build(meta, {
  base: { pose: P0, contacts: st.contacts }, FS: [0, 0.25, 0.5, 0.75, 1], spec, mode: 'mirror',
  props: () => [BC.band('band', { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' }, null)],
  extraCheck: (ex, { keys, contacts }) => {
    // the band between the hands stays in front of the body; the elbows stay put
    const H = require('./families/hips');
    H.loopReport(ex, { probe: (W, pz, t) => {
      const a = EQ.gripPoint(W, 'r').p, b = EQ.gripPoint(W, 'l').p, w = V.len(V.sub(a, b)); span = [Math.min(span[0], w), Math.max(span[1], w)];
      const c = EQ.lineClear(W, a, b, 0.6, { skip: /^(hand|thumb|forearm)_/ }); if (c.d < bandClear.d) bandClear = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
    } });
    let mv = 0; const E0 = L.fk(keys[0], contacts).elbow_r.p; for (const k of keys) mv = Math.max(mv, V.len(V.sub(L.fk(k, contacts).elbow_r.p, E0)));
    if (bandClear.d < 0.5 || mv > 1) { console.error(`FAIL ${meta.exercise.id}: band ${JSON.stringify(bandClear)} elbow moves ${mv.toFixed(2)}`); process.exitCode = 1; }
  },
  rows: (set, { W0, WN }) => {
    const out = (W) => { const v = V.sub(W.wrist_r.p, W.elbow_r.p); return Math.round(Math.atan2(v[2], v[0]) / R.DEG); };
    set('External rotation', 'setup', `Forearms ${out(W0)} degrees out from straight ahead`); set('External rotation', 'peak', `Forearms ${out(WN)} degrees out`);
    set('Upper arm', 'setup', 'By the sides, elbows a fist\'s width from the ribs'); set('Upper arm', 'peak', 'Unchanged (elbows still)');
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Band', 'setup', `Held between the hands, ${Math.round(span[0])} cm between the grips`); set('Band', 'peak', `Stretched to ${Math.round(span[1])} cm; at least ${bandClear.d} cm in front of the body`);
    set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.2 s out, 0.5 s hold, 1.8 s back');
  },
});
