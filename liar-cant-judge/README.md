# The liar who can't be a judge (Imam Abu Hanifa)

Vertical film, 3:24, 60 fps, Urdu voiceover, one-word captions, no music.

## Render on your PC
Needs Node.js 18 or newer and a graphics card. The first run downloads a headless browser.

    npm install
    npm run draft      # quick check, no motion blur -> out/draft.mp4
    npm run render     # final 1080x1920 -> out/liar-cant-judge-1080p.mp4

`npm run studio` opens a preview where you can scrub the timeline.

The full render is 12,264 frames with 8 motion-blur samples each, so it is slow.
To go faster: `npm run render -- --props='{"samples":4,"shutter":0.5,"sound":true}'`
(in Windows PowerShell, put that JSON in a .json file and pass `--props=file.json`).
If you see WebGL errors, add `--gl=swangle` (slower, no graphics card needed).

## Where to change things
- `src/world/film.js`  camera, acting, timing of shots
- `src/world/places.js` sets
- `src/Video.jsx`       captions, title cards, transitions
- `public/mix.m4a`      final audio (voice + effects). To rebuild it:
  `python scripts/sound.py` (needs numpy, soundfile, ffmpeg)

Imam Abu Hanifa is deliberately shown without a face. Please keep it that way if you edit the characters.
