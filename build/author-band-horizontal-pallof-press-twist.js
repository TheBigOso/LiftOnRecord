// Band Horizontal Pallof Press Twist:
// standing side-on to a rack upright with the band tied round it at chest
// height on the athlete's right, feet about shoulder width, knees soft (planted). Both hands hold the handle against the
// breastbone, press it straight out (Pallof press), then, arms long, turn the upper trunk away from the anchor (to the left,
// against the band) about 40 degrees with the pelvis kept square over the feet, come back to the centre under control and
// bring the hands back to the chest. Built on the band horizontal Pallof press (author-band-horizontal-pallof-press.js,
// captured): its press keys are kept, and the twist keys add spine rotation with the arms re-solved on the turned
// Pallof line (build/families/b8-38.js twist, pallofSpec). Authored with the anchor on the right (the player mirrors).
const L = require('./lib');
const { clone, r1 } = L;
const X = require('./families/b8-38');
const H = require('./families/hips');
const EQ = require('./families/equip');

const src = require('./meta/band-horizontal-pallof-press.json').exercise;
const muscles = { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l', 'glute_max_r', 'glute_max_l'] };
const P = X.phased([
  ['setup', 'Hands at the chest', 0.5, 'natural', 0.2, 'Stand side-on to the anchor, band at chest height, feet about shoulder width, knees soft. Hold the handle in both hands against the middle of the chest.'],
  ['press', 'Press out', 0.9, 'exhale', 0.6, 'Brace and press the hands straight out from the breastbone; stay square.'],
  ['twist', 'Turn away from the anchor', 1.1, 'exhale', 0.95, 'Arms long, turn the chest and hands away from the anchor; the hips stay square over the feet.'],
  ['hold', 'Short hold, turned', 0.4, 'hold', 0.95, 'Pause briefly with the hands turned away, ribs down.'],
  ['back', 'Back to the centre', 1.1, 'inhale', 0.7, 'Let the band turn you back slowly until the hands are in line with the breastbone again.'],
  ['return', 'Hands back to the chest', 0.9, 'inhale', 0.4, 'Bring the hands back to the chest, still square.'],
  ['reset', 'Pause', 0.4, 'natural', 0.2, 'Short pause, then repeat. Turn around to train the other side.'],
], muscles, { obliques: 0.75, core: 0.6, spinal_extensors: 0.35 });
const meta = X.mkMeta('band-horizontal-pallof-press', {
  id: 'band-horizontal-pallof-press-twist', name: 'Band Horizontal Pallof Press Twist', url: X.GV(23339, 'band-horizontal-pallof-press-twist'),
  aliases: ['Pallof press with rotation', 'Band Pallof press twist', 'Pallof press and turn', 'Band press-out rotation'],
  exercise: { muscles, mechanics: 'Horizontal arm press with a controlled trunk rotation away from the band (anti-rotation then rotation)', laterality: 'Unilateral (band pulls from one side; switch sides)', bodyPart: 'Waist (obliques)' },
  cues: P.cues, timeline: P.timeline, activation: P.activation,
  mistakes: [
    ['Turning from the hips and knees', 'Keep the pelvis square over the planted feet; the turn comes from the upper trunk.'],
    ['Bending the elbows as you turn', 'Keep the arms long; the hands stay in line with the breastbone.'],
    ['Letting the band snap you back', 'Come back to the centre slowly, 1 s or more.'],
    ['Shrugging', 'Shoulders down and back.'],
    ['Holding the breath', 'Breathe out on the press and the turn, in on the way back.'],
  ],
  kinematics: [
    { measure: 'Trunk rotation', setup: '', peak: '', norm: 'Upper trunk turns away from the band, pelvis square (clinical opinion)', sources: [] },
    { measure: 'Hand travel', setup: '', peak: '', norm: 'Out from the chest to arm\'s length, then an arc away from the anchor (clinical opinion)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Bent at the chest, nearly straight through the turn (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Slow press and turn, controlled return (clinical opinion)', sources: [] },
  ],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.4, to: 2.5, label: 'Hands arc away from the anchor, arms long' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['pelvis'], measure: { name: 'kneeFlexion', min: 4, max: 16 }, floorTolerance: 0.5 },
  safety: { progressions: ['Longer hold in the turned position.', 'Stronger band or a step farther from the anchor.', 'Half-kneeling or split stance.'], regressions: ['Pallof press without the turn.', 'Smaller turn.', 'Lighter band.'] },
});

const ex = X.rebase(X.runAuthor('band-horizontal-pallof-press'), meta);
const TW = 40, FR = [0.2, 0.4, 0.6, 0.8, 1];
for (const f of FR) {
  const p = X.twist(clone(ex.poses.out), -TW * f);
  ex.poses[`t${Math.round(f * 100)}`] = X.bothArms(p, ex.contacts, X.pallofSpec({ f: 1, near: 21, far: 50.5, drop: 10, yaw: TW * f * 0.95, base: 'pelvis' })).pose;
}
// the captured press keys solve the hands in world coordinates; keep them, re-solving only the full-out key on the same
// line keeps the press and the twist continuous
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seg = (a, b, names) => names.map((n, i) => ({ t: +(a + ((b - a) * i) / (names.length - 1)).toFixed(3), pose: n }));
const press = ['start', 'p20', 'p40', 'p60', 'p80', 'out'], tw = ['out', 't20', 't40', 't60', 't80', 't100'];
ex.keyframes = [{ t: 0, pose: 'start' }, ...seg(ph.press.start, ph.press.end, press), ...seg(ph.twist.start, ph.twist.end, tw).slice(1), { t: ph.hold.end, pose: 't100' },
  ...seg(ph.back.start, ph.back.end, tw.slice().reverse()).slice(1), ...seg(ph.return.start, ph.return.end, press.slice().reverse()).slice(1), { t: meta.timeline.duration, pose: 'start' }];
ex.poses = Object.fromEntries(Object.entries(ex.poses).filter(([n]) => n !== 'hold'));
const Ws = L.fk(ex.poses.start, ex.contacts), Wo = L.fk(ex.poses.out, ex.contacts), Wt = L.fk(ex.poses.t100, ex.contacts);
const rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot, mid = (W) => EQ.barAt(W).c, C = require('./families/eq-cable');
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Trunk rotation', 'setup', 'Square to the front through the press'); set('Trunk rotation', 'peak', `Upper trunk turned ${X.B5.deg(-rot(ex.poses.t100.ch))} away from the anchor; pelvis square (still)`);
set('Hand travel', 'setup', `Handle against the chest, ${Math.round(mid(Ws)[1])} cm high`); set('Hand travel', 'peak', `${Math.round(mid(Wo)[0] - mid(Ws)[0])} cm out, then ${Math.round(-mid(Wt)[2])} cm across to the left of the midline`);
set('Elbow flexion', 'setup', X.B5.deg(C.elbowAng(Ws))); set('Elbow flexion', 'peak', `${X.B5.deg(C.elbowAng(Wt))} in the turn`);
set('Tempo', 'setup', '0.5 s at the chest'); set('Tempo', 'peak', '0.9 s out, 1.1 s turn, 0.4 s hold, 1.1 s back, 0.9 s in');
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
X.finish(ex, rep, 'Band Horizontal Pallof Press Twist');
