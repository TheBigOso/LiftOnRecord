// Cable Jack Hammer Pushdown: standing facing a high
// pulley, feet hip width (planted leg contacts), knees soft, slight forward lean. A rope (cable 'rope') held at its ends
// in a hammer grip (palms facing, thumbs up), hands about 28 cm apart throughout. The upper arms stay pinned at the sides while
// the elbows drive the hands straight down like a jack hammer, from about 95 degrees to nearly straight (about 13 degrees), and return.
// Bilateral (right arm solved, left mirrored). Family build/families/b8-08.js (pushdownKeys) on b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-jack-hammer-pushdown';
const meta = P.meta({
  id: ID, aliases: ['Hammer-grip rope pushdown', 'Neutral-grip cable pushdown', 'Rope triceps pressdown (hammer grip)'],
  bodyPart: 'Upper Arms', secondary: ['Forearms', 'Core'], equipment: ['Cable machine (high pulley)', 'Rope attachment'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: [], stabilizer: ['lats*', 'post_deltoid*', 'forearm_flexors*', 'core'] },
  notes: { triceps: 'Main mover: straightens the elbows; rope and bar pushdowns both load the triceps heavily (Boehler 2011).', lats: 'Keep the upper arms pinned to the sides.', post_deltoid: 'Stops the elbows drifting forward.', forearm_flexors: 'Grip the rope ends.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe out as you push down, breathe in as the hands rise.', 'About 1 s down, short pause, about 2 s up'],
  rx: ['2-4', '10-15', '1-0.4-2-0.5 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Forearms level', 0.5, 'Face a high pulley, feet hip width, knees soft, slight forward lean. Hold the rope ends in a hammer grip, thumbs up and palms facing, elbows pinned at the sides and bent to about 90 degrees.'],
    ['push', 'Hammer down', 1.0, 'Breathe out and drive the hands straight down, like working a jack hammer, until the arms are nearly straight; only the forearms move.'],
    ['lockout', 'Arms straight', 0.4, 'Brief squeeze at the bottom, palms still facing.'],
    ['return', 'Let the hands rise', 2.0, 'Let the rope rise under control until the forearms are about level.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then push again.'],
  ],
  mistakes: [['Elbows drifting forward as the hands rise', 'Keep the upper arms pinned; lighten the stack.'], ['Leaning over the rope to push with the body', 'Hold the trunk angle still.'], ['Shrugging the shoulders', 'Shoulders down and back throughout.']],
  kin: [['Elbow flexion', 'From about 90 degrees to nearly straight (clinical opinion)'], ['Upper arm', 'Pinned at the sides, still (clinical opinion)'], ['Grip', 'Neutral (hammer) grip on the rope; attachment choice changes triceps activity only modestly (Boehler 2011)', ['boehler2011']], ['Trunk', 'Slight forward lean held still (clinical opinion)'], ['Tempo', 'About 1 s down and 2 s up (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Elbow pain: shorten the range at the top and lighten the stack.'], modify: ['Use a V-handle for the same hammer grip.'], regressions: ['Lighter stack.', 'One-arm pushdown with a D-handle.'], progressions: ['Pause 1 s at the bottom.', 'Slower 3 s return.'] },
  measure: ['kneeFlexion', 3, 16], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 14, knee: 8, lean: 3 });
const base = clone(st.pose);
base.ch.sc_r = { protract: 2, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
const { keys, err, mid } = P.pushdownKeys(base, st.contacts, { uaFwd: 10, gz: 14, grip: 'neutral', flexes: [95, 87, 79, 71, 63, 55, 48, 41, 35, 29, 24, 20, 16, 13] });
const Wt = L.fk(keys[0], st.contacts), bt = EQ.barAt(Wt);
const ANCHOR = [r1(bt.c[0] + 4), 205, 0];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.rope(ANCHOR)]);
const rep = K.check(ID, ex, { minLine: 1, width: true });
const Wb = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow flexion': [P.deg(K.elbowAng(Wt)), `${P.deg(K.elbowAng(Wb))} (nearly straight)`], 'Upper arm': ['At the sides', 'Unchanged'],
  Grip: [`Hammer grip on the rope, ${Math.round(bt.width)} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], Trunk: [K.leanText(Wt), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Jack Hammer Pushdown', ex, rep), '\n  err', JSON.stringify(err), JSON.stringify(mid));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(EQ.barAt(W).width.toFixed(2), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
{ const T = require('./families/b7-06'); let a = 1e9, b = -1e9; const R = L.R; const tl = R.buildTimeline(ex); for (let i = 0; i <= 120; i++) { const W = R.evalPose(L.rig, tl.pose(tl.duration * i / 120), ex.contacts), w = EQ.barAt(W, 'handle').width; a = Math.min(a, w); b = Math.max(b, w); } console.log('  handle width', a.toFixed(2), b.toFixed(2)); if (b - a > 1.5) { console.error(`FAIL ${ID}: handle grip width varies ${a.toFixed(1)}-${b.toFixed(1)}`); process.exitCode = 1; } }
