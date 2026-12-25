// Dumbbell Single Arm Underhand Front Raise:
// standing tall, feet about hip width (planted leg contacts), knees soft, left hand on the hip. The dumbbell starts
// in front of the right thigh with an underhand grip (palm facing forward); the arm rises straight forward, palm up, elbow
// soft, to shoulder height: 1.8 s up, 0.4 s pause, 2 s down. Authored right (the player mirrors). Same build as the
// single-arm front raise (families b3-shoulders.js armKeys, b4-shoulders2.js) with the palm turned up.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const { derive, rightOnly, GV } = require('./families/b8-18');
const meta = derive('single-arm-dumbbell-front-raise', {
  id: 'dumbbell-single-arm-underhand-front-raise', name: 'Dumbbell Single Arm Underhand Front Raise', url: GV(11821, 'dumbbell-single-arm-underhand-front-raise'),
  aliases: ['One-arm supinated dumbbell front raise', 'Single-arm palm-up front raise', 'Underhand one-arm front raise'],
  cues: {
    setup: 'Stand tall, feet about hip width, knees soft, ribs down and glutes lightly braced. Dumbbell in front of the right thigh with an underhand grip, palm facing forward; left hand on the hip.',
    raise: 'Breathe out and raise the arm straight forward, palm up, elbow soft.',
    top: 'Stop at shoulder height with the palm to the ceiling; do not lean back or twist.',
  },
  mistakes: [['Leaning back or twisting to lift', 'Brace the trunk, squeeze the glutes, use a lighter dumbbell.'], ['Curling the weight up', 'Keep the elbow soft and fixed; the arm rises as one piece.'], ['Swinging the weight up', 'Pause at the bottom and lift with a 2 s count.'], ['Shrugging the shoulder up', 'Keep the shoulder blade down and the neck long.']],
  kin: { Grip: ['Grip', 'Underhand (supinated): palm forward at the start and up at the top (clinical opinion)', []] },
  mod: (m) => { rightOnly(m, ['obliques', 'spinal_extensors']); const e = m.exercise; e.muscles.synergist.push('biceps_r'); m.activation.biceps_r = m.activation.pec_r.map(([t, v]) => [t, +(v * 0.8).toFixed(2)]); e.muscleNotes.biceps_r = 'With the palm up the long head of the biceps helps flex the shoulder (clinical opinion).'; },
});
const st = F.standing({ stance: 12, knee: 6 });
const base = S.leftOnHip(st.pose);
const PLANE = 80;
const key = (name, f) => { const elev = 20 + (88 - 20) * f, pd = S.palmDown(elev, PLANE); return { name, plane: PLANE, elev, axial: 30, flex: 10, pron: 0, palm: pd.map((v) => -v), sc: { protract: r1(2 + 4 * f), elevate: r1(4 * f * f) } }; };
const { poses: raw, err } = F.armKeys(base, [key('bottom', 0), key('r25', 0.25), key('r50', 0.5), key('r75', 0.75), key('top', 1)], st.contacts);
const keepLeft = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(base.ch[`${j}_l`]); delete q.__err; return q; };
const poses = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, keepLeft(p)]));
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.raise.start, pose: 'bottom' }, { t: 1.05, pose: 'r25' }, { t: 1.5, pose: 'r50' }, { t: 1.95, pose: 'r75' }, { t: ph.top.start, pose: 'top' },
  { t: ph.top.end, pose: 'top' }, { t: 3.3, pose: 'r75' }, { t: 3.8, pose: 'r50' }, { t: 4.3, pose: 'r25' }, { t: ph.reset.start, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = S.handProps(['r']);
const rep = S.scan(ex, { sides: ['r'] });
F.gate('dumbbell-single-arm-underhand-front-raise', rep);
const Wb = L.fk(poses.bottom, st.contacts), Wt = L.fk(poses.top, st.contacts), set = H.setKin(ex);
const palmY = (W) => L.Q.rot(W.wrist_r.q, [1, 0, 0])[1];
set('Shoulder flexion', 'setup', `≈${Math.round(S.humElev(Wb))}° (dumbbell just in front of the thigh)`); set('Shoulder flexion', 'peak', `≈${Math.round(S.humElev(Wt))}° (hand at shoulder height)`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Grip', 'setup', 'underhand, palm facing forward'); set('Grip', 'peak', `palm up (palm normal ${palmY(Wt).toFixed(2)} vertical)`);
set('Trunk', 'setup', 'upright, left hand on the hip'); set('Trunk', 'peak', 'unchanged (no lean back or twist)');
set('Tempo', 'setup', 'Pause 0.6 s at the thigh'); set('Tempo', 'peak', '1.8 s up, 0.4 s at the top, 2.0 s down');
console.log(`Dumbbell Single Arm Underhand Front Raise: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, top: poses.top.ch.shoulder_r, wr: poses.top.ch.wrist_r, palmTop: palmY(Wt).toFixed(2), palmBot: L.Q.rot(Wb.wrist_r.q, [1, 0, 0]).map((v) => v.toFixed(2)), ...rep })}`);
