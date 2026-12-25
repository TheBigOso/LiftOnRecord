// Cable Reverse Grip Pushdown: standing facing a high
// pulley, feet hip width (planted leg contacts), knees soft, slight forward lean. A straight bar (cable 'bar', 50 cm)
// held underhand (palms up), hands about 46 cm apart (about shoulder width). The upper arms stay pinned at the sides (shoulder plane and
// elevation held) while the elbows straighten from about 95 degrees to nearly straight and bend back. The supinated
// grip shifts some work to the medial head of the triceps and the wrist flexors. Bilateral (right arm solved, left
// mirrored). Family build/families/b8-08.js (pushdownKeys) on b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-reverse-grip-pushdown';
const meta = P.meta({
  id: ID, aliases: ['Reverse-grip triceps pushdown', 'Underhand cable pushdown', 'Supinated-grip pressdown'],
  bodyPart: 'Upper Arms', secondary: ['Forearms', 'Core'], equipment: ['Cable machine (high pulley)', 'Straight bar attachment'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['forearm_flexors*'], stabilizer: ['lats*', 'post_deltoid*', 'forearm_extensors*', 'core'] },
  notes: { triceps: 'Main mover: straightens the elbows; an underhand grip is often used to bias the medial head (clinical opinion; pushdown variations change triceps activity, Boehler 2011).', forearm_flexors: 'Hold the wrists straight against the bar with the palms up.', lats: 'Keep the upper arms pinned to the sides.', post_deltoid: 'Stops the elbows drifting forward.', forearm_extensors: 'Co-contract to steady the wrists.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe out as you push the bar down, breathe in as it rises.', 'About 1 s down, short pause, about 2 s up'],
  rx: ['2-4', '10-15', '1-0.4-2-0.5 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then load; the grip limits the load'],
  phases: [
    ['setup', 'Forearms level', 0.5, 'Face a high pulley, feet hip width, knees soft, slight forward lean. Hold the bar underhand, palms up, hands about shoulder width, elbows pinned at the sides and bent to about 90 degrees.'],
    ['push', 'Push down', 1.0, 'Breathe out and straighten the elbows until the arms are nearly straight; only the forearms move.'],
    ['lockout', 'Arms straight', 0.4, 'Brief squeeze at the bottom with the wrists straight.'],
    ['return', 'Let the bar rise', 2.0, 'Let the bar rise under control until the forearms are about level.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then push again.'],
  ],
  mistakes: [['Elbows drifting forward as the bar rises', 'Keep the upper arms pinned; lighten the stack.'], ['Wrists bending back under the load', 'Keep the wrists straight; use less weight.'], ['Leaning over the bar to push with the body', 'Hold the trunk angle still.']],
  kin: [['Elbow flexion', 'From about 90 degrees to nearly straight (clinical opinion)'], ['Upper arm', 'Pinned at the sides, still (clinical opinion)'], ['Grip', 'Underhand (supinated); pushdown grip and attachment change triceps activity (Boehler 2011)', ['boehler2011']], ['Trunk', 'Slight forward lean held still (clinical opinion)'], ['Tempo', 'About 1 s down and 2 s up (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Wrist or elbow pain with the palms up: switch to a rope or an overhand bar.'], modify: ['Use an EZ-type angled bar if a straight supinated grip strains the wrists.'], regressions: ['Lighter stack.', 'One-arm reverse-grip pushdown with a D-handle.'], progressions: ['Pause 1 s at the bottom.', 'Slower 3 s return.'] },
  measure: ['kneeFlexion', 3, 16], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 14, knee: 8, lean: 3 });
const base = clone(st.pose);
base.ch.sc_r = { protract: 2, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
const { keys, err, mid } = P.pushdownKeys(base, st.contacts, { uaFwd: 10, gz: 23, grip: 'under', axial: 5, flexes: [95, 80, 65, 50, 36, 24, 14, 8] });
const Wt = L.fk(keys[0], st.contacts), bt = EQ.barAt(Wt);
const ANCHOR = [r1(bt.c[0] + 4), 205, 0];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, 50)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(50)] });
const Wb = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow flexion': [P.deg(K.elbowAng(Wt)), `${P.deg(K.elbowAng(Wb))} (nearly straight)`], 'Upper arm': ['At the sides', 'Unchanged'],
  Grip: [`Underhand, ${Math.round(bt.width)} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], Trunk: [K.leanText(Wt), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Reverse Grip Pushdown', ex, rep), '\n  err', JSON.stringify(err), JSON.stringify(mid));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(EQ.barAt(W).width.toFixed(2), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }

// GYM-242: close the grip. The player wraps a thumb round a held bar only on a hand with arm IK weight, and only then moves
// the hand onto the solved (mirrored, so level) grip point. Each gripping hand gets an arm contact whose chain is only the
// hand tip, with its target at the wrist: the solved arm, wrist and grip stay exactly as authored, the thumb closes round
// the handle and both hands sit at the same height. The held item sits in the curled fingers (attach.offset in the hand
// frame: toward the fingers, out of the palm, little-finger side) instead of the heel of the palm.
const gripHands = (e, sides = ['r', 'l'], offset = [9.5, 3, 0]) => {
  const legs = e.contacts.filter((c) => !/^arm_/.test(c.id));
  for (const s of sides) e.contacts.push({ id: `arm_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand grip`, chain: [`handtip_${s}`, `handtip_${s}`, `handtip_${s}`], pole: [0, 1, 0] });
  for (const k in e.poses) { const W = L.fk(e.poses[k], legs); e.poses[k].ik = e.poses[k].ik || {}; for (const s of sides) e.poses[k].ik[`arm_${s}`] = { target: W[`wrist_${s}`].p.map((v) => +v.toFixed(2)), weight: 1 }; }
  for (const p of e.props) if (p.attach && p.attach.joint && /^wrist_/.test(p.attach.joint)) p.attach.offset = offset;
  return L.write(e);
};
console.log('  grip:', gripHands(ex));
