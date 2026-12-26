// High Bar Incline Push-up:
// incline push-up with the hands gripping a bar set about hip height (bar centre 90 cm up; drawn as a free-standing bar,
// like a barbell locked in a rack), hands a little wider than the shoulders (wrists 52 cm apart), overhand; feet on the
// balls on the floor, body in one straight line. Lower the chest toward the bar with the elbows about 30-45 degrees from
// the body, stop a few centimetres short of it, then push back up to straight arms. Bilateral. Hands planted with arm
// contacts (palm-down world orientation, constant targets on top of the bar; the player closes the hands on the bar) and
// feet planted with leg contacts. Family b4-floorpush makePushG via b6-14.js pushAuthor.
const L = require('./lib');
const { r1 } = L;
const { makePushG } = require('./families/b4-floorpush');
const EQ = require('./families/equip');
const M = require('./families/b6-14');
const meta = require('./meta/high-bar-incline-push-up.json');

const E = (k, v) => +(process.env[k] ?? v);
const BAR_Y = 90, HAND_Z = 26, HAND_X = E('HX', 4), BOT = E('BOT', 5);
// the palm rests on top of the bar: planted palm surface = bar top
const F = makePushG({ handY: BAR_Y + 1.6, handZ: HAND_Z, ankleZ: 8, flarePole: [-1, 0.4, 0.45] });
// bar under the hands' bar-grip point (where the player puts a bar in a closed hand), measured on the top key
const pre = F.rep(HAND_X, { topElbow: 8, botChest: BOT, T: M.T5(meta) });
const Wt0 = L.fk(pre.poses.top, F.contacts), gp = EQ.gripPoint(Wt0, 'r', 'bar').p;
const bar = EQ.pullupBar({ x: r1(gp[0]), height: BAR_Y, width: 120, id: 'high_bar' }).prop;
const out = M.pushAuthor(meta, F, { handX: HAND_X, botChest: BOT, props: [bar], kin: (set, top, bot) => {
  M.pushKin(set, top, bot, { handNote: (t) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(t.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / t.shW)}% of shoulder width`, botNote: `chest ${BOT} cm above the bar`, T: M.T5(meta) });
  set('Load on the hands', 'setup', `Hands on a bar ${BAR_Y} cm up: well under the share of body mass a floor push-up puts on them (estimate from Wurm 2010's incline data)`); set('Load on the hands', 'peak', '–');
} });
console.log(`  bar at x ${bar.center[0]} (hand bar-grip point ${gp.map(r1)}), wrist ${Wt0.wrist_r.p.map(r1)}, shoulder ${Wt0.shoulder_r.p.map(r1)}`);
