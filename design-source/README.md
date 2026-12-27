# Design source

The files that build the Lift On Record mockup and the wire diagram. Both are published as Claude artifacts; these are the sources, kept here so they can be changed later.

## mockup/

Builds the screens of the mockup canvas (Claude Design artifact 5ead2541-aa7e-4f95-a62f-55451cd7d3ec).

- `gen/screens.py`: every screen.
- `gen/workout_now.py`: the Workout page as it is in the app (2026-12-26). The one in `screens.py` is the earlier design, kept on the canvas page "Earlier design" for the parts that are hidden for now.
- `gen/base.py`: shared styles, sidebar, resume bar.
- `gen/build.py`: renders each screen with Playwright and writes the `.dc.html` files and `heights.json`.
- `relayout.py`: lays the canvas out again after screens change height.
- `render_one.py`: renders one screen and reports anything that overflows.

Run with `python3 gen/build.py` from the `mockup` folder. Exercise photos and fonts are not stored here; the build expects them in `assets/` and `fonts/` beside `gen/`.

## wire-diagram/

The wire diagram (artifact 8956377a-fb95-4f92-91b3-e04875ac5637), approved on 2026-12-05.

- `index.html`: the page.
- `data.json`: 613 controls, each tagged with its tickets (204 tickets).

To view it, serve the folder (`python3 -m http.server 8765`) and open it in a browser.
