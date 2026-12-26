// Bodyweight Rear Delt and Back Raise:
// prone on a mat, straight arms out to the sides in a T. The shoulder blades squeeze, the straight arms rise
// (horizontal abduction) and the chest lifts a few cm (thoracic and lumbar extension) while the legs stay down; hold,
// lower. Bilateral. Prone T base from author-dumbbell-lying-on-floor-rear-delt-raise.js (no dumbbells here); spine lift
// as in author-around-the-world-superman.js.
const B = require('./families/b8-53');
const { r1, clone, dg } = B;
const meta = B.meta('bodyweight-rear-delt-and-back-raise');
const S = B.src('dumbbell-lying-on-floor-rear-delt-raise');
const SM = B.src('around-the-world-superman').poses.a0;
const rest = clone(S.poses.k0);
const lift = (f, extra = 0) => { const p = clone(rest);
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { ...p.ch[j], flex: r1(SM.ch[j].flex * f * (1 + extra)) };
  p.ch.neck_c7 = { rot: 0, flex: r1(rest.ch.neck_c7.flex + (SM.ch.neck_c7.flex - rest.ch.neck_c7.flex) * f) }; p.ch.head_c1 = { rot: 0, flex: r1(rest.ch.head_c1.flex + (SM.ch.head_c1.flex - rest.ch.head_c1.flex) * f) };
  for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: r1(rest.ch.shoulder_r.plane - 12 * f - 2 * extra * 10), elev: 88, axial: r1(-40 * f) }; p.ch[`sc_${s}`] = { protract: r1(4 - 18 * f), elevate: 2 }; p.ch[`wrist_${s}`] = { pron: r1(rest.ch.wrist_r.pron), flex: 0, dev: 0 }; }
  return p; };
const poses = { rest, u35: lift(0.35), u70: lift(0.7), top: lift(1), sq: lift(1, 0.08) };
const list = [['rest', 'setup', 0], ['rest', 'setup', 1], ['u35', 'lift', 0.35], ['u70', 'lift', 0.7], ['top', 'lift', 1], ['sq', 'hold', 0.5], ['top', 'hold', 1], ['u70', 'lower', 0.35], ['u35', 'lower', 0.7], ['rest', 'lower', 1], ['rest', 'end']];
const ex = B.build(meta, { contacts: [], poses, list, props: [{ id: 'mat', kind: 'mat', center: [-5, 0, 0], size: [200, 0.6, 62] }] });
const W0 = B.L.fk(rest), Wt = B.L.fk(poses.top);
const chest = r1(Wt.neck_c7.p[1] - W0.neck_c7.p[1]), hand = r1(B.H.bottomOf(Wt, 'hand_r'));
const thighLift = r1(B.H.bottomOf(Wt, 'thigh_r') - B.H.bottomOf(W0, 'thigh_r'));
B.finish(ex, { kinRows: {
  'Trunk extension': ['Chest on the mat', `Upper back lifts ${chest} cm (spine extension ${dg(-(poses.top.ch.spine_l5.flex + poses.top.ch.spine_t12.flex + poses.top.ch.spine_t6.flex))})`],
  Arms: [`T on the mat (plane ${dg(rest.ch.shoulder_r.plane)})`, `Horizontal abduction ${dg(rest.ch.shoulder_r.plane - poses.top.ch.shoulder_r.plane)} past the T, thumbs turned up; hands ${hand} cm off the mat`],
  Legs: ['On the mat', `Stay down (thighs move ${thighLift} cm)`],
  Tempo: ['Lying 0.7 s', '1 s up, 0.8 s hold, 1.1 s down'],
}, extra: [[hand > 2, `hands not lifted (${hand})`]] });
