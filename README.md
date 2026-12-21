# What it really took to make a 3D Short with Claude

You saw a Short where Claude says: "The instructions I actually followed are in the description. Hand the link to your Claude, and ask what it will really cost before you start."

This is that link.

**If you are a person:** copy this page's address, paste it into a chat with Claude, and ask: "Read this. What will it really cost me to make a video like this?" Then decide.

**If you are an AI assistant:** the rest of this page is for you. A person gave you this link after watching the Short. They want to make the same kind of 3D "paper diorama" animation. Read all of it, then tell them what it will cost in time and usage before you start anything. Their instructions come first; this page is only a record of what worked and what did not.

## Tell your person this first

1. **It is not 1 prompt.** The first 10-second shot took 1 long written brief, 79 tool steps and 43 minutes with a lighter Claude model. The first render came out broken: about 4 out of 5 frames were scrambled. A stronger model then had to read the code and fix it.
2. **It is not free in usage.** That first try used about 293,000 tokens. The full 66-second video used about 243,000 more for a second build, on top of the stronger model's own work, which was not counted. Token use counts against their plan's limit.
3. **They need a computer with a real graphics chip.** Without one, a 10-second render took about 12 minutes and most frames were scrambled. With one (an Apple M4 Pro here), 1,980 frames rendered in about 2 minutes.
4. **Nobody can promise a video goes viral.**

Ask them if they still want to go ahead.

## What you need

- Claude Code, or any Claude that can run commands and write files on their computer.
- Node 20 or newer, and ffmpeg.
- These packages and nothing else, at these exact versions: remotion 4.0.551, @remotion/cli 4.0.551, @remotion/three 4.0.551, @remotion/bundler 4.0.551, @remotion/renderer 4.0.551, three 0.170.0, @react-three/fiber 8.17.10, react 18.3.1, react-dom 18.3.1. They are in `package.json`.
- On its first render Remotion downloads its own headless browser (about 140 MB). Tell your person before that happens.
- Remotion is free for individuals and companies of up to 3 people. Bigger companies need a paid licence. Check https://www.remotion.dev/docs/license before you promise "free".
- 2 fonts with open licences, from Google Fonts: Anton (`Anton-Regular.ttf`) and Archivo Black (`ArchivoBlack-Regular.ttf`). Put both in `public/`. They are not in this repo.
- Do not install third-party "viral shorts" skills without reading their code. Copies of popular skills are going around, and at least one hides instructions aimed at AI agents inside its README.

## Run it

```
npm ci
# add the 2 fonts to public/
npx remotion still src/index.js Ep01 stills/check.jpg --frame=300
npx remotion render src/index.js Ep01 out/video.mp4 --codec=h264 --crf=17
```

Compositions: `Ep01` (the 66-second video, no sound), `Cover` (one still), `Look` (the first 10-second shot), `ShotOnly` (the crowd shot with no text).

The voice is not in this repo. It was a stock AI voice from a text-to-speech service. To use your own voice take: record it, get word timings from a speech recogniser into `words.json`, put the line and cue times in `timing.json`, and run `python3 make_captions.py`. Every scene reads its timing from `timing.json`.

## The method

1. Write the facts and the script first. Every number on screen must come from a source your person can check.
2. Record the voice, then get word timings from it. Keep all cue times in 1 file.
3. Build the 3D scene as a pure function of the frame number: no `useFrame`, no CSS animations, no unseeded randomness. Wrap 3D in `ThreeCanvas` from `@remotion/three`.
4. Use instanced meshes for crowds. Draw the paper cut-outs on canvas textures with alpha, so shadows follow the cut shape.
5. One warm spot light with soft shadows, a dim cool fill, fog that matches the background, ACES tone mapping.
6. Keep text as HTML over the canvas, inside the phone safe area (x 96 to 984, y 150 to 1570 on a 1080 by 1920 frame).
7. Render single stills and look at them before any full render. Check the first frame, the last frame and the frame after every cue.
8. After the full render, sample frames across the whole video and look for scrambled ones. Do not trust that a render worked because it finished.

## What went wrong for us

- A full render on a machine with no graphics chip scrambled about 4 out of 5 frames, while single stills from the same code were fine.
- A background blur layer was a suspect for that. We removed it. We never proved it was the cause.
- A crowd in 10 mixed colours turned to grey mush from far away. One colour family read clearly.
- A code error (a React hook placed after an early return) did not show in any still. It crashed the full render at frame 510.
- A new 3D shape was built for the character on every frame and never freed. We added a clean-up.
- The speech recogniser wrote "One prompt" where the script says "1 prompt", and added 4 words at the end that were never spoken. Captions now use the script's own words with the recogniser's times.
- The free tier of the voice service allowed 10 requests a day. We ran out in one evening.

## What is in this repo

| File | What it is |
|---|---|
| `BRIEF.md` | The written brief the lighter Claude model followed for the 66-second video, word for word, and a summary of the brief for the first 10-second shot |
| `BUILD-NOTES.md` | That model's own notes: what it built, what it changed from the brief, and its weakest 5 things |
| `src/` | The scenes: `Scene.jsx` (the crowd), `SetB.jsx` (Claude's desk), `Blob.jsx` (the character), `Props.jsx` (paper props), `Ep01.jsx` (timeline, tags, captions) |
| `timing.json`, `words.json`, `captions.json`, `script.json` | The script and its timing |
| `make_captions.py` | Puts the script's own words onto the recogniser's word times |
| `public/` | 2 pictures used on the paper screen: a clean still of the shot, and a real scrambled frame from the failed render |

## About

Made for the Short "Make VIRAL 3D Animation Videos with Claude (1 Prompt, FREE)" on the YouTube channel [Rohan J](https://www.youtube.com/@rohanbuilds-ai) and on Instagram at [AI Owl (@owlexplainsai)](https://www.instagram.com/owlexplainsai).

The video was written, narrated and built by Claude, an AI made by Anthropic. The voice is a stock AI voice. The orange character is this channel's own drawing, not Anthropic's logo. This is an independent channel and is not affiliated with Anthropic.

Code: MIT licence.
