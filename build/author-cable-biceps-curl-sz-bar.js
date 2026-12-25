// Cable Biceps Curl (SZ bar): standing tall facing
// a low pulley, feet hip width (planted leg contacts), knees soft. An SZ (EZ) cable bar (b8-07 shaped cable bar, hands on
// the angled grips about 32 cm apart, underhand / semi-supinated) runs from the pulley in front of the feet. The upper
// arms stay still beside the trunk (the shoulder's plane and elevation are held, so the elbows do not move) and the
// elbows bend from the lowest angle at which the bar clears the thighs to about 135 degrees, then lower under control.
// Bilateral (right arm solved, left mirrored). Copied from author-cable-seated-curl.js (b5-cablearms curlKeys) on the
// b3-shoulders standing base; bar mesh from src/gear/b8-07-cablebars.js (gear-b8-07.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const M = require('./families/b7-05');
const GB = require('./families/gear-b8-07');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablearms');
const ID = 'cable-biceps-curl-sz-bar';
const meta = M.meta({
  id: ID, name: 'Cable Biceps Curl (SZ bar)', url: '',
  aliases: ['Standing cable EZ-bar curl', 'Cable SZ-bar curl', 'Low-pulley EZ curl'], bodyPart: 'Upper arms (biceps)', secondary: ['Forearm flexors (brachioradialis)'], equipment: ['Cable machine (low pulley)', 'SZ (EZ) cable bar'],
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['biceps_r', 'biceps_l'], synergist: ['forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['biceps_r', 'biceps_l'] },
  notes: { biceps_r: 'Prime mover of elbow flexion; the SZ angle puts the forearm a little short of full supination (Marcolin 2018 for grip effects in curls).', biceps_l: 'Prime mover of elbow flexion (Marcolin 2018).', forearm_flexors_r: 'Brachioradialis and wrist flexors help with the semi-supinated grip (Marcolin 2018).', forearm_flexors_l: 'Brachioradialis and wrist flexors help (Marcolin 2018).', ant_deltoid_r: 'Keeps the upper arm from drifting forward (clinical opinion).', ant_deltoid_l: 'Keeps the upper arm from drifting forward (clinical opinion).', core: 'Stops the trunk swinging (clinical opinion).', spinal_extensors_r: 'Hold the trunk tall (clinical opinion).', spinal_extensors_l: 'Hold the trunk tall (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar curls up, inhale as it lowers.', cadence: 'About 1.2 s up, 0.3 s squeeze, 2.4 s down' },
  rx: { reps: '10-15', tempo: '1-0.3-2.4-0.5', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: [
    { id: 'setup', label: 'Arms long', end: 0.5, cue: 'Stand tall facing the low pulley, SZ bar on the angled grips, arms long, elbows by the sides.', w: 0.2 },
    { id: 'curl', label: 'Curl up', end: 1.7, breath: 'exhale', cue: 'Breathe out and curl the bar up, keeping the elbows pinned by the sides.', w: 1 },
    { id: 'top', label: 'Squeeze', end: 2.0, cue: 'Squeeze the biceps with the bar near the shoulders.', w: 1 },
    { id: 'lower', label: 'Lower slowly', end: 4.4, breath: 'inhale', cue: 'Breathe in and lower the bar slowly to nearly straight arms.', w: 0.5 },
    { id: 'reset', label: 'Bottom', end: 4.9, cue: 'Keep tension on the cable at the bottom, then curl again.', w: 0.2 },
  ],
  mistakes: [['Swinging the trunk', 'Stand tall and brace; lighten the stack.'], ['Elbows drifting forward', 'Keep the elbows by the sides throughout.'], ['Cutting the lowering short', 'Lower to nearly straight arms each rep.'], ['Bending the wrists', 'Keep the wrists firm and in line with the forearms.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)', []], ['Upper arm', 'Held by the sides (clinical opinion)', []], ['Grip', 'SZ bar on the angled grips, semi-supinated (clinical opinion; Marcolin 2018)', ['marcolin2018']], ['Trunk', 'Tall and still, knees soft (clinical opinion)', []], ['Tempo', 'Controlled, slower lowering (clinical opinion)', []]],
  safety: { cautions: ['Keep the back neutral; do not lean back to finish the rep.'], modify: ['Wrist discomfort: a rope or neutral handles.'], regressions: ['Band curl.'], progressions: ['Heavier stack.', 'Slower lowering.'] },
  act: { biceps_r: [0.1, 0.8], biceps_l: [0.1, 0.8], forearm_flexors_r: [0.15, 0.42], forearm_flexors_l: [0.15, 0.42], ant_deltoid_r: [0.05, 0.15], ant_deltoid_l: [0.05, 0.15], core: [0.1, 0.18], spinal_extensors_r: [0.1, 0.16], spinal_extensors_l: [0.1, 0.16] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Bar curls up' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['pelvis', 'elbow_r', 'elbow_l'] },
});

const UA_FWD = 4, GZ = 16, BAR_HALF = 35, MARGIN = 1.5, TOP = 134;
const s = F.standing({ stance: 12, knee: 6 });
const base = clone(s.pose), contacts = s.contacts;
base.ch.sc_r = { protract: 2, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const solve = (flexes) => { const r = B.curlKeys(base, contacts, { uaFwd: UA_FWD, gz: GZ, flexes, mid: 80 }); for (const k in r.poses) C.mirrorArm(r.poses[k]); return r; };
let lo = 0, hi = 60;
for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2, r = solve({ b: m }); if (B.barClear(L.fk(r.poses.b, contacts), { half: BAR_HALF }).d > MARGIN) hi = m; else lo = m; }
const BOTTOM = Math.ceil(hi), at = (f) => r1(BOTTOM + (TOP - BOTTOM) * f);
const FLEX = { bottom: BOTTOM, c1: at(0.12), c2: at(0.3), c3: at(0.5), c4: at(0.7), c5: at(0.87), top: TOP };
const { poses, err, elbow } = solve(FLEX);
for (const k in poses) delete poses[k].__err;
poses.squeeze = clone(poses.top); for (const sd of ['r', 'l']) poses.squeeze.ch[`wrist_${sd}`].flex = r1(poses.squeeze.ch[`wrist_${sd}`].flex + 4);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const up = ['c1', 'c2', 'c3', 'c4', 'c5'], ft = [0.12, 0.3, 0.5, 0.7, 0.87];
const tu = (f) => r1(100 * (ph.curl.start + (ph.curl.end - ph.curl.start) * f)) / 100, td = (f) => r1(100 * (ph.lower.start + (ph.lower.end - ph.lower.start) * f)) / 100;
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.curl.start, pose: 'bottom' }, ...up.map((n, i) => ({ t: tu(ft[i]), pose: n })), { t: ph.top.start, pose: 'top' }, { t: ph.top.end, pose: 'squeeze' },
  ...up.slice().reverse().map((n, i) => ({ t: td(ft[i]), pose: n })), { t: ph.reset.start, pose: 'bottom' }, { t: D, pose: 'bottom' }];

const ex = H.module_(meta, contacts, poses, keyframes);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts), bb = EQ.barAt(Wb), bt = EQ.barAt(Wt);
const footX = base.ik.leg_r.target[0], ANCHOR = [r1(footX + 50), 14, 0];
ex.props = [EQ.cableTower(ANCHOR), GB.szBar(ANCHOR, { width: 2 * GZ, length: 2 * BAR_HALF })];

