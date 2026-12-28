# 3,200 new exercises in 3D

These are the newest models: the gray clay athlete, with the working muscles in red. They sit beside the library. Nothing in `src/exercises/` or `exports/` is changed or replaced, and the phone app does not use them yet.

## What is here
- `models/<file name>.glb`: the movement and the equipment of one exercise.
- `models/<file name>.webp`: a small picture that says where the skin turns red for that exercise.
- `body.glb`, `clay.jpg`, `red.jpg`: the athlete and the two skins. All 3,200 share them, which keeps the folder small (about 370 MB).
- `exercises.csv`: every exercise with its number, name, file name, type, body part and equipment. It opens in Excel.
- `list.json`: the same list for the viewer, with the camera views and the short cues.
- `index.html`: a viewer with search, Play, slow motion and turning.
- `other-names.json`: what other gyms and sites call the same exercises, ready for when they join the app.

## Look at them
From the top of the project, run `npx http-server new-models` and open the address it prints. The viewer loads three.js from the internet.

## Good to know
- The `.glb` files have no body in them. Open one in another 3D program and you see only the equipment and the moving skeleton. `index.html` shows how the shared body is put on the skeleton.
- The full files with the body included (`.blend`, `.glb` and `.fbx`, 19 GB) are kept outside this repo because they are too big for it.
- About 366 of the last 1,108 have a name that does not say exactly how the movement goes, so the movement is a best guess.
- The body is based on MakeHuman (CC0).
