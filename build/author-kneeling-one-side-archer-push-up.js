// Kneeling One Side Archer Push-up:
// hands placed much wider than the shoulders; the body lowers over the right hand (right
// elbow bends) while shifting toward it, so the left arm straightens out to the side as a guide; press back to the
// middle. Right side only (one side), the player mirrors. Body path copied from the kneeling push-up (author-kneeling-push-up.js) with the
// hands moved out (b8-53 archerPush); hands and knees stay IK-planted.
const B = require('./families/b8-53');
const { r1, dg, L } = B;
const meta = B.meta('kneeling-one-side-archer-push-up');
const A = B.archerPush(meta, 'kneeling-push-up', { topFrac: 0.99, botFrac: 0.99 });
const ex = B.build(meta, { contacts: A.contacts, poses: A.poses, list: A.list, props: A.props });
const elbow = (W, s) => 180 - B.V.angle(B.V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), B.V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const Wt = L.fk(A.poses[A.top], A.contacts), Wb = L.fk(A.poses[A.bottom], A.contacts);
const chest = Math.min(...['chest', 'pecs_r', 'pecs_l'].map((s) => B.H.bottomOf(Wb, s)));
const lineDev = B.V.angle(B.V.sub(Wb.neck_c7.p, Wb.pelvis.p), B.V.sub(Wb.pelvis.p, Wb.ankle_r.p));
B.finish(ex, { kinRows: {
  'Right elbow': [`${dg(elbow(Wt, 'r'))} at the top`, `${dg(elbow(Wb, 'r'))} at the bottom; chest ${r1(chest)} cm above the floor`],
  'Left arm': [`${dg(elbow(Wt, 'l'))} elbow at the top`, `${dg(elbow(Wb, 'l'))} elbow at the bottom (out to the side)`],
  'Body line': ['Straight', `Pelvis ${dg(lineDev)} off the line; shifted ${r1(A.poses[A.bottom].root.pos[2])} cm toward the right hand`],
  Tempo: ['Plank 0.8 s', '1.6 s down, 1.1 s up, two reps'],
}, extra: [[elbow(Wb, 'l') < 25, `left arm bent ${r1(elbow(Wb, 'l'))}`], [elbow(Wb, 'r') > 70, `right elbow only ${r1(elbow(Wb, 'r'))}`], [chest > 1, `chest on the floor (${r1(chest)})`]] });
console.log('  ', JSON.stringify(A.info), 'elbows top', r1(elbow(Wt, 'r')), r1(elbow(Wt, 'l')), 'bottom', r1(elbow(Wb, 'r')), r1(elbow(Wb, 'l')), 'chest', r1(chest));
