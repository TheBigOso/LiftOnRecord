// Suspender Arm Curl to Ears: two
// suspension straps hang from anchors on a pull-up bar. The athlete leans back with the body straight from heels to head,
// heels planted, an underhand grip on the handles (palms toward the face), arms long and raised toward the anchors. Only
// the elbows bend: the upper arms keep pointing at the anchors while the hands curl in beside the ears, pulling the body
// up about the heels; squeeze, then straighten the elbows slowly. Same build as author-ring-arm-curl.js (gear-g3-bars
// leanRow) with suspension handles and the hands finishing beside the ears. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'suspender-arm-curl-to-ears', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Suspender Arm Curl to Ears', url: '', refTitle: 'Suspender Arm Curl to Ears',
  aliases: ['Suspension biceps curl', 'TRX biceps curl to the ears', 'Suspension high curl'], bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Core'],
  equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'], mechanics: 'Isolation (elbow flexion)',
  muscles: { target: ['biceps*', 'brachialis*'], synergist: ['brachioradialis*', 'forearm_flexors*'], stabilizer: ['core', 'lats*', 'post_deltoid*', 'spinal_extensors*', 'glute_max*', 'hamstrings*'] },
  notes: { biceps: 'Bends the elbows against body weight.', brachialis: 'Bends the elbows.', brachioradialis: 'Helps bend the elbows.', forearm_flexors: 'Grip the handles.', lats: 'Hold the upper arms up toward the anchors.', post_deltoid: 'Holds the upper arms raised.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help hold the hips up.' },
  labels: ['Arms long', 'Curl to the ears', 'Squeeze', 'Straighten slowly', 'Arms long'],
  cues: ['Lean back, heels down, body straight; palms toward you, arms long and raised toward the anchors.', 'Breathe out and bend only the elbows, bringing the hands to the ears.', 'Squeeze the biceps; upper arms still pointing at the anchors.', 'Breathe in and straighten the elbows slowly.', 'Brace; repeat.'],
  mistakes: [['Dropping the elbows into a row', 'Keep the upper arms up toward the anchors.'], ['Hips sagging', 'Squeeze the glutes.'], ['Hands hitting the head', 'Finish beside the ears, wider than the head.'], ['Dropping fast', 'Lower over about 2 s.']],
  kinFirst: [['Body angle', 'The more upright the body, the easier the curl (clinical opinion)', []]],
  kinExtra: [['Elbow flexion', 'Elbows bend to about 120 degrees, hands beside the ears (standard technique)', []], ['Upper arm', 'Upper arms stay raised toward the anchors (standard technique)', []]],
  rx: { sets: '3', reps: '10-15', tempo: '1-1-2-0', progression: 'Lower the body angle' },
});
const BETA = (ENV('BETA', 30) * Math.PI) / 180, ELB = ENV('ELB', 115);
const res = X.leanRow(meta, {
  style: 'handle', alphaT: ENV('AT', 50), barY: 230,
  anchorAt: (W, u, n) => { const d = X.unit(V.add(V.scale(n, Math.cos(BETA)), V.scale(u, Math.sin(BETA)))), E = V.add(W.shoulder_r.p, V.scale(d, L.UA)), k = (228.4 - E[1]) / d[1]; return [E[0] + d[0] * k, 228.4, W.shoulder_r.p[2] + ENV('AZ', 2)]; },
  topHand: (W, u, n) => { const d = X.unit(V.add(V.scale(n, Math.cos(BETA)), V.scale(u, Math.sin(BETA)))), a = BETA + (ELB * Math.PI) / 180, f = X.unit(V.add(V.scale(n, Math.cos(a)), V.scale(u, Math.sin(a)))); return V.add(W.shoulder_r.p, V.add(V.scale(d, L.UA), V.add(V.scale(f, L.FA + 7.6), [0, 0, ENV('HZ', -2)]))); },
  sc: (f) => ({ protract: r1(4 - 6 * f), elevate: r1(10 - 4 * f) }),
  reachFlex: 6, swivel: true, FS: [0, 0.08, 0.16, 0.25, 0.34, 0.43, 0.52, 0.61, 0.7, 0.79, 0.88, 0.95, 1],
  arm: (f, W, ub, nb, S, anchor) => ({ thumb: [0, 0, 1], palm: V.scale(nb, -1), wDir: 0.4, elbow: V.add(S, V.scale(X.unit(V.sub(anchor, S)), L.UA)), wElbow: 0.5 }),
  guess: [[80, 150, 0, 10, 90], [60, 130, 20, 30, 90], [90, 160, -20, 5, 80]],
});
const { ex, lp, Ls, alphaB, alphaT, contacts, poses, N, timing } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const uaDev = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(res.anchor, W.shoulder_r.p)));
const dev = Math.max(uaDev(Wb), uaDev(Wt));
if (dev > 25) fails.push(`upper arm off the strap line by ${dev} deg`);
const earGap = r1(V.len(V.sub(Wt.wrist_r.p, Wt.head_c1.p)));
const set = F.rowKin(ex, res, { angleSetup: `≈${Math.round(alphaB)}° above the floor, heels down` });
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the hands beside the ears`);
set('Upper arm', 'setup', `Raised toward the anchors (within ${uaDev(Wb)}°)`); set('Upper arm', 'peak', `Still pointing at the anchors (within ${uaDev(Wt)}°); only the elbows bend`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${X.elbowDeg(Wb)}->${X.elbowDeg(Wt)} uaDev ${uaDev(Wb)},${uaDev(Wt)} wristToHead ${earGap} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
F.fail(ID, fails);
