// Weighted Standing Curl: standing tall, feet hip width (planted),
// one weight plate held by its rim at 3 and 9 o'clock in front of the thighs, palms facing each other. Elbows pinned at the
// sides, the plate curls up toward the chest (the plate tilting back with the forearms past horizontal), short squeeze,
// slow lowering. Bilateral. The plate centre travels on an arc about the elbow line; both hands are solved onto the rim with
// b7-31 twoGrip with elbow targets at the sides; gear: two-hand plate (src/gear/bars.js).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('weighted-standing-curl');
const P8 = require('./families/b8-23');
const ID = meta.exercise.id;

const D = 40, GW = B.GB.plateGripWidth(D), HW = GW / 2, opt = { two: true, D, thick: 4 }, N = 6;
const T0 = +(process.env.T0 || 36), T1 = +(process.env.T1 || 122);
const base = B.F.standing({ stance: 12, knee: 4 });
const W = L.fk(base.pose, base.contacts), S = W.shoulder_r.p;
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 20, elev: 8, axial: 0 }; ref.ch.elbow_r = { flex: 90 }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
const Wr = L.fk(ref, base.contacts), FA = V.len(V.sub(B.EQ.gripPoint(Wr, 'r').p, Wr.elbow_r.p));
const UA = V.len(V.sub(W.elbow_r.p, S));
function key(th, prev, f) {
  const p = clone(base.pose);
  const ex = S[0] + 4 + 3 * f, ey = S[1] - UA + 1 + 1.5 * f, ez = S[2] + 1;
  const t = th * B.D2R, tau = Math.max(0, th - 95) * B.D2R;
  const cx = ex + Math.sqrt(Math.max(1, FA * FA - (HW - ez) ** 2)) * Math.sin(t), cy = ey - Math.sqrt(Math.max(1, FA * FA - (HW - ez) ** 2)) * Math.cos(t);
  const c = [cx, cy, 0], h = [0, 0, 1], ax = [-Math.sin(tau), Math.cos(tau), 0];
  return B.twoGrip(p, { r: { g: V.add(c, V.scale(h, HW)), axis: ax, palm: [0, 0, -1], elbow: [ex, ey, ez], wElbow: 0.6 }, l: { g: V.sub(c, V.scale(h, HW)), axis: ax, palm: [0, 0, 1], elbow: [ex, ey, -ez], wElbow: 0.6 } },
    { guess: prev, seeds: [[20, 10, 0, th, 90], [40, 15, -20, th, 70]], contacts: base.contacts, wDir: 1 });
}
const { poses, err } = P8.solveSeq([...B.fsOf(N).map((f, i) => [`k${i}`, (prev) => key(T0 + (T1 - T0) * f, prev, f)]), ['sq', (prev) => key(T1 + 3, prev, 1)]]);
const kf = B.raiseFrames(meta, N, { hold: 'sq' });
const ex = B.H.module_(meta, base.contacts, poses, kf);
ex.props = [B.GB.plateProp(opt)];
const W0 = L.fk(poses.k0, base.contacts), Wt = L.fk(poses.sq, base.contacts);
const ua = (Wx) => B.deg(V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), [0, -1, 0]));
B.kin(ex, {
  'Elbow flexion': [`${B.deg(B.elbowAng(W0))} (plate at the thighs)`, `${B.deg(B.elbowAng(Wt))} (plate in front of the chest)`],
  'Upper arm': [`${ua(W0)} from vertical`, `${ua(Wt)} from vertical (elbows stay at the sides)`],
  Grip: [`Rim at 3 and 9 o'clock, palms facing each other, ${r1(GW)} cm between the grip points (${D} cm plate)`, 'Unchanged'],
  Tempo: ['Pause 0.5 s at the thighs', '1.2 s up, 0.3 s squeeze, 2.2 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (Wx) => ({ caps: [], discs: [B.GB.plateAt(Wx, opt)] }), skip: /^(hand|thumb)_/, probe: B.armProbe(), log: { err, FA: r1(FA) } });
