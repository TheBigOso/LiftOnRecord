// Dumbbell Split Stance Single Arm Overhead Press:
// split stance, left foot forward and right foot back (about 56 cm apart heel to heel, both knees soft,
// both feet flat; planted leg contacts, b5-bandpush staggered), trunk tall, left hand on the hip. One dumbbell at the right
// shoulder, palm forward, elbow under the wrist and a little in front (scapular plane); press up and slightly in to a nearly
// straight arm, short pause, lower in about 2 s. Authored right (the player mirrors). Press path from b4-shoulders2.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const B5 = require('./families/b5-bandpush');
const { derive, rightOnly, GV } = require('./families/b8-18');
const meta = derive('kneeling-single-arm-dumbbell-shoulder-press', {
  id: 'dumbbell-split-stance-single-arm-overhead-press', name: 'Dumbbell Split Stance Single Arm Overhead Press', url: GV(17976, 'dumbbell-split-stance-single-arm-overhead-press-male'),
  aliases: ['Staggered-stance one-arm dumbbell press', 'Split-stance single-arm shoulder press', 'One-arm split-stance overhead press'],
  cues: {
    setup: 'Stand in a split stance, left foot forward and right foot back, both feet flat, knees soft, hips square. Squeeze the right glute, ribs down. Dumbbell at the right shoulder, palm forward; left hand on the hip.',
    press: 'Breathe out and press the dumbbell straight up, without leaning away from it or back.',
    reset: 'Brace again and repeat; switch sides (and the front foot) after the set.',
  },
  mistakes: [['Leaning away from the dumbbell or arching the low back', 'Squeeze the back glute and keep the ribs stacked over the pelvis.'], ['Stance too narrow, wobbling', 'Keep the feet about hip width apart side to side, like standing on two rails.'], ['Pressing out in front of the head', 'Finish with the dumbbell over the shoulder, biceps by the ear.'], ['Driving with the legs', 'Knees stay soft and still; this is a strict press.']],
  kin: { Stance: ['Stance', 'Split stance: opposite foot forward, feet about hip width apart side to side, weight shared between both feet (clinical opinion)', []] },
  mod: (m) => { rightOnly(m, ['obliques', 'spinal_extensors', 'glute_max']); },
});
const SPLIT = +(process.env.SPLIT ?? 28);
const st = B5.staggered({ front: -SPLIT, back: -SPLIT, stance: 11, knee: +(process.env.KNEE ?? 12) });
const b0 = S.leftOnHip(st.pose);
b0.ch.spine_l5 = Object.assign({}, b0.ch.spine_l5, { flex: 1 });
const { poses: raw, err } = S.pressKeys(b0, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
const keepLeft = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(b0.ch[`${j}_l`]); return q; };
const poses = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, keepLeft(p)]));
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = r1(poses.top.ch.elbow_r.flex + 2);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const at = (id, f) => +(ph[id].start + (ph[id].end - ph[id].start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.press.start, pose: 'bottom' }, { t: at('press', 0.28), pose: 'p25' }, { t: at('press', 0.52), pose: 'p50' }, { t: at('press', 0.76), pose: 'p75' }, { t: ph.top.start, pose: 'top' },
  { t: ph.top.end, pose: 'topHold' }, { t: at('lower', 0.27), pose: 'p75' }, { t: at('lower', 0.52), pose: 'p50' }, { t: at('lower', 0.76), pose: 'p25' }, { t: ph.reset.start, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = S.handProps(['r']);
const rep = S.scan(ex, { sides: ['r'] });
F.gate('dumbbell-split-stance-single-arm-overhead-press', rep);
const Wb = L.fk(poses.bottom, st.contacts), Wt = L.fk(poses.top, st.contacts), set = H.setKin(ex);
set('Stance', 'setup', `Left foot ${Math.round(Wb.ankle_l.p[0] - Wb.ankle_r.p[0])} cm ahead of the right, feet ${Math.round(Wb.ankle_r.p[2] - Wb.ankle_l.p[2])} cm apart side to side; knees ≈${Math.round(H.kneeOf(Wb, 'l'))}° (front) and ≈${Math.round(H.kneeOf(Wb, 'r'))}° (back)`); set('Stance', 'peak', 'Unchanged (legs still, hips square)');
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°, forearm vertical`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
const tl = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
set('Trunk lean', 'setup', `≈${Math.round(tl(Wb))}° from vertical`); set('Trunk lean', 'peak', 'Unchanged (no lean away from the dumbbell)');
set('Tempo', 'setup', 'Pause 0.8 s at the shoulder'); set('Tempo', 'peak', '1.4 s up, 0.4 s at the top, 2.0 s down');
{ const kf = Math.max(H.kneeOf(Wb, 'r'), H.kneeOf(Wb, 'l')); ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kf - 4), max: Math.ceil(kf + 4) }; }
console.log(`Dumbbell Split Stance Single Arm Overhead Press: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })}`);
