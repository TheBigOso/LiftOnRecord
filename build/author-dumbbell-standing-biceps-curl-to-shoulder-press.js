// Dumbbell Standing Biceps Curl to Shoulder Press:
// standing tall, a dumbbell in each hand at the sides, palms forward. Curl both dumbbells to
// the shoulders, lift the elbows out and turn the palms forward, press overhead, lower to the shoulders, turn back and
// lower the curl. Bilateral. Curl arm states as the standing curl (b3-curls standing), press path from b4-shoulders2
// pressKeys (as the shoulder press authors); sequence from b8-19 curlPressSeq.
const L = require('./lib');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const S2 = require('./families/b4-shoulders2');
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.CURL_PRESS_SPEC({ seated: false }), {
  id: 'dumbbell-standing-biceps-curl-to-shoulder-press', name: 'Dumbbell Standing Biceps Curl to Shoulder Press', url: '',
  aliases: ['Dumbbell curl and press', 'Standing curl to overhead press', 'Dumbbell curl press combo'],
}));
const BOT = { plane: 25, elev: 13, flex: 8, pron: 6 }, TOP = { plane: 85, elev: 16, flex: 135, pron: 0 };
const at = (f) => { const a = C.mixArm(BOT, TOP, f); a.flex = BOT.flex + (TOP.flex - BOT.flex) * f; return a; };
const both = (a) => ({ r: a, l: a });
const names = ['c0', 'c1', 'c2', 'c3', 'c4'];
const { contacts, poses: cp } = C.standing(Object.fromEntries(names.map((n, i) => [n, both(at(i / 4))])));
const seq = X.curlPressSeq(cp.c0, { names, poses: cp });
const ex = X.H.assemble(m, { contacts, poses: seq.poses, keyframes: seq.keyframes, props: C.dumbbells(['r', 'l']) });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const Wb = L.fk(seq.poses.c0, contacts), Wc = L.fk(seq.poses.c4, contacts), Wp = L.fk(seq.poses.pb, contacts), Wt = L.fk(seq.poses.ptop, contacts);
X.H.kin(ex, { 'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wc, 'r'))}° at the top of the curl, ≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top of the press`],
  'Shoulder elevation': [`≈${Math.round(S2.humElev(Wp))}° at the start of the press`, `≈${Math.round(S2.humElev(Wt))}° at the top`], Grip: ['Palms forward / up in the curl', 'Palms forward in the press'],
  Tempo: ['Arms long 0.6 s', 'Curl 1.3 s, turn 0.4 s, press 1.2 s, hold 0.3 s, lower 1.2 s, turn 0.5 s, lower curl 2 s'] });
X.H.finish(ex, m, { pad: 3, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, err: seq.err.ptop }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 ? ['dumbbell clearance'] : rep.jump.v > 6 ? [`jump ${JSON.stringify(rep.jump)}`] : [] });
