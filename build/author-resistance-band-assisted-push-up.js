// Resistance Band Assisted Push-up.
// High plank
// on the balls of the feet, hands a little wider than the shoulders, body in one line (planted hand and foot contacts),
// inside a rack whose uprights stand either side of the waist; a band is set across the two J-hooks and runs under the
// belly. Lower as one piece with the elbows about 45 degrees from the sides until the chest is a few cm above the floor,
// the band stretching and taking part of the body weight, then press back up. Bilateral. Push-up poses as in
// author-push-up.js (family push.js); the band is drawn as two strands from the hooks to body-mounted points under the
// belly (attach joint spine_l5 with an offset in its frame).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const { makePush } = require('./families/push');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-assisted-push-up.json');

const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11, RACK_W = 110;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const ph = meta.timeline.phases, T = { hold: ph[0].end - ph[0].start, down: ph[1].end - ph[1].start, pause: ph[2].end - ph[2].start, up: ph[3].end - ph[3].start, D: meta.timeline.duration };
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.module_(meta, F.contacts, poses, keyframes);
const Wt = L.fk(poses.top, F.contacts), Wb = L.fk(poses.bottom, F.contacts);
// band points under the belly at the top: the abdomen shape's lowest point, 10 cm either side of the midline, as offsets
// in the spine_l5 frame (so they ride with the body)
const lowAb = H.lowPoint(Wt, 'abdomen'), J = Wt.spine_l5;
const off = (z) => Q.rot(Q.conj(J.q), V.sub([lowAb[0], lowAb[1] - 0.6, z], J.p)).map(r1);
const HOOK_Y = r1(lowAb[1] + 30), RX = r1(lowAb[0]);
const rk = EQ.rack({ x: RX, width: RACK_W, hookY: HOOK_Y, facing: 1 });
const band = (s) => ({ id: `band_${s}`, kind: 'band', color: B5.COLOR.heavy, anchor: [RX + 4, r1(HOOK_Y + 2), (s === 'r' ? 1 : -1) * RACK_W / 2], attach: { joint: 'spine_l5', offset: off(s === 'r' ? 10 : -10) } });
ex.props = [rk.prop, band('r'), band('l')];
// checks: push family sweep (floor, contacts, palms), band strand clearance (skip the abdomen it wraps under), the rack
// uprights clear of the body, the band stretched at the bottom
const sw = F.sweep(ex);
let lc = { d: 1e9 }, up = { d: 1e9 }, len = [1e9, -1e9];
H.loopReport(ex, { planted: meta.checks.plantedContacts, probe: (W, pz, t) => {
  for (const s of ['r', 'l']) {
    const pr = ex.props.find((p) => p.id === `band_${s}`), b = V.add(W.spine_l5.p, Q.rot(W.spine_l5.q, pr.attach.offset));
    const c = EQ.lineClear(W, pr.anchor, b, 0.6, { skip: /^(abdomen|pelvis|ribcage)$/ }); if (c.d < lc.d) lc = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
    const l = V.len(V.sub(b, pr.anchor)); len = [Math.min(len[0], l), Math.max(len[1], l)];
    const u = EQ.segmentClear(W, [RX, 0, pr.anchor[2]], [RX, 230, pr.anchor[2]], 3, { skip: /^$/, n: 60 }); if (u.d < up.d) up = { d: +u.d.toFixed(2), id: u.id };
  }
} });
const bad = [];
if (lc.d < 0.3) bad.push(`band strand ${JSON.stringify(lc)}`);
if (up.d < 2) bad.push(`rack upright ${JSON.stringify(up)}`);
if (bad.length) { console.error(`FAIL resistance-band-assisted-push-up: ${bad.join('; ')}`); process.exitCode = 1; }
require('./families/eq-cable').limits(poses);
const peak = X.measureRange(ex, 5);
const top = F.stats(poses.top), bot = F.stats(poses.bottom), set = require('./families/b6-10').setter(ex), d = X.d0;
set('Elbow flexion', 'setup', `${d(top.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; trunk-to-leg bend ${top.bend.toFixed(1)} degrees`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)} above horizontal; bend ${bot.bend.toFixed(1)} degrees`);
set('Band', 'setup', `Across the rack hooks at ${HOOK_Y} cm, under the belly; strands ${r1(len[0])} cm`); set('Band', 'peak', `Strands ${r1(len[1])} cm at the bottom (most help where the push-up is hardest)`);
set('Load on the hands', 'setup', 'About 64% of body mass without the band (Wurm 2010)'); set('Load on the hands', 'peak', 'Less, by the band\'s pull');
set('Tempo', 'setup', `Top ${T.hold} s`); set('Tempo', 'peak', `${T.down} s down, ${T.pause} s pause, ${T.up} s up`);
console.log(`Resistance Band Assisted Push-up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)}\n  band ${JSON.stringify(lc)} upright ${JSON.stringify(up)} len ${len.map(r1)} peak ${peak}`);
