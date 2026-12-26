// Machine VMX Multy Mode Rope Lat Pulldown:
// seated under the high pulley of a multi-mode lever /
// cable station (drawn as a high-pulley tower over a box seat; the machine's thigh pads and lever housing are not
// modelled), feet flat (planted leg contacts). A triceps rope (cable attachment 'rope', two hands, the rope ends held with
// a neutral grip, thumbs back, about 16 cm apart) is pulled from the arms long overhead down in front of the face to the
// upper chest, the elbows driving down close to the sides while the trunk leans back a little, then rises under control.
// The body motion is the authored cable neutral grip lat pulldown (author-cable-neutral-grip-lat-pulldown.js, same close
// neutral grip); the V-handle is replaced by the rope. Bilateral. Family build/families/b8-32.js.
const L = require('./lib');
const H = require('./families/hips');
const EQ = require('./families/equip');
const F = require('./families/b8-32');
const ID = 'lever-vmx-multy-mode-rope-lat-pulldown', BASE = 'cable-neutral-grip-lat-pulldown';
const meta = F.meta({
  id: ID, name: 'Machine VMX Multy Mode Rope Lat Pulldown', aliases: ['Multi-mode machine rope lat pulldown', 'Rope lat pulldown (lever station)', 'Seated rope pulldown'],
  ref: F.gv(11555, 'lever-vmx-multy-mode-rope-lat-pulldown', 'Machine VMX Multy Mode Rope Lat Pulldown', 'animated-gifs'),
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Back (mid-back)'], equipment: ['Multi-mode lever / cable station (high pulley, seat)', 'Triceps rope'],
  difficulty: 'Beginner', mechanics: 'Compound (shoulder adduction and extension with elbow flexion)', plane: 'Frontal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'upper_traps*', 'spinal_extensors*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: drives the elbows down to the sides (Lusk 2010; Signorile 2002 for pulldown variations).', biceps: 'Bend the elbows.', rhomboids_midtrap: 'Draw the shoulder blades together at the chest.', post_deltoid: 'Help take the arms down and back.', forearm_flexors: 'Grip the rope ends.', core: 'Holds the small lean back.', upper_traps: 'Let the shoulder blades rise at the top, then stay quiet.', spinal_extensors: 'Hold the chest up.' },
  breathing: ['Breathe out as you pull down, breathe in as the rope rises.', 'About 1.3 s down, short squeeze, 2 s up'],
  rx: ['3-4', '8-12', '1.3-0.4-2-0.5 (down-squeeze-up-stretch, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms long overhead', 'natural', 0.35, 'Sit under the pulley, feet flat; hold the rope ends overhead with a neutral grip, arms long, shoulder blades lifted.'],
    ['pull', 'Pull down', 'exhale', 0.95, 'Breathe out, draw the shoulder blades down and pull the rope to the upper chest, elbows close to the sides.'],
    ['squeeze', 'Rope at the chest', 'hold', 1, 'Squeeze the back with the chest up.'],
    ['return', 'Rise under control', 'inhale', 0.55, 'Breathe in and let the rope rise slowly until the arms are long.'],
    ['reset', 'Stretch', 'natural', 0.35, 'Let the shoulder blades rise for a stretch, then repeat.'],
  ],
  mistakes: [['Leaning far back', 'Keep the lean small; pull with the back, not the body weight.'], ['Pulling behind the head', 'Bring the rope down in front of the face.'], ['Elbows flaring out', 'Drive the elbows down close to the sides.'], ['Letting the rope yank the arms up', 'Rise over about 2 s.']],
  kin: [['Grip', 'Neutral, close; forearm orientation changes lat activation little (Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'], ['Shoulder elevation', 'From overhead to the upper arms beside the trunk (clinical opinion)'], ['Trunk lean', 'A small lean back (about 5-15 degrees) (clinical opinion; Lehman 2004)', ['lehman2004']], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  sources: ['lehman2004', 'lusk2010', 'signorile2002'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain overhead: start the pull with the arms a little bent.'], modify: ['Shorter range at the top.'], regressions: ['Lighter stack.', 'Band lat pulldown.'], progressions: ['Heavier stack.', 'Pause 1 s at the chest.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Rope to the upper chest' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 135], label: 'Elbows well bent at the chest' }],
}, BASE);
const base = require(`../src/exercises/${BASE}.json`);
const ex = F.attach(JSON.parse(JSON.stringify(base)), meta);
ex.props = base.props.map((p) => (p.attachment === 'bar' ? { id: 'rope', kind: 'cable', attachment: 'rope', anchor: p.anchor.slice(), attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } } : JSON.parse(JSON.stringify(p))));
F.kinFrom(ex, base);
let wmin = 1e9, wmax = -1e9;
const rep = F.check(ID, ex, { probe: (W) => { const w = EQ.barAt(W, 'handle').width; wmin = Math.min(wmin, w); wmax = Math.max(wmax, w); } });
if (wmax - wmin > 1.5) { console.error(`FAIL ${ID}: grip width ${wmin}-${wmax}`); process.exitCode = 1; }
const set = H.setKin(ex);
set('Grip', 'setup', `Neutral on the rope ends, ${Math.round(wmin)} cm apart`); set('Grip', 'peak', 'Unchanged');
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  width ${wmin.toFixed(1)}-${wmax.toFixed(1)} ${JSON.stringify(rep)}`);
