// Bodyweight Standing Scapula Row:
// stand tall, feet hip width (both feet planted), arms straight out in front at shoulder height, palms facing each other,
// as if holding a rowing handle. With the elbows straight, the shoulder blades glide forward (protraction, the hands reach
// a little further), then pull back and together (retraction, the hands come back a few cm), hold, and release. Only the
// clavicle channels and a touch of upper-back extension move. Bilateral, body weight only.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S6 = require('./families/b6-18');
const B = require('./families/b7-24');
const meta = require('./meta/bodyweight-standing-scapula-row.json');

const S = S6.standing({ stance: 10, toeOut: 6, knee: 3 });
const base = clone(S.pose);
Object.assign(base.ch, { shoulder_r: { plane: 88, elev: 86, axial: 0 }, shoulder_l: { plane: 88, elev: 86, axial: 0 }, elbow_r: { flex: 4 }, elbow_l: { flex: 4 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } });
function blade(pr, el = 0) {
  const p = clone(base);
  p.ch.sc_r = { protract: r1(pr), elevate: r1(el) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.spine_t6 = { rot: 0, flex: r1(0.1 * pr), latFlex: 0 }; // upper back rounds a touch in the reach, extends a touch in the squeeze
  return p;
}
const poses = { n: blade(0), reach: blade(16, 1), back: blade(-18, -2), backHold: blade(-19, -2.5), mid: blade(4, 0) };
const keyframes = [{ t: 0, pose: 'n' }, { t: 0.8, pose: 'n' }, { t: 1.8, pose: 'reach' }, { t: 3.0, pose: 'back' }, { t: 3.5, pose: 'backHold' }, { t: 4.0, pose: 'back' }, { t: 5.4, pose: 'mid' }, { t: 6.4, pose: 'n' }];
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const W0 = L.fk(poses.n, S.contacts), Wr = L.fk(poses.reach, S.contacts), Wb = L.fk(poses.back, S.contacts);
const set = H.setKin(ex);
set('Shoulder blade retraction and protraction', 'setup', 'Neutral'); set('Shoulder blade retraction and protraction', 'peak', `+${poses.reach.ch.sc_r.protract}° forward (hands ${r1(Wr.wrist_r.p[0] - W0.wrist_r.p[0])} cm further) to ${poses.back.ch.sc_r.protract}° back (hands ${r1(W0.wrist_r.p[0] - Wb.wrist_r.p[0])} cm closer)`);
set('Arms', 'setup', 'Straight, forward at shoulder height, palms facing'); set('Arms', 'peak', 'Unchanged at the elbows; ride with the shoulder blades');
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', 'Still, apart from a slight upper-back extension in the squeeze');
set('Tempo', 'setup', 'Arms forward 0.8 s'); set('Tempo', 'peak', '1 s reach, 1.2 s squeeze, 1 s hold, 2.4 s release');

console.log(`Bodyweight Standing Scapula Row: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
B.guard('bodyweight-standing-scapula-row', Object.assign({ ex }, rep), [rep.slide > 0.05 && `feet slide ${rep.slide}`]);
