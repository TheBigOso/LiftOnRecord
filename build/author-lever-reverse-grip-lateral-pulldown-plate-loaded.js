// Machine Reverse grip Lateral Pulldown (plate loaded):
// seated in a plate-loaded iso-lateral pulldown (prop kind 'lever_machine', type pulldown: arms hanging from a pivot high
// behind the athlete), thighs under the roller pad, feet flat. Palms facing back (underhand) on horizontal handles about
// shoulder-width apart: from the arms long overhead the handles ride the lever arc down to in front of the upper chest,
// elbows driving down close to the sides, then rise again. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/gear-g3m.js (arcPress), b8-05.js (meta).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const G3 = require('./families/gear-g3m');
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-reverse-grip-lateral-pulldown-plate-loaded', name: 'Machine Reverse grip Lateral Pulldown (plate loaded)', base: 'lever-front-pulldown',
  url: '',
  aliases: ['Plate-loaded underhand pulldown', 'Iso-lateral reverse-grip lat pulldown', 'Machine supinated pulldown'],
  equipment: ['Plate-loaded pulldown machine (iso-lateral lever arms, thigh roller pad, horizontal handles)', 'Weight plates'],
  cues: ['Sit with the thighs under the roller and the feet flat; reach up and take both handles palms facing you, about shoulder-width apart.', 'Breathe out and pull the handles down in front of the upper chest, elbows driving down close to the sides.', 'Squeeze the lats with the chest up and the shoulders down.', 'Breathe in and let the handles rise along their arc until the arms are long overhead.', 'Let the shoulder blades rise a little at the top without losing the seat, then pull again.'],
  mistakes: [['Leaning far back', 'Stay nearly upright; pull with the back, not body weight.'], ['Curling the handles', 'Think elbows down to the hips, not hands to the chest.'], ['Short range at the top', 'Let the arms go long overhead each rep.'], ['Shrugging at the bottom', 'Keep the shoulders down and back.']],
  kin: [['Elbow flexion', 'From nearly straight overhead to well bent in front of the chest (clinical opinion)'], ['Shoulder', 'From the arms overhead to the upper arms beside the trunk, elbows in front of the body (clinical opinion)'], ['Grip', 'Supinated: palms facing back, about shoulder-width (clinical opinion)'], ['Lever', 'The handles ride an arc down and slightly back from a pivot behind the head (clinical opinion)'], ['Pulldown EMG', 'Underhand and overhand pulldowns load the latissimus dorsi similarly; underhand adds some biceps work (Lusk 2010; Signorile 2002)', ['signorile2002']], ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)']],
});
const R = G3.arcPress(m, {
  type: 'pulldown', seq: true, NK: 12, params: { stack: null },
  arc: (W0, S) => { const z = r1(S[2] + 4); return { G0: [r1(S[0] + (+(process.env.X0 ?? 26))), r1(S[1] + (+(process.env.Y0 ?? -4))), z], G1: [r1(S[0] + 12), r1(S[1] + (+(process.env.Y1 ?? 49))), z], radius: 100, side: 1 }; },
  extra: (W0) => { const top = Math.max(W0.knee_r.p[1], W0.hip_r.p[1]) + 8.5; return { pads: [{ c: [r1(W0.knee_r.p[0] - 10), r1(top + 5.5), 0], size: [44, 11], kind: 'roller', post: true }] }; },
  palm: () => [-1, 0, 0], wPalm: 0.6, g0: JSON.parse(process.env.G0 || '{"plane":20,"elev":15,"axial":-20,"pron":140,"flex":125}'), g1: JSON.parse(process.env.G1 || '{"plane":50,"elev":150,"axial":-85,"pron":140,"flex":30}'),
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.3, -0.92, 0.25]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm)_/ },
});
G3.kinPress(R, { grip: 'Palms facing back on horizontal handles', top: 'with the arms long overhead', bottom: 'with the hands in front of the upper chest', rows: { Shoulder: [`Arms overhead (elevation ${G3.deg(R.poses.top.ch.shoulder_r.elev)})`, `Upper arms down in front of the trunk (${G3.deg(R.poses.bottom.ch.shoulder_r.elev)})`] }, tempo: ['Pause 0.5 s with the arms long', '1.3 s down, 0.4 s squeeze, 2 s up'] });
console.log(G3.summary(m.exercise.name, R));
