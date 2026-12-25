// Barbell Bench Press (with hanging band technique):
// a flat barbell bench press with an empty
// bar and a kettlebell hanging from a band looped over each sleeve (hanging band technique), so the load sways and the
// lifter must steady the bar through the whole press. Lying on a flat bench (the bench-press base: glutes on the seat,
// upper back and head on the pad, shoulder blades drawn back and down, feet planted); overhand grip 78 cm between the
// handle centres; the bar lowers slowly to the lower chest with the forearms about vertical, touches lightly and is
// pressed back up over the shoulders. The bells hang 30 cm below the sleeves (src/gear/b8-36-hbt.js), clear of the floor
// and the stands at the bottom. Bilateral. Arm path from b6-01 pressPath as author-barbell-banded-bench-press.js.
const B8 = require('./families/b8-36');
const ID = 'barbell-bench-press-with-hanging-band-technique';
const meta = B8.meta({
  id: ID, name: 'Barbell Bench Press (with hanging band technique)', url: '',
  aliases: ['Hanging band bench press', 'Bamboo bar style bench press (kettlebells on bands)', 'Barbell bench press with band-suspended kettlebells'],
  bodyPart: 'Chest', secondary: ['Shoulders (front)', 'Upper Arms (triceps)', 'Rotator cuff'], equipment: ['Barbell (empty)', 'Resistance band (two)', 'Kettlebell (two)', 'Flat bench', 'Bench-press stands'], difficulty: 'Advanced',
  mechanics: 'Compound (shoulder horizontal adduction, elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['infraspinatus*', 'serratus*', 'biceps*', 'forearm_flexors*', 'rhomboids_midtrap*', 'core'] },
  level: { infraspinatus: 0.4, biceps: 0.3 },
  notes: { pec: 'Main pusher.', ant_deltoid: 'Flexes the shoulders with the chest.', triceps: 'Straighten the elbows to lock out.', infraspinatus: 'Rotator cuff: steadies the shoulder as the hanging bells sway; unstable loads raise stabiliser demand.', serratus: 'Keeps the shoulder blades on the rib cage.', biceps: 'Steadies the elbow; more active with less stable loads (Saeterbakken 2011).', forearm_flexors: 'Grip the bar hard to stop it rolling.', rhomboids_midtrap: 'Keep the shoulder blades drawn back on the bench.', core: 'Keeps the trunk still on the bench.' },
  breathing: ['Breathe in and brace as the bar lowers, breathe out as you press.', 'About 2.2 s down, short touch, about 1.4 s up'],
  rx: ['3', '6-10', '2-3 s down, light touch, controlled press', '1-2 times a week', 'Heavier kettlebells, then longer bands (more sway)'],
  phases: [['setup', 'Arms locked', 0, 0.6, 'inhale', 0.4, 'Lie on the bench, feet planted, shoulder blades back and down; bar over the shoulders, bells hanging still.'],
    ['lower', 'Lower slowly', 0.6, 2.8, 'hold', 0.8, 'Lower the bar slowly to the lower chest, forearms vertical, letting the bells settle.'],
    ['touch', 'Touch', 2.8, 3.1, 'hold', 1, 'Light touch on the lower chest; keep the bar level and still.'],
    ['press', 'Press', 3.1, 4.5, 'exhale', 1, 'Press back up over the shoulders, smooth and level so the bells do not swing.'],
    ['reset', 'Lockout', 4.5, 5.0, 'natural', 0.4, 'Steady the bar before the next rep.']],
  mistakes: [['Lowering fast so the bells swing', 'Lower over 2-3 s and pause to let them settle.'], ['Bar tilting to one side', 'Grip hard and press both sides evenly.'], ['Elbows flaring to 90 degrees', 'Keep the elbows about 45-60 degrees from the trunk.'], ['Kettlebells too heavy', 'Start light: the instability is the training effect.']],
  kin: [['Elbow flexion', 'Nearly straight at the top to about 90-100 degrees at the chest (common coaching)'], ['Grip width', 'About 1.5-2 times shoulder width (Saeterbakken 2021)', ['saeterbakken2021']], ['Bar path', 'From over the shoulders to the lower chest (common coaching)'], ['Load', 'Hanging bells make the load unstable; less stable presses raise biceps and stabiliser activity (Saeterbakken 2011)', ['saeterbakken2011']], ['Tempo', 'About 2-3 s down, 1-1.5 s up (clinical opinion)']],
  sources: ['saeterbakken2021', 'saeterbakken2011'],
  safety: { cautions: ['Use a spotter or safety arms: the swinging load makes a missed rep hard to control.', 'Check that the bands are looped securely on the sleeves and clear of the collars.'], modify: ['Shorter bands (less sway).', 'Lighter bells.'], regressions: ['Barbell bench press.', 'Dumbbell bench press.'], progressions: ['Heavier bells.', 'Pause 2 s on the chest.'] },
  band: true, camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const L = require('./lib');
const { V, Q, r1 } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const P5 = require('./families/b5-bbpress');
const F = require('./families/b6-01');

const GW = 78, BOTTOM_DX = 16, SLEEVE_Z = 67, RAIL_Y = 3, RAIL_Z = 60;
const P = F.pressPath(Object.assign({}, meta, { timeline: Object.assign({}, meta.timeline) }), { angle: 0, GW, bottomDX: BOTTOM_DX, topDX: 2, flare: 55, dip: 35, foreW: 1.2, wristBot: -20, wristTop: -10, palm: P5.PALM, thumb: P5.THUMB, seeds: P5.SEEDS });
const { poses, keyframes, contacts, B, W0, S, cb, ct, T, foot } = P;
const ex = H.module_(meta, contacts, poses, keyframes);
const st = P5.stands(W0, ct);
ex.props = [B.prop, BB.barbellProp({ plates: 0 }), st.prop, ...B8.hbtProps()];
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'] });
const hb = B8.hbtScan(ex);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Grip width', 'setup', `${GW} cm between the handle centres (≈${(GW / (2 * S[2])).toFixed(1)}x the shoulder joints)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm)`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} with the bar on the chest; elbows ${d(C.elbowFlare(Wb))} from the trunk`);
set('Bar path', 'setup', `Top: over the shoulder joints, ${r1(ct[1] - B.top)} cm above the bench`); set('Bar path', 'peak', `Bottom: lower chest, ${BOTTOM_DX} cm toward the feet from the shoulder joints; ${r1(ct[1] - cb[1])} cm of travel`);
set('Load', 'setup', `Empty bar; a kettlebell hangs ${B8.HBT.drop} cm below each sleeve (${B8.HBT.out} cm from the bar centre)`); set('Load', 'peak', `Bells' lowest point ${hb.low} cm above the floor at the bottom; at least ${hb.clear} cm from the body`);
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s touch, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
const lim = require('./families/b5-bbsquat').limits(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  bar bottom ${cb} top ${ct} stands ${st.x}/${st.hookY} hbt ${JSON.stringify(hb)}\n  sweep ${JSON.stringify(sw)} gripErr ${P.gripWorst().toFixed(2)} limits ${JSON.stringify(lim)}`);
if (sw.widthRange > 1.0 || P.gripWorst() > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0 || hb.low < 2 || hb.clear < 1) { console.error('FAIL: bar or bells through the body or floor'); process.exitCode = 1; }
if (sw.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
