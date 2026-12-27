# Cute-AI-VTubers

Pocket Stage is an animated avatar studio, two arcade games, a visual novel and a floating Mac pet. Choose one of 27 looks, invite a second performer, and control their expressions by keyboard, microphone or camera. The figures use a custom Canvas 2D rig with articulated wrists and sleeves, animated eyes and a separate mouth layer.

![Pocket Stage cast of 24 miniature and three full-height figures](docs/cast.jpg)

## Start the studio

Open a terminal in the project folder. With Node.js 22.2 or newer, run

```sh
npm start
```

Open [Pocket Stage](http://127.0.0.1:4317/) in your browser. The local server listens only on your computer. You can run the studio and games without installing any packages. To play offline, run `npm run build` once, then open any of the three standalone HTML files in `dist/`.

1. Choose **All figures** and select a look. Open the studio to perform.
2. Move your pointer to guide the eyes. Hold **Space** to talk, or enable the mic for audio-driven mouth movements. Camera tracking is optional.
3. Walk with **A** and **D** or the arrow keys. Hold **Shift** to run. Try a wave, wink, laugh or clap from the performance controls.
4. Choose **Duo** to bring in another character. Try **Play together** or start a round of **Star Pop**.
5. For a live broadcast, see [the OBS setup guide](STREAMING.md). For a floating pet, see [the Mac build](mac/README.md).

The browser processes camera frames and microphone levels locally. Camera input guides head motion and blinking. Hand gestures are animated poses triggered by controls. Keep the browser window open while performing.

![Gesture examples featuring the original and new avatars](docs/gestures.jpg)

## Afterglow

Select **Connect AI** to use your own PPAPI, OpenRouter or custom compatible provider. For terminal-only keys and local models, use `npm run connect`. Owner routing remains available via `npm run private`. [Connection guide](PRIVATE-CHAT.md) · The scripted game needs no key.

Open [Afterglow](http://127.0.0.1:4317/afterglow) or `dist/Afterglow.html`. You have a roll of film with one frame left. Will you track down the sender of a postcard with GPT, celebrate Claude’s first flower shop, or help Gemini photograph a meteor? Each route continues after the festival.

- Choose **New story**. Click the dialogue or press Space to reveal a line, then again to advance. Use **1–3** for choices and **←** to go back. **S** makes a bookmark. **H** hides the dialogue.
- **Memories → Scene replay** lets you revisit scenes you’ve discovered. The script has 68 named scenes in 11 illustrated settings. Each playthrough covers 12 or 13 scenes. Five decisions lead to 48 paths and six friendship or romance endings.
- **Photo booth** lets you pick a character, try all 26 expression and gesture cues, swap the background, or save a clean PNG. Use **Replay** to catch a moment like a wink.
- Saves and records use local browser storage when available. Stay in the same browser and open the same address to keep progress. Private browsing may discard it.

![Six of the expressions rendered in Afterglow with GPT, Claude and Gemini](docs/expressions.jpg)

## Rice Rush

Open [Rice Rush](http://127.0.0.1:4317/rice) or `dist/Rice-Rush.html`. You can also launch it from the studio. Tap or press Space when the rice reaches the ring. Skip the peppers and time your bites to build a chain. Gold rice triples a bite’s value. Five hits in a row activate Fever for double points. Try to feed DeepSeek all 33 bites across three courses.

The games and demo films are silent. The studio has optional microphone input.

## Build the extras

Install the development dependencies once with `npm install`.

| Command | Output |
| --- | --- |
| `npm test` | Face, arm and tail checks, simulated streaming and server tests, arcade gameplay and every story path |
| `npm run poster` | A cast poster, a gesture sheet and an archive of 24 transparent PNGs |
| `npm run expressions` | Preview sheet from the Afterglow photo booth |
| `npm run films` | Three silent demo films including a hands and tails close-up in 1080p. Requires FFmpeg with libx264 in PATH. |
| `node film.cjs --inspect` | A contact sheet of the long demo for visual review |

Generated files go in `dist/` and test images go in `qa/`. To use a different FFmpeg executable, set the `FFMPEG` environment variable.

## Artwork and credits

These are fan adaptations. The roster includes Qwen, Kimi, GLM, DeepSeek, GPT, Claude and Gemini alongside the original Pocket Stage cast. Credits for the [reference art](https://www.bilibili.com/opus/1233069202138464289) go to ZipZipPipe and 上善无形. The whale girl was redrawn and animated from works by [上善无形](https://www.bilibili.com/opus/1231977657712771073) and [ZipZipPipe](https://www.bilibili.com/opus/1238267551429951496) under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Retain the attribution and observe the noncommercial and share-alike terms for those adaptations. No blanket commercial streaming license is granted for the artwork. Check permissions before using these figures in a monetized stream.

Inter is included with [its license](src/Inter-license.txt).
