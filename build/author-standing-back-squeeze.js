// Standing Back Squeeze: standing
// tall, feet hip width (planted). The arms start in front with the elbows bent 90 degrees, close together at shoulder height
// and the forearms upright; the elbows open out and back to beside the shoulders (a goal-post position) while the shoulder
// blades pinch together (clavicle retraction), hold two seconds, and come back together in front. Bodyweight. Bilateral.
// Body from the lunge family (lunge.js stand); arms by L.armToTarget with an elbow target, mirrored.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const T = require('./families/b7-10');
const meta = require('./meta/standing-back-squeeze.json');

const F = makeFamily({ toe: 6, half: 9 });
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
// key arms: sc (clavicle), elbow position from the shoulder [fwd, up, out], forearm upright
let guess = [80, 90, 0];
function arms(f) {
  return (p0) => {
    const p = clone(p0); p.ch.sc_r = { protract: r1(12 - 32 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
    const S = L.fk(p).shoulder_r.p;
    const el = V.add(S, [r1(23 - 31 * f), -4, r1(-6 + 27 * f)]), wr = V.add(el, [r1(3 - 3 * f), L.FA - 1, 0]);
    const q = L.armToTarget(p, wr, { wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.002, guess, extra: (W) => V.sub(W.elbow_r.p, el).map((v) => v * 2) });
    guess = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
    for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
    return q;
  };
}
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = F.pose(Object.assign(clone(stand), { arms: arms(f) })); });
poses.hold = F.pose(Object.assign(clone(stand), { arms: arms(1.04) }));
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'k0' }, ...FS.map((f, i) => ({ t: +(ph.squeeze.start + (ph.squeeze.end - ph.squeeze.start) * f).toFixed(3), pose: `k${i}` })),
  { t: 3.0, pose: 'hold' }, { t: ph.hold.end, pose: 'k4' }, ...FS.slice(0, 4).reverse().map((f, k) => ({ t: +(ph.return.start + (ph.return.end - ph.return.start) * (k + 1) / 4).toFixed(3), pose: `k${3 - k}` })), { t: D, pose: 'k0' }];
keyframes.splice(1, 1, { t: ph.squeeze.start, pose: 'k0' });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, []));
const sc = T.holdScan(ex, []), rep = F.report(ex);
const W0 = F.fk(poses.k0), W1 = F.fk(poses.k4), set = T.setKin(ex);
const el = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
set('Scapular retraction', 'setup', `Clavicle protraction ${poses.k0.ch.sc_r.protract}° (reaching forward)`); set('Scapular retraction', 'peak', `${poses.hold.ch.sc_r.protract}° (shoulder blades pinched)`);
set('Elbows', 'setup', `${r1(2 * W0.elbow_r.p[2])} cm apart in front, elbow angle ${Math.round(el(W0))}°`); set('Elbows', 'peak', `${r1(2 * W1.elbow_r.p[2])} cm apart, ${r1(W1.elbow_r.p[0] - W1.shoulder_r.p[0])} cm from the shoulder line, ${r1(W1.elbow_r.p[1] - W1.shoulder_r.p[1])} cm from shoulder height`);
set('Tempo', 'setup', 'Arms in front 0.8 s'); set('Tempo', 'peak', '1.2 s back, 2 s hold, 1.5 s forward');
const tf = L.V.angle(L.V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(tf + 5) };
console.log(`Standing Back Squeeze: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(sc)} elbows ${W0.elbow_r.p.map(r1)} -> ${W1.elbow_r.p.map(r1)}`);
T.gate('standing-back-squeeze', sc, { slide: rep.slide, extra: [W0.elbow_r.p[2] < 3 && 'elbows cross the midline'] });
