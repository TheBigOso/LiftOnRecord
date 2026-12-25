// Elbow Touch and Press-up: a standing shoulder drill. Feet hip
// width (planted), knees soft. From the goal post (upper arms out at shoulder height, elbows bent 90 degrees, fists up
// beside the head) the elbows and forearms squeeze together in front of the face, open back to the goal post, then both
// arms press straight up overhead and lower back to the goal post. Bilateral (right arm solved per key with B.chain from
// upper-arm / forearm directions, left mirrored); elbows meet about 4 cm either side of the midline.
const L = require('./lib');
const { V, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('elbow-touch-and-press-up');
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const W0 = L.fk(base.pose, base.contacts), S = W0.shoulder_r.p;
// touch: elbow at z = 4.5, shoulder height, in front of the face
const dz = 4.5 - S[2], dy = 3, dx = Math.sqrt(L.UA * L.UA - dz * dz - dy * dy);
const keys = [
  { name: 'goal', ua: [0.12, 0, 1], fa: [0.05, 1, 0], palm: [1, 0, 0], sc: { protract: 0, elevate: 6 } },
  { name: 'mid', ua: [0.55, 0.02, 0.8], fa: [0.05, 1, -0.05], palm: [0.5, 0, -0.8], sc: { protract: 6, elevate: 6 } },
  { name: 'touch', ua: [dx, dy, dz], fa: [0.08, 1, 0], palm: [-0.2, 0, -1], sc: { protract: 12, elevate: 8 } },
  { name: 'goal2', ua: [0.12, 0, 1], fa: [0.05, 1, 0], palm: [1, 0, 0], sc: { protract: 0, elevate: 6 } },
  { name: 'half', ua: [0.12, 0.6, 1], fa: [0.05, 1, 0.15], palm: [1, 0, -0.2], sc: { protract: 2, elevate: 12 } },
  { name: 'press', dir: [0.06, 1, 0.24], flex: 5, palm: [1, 0, -0.25], sc: { protract: 4, elevate: 20 } },
];
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: 5, elev: 88, axial: 80, flex: 90, pron: 90 } });
poses.half2 = clone(poses.half); poses.mid2 = clone(poses.mid); poses.goal = clone(poses.goal2);
B.unwrapKeys(poses, ['goal', 'mid', 'touch', 'mid2', 'goal2', 'half', 'press', 'half2']);
const kf = B.seqFrames(meta, [['setup', []], ['touch', ['mid', 'touch']], ['open', ['mid2', 'goal2']], ['press', ['half', 'press']], ['lower', ['half2', 'goal']]], 'goal');
const ex = B.H.module_(meta, base.contacts, poses, kf);
const Wg = L.fk(poses.goal, base.contacts), Wt = L.fk(poses.touch, base.contacts), Wp = L.fk(poses.press, base.contacts);
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(B.humElev(Wg))} (goal post)`, `${B.deg(B.humElev(Wp))} overhead`],
  'Horizontal adduction': ['Upper arms out to the sides', `Elbows ${(V.len(V.sub(Wt.elbow_r.p, Wt.elbow_l.p))).toFixed(0)} cm apart (joint centres; forearms touching) in front of the face`],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wg))} (goal post)`, `${B.deg(B.elbowAng(Wp))} overhead`],
  Tempo: ['Goal post 0.6 s', '1.0 s squeeze, 0.9 s open, 1.0 s press, 1.0 s lower'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { probe: B.armProbe(), log: { err } });
