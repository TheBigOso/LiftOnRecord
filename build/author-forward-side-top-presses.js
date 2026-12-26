// Forward Side Top Presses: a standing bodyweight press drill.
// Feet hip width (planted), knees soft, fists at the front of the shoulders with the elbows down. Both arms press straight
// forward at shoulder height and back, straight out to the sides at shoulder height and back, then straight up overhead
// and back. Bilateral (right arm solved per key with B.chain, left mirrored); the side and overhead presses pass through
// an elbows-out key so the fists travel close to the shoulders.
const L = require('./lib');
const { clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('forward-side-top-presses');
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const keys = [
  { name: 'rack', ua: [0.45, -1, 0.28], fa: [0.42, 1, -0.1], palm: [0, 0, -1], sc: { protract: 4, elevate: 2 } },
  { name: 'fmid', ua: [0.9, -0.35, 0.25], fa: [0.7, 0.5, -0.1], palm: [0, 0, -1], sc: { protract: 8, elevate: 4 } },
  { name: 'fwd', dir: [1, 0.02, 0.14], flex: 6, palm: [0, 0, -1], sc: { protract: 12, elevate: 6 } },
  { name: 'rack2', ua: [0.45, -1, 0.28], fa: [0.42, 1, -0.1], palm: [0, 0, -1], sc: { protract: 4, elevate: 2 } },
  { name: 'smid', ua: [0.25, -0.25, 1], fa: [0.1, 1, 0.1], palm: [1, 0, 0], sc: { protract: 0, elevate: 4 } },
  { name: 'side', dir: [0.12, 0.02, 1], flex: 6, palm: [0, -1, 0], sc: { protract: 0, elevate: 8 } },
  { name: 'rack3', ua: [0.45, -1, 0.28], fa: [0.42, 1, -0.1], palm: [0, 0, -1], sc: { protract: 4, elevate: 2 } },
  { name: 'umid', ua: [0.2, -0.1, 1], fa: [0.05, 1, 0], palm: [1, 0, -0.3], sc: { protract: 2, elevate: 8 } },
  { name: 'up', dir: [0.06, 1, 0.22], flex: 6, palm: [0.6, 0, -1], sc: { protract: 4, elevate: 20 } },
];
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: 60, elev: 25, axial: 0, flex: 140, pron: 90 } });
poses.fmid2 = clone(poses.fmid); poses.smid2 = clone(poses.smid); poses.umid2 = clone(poses.umid); poses.rack = clone(poses.rack3);
B.unwrapKeys(poses, ['rack', 'fmid', 'fwd', 'fmid2', 'rack2', 'smid', 'side', 'smid2', 'rack3', 'umid', 'up', 'umid2']);
const kf = B.seqFrames(meta, [['setup', []], ['fwd', ['fmid', 'fwd']], ['back1', ['fmid2', 'rack2']], ['side', ['smid', 'side']], ['back2', ['smid2', 'rack3']], ['up', ['umid', 'up']], ['back3', ['umid2', 'rack']]], 'rack');
const ex = B.H.module_(meta, base.contacts, poses, kf);
const Wf = L.fk(poses.fwd, base.contacts), Ws = L.fk(poses.side, base.contacts), Wu = L.fk(poses.up, base.contacts), Wr = L.fk(poses.rack, base.contacts);
B.kin(ex, {
  'Shoulder elevation': ['Fists at the shoulders, elbows down', `Forward ${B.deg(B.humElev(Wf))}, sides ${B.deg(B.humElev(Ws))}, overhead ${B.deg(B.humElev(Wu))}`],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wr))} (fists at the shoulders)`, `${B.deg(B.elbowAng(Wf))} to ${B.deg(B.elbowAng(Wu))} in the presses`],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Fists at the shoulders 0.5 s', '0.8 s out and 0.8 s back for each direction'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { probe: B.armProbe(), log: { err } });
