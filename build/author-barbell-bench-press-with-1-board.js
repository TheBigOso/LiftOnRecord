// Barbell Bench Press with 1 board:
// flat barbell bench press with a single 2x6 board (about 4 cm thick, 26 cm long) lying along the sternum, held by a
// partner or banded to the bar. Feet planted, glutes on the seat, upper back and head on the pad, shoulder blades set.
// Overhand grip, 78 cm between the handle centres; the bar lowers to the board over the lower chest with the elbows about
// 55 degrees from the trunk, touches the board and pauses for a moment, then presses back up over the shoulders. The board
// shortens the range by its thickness. Bilateral. Family b8-13.js press (b6-01 pressPath + b7-11 benchFinish).
const L = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-bench-press-with-1-board.json');
const GW = 78;
F.press(meta, { GW, bottomDX: 16, flare: 55, dip: 35, foreW: 1.2, board: { th: 3.8, len: 26, wid: 14 }, rows: (set, i) => {
  set('Board', 'setup', `One board ${i.board.size[1]} cm thick, ${i.board.size[0]} cm long, along the sternum`); set('Board', 'peak', `Bar stops on the board, ${L.r1(i.touch)} cm above the chest touch point of a full-range press`);
} });
