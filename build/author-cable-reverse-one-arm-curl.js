// Cable Reverse One Arm Curl: standing tall facing a low
// pulley, feet about hip width (planted leg contacts), knees soft, left hand on the hip. The right hand holds a D-handle
// (cable attachment 'handle') overhand, palm facing back and knuckles forward; the cable runs forward and down to the
// pulley at the hand's line. The upper arm stays pinned at the side while the elbow bends from nearly straight to about
// 130 degrees with the palm staying down (knuckles up at the top), then lowers under control. Authored right (the player
// mirrors the tower for the left clip). Copy of author-cable-one-arm-biceps-curl.js with the palm reversed.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablearms');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'cable-reverse-one-arm-curl', name: 'Cable Reverse One Arm Curl', base: 'cable-one-arm-biceps-curl',
  url: '',
  aliases: ['Single-arm cable reverse curl', 'One-arm overhand cable curl', 'Cable pronated curl, one arm'],
  set: {
    'exercise.bodyPart': 'Forearms',
    'exercise.muscles.target': ['forearm_extensors_r', 'biceps_r'], 'exercise.muscles.synergist': [], 'exercise.muscles.stabilizer': ['forearm_flexors_r', 'ant_deltoid_r', 'core', 'obliques_l'],
    'exercise.muscleNotes.forearm_extensors_r': 'Hold the wrist straight against the overhand grip; the brachioradialis (lateral forearm) does a large share of the elbow flexion with the palm down.',
    'exercise.muscleNotes.biceps_r': 'Still flexes the elbow, but less than with the palm up (Coratella 2023).',
    'exercise.muscleNotes.forearm_flexors_r': 'Grip the handle.',
  },
  cues: ['Face the low pulley, feet hip width, knees soft; hold the D-handle in the right hand overhand, palm facing back, arm straight and the elbow at your side. Left hand on the hip.', 'Breathe out and curl the handle toward the shoulder with the knuckles leading, moving only at the elbow.', 'Squeeze with the knuckles up and the wrist straight; the elbow stays by your ribs.', 'Breathe in and lower slowly until the arm is straight again, keeping tension on the cable.', 'Brief pause with the arm straight, trunk still, then repeat. Switch arms after the set.'],
  mistakes: [['Wrist bending back or dropping', 'Keep the wrist straight in line with the forearm.'], ['Elbow drifting forward', 'Keep the elbow pinned at the side.'], ['Swinging the trunk', 'Stand tall and lighten the stack.'], ['Rushing the lowering', 'Take 2-3 s to lower.']],
  kin: [
    ['Elbow flexion', 'Full range: mean elbow range was about 117-123 degrees across curl variations (Marcolin 2018)', ['marcolin2018']],
    ['Upper arm', 'Elbow stays near the side (clinical opinion)'],
    ['Forearm rotation', 'Pronated grip: biceps activity in the lifting phase was about 19% lower than with the supinated grip, so the brachioradialis and brachialis share more of the work (Coratella 2023)', ['coratella2023']],
    ['Cable', 'Low pulley in front of the athlete, cable in line with the working hand (clinical opinion)'],
    ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion); biceps activity was lower while lowering than lifting (Oliveira 2009)', ['oliveira2009']],
  ],
});
for (const k of Object.keys(meta.activation)) if (!['forearm_extensors_r', 'biceps_r', 'forearm_flexors_r', 'ant_deltoid_r', 'core', 'obliques_l'].includes(k)) delete meta.activation[k];
if (!meta.activation.forearm_extensors_r) meta.activation.forearm_extensors_r = meta.activation.biceps_r.map(([t, v]) => [t, +(0.9 * v).toFixed(3)]);
meta.activation.biceps_r = meta.activation.biceps_r.map(([t, v]) => [t, +(0.75 * v).toFixed(3)]);
require('fs').writeFileSync(require('path').join(__dirname, 'meta', 'cable-reverse-one-arm-curl.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
// reverse-grip keys: the curlKeys solve (build/families/b5-cablearms.js) with the palm turned to face back / down
const DEG = Math.PI / 180;
const palmDn = (ua, flex) => { const b = (ua + flex) * DEG; return [-Math.cos(b), -Math.sin(b), 0]; };
function revKeys(base, contacts, { uaFwd, gz, flexes, mid = 70 }) {
  const W0 = L.fk(base, contacts), a = uaFwd * DEG, E = V.add(W0.shoulder_r.p, V.scale([Math.sin(a), -Math.cos(a), 0], L.UA));
  const g0 = { plane: 20, elev: 8, axial: -15, pron: 175, flex: mid };
  const m = C.armR(base, contacts, { flex: mid, elbow: E, gripZ: gz, axis: [0, 0, 1], palm: palmDn(uaFwd, mid), guess: g0, axialRef: g0.axial, wAxial: 0.3, wDev: 0.03 });
  const poses = {}, err = { mid: m.__err };
  const names = Object.keys(flexes).sort((x, y) => flexes[x] - flexes[y]);
  for (const list of [names.filter((n) => flexes[n] >= mid), names.filter((n) => flexes[n] < mid).reverse()]) {
    let g = C.guessOf(m);
    for (const name of list) { const flex = flexes[name]; const p = C.armR(base, contacts, { flex, lockUA: true, gripZ: gz, axis: [0, 0, 1], palm: palmDn(uaFwd, flex), guess: { ...g, flex }, axialRef: g.axial, wAxial: 0.05, wDev: 0.03 }); err[name] = p.__err; g = C.guessOf(p); poses[name] = p; }
  }
  return { poses, err, elbow: E };
}

const UA_FWD = 4, GZ = 22;
const st = F.standing({ stance: 12, knee: 6 });
const base = S.leftOnHip(st.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const FLEX = { bottom: 6, c1: 22, c2: 44, c3: 66, c4: 88, c5: 110, top: 128 };
const { poses: raw, err, elbow } = revKeys(base, st.contacts, { uaFwd: UA_FWD, gz: GZ, flexes: FLEX });
const keepLeft = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(base.ch[`${j}_l`]); delete q.__err; return q; };
const poses = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, keepLeft(p)]));
poses.squeeze = clone(poses.top); 
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const up = ['c1', 'c2', 'c3', 'c4', 'c5'], ft = [0.12, 0.3, 0.5, 0.7, 0.87];
const tu = (f) => r1(100 * (ph.curl.start + (ph.curl.end - ph.curl.start) * f)) / 100, td = (f) => r1(100 * (ph.lower.start + (ph.lower.end - ph.lower.start) * f)) / 100;
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.curl.start, pose: 'bottom' }, ...up.map((n, i) => ({ t: tu(ft[i]), pose: n })), { t: ph.top.start, pose: 'top' }, { t: ph.top.end, pose: 'squeeze' },
  ...up.slice().reverse().map((n, i) => ({ t: td(ft[i]), pose: n })), { t: ph.reset.start, pose: 'bottom' }, { t: D, pose: 'bottom' }];

