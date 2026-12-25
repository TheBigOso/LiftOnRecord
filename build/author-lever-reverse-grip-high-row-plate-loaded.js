// Machine Reverse Grip High Row (plate loaded): seated
// in a plate-loaded iso-lateral high row (prop kind 'lever_machine', type pulldown re-fitted), thighs under the roller pad,
// feet flat. Palms facing back (underhand) on horizontal handles set high and in front: from the arms reaching up and
// forward at about 45 degrees the handles ride the lever arc down and back to the lower chest, elbows driving down and back
// past the trunk, shoulder blades squeezed, then return. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/gear-g3m.js (arcPress), b8-05.js (meta).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const G3 = require('./families/gear-g3m');
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-reverse-grip-high-row-plate-loaded', name: 'Machine Reverse Grip High Row (plate loaded)', base: 'lever-front-pulldown',
  url: '',
  aliases: ['Plate-loaded underhand high row', 'Iso-lateral high row, palms up', 'Machine reverse-grip high row'],
  equipment: ['Plate-loaded high row machine (iso-lateral lever arms from a high pivot, thigh roller pad, horizontal handles)', 'Weight plates'],
  cues: ['Sit with the thighs under the roller and the feet flat; reach up and forward and take both handles palms facing you.', 'Breathe out and pull the handles down and back to the lower chest, elbows driving back past the trunk.', 'Squeeze the shoulder blades down and together with the chest up.', 'Breathe in and let the handles rise forward along their arc until the arms are long.', 'Let the shoulder blades reach up and forward a little without losing the seat, then pull again.'],
  mistakes: [['Leaning far back', 'Stay nearly upright; pull with the back, not body weight.'], ['Curling the handles', 'Think elbows down and back, not hands to the chest.'], ['Short range', 'Let the arms go long up and forward each rep.'], ['Shrugging at the finish', 'Keep the shoulders down and back.']],
  kin: [['Elbow flexion', 'From nearly straight up and forward to well bent at the lower chest (clinical opinion)'], ['Shoulder', 'From the arms raised in front at about 45 degrees above level to the elbows behind the trunk (clinical opinion)'], ['Grip', 'Supinated: palms facing back, about shoulder-width (clinical opinion)'], ['Lever', 'The handles ride an arc down and back about the machine pivot (machine design)'], ['Pulldown EMG', 'Pulling from above loads the latissimus dorsi; supinated grips add some biceps work (Signorile 2002)', ['signorile2002']], ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)']],
});
const R = G3.arcPress(m, {
  type: 'pulldown', seq: true, NK: 12, params: { stack: null },
  arc: (W0, S) => { const z = r1(S[2] + 4); return { G0: [r1(S[0] + (+(process.env.X0 ?? 16))), r1(S[1] + (+(process.env.Y0 ?? -16))), z], G1: [r1(S[0] + (+(process.env.X1 ?? 38))), r1(S[1] + (+(process.env.Y1 ?? 38))), z], radius: 100, side: 1 }; },
  extra: (W0) => { const top = Math.max(W0.knee_r.p[1], W0.hip_r.p[1]) + 8.5; return { pads: [{ c: [r1(W0.knee_r.p[0] - 10), r1(top + 5.5), 0], size: [44, 11], kind: 'roller', post: true }] }; },
  palm: () => [-1, 0, 0], wPalm: 0.6, g0: JSON.parse(process.env.G0 || '{"plane":20,"elev":15,"axial":-20,"pron":140,"flex":125}'), g1: JSON.parse(process.env.G1 || '{"plane":50,"elev":150,"axial":-85,"pron":140,"flex":30}'),
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.45, -0.85, 0.25]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-2, -10, 0]), S)), L.UA)), wElbow: 1.5,
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm)_/ },
});
G3.kinPress(R, { grip: 'Palms facing back on horizontal handles', top: 'with the arms reaching up and forward', bottom: 'with the hands at the lower chest', rows: { Shoulder: [`Arms up and forward (elevation ${G3.deg(R.poses.top.ch.shoulder_r.elev)})`, `Elbows behind the trunk (${G3.deg(R.poses.bottom.ch.shoulder_r.elev)})`] }, tempo: ['Pause 0.5 s with the arms long', '1.3 s down, 0.4 s squeeze, 2 s up'] });
console.log(G3.summary(m.exercise.name, R));
