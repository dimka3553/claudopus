# Her mouth as she speaks: the shapes and the hearing

How the "talk" part of `mods/claudopus/meet/person/` was made, once, from the set of her recorded speech (`../speech/`,
which holds every frame's lower face laid onto the still, and the sound and phone of each). The room's page draws her mouth
itself (`meet/person.js`, `meet/mouth.js`): about fifteen real shapes of it, blended by what the voice sounds like at each
moment. Python 3 with OpenCV, NumPy, SciPy and MediaPipe 0.10; PyTorch for `train.py`; ffmpeg.

1. `marks.py STILL VIDEO_DIR SET MARKS.npy`: where her face's points are in every frame, laid onto the still as `build.py`
   laid the frame. It shows how she tips and turns her head as she speaks, which a lower face cut from the frame keeps.
2. `shapes.py SET MARKS.npy SHAPES_DIR`: one real frame for each group of sounds that look alike on the lips (the mouth at
   rest, then PP, FF, TH, DD, kk, CH, SS, nn, RR, aa, E, I, O, U), taken where her head is level as in the still, her mouth
   holds still and the sound shows clearly, with the places of her face's points in it. `sheet.jpg` shows them.
3. `train.py SET SHAPES_DIR SOUND_DIR HEAR.json`: teaches a small network to answer, from a quarter of a second of sound,
   the mix of the shapes whose lips lie nearest where hers really were at that moment in the video. `--try` holds three
   takes back and compares settings; `AHEAD`, `HIDDEN`, `LEAN`, `SHARP` and `STEADY` set what it then learns with.
4. `pack.py SET SHAPES_DIR HEAR.json PERSON_DIR`: writes the loop of her listening, the shapes, the mask and the manifest's
   "talk" into the person's set, takes away what the manifest no longer names, and writes `check.json`.
5. `check.mjs MOUTH.js MANIFEST.json check.json` (Node): the page's hearing answers a second of her own sound as the
   network did when it was taught. `bin/meet.test.sh` runs it.
