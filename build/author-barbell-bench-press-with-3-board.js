// Barbell Bench Press with 3 board:
// flat barbell bench press (glutes on the seat, upper back and head on the pad, shoulder blades set, feet
// planted), overhand grip 78 cm between the handle centres, with three stacked 2x6 boards (11.4 cm) lying along the lower
// breastbone. The bar lowers onto the top of the boards, pauses there briefly and is pressed back up over the shoulders:
// a shortened range that overloads the lockout. Bilateral. Family b8-40.js boardPress (b5-bbpress lyingPress + b7-11
// benchFinish).
const F = require('./families/b8-40');
F.boardPress(require('./meta/barbell-bench-press-with-3-board.json'), { boards: 3 });
