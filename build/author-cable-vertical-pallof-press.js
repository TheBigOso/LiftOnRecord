// Cable Vertical Pallof Press:
// standing tall side-on to a cable tower, feet about hip width (planted leg
// contacts), the pulley at chest height on the athlete's right (authored right; the player mirrors). Both hands hold the
// D-handle together against the middle of the chest (attach wrist_r with wrist_l), press it straight up until the arms are
// overhead, hold square against the cable's turning and side-bending pull, and bring it back down. The pelvis, trunk and
// head do not move (anti-rotation). Hand-path method of author-cable-half-kneeling-pallof-press.js on a standing base
// (b3-shoulders standing), the path going up instead of out.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandcore');
const meta = require('./meta/cable-vertical-pallof-press.json');
const S3 = require('./families/b3-shoulders');

const ID = 'cable-vertical-pallof-press';
const base = S3.standing({ stance: 12, toe: 8, knee: 6 });
const P0 = base.pose; P0.ch.sc_r = { protract: 4, elevate: 0 }; P0.ch.sc_l = { protract: 4, elevate: 0 };
const W0 = L.fk(P0, base.contacts), S0 = W0.shoulder_r.p;
const GZ = 2.6;                                       // grip points 5.2 cm apart: hands side by side on the D-handle
const CHEST = [r1(S0[0] + 21), r1(S0[1] - 10)];       // handle against the lower breastbone (x, y)
const OUT = [r1(S0[0] + 12), r1(S0[1] + 52)];         // overhead and a little forward, elbows nearly straight
const ANCHOR = [CHEST[0], CHEST[1], 110];             // pulley beside the body on the right at chest height
// hand key at fraction f of the press: grip on the line chest -> out; at the chest the forearms angle in (palms face in
// and a little back, wrists straight, elbows down by the ribs), squaring up to straight ahead at arm's length
const spec = (f) => (W) => {
  const g = [CHEST[0] + 1.5 * Math.sin(Math.PI * f) + (OUT[0] - CHEST[0]) * f ** 3, CHEST[1] + (OUT[1] - CHEST[1]) * f, GZ]; // up in front of the face, then back over the head
  const palm = V.norm(V.lerp([-0.75, 0, -0.66], [0, 0, -1], f));
  return { grip: g, palm, wPalm: 2, guess: { plane: 25 + 40 * f, elev: 20 + 140 * f, axial: 14, pron: 70, flex: 120 - 110 * f } };
};
const FR = { start: 0, p10: 0.1, p20: 0.2, p30: 0.3, p40: 0.4, p50: 0.5, p60: 0.6, p70: 0.7, p80: 0.8, p90: 0.9, out: 1 };
const poses = {}, err = {};
let gPrev = null; // chain each key's guess from the previous key (one continuous arm branch)
for (const [n, f] of Object.entries(FR)) {
  const sp = (W) => { const o = spec(f)(W); if (gPrev) o.guess = { ...gPrev }; return o; };
  let p = B5.armSide(P0, base.contacts, 'r', sp); err[n] = p.__err;
  p = B5.armSide(p, base.contacts, 'l', sp); delete p.__err;
  gPrev = C.guessOf(p); poses[n] = p;
}
poses.hold = clone(poses.out);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'start' }, ...seg(ph.press.start, ph.press.end, ['start', 'p10', 'p20', 'p30', 'p40', 'p50', 'p60', 'p70', 'p80', 'p90', 'out']), { t: ph.hold.end, pose: 'hold' },
  ...seg(ph.return.start, ph.return.end, ['hold', 'p90', 'p80', 'p70', 'p60', 'p50', 'p40', 'p30', 'p20', 'p10', 'start']).slice(1), { t: D, pose: 'start' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [EQ.cableTower(ANCHOR, { offset: [0, 12] }),
  { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
C.gate(ID, rep, { minLine: 0.5 });
C.limits(poses);
const BC = B5.scan(ex, { still: meta.checks.stillJoints, measure: B5.MEASURE.kneeFlexion });
if (BC.drift > 0.05) { console.error(`FAIL ${ID}: still joints drift ${BC.drift}`); process.exitCode = 1; }
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(BC.peak - 6), max: Math.ceil(BC.peak + 6) };
const Ws = L.fk(poses.start, base.contacts), Wo = L.fk(poses.out, base.contacts), set = H.setKin(ex), mid = (W) => EQ.barAt(W).c;
set('Trunk rotation', 'setup', 'Square to the front'); set('Trunk rotation', 'peak', 'None: pelvis and shoulders stay square (still joints)');
set('Hand travel', 'setup', `Handle against the chest, ${Math.round(mid(Ws)[0] - Ws.spine_t6.p[0])} cm in front of the spine at T6, ${Math.round(mid(Ws)[1])} cm high`);
set('Hand travel', 'peak', `${Math.round(mid(Wo)[1] - mid(Ws)[1])} cm straight up, finishing overhead; pulley ${ANCHOR[2]} cm to the side`);
set('Elbow flexion', 'setup', B5.deg(C.elbowAng(Ws))); set('Elbow flexion', 'peak', B5.deg(C.elbowAng(Wo)));
set('Stance', 'setup', `Standing, feet about hip width, knees soft (${B5.deg(H.kneeOf(Ws, 'r'))})`); set('Stance', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s at the chest'); set('Tempo', 'peak', '1 s up, 1.5 s hold, 1 s down, 0.5 s pause');
console.log(`Cable Vertical Pallof Press: wrote ${L.write(ex)}\n  arm err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  drift ${BC.drift} peak knee ${BC.peak} kneel ${JSON.stringify(base.info)}`);