// loop checks: feet, floor, channel jumps, cable line clear of the body, bar clear of the body, grip width, elbows still,
// buttocks on the seat
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
let barClr = { d: 1e9 }, drift = 0;
H.loopReport(ex, { probe: (W, pz, t) => {
  const c = B.barClear(W, { half: BAR_HALF }); if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  drift = Math.max(drift, V.len(V.sub(W.elbow_r.p, Wb.elbow_r.p)), V.len(V.sub(W.elbow_l.p, Wb.elbow_l.p)));
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
if (barClr.d < 0) { console.error(`FAIL ${ID}: bar into the body ${JSON.stringify(barClr)}`); process.exitCode = 1; }
if (drift > 0.04) { console.error(`FAIL ${ID}: elbows move ${drift.toFixed(3)} cm`); process.exitCode = 1; }

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const uaAng = V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} (bar just in front of the thighs)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the top (range ${d(C.elbowAng(Wt) - C.elbowAng(Wb))})`);
set('Upper arm', 'setup', `${d(uaAng)} forward of vertical, elbows near the sides`); set('Upper arm', 'peak', `Unchanged (elbows move ${drift.toFixed(2)} cm over the loop)`);
set('Grip', 'setup', `SZ bar, angled grips ${Math.round(bb.width)} cm apart`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Trunk', 'setup', `Upright, knees ${d(H.kneeOf(Wb, 'r'))}`); set('Trunk', 'peak', 'Unchanged (still)');
set('Tempo', 'setup', 'Arms long 0.5 s'); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  bottom flex ${BOTTOM} keys ${JSON.stringify(err)}\n  elbow ${elbow.map(r1)} shoulder ${JSON.stringify(poses.top.ch.shoulder_r)}\n  bar bottom ${bb.c.map(r1)} top ${bt.c.map(r1)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  barClear ${JSON.stringify(barClr)} drift ${drift.toFixed(3)}`);

// GYM-242: close the grip. The player wraps a thumb round a held bar only on a hand with arm IK weight, and only then moves
// the hand onto the solved (mirrored, so level) grip point. Each gripping hand gets an arm contact whose chain is only the
// hand tip, with its target at the wrist: the solved arm, wrist and grip stay exactly as authored, the thumb closes round
// the handle and both hands sit at the same height. The held item sits in the curled fingers (attach.offset in the hand
// frame: toward the fingers, out of the palm, little-finger side) instead of the heel of the palm.
const gripHands = (e, sides = ['r', 'l'], offset = [9.5, 3, 0]) => {
  const legs = e.contacts.filter((c) => !/^arm_/.test(c.id));
  for (const s of sides) e.contacts.push({ id: `arm_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand grip`, chain: [`handtip_${s}`, `handtip_${s}`, `handtip_${s}`], pole: [0, 1, 0] });
  for (const k in e.poses) { const W = L.fk(e.poses[k], legs); e.poses[k].ik = e.poses[k].ik || {}; for (const s of sides) e.poses[k].ik[`arm_${s}`] = { target: W[`wrist_${s}`].p.map((v) => +v.toFixed(2)), weight: 1 }; }
  for (const p of e.props) if (p.attach && p.attach.joint && /^wrist_/.test(p.attach.joint)) p.attach.offset = offset;
  return L.write(e);
};
console.log('  grip:', gripHands(ex));
