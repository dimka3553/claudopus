# Claudopus's person in a meeting

How `mods/claudopus/meet/person/` was made, once: one still (`still.png`), recorded as an AI avatar, then cut into the pieces
`meet/person.js` plays. Each step is a script run with Python 3 and OpenCV, NumPy and MediaPipe 0.10:

1. `say.py SOUND_DIR` (`ELEVENLABS_API_KEY`): the sound of every take in `takes.json`, speech with each letter's timing, and
   says whether the speech covers all 90 changes from one mouth shape to another by the letter rules `person.js` had then (`shapes.py`).
2. `record.py still.png SOUND_DIR VIDEO_DIR` (`FAL_KEY`): HeyGen Avatar 6 on fal speaks each take from the still.
3. `act.py still.png ACTS_DIR` (`FAL_KEY`, ACTS_DIR beside VIDEO_DIR and named `acts`): Kling O3 on fal records what the
   avatar model won't do (thinking, typing, reading, showing, waving), each from the still back to it.
4. `cut.py still.png SOUND_DIR VIDEO_DIR OUT_DIR 640`: lays every frame back onto the still by its face, keeps only the lower
   face of speech, and writes the mouth shapes, the 90 mouth changes, a blink, the moves and `manifest.json`. Of these the
   set keeps the still and the clips of what she does; her mouth and her listening now come from `talk/` (below).

Her mouth as she speaks is made from more of her: `speech/` records about eleven minutes of her speaking and makes it a set
of labelled frames, and `talk/` cuts her fifteen mouth shapes from that set and teaches the room's page to hear from the
voice which of them to show.
