# Her recorded speech

How the set of her recorded speech was made, once: about eleven minutes of her saying generic meeting talk (`corpus.json`:
everyday words, numbers, fillers and phonetically rich sentences, nothing private), every frame labelled with what she says
in it. It is the material `../talk/` works from: `shapes.py` cuts her fifteen mouth shapes from it, and `train.py` teaches
the room's page to hear from the voice which of them to show. Python 3 with OpenCV, NumPy and MediaPipe 0.10; ffmpeg.

1. `say.py SOUND_DIR` (`ELEVENLABS_API_KEY`): the sound of every take, with each letter's timing, and what recording it costs.
2. `record.py STILL SOUND_DIR VIDEO_DIR` (`FAL_KEY`): HeyGen Avatar 6 on fal speaks each take from the still (1080p, motion
   "less", her head steady), all at once. The 24 takes, 650 s, cost $65.
3. `build.py STILL SOUND_DIR VIDEO_DIR IDLE_DIR DICT OUT_DIR`: lays every spoken frame onto the still by its face, keeps the
   lower face, labels each frame with its word and phone (CMUdict, `DICT`, else the letter rules of `words.py`) and the
   mouth's shape, and makes the listening loop from `IDLE_DIR`'s listen-1 and listen-2 takes (`../README.md`'s step 2).
   `OUT_DIR` is the set.
