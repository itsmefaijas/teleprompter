# Teleprompter

A free teleprompter that runs in any browser, made for recording reels, YouTube videos and business explainers on a phone, tablet or laptop. Paste the script, set your reading speed and press Start.

**Live demo:** https://itsmefaijas.github.io/teleprompter/

## Features

- Speed set in words per minute, so the script finishes on time; live reading-time estimate
- `[pause]` and `[pause 5]` marks stop the scroll for a breath
- Mirror and flip modes for a glass teleprompter rig
- Reading line guide, countdown, text size, full screen and screen kept awake
- Right-to-left layout picked automatically for Arabic scripts; Malayalam and Hindi work too
- Keyboard: Space, arrows, + and −, Esc. Phone: tap to pause, swipe to move
- Your script and settings stay in your browser

## Use the maths

```js
const Tele = require('./tele.js');
Tele.duration('Hello there [pause 3]', 150); // seconds
Tele.dir('مرحبا'); // 'rtl'
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
