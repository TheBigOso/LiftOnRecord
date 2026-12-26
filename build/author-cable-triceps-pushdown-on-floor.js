// Cable Triceps Pushdown on Floor: tall kneeling on the
// floor facing a high pulley, knees hip width with the toes tucked (planted leg contacts, b5-cablearms tallKneel), hips
// extended and the trunk leaning slightly forward. A straight bar (cable 'bar', 50 cm) held overhand about 36 cm wide.
// The upper arms stay pinned at the sides while the elbows straighten from about 95 degrees to nearly straight and bend
// back. Bilateral (right arm solved, left mirrored). Family build/families/b8-08.js (pushdownKeys) on b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const CA = require('./families/b5-cablearms');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-triceps-pushdown-on-floor';
const meta = P.meta({
  id: ID, aliases: ['Kneeling cable pushdown', 'Tall-kneeling triceps pushdown', 'Floor-kneeling cable pressdown'],
  bodyPart: 'Upper Arms', secondary: ['Core', 'Shoulders (stabilisers)'], equipment: ['Cable machine (high pulley)', 'Straight bar attachment', 'Mat'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: [], stabilizer: ['lats*', 'post_deltoid*', 'forearm_flexors*', 'glute_max*', 'core'] },
  notes: { triceps: 'Main mover: straightens the elbows against the cable (Boehler 2011 compared pushdown variations).', lats: 'Keep the upper arms pinned to the sides.', post_deltoid: 'Stops the elbows drifting forward.', forearm_flexors: 'Grip the bar.', glute_max: 'Keeps the hips extended in the tall kneel.', core: 'Kneeling removes the legs, so the trunk must stay braced and still.' },
  breathing: ['Breathe out as you push the bar down, breathe in as it rises.', 'About 1 s down, short pause, about 2 s up'],
  rx: ['2-4', '10-15', '1-0.4-2-0.5 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Forearms level', 0.5, 'Kneel tall on a mat facing a high pulley, knees hip width, toes tucked, hips extended and trunk leaning slightly forward. Hold the bar overhand, elbows pinned at the sides and bent to about 90 degrees.'],
    ['push', 'Push down', 1.0, 'Breathe out and straighten the elbows until the arms are nearly straight; the hips and trunk stay still.'],
    ['lockout', 'Arms straight', 0.4, 'Brief squeeze at the bottom.'],
    ['return', 'Let the bar rise', 2.0, 'Let the bar rise under control until the forearms are about level.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then push again.'],
  ],
  mistakes: [['Sitting back toward the heels', 'Squeeze the glutes and keep the hips over the knees.'], ['Elbows drifting forward as the bar rises', 'Keep the upper arms pinned; lighten the stack.'], ['Crunching over the bar', 'Keep the trunk angle fixed; only the forearms move.']],
  kin: [['Elbow flexion', 'From about 90 degrees to nearly straight (clinical opinion)'], ['Upper arm', 'Pinned at the sides, still (clinical opinion)'], ['Hips', 'Extended in a tall kneel (clinical opinion)'], ['Trunk', 'Slight forward lean held still; pushdown variations load the triceps heavily (Boehler 2011)', ['boehler2011']], ['Tempo', 'About 1 s down and 2 s up (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Knee discomfort: kneel on a thick mat or pad.'], modify: ['Half-kneel if both knees down is uncomfortable.'], regressions: ['Lighter stack.', 'Standing cable pushdown.'], progressions: ['Pause 1 s at the bottom.', 'Slower 3 s return.'] },
  measure: ['hipFlexion', 0, 30], planted: ['leg_r', 'leg_l'], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const kn = CA.tallKneel({ toePitch: 78 }), st = { contacts: kn.contacts };
const base = CA.pitchAboutHips(kn.pose, kn.contacts, -8);
base.ch.sc_r = { protract: 2, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
const { keys, err, mid } = P.pushdownKeys(base, st.contacts, { uaFwd: 14, gz: 18, grip: 'over', flexes: [95, 80, 65, 50, 36, 24, 14, 8] });
const Wt = L.fk(keys[0], st.contacts), bt = EQ.barAt(Wt);
const ANCHOR = [r1(bt.c[0] + 4), 180, 0];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, 50)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(50)] });
const Wb = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow flexion': [P.deg(K.elbowAng(Wt)), `${P.deg(K.elbowAng(Wb))} (nearly straight)`], 'Upper arm': ['At the sides', 'Unchanged'], Hips: [`Hip flexion ${P.deg(keys[0].ch.hip_r.flex)} (tall kneel)`, 'Unchanged'],
  Trunk: [K.leanText(Wt), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Triceps Pushdown on Floor', ex, rep), '\n  err', JSON.stringify(err), JSON.stringify(mid));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(EQ.barAt(W).width.toFixed(2), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
