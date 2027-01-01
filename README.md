# zoe_games

Hebrew learning games for a toddler, made for iPad and iPhone. Everything is spoken aloud in Hebrew, so no reading is needed.

| Game | Practises |
|---|---|
| Feed the bear | Food words |
| Feed the bunny | Colours together with foods: the red pepper, not the red juice |
| Feed the monkey | Counting to 10: pick the plate with the right amount |
| The lion's burger | Listening: build the burger that was ordered |

## Run it

Plain HTML, CSS and JavaScript, with no build step. Open `index.html`, or serve the folder:

```bash
python3 -m http.server
```

## Files

- `js/words.js`: the vocabulary, the sentences and the child's name
- `art/`: every picture, painted by `tools/paint.js` (needs Node and Playwright)
- `js/art.js`: puts the pictures on the page and draws what moves, the eyes and mouths
- `js/sound.js`: the voice and the sound effects
- `js/stage.js`: what the animal games share (dragging, the balloon that repeats the request, the sunset that shows how far the game is, good night)
- `js/stats.js`: playtime and mistakes for the parent panel, kept only on the device, and the level each game has reached by them
- `js/feed.js`, `js/burger.js`: the games
- `js/app.js`: the dashboard and the parent settings
- `audio/jessica.js`: the recorded sentences
- `tools/voice.py`: records sentences that are new in `words.js`

## Voice

The recordings were made with [ElevenLabs](https://elevenlabs.io) on a free plan, for personal, non-commercial use.
