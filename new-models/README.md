# Every exercise in 3D, small files

The gray clay athlete, with the working muscles in red. The phone app downloads these files, one exercise at a time, when an exercise is opened.

## What is here
- `models/`: the 9,128 new exercises.
- `library/`: the 2,918 exercises of the library (`src/exercises/`) in the same look. The library's own files in `src/exercises/` and `exports/` are not changed or replaced.
- Each exercise is two files. `<file name>.glb` is the movement and the equipment. `<file name>.mask` is a gray picture (512 by 512, zlib) that says where the skin turns red. The first 3,200 also have the same picture as `.webp`.
- `body.glb`, `clay.jpg`, `red.jpg`: the athlete and the two skins, shared by every exercise.
- `exercises.csv`: every new exercise with its number, name, file name, type, body part and equipment. It opens in Excel. Some numbers are not used: those names turned out to be repeats.
- `list.json`: the same list for the viewer, with the camera views and the short cues.
- `library.json`: the camera views of the library's exercises.
- `recovery.json`: the camera views of Sauna, Steam Room, Hot Tub and Cold Plunge (GYM-472). Their files are in `models/`, with nothing in red.
- `files.json`: every exercise's folder, the size and check code (the first 12 letters of its sha256) of its two files, and its length in seconds. A corrected model has its new file name at the end of its row. `liftonrecord/scripts/make-exercise-models.mjs` makes the app's list from these.
- `index.html`: a viewer of the new exercises with search, Play, slow motion and turning.

## Rule for changing a model
The app checks every download against the size and check code in its own list. Give a changed model a new file name (`<file name>-2`, both files), write that name at the end of its row in `files.json`, and keep the old files, or phones with an older app can no longer download it. Phones fetch the corrected model with the next app build.

## Look at them
From the top of the project, run `npx http-server new-models` and open the address it prints. The viewer loads three.js from the internet.

## Good to know
- The `.glb` files have no body in them. Open one in another 3D program and you see only the equipment and the moving skeleton. `index.html` shows how the shared body is put on the skeleton.
- The full files with the body included are kept outside this repo because they are too big for it.
- Many names do not say exactly how the movement goes, so the movement is a best guess.
- The body is based on MakeHuman (CC0).