const ex = H.module_(meta, st.contacts, poses, keyframes);
const Wb = L.fk(poses.bottom, st.contacts), Wt = L.fk(poses.top, st.contacts), gb = EQ.gripPoint(Wb, 'r').p;
const ANCHOR = [r1(gb[0] + 52), 14, GZ];
ex.props = [EQ.cableTower(ANCHOR), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r' } }];

// loop checks: feet, floor, channel jumps, cable line clear of the body, handle clear of the body, elbow still
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { side: 'r' })], lineSkip: /^(hand|thumb|forearm)_r$/ });
let hc = { d: 1e9 }, drift = 0;
H.loopReport(ex, { probe: (W, pz, t) => { const c = B.handleClear(W); if (c.d < hc.d) hc = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; drift = Math.max(drift, V.len(V.sub(W.elbow_r.p, Wb.elbow_r.p))); } });
C.gate('cable-reverse-one-arm-curl', rep, { minLine: 1, checkWidth: false });
C.limits(poses);
if (hc.d < 0) { console.error(`FAIL cable-one-arm-biceps-curl: handle into the body ${JSON.stringify(hc)}`); process.exitCode = 1; }
if (drift > 0.04) { console.error(`FAIL cable-one-arm-biceps-curl: elbow moves ${drift.toFixed(3)} cm`); process.exitCode = 1; }

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const uaAng = V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} (arm nearly straight)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the top (range ${d(C.elbowAng(Wt) - C.elbowAng(Wb))})`);
set('Upper arm', 'setup', `${d(uaAng)} forward of vertical, elbow at the side`); set('Upper arm', 'peak', `Unchanged (elbow moves ${drift.toFixed(2)} cm over the loop)`);
set('Forearm rotation', 'setup', `Palm facing back, overhand (wrist pron ${poses.bottom.ch.wrist_r.pron}°)`); set('Forearm rotation', 'peak', `Knuckles up at the top (pron ${poses.top.ch.wrist_r.pron}°)`);
set('Cable', 'setup', `Low pulley ${Math.round(ANCHOR[0] - gb[0])} cm in front of the hand, ${ANCHOR[1]} cm high, in line with the hand`); set('Cable', 'peak', `Clear of the body by at least ${rep.line.d} cm over the loop`);
set('Tempo', 'setup', 'Arm straight 0.5 s'); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down');
console.log(`Cable Reverse One Arm Curl: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  elbow ${elbow.map(r1)} shoulder ${JSON.stringify(poses.top.ch.shoulder_r)}\n  ${JSON.stringify(rep)}\n  handleClear ${JSON.stringify(hc)} drift ${drift.toFixed(3)} anchor ${ANCHOR}`);
