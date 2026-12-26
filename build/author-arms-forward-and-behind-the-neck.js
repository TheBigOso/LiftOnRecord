// Arms Forward and Behind the Neck: a standing shoulder drill.
// Feet hip width (planted), knees soft, hands in front of the chest with the elbows out at shoulder height, palms down.
// Both arms reach straight forward at shoulder height, come back to the chest, then the hands go up over the head and the
// fingertips rest behind the neck with the elbows pulled wide and back, and come back to the chest the same way.
// Bilateral (right arm solved per key with B.chain, left mirrored); hands kept clear of the head and neck.
const L = require('./lib');
const { V, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('arms-forward-and-behind-the-neck');
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const Wb = L.fk(base.pose, base.contacts), HC = Wb.head_c1.p, NK = Wb.neck_c7.p;
const keys = [
  { name: 'chest', ua: [0.3, -0.04, 1], fa: [0.45, 0, -1], palm: [0, -1, 0], sc: { protract: 4, elevate: 4 } },
  { name: 'fwd', dir: [1, 0.02, 0.12], flex: 6, palm: [0, -1, 0], sc: { protract: 10, elevate: 6 } },
  { name: 'chest2', ua: [0.3, -0.04, 1], fa: [0.45, 0, -1], palm: [0, -1, 0], sc: { protract: 4, elevate: 4 } },
  { name: 'up', wrist: () => V.add(HC, [7, 22, 9]), hint: [0.05, 0.3, 1], palm: [0, -1, 0.2], sc: { protract: 0, elevate: 14 } },
  { name: 'neck', wrist: () => V.add(NK, [-10, 13, 6.5]), hint: [-0.25, 0.15, 1], palm: [1, 0, -0.3], sc: { protract: -8, elevate: 10 } },
];
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: 40, elev: 85, axial: 0, flex: 120, pron: 90 } });
poses.up2 = clone(poses.up);
B.unwrapKeys(poses, ['chest', 'fwd', 'chest2', 'up', 'neck', 'up2']);
const kf = B.seqFrames(meta, [['setup', []], ['forward', ['fwd']], ['back1', ['chest2']], ['neck', ['up', 'neck']], ['back2', ['up2', 'chest']]], 'chest');
const ex = B.H.module_(meta, base.contacts, poses, kf);
const Wf = L.fk(poses.fwd, base.contacts), Wn = L.fk(poses.neck, base.contacts);
B.kin(ex, {
  'Shoulder flexion': ['Hands at the chest, elbows out', `${B.deg(B.humElev(Wf))} with the arms straight forward`],
  'Elbows behind the neck': ['–', `Upper arms ${B.deg(B.humElev(Wn))} from the trunk, elbows ${B.deg(B.elbowAng(Wn))}, hands behind the neck`],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Hands at the chest 0.6 s', '1.0 s forward, 0.9 s back, 1.1 s behind the neck, 1.0 s back'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { probe: B.armProbe(), log: { err } });
