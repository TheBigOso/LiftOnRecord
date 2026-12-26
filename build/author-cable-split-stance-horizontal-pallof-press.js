// Cable Split Stance Horizontal Pallof Press:
// standing side-on to a cable tower, the pulley at chest height on the
// athlete's right (authored right; the player mirrors), in a split stance (right foot forward, left foot back, knees soft;
// planted leg contacts, b5-bandpush staggered base). Both hands hold the D-handle together against the middle of the chest
// (attach wrist_r with wrist_l), press straight out to arm's length, hold square against the cable's turning pull, and
// bring it back. The pelvis, trunk and head do not move (anti-rotation). Hand path as in
// author-cable-half-kneeling-pallof-press.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const BC = require('./families/b5-bandcore');
const B5 = require('./families/b5-bandpush');
const meta = require('./meta/cable-split-stance-horizontal-pallof-press.json');

const ID = 'cable-split-stance-horizontal-pallof-press';
const base = B5.staggered({ front: 26, back: 26, stance: 11, knee: 12 });
const P0 = clone(base.pose); P0.ch.sc_r = { protract: 4, elevate: 0 }; P0.ch.sc_l = { protract: 4, elevate: 0 };
P0.ch.head_c1 = { rot: 0, flex: 3 };
const W0 = L.fk(P0, base.contacts), S0 = W0.shoulder_r.p;
const GZ = 2.6;
const CHEST = [r1(S0[0] + 21), r1(S0[1] - 10)];
const OUT = [r1(S0[0] + 50.5), CHEST[1]];
const ANCHOR = [CHEST[0], CHEST[1], 110];
const spec = (f) => (W) => {
  const g = [CHEST[0] + (OUT[0] - CHEST[0]) * f, CHEST[1], GZ];
  const palm = V.norm(V.lerp([-0.75, 0, -0.66], [-0.25, 0, -0.97], f));
  return { grip: g, palm, wPalm: 2, guess: { plane: 25 + 60 * f, elev: 20 + 60 * f, axial: 14, pron: 70, flex: 120 - 110 * f } };
};
const FR = { start: 0, p20: 0.2, p40: 0.4, p60: 0.6, p80: 0.8, out: 1 };
const poses = {}, err = {};
let gPrev = null;
for (const [n, f] of Object.entries(FR)) {
  const sp = (W) => { const o = spec(f)(W); if (gPrev) o.guess = { ...gPrev }; return o; };
  let p = BC.armSide(P0, base.contacts, 'r', sp); err[n] = p.__err;
  p = BC.armSide(p, base.contacts, 'l', sp); delete p.__err;
  gPrev = C.guessOf(p); poses[n] = p;
}
poses.hold = clone(poses.out);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'start' }, ...seg(ph.lift.start, ph.lift.end, ['start', 'p20', 'p40', 'p60', 'p80', 'out']), { t: ph.hold.end, pose: 'hold' },
  ...seg(ph.lower.start, ph.lower.end, ['hold', 'p80', 'p60', 'p40', 'p20', 'start']).slice(1), { t: D, pose: 'start' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [EQ.cableTower(ANCHOR, { offset: [0, 12] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
C.gate(ID, rep, { minLine: 0.5 });
C.limits(poses);
const BR = BC.scan(ex, { still: meta.checks.stillJoints, measure: BC.MEASURE.kneeFlexion });
if (BR.drift > 0.05) { console.error(`FAIL ${ID}: still joints drift ${BR.drift}`); process.exitCode = 1; }
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(BR.peak - 6), max: Math.ceil(BR.peak + 6) };
const Ws = L.fk(poses.start, base.contacts), Wo = L.fk(poses.out, base.contacts), set = H.setKin(ex), mid = (W) => EQ.barAt(W).c;
set('Trunk rotation', 'setup', 'Square to the front'); set('Trunk rotation', 'peak', 'None: pelvis and shoulders stay square (still joints)');
set('Hand travel', 'setup', `Handle against the chest, ${Math.round(mid(Ws)[1])} cm high`);
set('Hand travel', 'peak', `${Math.round(mid(Wo)[0] - mid(Ws)[0])} cm straight out at the same height; pulley ${ANCHOR[2]} cm to the side`);
set('Elbow flexion', 'setup', BC.deg(C.elbowAng(Ws))); set('Elbow flexion', 'peak', BC.deg(C.elbowAng(Wo)));
set('Stance', 'setup', `Split stance: right foot 26 cm forward, left 26 cm back, knees ${BC.deg(H.kneeOf(Ws, 'r'))} / ${BC.deg(H.kneeOf(Ws, 'l'))}`); set('Stance', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s at the chest'); set('Tempo', 'peak', '1 s out, 1.5 s hold, 1 s back, 0.5 s pause');
console.log(`Cable Split Stance Horizontal Pallof Press: wrote ${L.write(ex)}\n  arm err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  drift ${BR.drift} peak knee ${BR.peak}`);
