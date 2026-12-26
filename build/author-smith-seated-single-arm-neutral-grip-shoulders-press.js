// Smith Seated Single Arm Neutral Grip Shoulders Press:
// seated tall on an upright bench (85 degree back pad; body and legs from the authored module seated-dumbbell-shoulder-
// press) set sideways inside a Smith machine, so the bar runs fore and aft just outside the right shoulder (Smith prop
// turned 90 degrees, rails in front of and behind the athlete). The right hand holds the bar with a neutral grip (palm
// facing in, the bar along the hand) and presses it straight up the vertical rails from shoulder height to the arm nearly
// straight overhead, then lowers it; the left hand rests on the left thigh. The bar follows the right hand only (plug-in
// src/gear/b7-01-smith1.js, params.hand 'r'). Authored on the right side (the player mirrors it).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const EQ = require('./families/equip');
const G = require('./families/gear-g3lower');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const F5 = require('./families/b5-bbpress');
const ID = 'smith-seated-single-arm-neutral-grip-shoulders-press';
const meta = B7.metaFrom({
  id: ID, name: 'Smith Seated Single Arm Neutral Grip Shoulders Press', base: 'seated-dumbbell-shoulder-press',
  url: '',
  aliases: ['Smith one-arm seated neutral-grip shoulder press', 'Single-arm Smith machine hammer press, seated', 'Smith sideways one-arm overhead press'],
  uni: true, addStab: ['obliques_r', 'obliques_l'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Smith machine (set sideways, the bar running fore and aft)', 'Upright bench'],
    'exercise.prescription.load': 'Smith bar load is user-chosen: pick a weight you can press with one arm for the target reps without leaning, with 1-3 reps in reserve.',
    'exercise.muscleNotes.obliques_r': 'Keep the trunk upright against the one-sided load.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk upright against the one-sided load.',
    'exercise.safety.cautions': ['Stop if sharp pain, a pinching feeling in the front or top of the shoulder, numbness or tingling occurs.', 'Set the safety stops just under the lowest bar position; unhook and rehook the bar with a small turn of the wrist.', 'A one-sided Smith bar can tilt the trunk: start light and stay tall against the pad.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Shoulder pain overhead: stop the press short of full overhead.', 'Low-back discomfort: keep the back against the pad; do not lean away from the bar.'],
    'exercise.safety.regressions': ['Seated single-arm dumbbell press, neutral grip.', 'Machine shoulder press.'],
    'exercise.safety.progressions': ['Heavier bar.', 'Standing single-arm dumbbell press.'],
  },
  cues: ['Set the bench sideways in the Smith machine so the bar runs front to back just outside the right shoulder. Sit tall, back on the pad, feet flat; right hand on the bar with the palm facing in, at shoulder height; left hand on the left thigh.', 'Breathe out and press the bar straight up the rails until the arm is nearly straight overhead.', 'Arm nearly straight, ribs down, trunk upright; do not lean away from the bar.', 'Lower under control in about 2 s, elbow tracking under the wrist, a little in front of the body.', 'Pause with the bar at shoulder height; switch sides after the set.'],
  mistakes: [['Leaning away from the bar', 'Stay tall against the pad; lighten the bar.'], ['Elbow flaring out to the side', 'Keep the elbow a little in front of the body under the wrist.'], ['Half reps that stop at the head', 'Lower to shoulder height every rep.'], ['Wrist bent back', 'Stack the bar over the forearm.']],
  extraKin: [['Bar path', 'Fixed by the vertical rails, straight up and down beside the head (common coaching)', []]],
});
const base = G.fromBase('seated-dumbbell-shoulder-press');
const contacts = base.contacts;
let body = clone(base.poses.bottom);
const rest = G3.restHandOnThigh(body, contacts);
for (const j of ['shoulder', 'elbow', 'wrist']) body.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]);
const W0 = L.fk(body, contacts), S = W0.shoulder_r.p;
const XG = r1(S[0] + (+(process.env.GX ?? 16))), ZG = r1(S[2] + (+(process.env.GZ ?? 4))), AX = [1, 0, 0];
const solve = (y, prev, elbow) => {
  const q = G.armTo(prev || body, 'r', [XG, y, ZG], { axis: AX, elbow, elbowW: elbow ? 0.3 : 0, contacts, guesses: prev ? null : [[20, 80, 60, 100, 90], [30, 90, 90, 95, 60], [10, 70, 30, 110, 120]] });
  return q;
};
// bottom: the bar just above the shoulder (hand beside the ear line), forearm about vertical
const yb = r1(S[1] + (+(process.env.YB ?? 24)));
// top: the highest bar height the arm reaches with the elbow still bent about 8 degrees
let ta = yb + 20, tb = yb + 70;
for (let i = 0; i < 22; i++) { const y = (ta + tb) / 2, q = solve(y, null, null); if (q.__err < 0.2 && q.ch.elbow_r.flex > 8) ta = y; else tb = y; }
const yt = r1(ta);
const N = 10, path = []; let prev = null, worst = 0;
for (let i = N; i >= 0; i--) { // from the bottom up, each key from the previous
  const f = i / N, y = r1(yt + (yb - yt) * f), E = V.add(S, V.scale(V.norm([0.35, -0.2 + 1.1 * (1 - f), 0.35]), L.UA));
  const q = solve(y, prev, f > 0.3 ? E : null); worst = Math.max(worst, q.__err); delete q.__err;
  for (const j of ['shoulder_r', 'wrist_r']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  F5.unwrapTo(q, prev); prev = q; path.unshift({ f, pose: CH.strip(q) });
}
// path f = 0 at the top (turnaround), 1 at the bottom (start): CH.repKeys order
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
const ex = H.module_(meta, contacts, poses, keyframes);
const HOOK = Math.round(yb + 2), SAFE = Math.floor(yb - 4);
ex.props = [base.props.find((p) => p.kind === 'bench'),
  { id: 'smith', kind: 'smith', center: [XG, 0, ZG], size: [110, 220, 124], rotY: 90, params: { hand: 'r', hookY: HOOK, safetyY: SAFE, restY: HOOK, plates: 1 } },
  { id: 'smithGrip', kind: 'smith', attach: { joint: 'wrist_r', grip: 'bar' } }];
// checks: the bar (along X through the right grip) clear of the body, the grip on the rail line
const { R } = L; const tl = R.buildTimeline(ex); let railOff = 0, barBody = { d: 1e9 }, slide = 0;
const half = 62;
for (let i = 0; i <= 400; i++) {
  const t = (i / 400) * tl.duration, W = R.evalPose(L.rig, tl.pose(t), contacts), g = EQ.gripPoint(W, 'r', G.GRIP).p;
  railOff = Math.max(railOff, Math.hypot(g[0] - XG, g[2] - ZG));
  const c = EQ.segmentClear(W, [XG - half, g[1], ZG], [XG + half, g[1], ZG], 1.4, { skip: /^(hand_r|thumb_r|forearm_r)/, n: 40 }); if (c.d < barBody.d) barBody = Object.assign(c, { t: +t.toFixed(2) });
}
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const Wb = L.fk(poses.top, contacts), Wt = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = G3.deg; // repKeys: 'top' is the start (bar at the shoulder), 'bottom' the turnaround (overhead)
set('Back pad angle', 'setup', 'Upright bench, 85° back pad'); set('Back pad angle', 'peak', 'Unchanged (back on the pad)');
set('Shoulder elevation', 'setup', `${d(poses.top.ch.shoulder_r.elev)} with the bar at shoulder height`); set('Shoulder elevation', 'peak', `${d(poses.bottom.ch.shoulder_r.elev)} overhead`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} at the bottom`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the top`);
set('Plane of elevation', 'setup', `${d(poses.top.ch.shoulder_r.plane)} at the bottom`); set('Plane of elevation', 'peak', `${d(poses.bottom.ch.shoulder_r.plane)} at the top`);
set('Bar path', 'setup', `Vertical rails ${r1(XG - S[0])} cm ahead of and ${r1(ZG - S[2])} cm outside the right shoulder joint`); set('Bar path', 'peak', `${r1(yb)} -> ${r1(yt)} cm (${r1(yt - yb)} cm of travel); grip within ${railOff.toFixed(2)} cm of the rail line`);
set('Tempo', 'setup', 'Pause 0.8 s at the shoulder'); set('Tempo', 'peak', '1.5 s up, 0.4 s at the top, 2 s down');
G3.fillDash(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  grip line x ${XG} z ${ZG} bar ${yb} -> ${yt} gripErr ${worst.toFixed(2)} railOff ${railOff.toFixed(2)} barBody ${JSON.stringify(barBody)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide })} elbow ${C.elbowAng(Wb).toFixed(0)}..${C.elbowAng(Wt).toFixed(0)} top ${JSON.stringify(poses.top.ch.shoulder_r)} bot ${JSON.stringify(poses.bottom.ch.shoulder_r)} wristB ${JSON.stringify(poses.bottom.ch.wrist_r)}`);
if (worst > 0.5 || railOff > 0.6) { console.error('FAIL: hand off the bar line'); process.exitCode = 1; }
if (barBody.d < -0.5) { console.error('FAIL: bar through the body'); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: feet slide'); process.exitCode = 1; }
C.limits(ex.poses);
