// Cable Twin Handle Reverse Grip Lat Pulldown:
// seated on the end of a flat bench under a high pulley, feet flat (planted leg contacts). Two D-handles clipped to the
// one cable (one 'handle' prop per hand on the same pulley), held underhand (palms facing back toward the lifter) about
// shoulder width. From the arms long overhead with the shoulder blades lifted, the shoulder blades draw down and the
// elbows drive down and back to the sides of the ribs with a slight lean back, bringing the handles to the upper chest;
// short squeeze, then the arms rise under control to a full stretch. The body motion is the underhand bar pulldown's
// (cable-reverse-grip-pulldown, poses and timing reused); with free handles the hands are not tied to a bar. Bilateral.
// Family build/families/b8-31.js (derive from a base module) and b7-04.js (meta, check, twin handles).
const K = require('./families/b8-31');
const L = require('./lib');
const { V, r1 } = L;
const M = K.M;
const ID = 'cable-twin-handle-reverse-grip-lat-pulldown', BASE = 'cable-reverse-grip-pulldown';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Cable Twin Handle Reverse Grip Lat Pulldown',
  aliases: ['Dual D-handle underhand pulldown', 'Twin-handle supinated lat pulldown', 'Reverse-grip pulldown with two handles'],
  ref: K.ref('', 'Cable Twin Handle Reverse Grip Lat Pulldown'),
  equipment: ['Cable machine (high pulley)', 'Two D-handles on one cable', 'Flat bench'],
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'upper_traps*', 'spinal_extensors*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the upper arm down and back to the side.', biceps: 'Bends the elbow; the underhand grip gives the biceps a bigger share than an overhand grip (Lusk 2010 compared grips).', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arm back.', forearm_flexors: 'Grip the handles.', upper_traps: 'Steady the shoulder girdle; should not shrug.', spinal_extensors: 'Hold the chest up.', core: 'Braces the trunk.' },
  phases: K.phasesFrom(BASE, [
    'Sit tall on the bench under the pulley, feet flat; take a D-handle in each hand, palms facing you, arms long overhead.',
    'Breathe out, draw the shoulder blades down and drive the elbows down to your sides, leaning back slightly; bring the handles to the upper chest.',
    'Brief squeeze with the chest up and the elbows tucked by the ribs.',
    'Breathe in and let the handles rise under control until the arms are long.',
    'Let the shoulder blades rise for a full stretch, then start the next rep.',
  ]),
  mistakes: [['Leaning far back and swinging the handles down', 'Keep the lean small and steady; lighten the stack.'], ['Shrugging at the bottom', 'Lead with the shoulder blades down before the elbows bend.'], ['Letting the handles drift apart or crash together', 'Keep the hands about shoulder width on the way down and up.'], ['Cutting the stretch at the top', 'Let the arms go long and the shoulder blades rise each rep.']],
  kin: [['Grip', 'Underhand, about shoulder width; the underhand grip raised biceps activity compared with an overhand grip (Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight overhead to well bent with the handles at the upper chest (clinical opinion)'], ['Shoulder', 'From full overhead reach to the elbows at the sides (clinical opinion); pulldowns to the front recruit the lats well (Signorile 2002)', ['signorile2002']], ['Trunk lean', 'A small backward lean of about 10-20 degrees is common; large swings add momentum (clinical opinion)'], ['Tempo', 'Controlled, about 1-2 s down and 2 s up (clinical opinion)']],
}));
const b = K.base(BASE), ANCHOR = b.props.find((p) => p.attachment === 'bar').anchor;
const props = [b.props.find((p) => p.id === 'bench'), b.props.find((p) => p.id === 'tower'), ...M.handlesFrom(ANCHOR)];
const { ex, rep } = K.finish(ID, meta, { poses: b.poses, keyframes: b.keyframes, contacts: b.contacts, props }, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'trunkFlexion', minLine: 0.5 });
const tl = L.R.buildTimeline(ex), W0 = L.fk(tl.pose(0), ex.contacts), Wp = L.fk(tl.pose(ex.timeline.phases[2].start), ex.contacts);
const set = require('./families/hips').setKin(ex), EQ = require('./families/equip');
const S2 = require('./families/b4-shoulders2'), X = require('./families/b7-06');
const gw = (W) => r1(V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
set('Grip', 'setup', `Underhand on two D-handles, ${gw(W0)} cm between the grips`); set('Grip', 'peak', `${gw(Wp)} cm between the grips at the chest`);
set('Elbow flexion', 'setup', K.d(S2.elbowAng(W0))); set('Elbow flexion', 'peak', K.d(S2.elbowAng(Wp)));
set('Shoulder', 'setup', `${K.d(S2.humElev(W0))} from the trunk line (arms overhead)`); set('Shoulder', 'peak', `${K.d(S2.humElev(Wp))} (elbows at the sides)`);
set('Trunk lean', 'setup', X.leanText(W0)); set('Trunk lean', 'peak', X.leanText(Wp));
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
