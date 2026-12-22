# Code-animated shorts

Vertical videos (1080×1920) drawn entirely in code: no stock footage, no image generation and no video
editor. Characters are SVG and Three.js components, music and sound effects are synthesised in Python, and
captions follow the word timings of the voice. Built with React and [Remotion](https://www.remotion.dev/).

![Frames from nine of the videos](media/strip.jpg)

| Flat cartoon | Pixel science | 3D |
|---|---|---|
| ![Doorway](media/doorway.gif) | ![Onion tears](media/onion.gif) | ![Gravity doubles](media/gravity.gif) |

## The four series

| Series | Look | Videos |
|---|---|---|
| **Brain Stuff** | Flat SVG cartoon, narrated, word-by-word captions | Why your brain replays cringe moments (English and Arabic), why you forget why you walked in, why a song gets stuck in your head |
| **Pixel Science** | 180×320 pixel canvas scaled six times, chiptune, no voice | Mosquito bites, paper cuts, bee stings, onion tears, growing forever, falling into Saturn, asteroid rain, nuking the Sun, the end of time |
| **What If 3D** | A 3D person and a live counter that doubles every five seconds | Gravity, wind, floods, running speed, shrinking |
| **Gym** | The same 3D rig as a coach, with the working muscle highlighted | Ten exercise lessons (squat, curl, row, plank and more) and three short chat jokes |

## How it works

```
stories/*.json ──► prep.py / prep3d.py ──► public/<name>/  voice, music, timeline.json
                                                 │
                     src/ React scenes ◄─────────┘   everything is timed from timeline.json
                             │
                             ▼
                     Remotion ──► ffmpeg loudness pass ──► out/<name>.mp4
```

- **The script drives the timing.** Each line of the story is spoken by a text-to-speech voice that also
  returns word timings. Those set the scene lengths and light up the captions, so changing a sentence
  re-times the video.
- **One rig, many videos.** `src/whatif3d/Rig.tsx` is a posable 3D person. A pose is a small object of joint
  angles, and an exercise or a disaster is a function from time to pose.
- **No audio files in the repository.** `sfx.py`, `chiptune.py` and `bouncy.py` write every sound and tune
  from sine waves and noise.

## Run it

Needs Node 18+, Python 3.10+ and `ffmpeg`.

```bash
npm install
pip install -r requirements.txt

npm run audio           # voices, music and effects (needs internet for the voices)
npm run studio          # preview every video in the browser
```

Render one, with loudness normalised to −14 LUFS (`out/doorway.mp4`):

```bash
sh render.sh Doorway doorway
```

`sh stills.sh <Composition> <frame> <frame> …` makes a contact sheet of single frames, which is the quickest
way to check a change. All composition names are listed in [src/Root.tsx](src/Root.tsx).

## Make a new one

- **Pixel science:** copy a file in `src/pixel/`. Each one is a single `draw` function called with the time
  in seconds.
- **What If 3D:** add a story in `stories/whatif3d/` with one line per five-second step, run `prep3d.py` on
  it, then add an entry in `src/whatif3d/Doubles.tsx`.
- **Cartoon:** write a story JSON, run `prep.py`, and build the scenes from the parts in
  `src/cartoon/Parts.tsx` (heads, faces, bubbles, the brain character).

Voices come from Microsoft Edge's online text-to-speech through the `edge-tts` package. Check its terms
before using them commercially.
