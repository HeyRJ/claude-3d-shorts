# The briefs

Two briefs were written. The second one is here word for word. The first one was not saved as a file, so it is given as a summary and labelled as one.

## Brief 1: the first 10-second shot (summary, not the original words)

The original text of this brief was not kept. This is what it asked for:

- One 10-second vertical shot (1080 by 1920, 30 fps, 300 frames) in three.js inside Remotion.
- The look: a paper diorama on a dark desk under one warm lamp, at night.
- About 5,300 cream paper "people" standees in the middle, and about 43,000 orange paper robot standees popping up around them in a wave.
- A camera that starts low and close and lifts to a high, wide view.
- A presenter character on the desk.
- Text as paper tags laid over the 3D picture, inside the phone safe area.
- Every motion a pure function of the frame number. No `useFrame`, no CSS animation, no unseeded randomness.
- Check single stills before a full render.

That brief took a lighter Claude model 79 steps, 43 minutes and about 293,000 tokens. Its full render came out with about 4 of every 5 frames scrambled.

## Brief 2: the 66-second video (word for word)

This is the brief exactly as it was given to a lighter Claude model. The paths are from Claude's own workspace. It took that model 42 steps, about 22 minutes and about 243,000 tokens. A stronger model then fixed 6 things (see the README, "What went wrong for us").

---

Build the scenes for a 66-second vertical Short in an existing Remotion + three.js project. You write and check the code with single still frames; you do NOT render the video (the main session renders it on another machine with a real GPU).

PROJECT: /home/claude/ex10-3d/ep01/ (work only inside it; node_modules is a symlink, do not touch it or install anything)
- src/Scene.jsx, Look.jsx, layout.js, camera.js, textures.js, Root.jsx, index.js: a working 10-second shot (composition "Look", 1080x1920, 30 fps, 300 frames). READ ALL OF THEM FIRST. The look: a paper diorama on a dark desk under one warm lamp. 5,300 cream "people" standees in the middle, 43,000 orange robot standees popping up around them in a wave, a camera that lifts from low and close to high and wide, and a presenter character: Claude, an orange blob with 9 rounded rays and two eyes (variant "B" in Scene.jsx; B is final, ignore A and C). Paper "tags" (the Tag component in Look.jsx) carry the text as an HTML layer over the 3D canvas.
- public/: Anton-Regular.ttf, ArchivoBlack-Regular.ttf, shot-still.jpg (a clean still of the wide shot), scrambled-frame.jpg (a real corrupted frame from a failed render; it is supposed to look broken).
- timing.json: start/end of each of the 10 spoken lines and the cue times of key words, in seconds. words.json: every spoken word with start/end times (from speech recognition: the LAST 4 entries "I'm not. I'm not." are recognition noise, drop them; "293" and ",000" are one number, 293,000; recognition wrote "One" where the script says "1").
- render_stills.sh <composition> <tag> <frames...> renders stills into stills/ with the settings that work here.

ENVIRONMENT RULES (learned the hard way today)
- No GPU: WebGL runs in software. One still takes about 7 to 15 s. Render SINGLE STILLS ONLY (remotion still). Never run "remotion render" for a frame range here: multi-frame renders in this box come out corrupted and waste 10+ minutes.
- Run every command in the foreground and wait for it. Leave no process running.
- Determinism: all motion is a pure function of the frame number. No useFrame(), no CSS transitions or animations, no Math.random() without a fixed seed, no Date. Images and fonts must be loaded with delayRender/continueRender (or Remotion's staticFile + an explicit loader) so a still never renders before they are ready. Do NOT use backdrop-filter anywhere (it is suspected of corrupting frames).
- Text is HTML over the canvas, never inside the 3D scene, EXCEPT images/labels that are textures on physical paper props.
- Safe area for text: x 96 to 984, y 150 to 1570. Nothing important below y 1570.
- To make a contact sheet use separate still files and ffmpeg hstack/vstack (scale each to about 270 px wide first). Do NOT use the select+tile filter on a video.

WHAT TO BUILD: a new composition "Ep01" (1080x1920, 30 fps, 1980 frames) registered in Root.jsx next to "Look" (keep "Look" working). All timing must come from timing.json (import it) through a helper like sec(t) => Math.round(t*30), so that a new voice take only needs new numbers in timing.json. Do not hard-code frame numbers for cues.

THE SCRIPT (spoken by Claude in first person; a separate audio file is added later, you add no audio)
1. Make viral 3D videos with Claude. 1 prompt. Free.
2. Hi, I'm Claude. I made that shot. It was not 1 prompt.
3. Those 10 seconds took a long written brief and 79 steps.
4. They took 43 minutes. And the first version came out broken. About 4 out of 5 frames were scrambled.
5. A second, stronger Claude had to fix the code and move it to a computer with a graphics chip.
6. Free? The tools are free. The work isn't. That first try used about 293,000 tokens, and those come out of your plan's limit.
7. So if you tried this and yours didn't work, it's not you. Nobody shows you this part.
8. Can I make 3D videos? Yes. You're watching one.
9. Will it go viral? I can't promise that. Nobody can.
10. The instructions I actually followed are in the description. Hand the link to your Claude, and ask what it will really cost before you start.
Every number and word of fact on screen must match this script exactly. Do not add facts.

TWO SETS
- SET A "the shot": the existing crowd Scene. Refactor Scene so its frame can be passed in as a prop (so Ep01 can play any range of the 300-frame shot at any time). In Ep01 the Look tags must NOT show; only the 3D shot.
- SET B "Claude's desk": a new, light 3D set on the same dark desk with the same lamp, fog, tone mapping and shadows: Claude (variant B) large and close, slightly left of centre, on the desk, seen from a low three-quarter angle like the opening of the existing shot, with a soft row of out-of-focus-looking orange robot standees far behind (a few hundred at most, dim, for depth; reuse the robot texture). Paper props pop up beside Claude (scale from 0 with a small overshoot, 8 to 10 frames). Props are thin upright paper cards or stacks with ink outlines in the existing palette (cream #f6efe0, ink #22223b, red #d7263d, Claude orange #e8702a) and they cast soft shadows. Refactor Blob so position, size and a "hop at frame" can be passed as props; keep its breathing and ray ripple; add: a small "wave" (one or two rays on its right side swing up and down), a "shrug" (quick squash and widen), and a "lean in".
- Cuts between sets and between beats are hard cuts on the line start times (minus 2 frames). Within SET B the camera always drifts slowly (2 to 4% over a beat), with a gentle push-in on line 7. Never a frozen frame.

SHOT LIST (times are the cue names in timing.json)
- Line 1, SET A: play shot frames 88 to 226 across the line (the wave of robots and the camera lifting). Over it, top of frame, a made-up social post on a paper card: a plain round avatar (a simple smiley drawn in ink, no photo), the name "AI GURU" (no @handle, no platform logo, no like/share icons copied from any real app), and the post text in big Anton letters: "MAKE VIRAL 3D VIDEOS WITH CLAUDE". It must be on screen and readable in FRAME 0. At cue one_prompt a second line pops in: "1 PROMPT." At cue free: "FREE." in red. The card must look like our own paper style, not like a screenshot of a real app.
- Line 2, SET B: Claude hops in and lands on cue hi. Tag near Claude: "HI, I'M CLAUDE." At cue i_made a paper "screen" card pops up beside Claude showing public/shot-still.jpg (as a texture on a standing card with an ink border, like a small monitor made of paper). At cue not_one_prompt a tag "1 PROMPT" appears top of frame and a red hand-drawn strike line draws across it over 6 frames.
- Line 3, SET B: at cue brief a tall stack of paper sheets grows beside Claude (20 to 30 thin sheets stacking up fast), with a tag "THE BRIEF". At cue seventy_nine a counter tag counts 0 to 79 in about 18 frames and holds: big "79", small "STEPS".
- Line 4, SET B: at cue forty_three a paper stopwatch/clock card pops up and a big tag counts "00:00" to "43:00" in about 20 frames, small word "MINUTES". At cue broken the screen card's picture switches to public/scrambled-frame.jpg and the card shakes for 10 frames (seeded jitter); a red tag "BROKEN". At cue four_of_five a tag "4 OUT OF 5 FRAMES"; at cue scrambled the word "SCRAMBLED" in red under it.
- Line 5, SET B: at cue second_claude a second Claude, 1.6 times bigger and a slightly deeper orange, hops in from the right and leans in over the small one and the screen card. Tag: "A STRONGER CLAUDE". At cue fix the screen card's picture switches back to shot-still.jpg with a small pop. At cue graphics_chip a paper computer-chip card (a square with pins, ink outline) pops up with the tag "GRAPHICS CHIP".
- Line 6, SET B (the second Claude and the chip are gone; small Claude alone with a clear desk): at cue free_q big tag "FREE?". At cue tools_free a tag "THE TOOLS: FREE" (cream). At cue work_isnt a tag "THE WORK: NOT FREE" with NOT FREE in red. At cue tokens_number the three tags clear and a big counter runs 0 to 293,000 in about 30 frames, with "TOKENS" under it; format with commas; it must end on exactly 293,000. At cue plans_limit a paper meter bar pops up low in the safe area labelled "YOUR PLAN'S LIMIT" and its fill drains from full to about one third over the rest of the line.
- Line 7, SET B: everything clears. Claude alone, the camera slowly pushes in, front-on, warm. At cue its_not_you one big cream tag: "IT'S NOT YOU." At cue nobody_shows a smaller ink tag under it: "NOBODY SHOWS YOU THIS PART". This is the emotional centre: keep the frame calm and uncluttered.
- Line 8, SET A: play shot frames 180 to 299 across the line (the high wide view). At cue yes a big tag "YES." At cue watching_one a tag "YOU'RE WATCHING ONE."
- Line 9, SET B: at cue viral_q big tag "VIRAL?" At cue cant_promise Claude shrugs and a tag "CAN'T PROMISE THAT." appears. At cue nobody_can: "NOBODY CAN."
- Line 10, SET B: at cue description a tag "INSTRUCTIONS IN THE DESCRIPTION" with a drawn arrow pointing down. At cue hand_the_link: "GIVE THE LINK TO YOUR CLAUDE". At cue ask_cost: "ASK WHAT IT WILL REALLY COST". Claude waves from cue hand_the_link to the end. Hold the last second with only the slow drift.

CAPTIONS (whole video)
Word-by-word captions from words.json, 2 to 4 words at a time, each group shown from its first word's start until the next group starts. Use the SCRIPT's spelling (digits: "1 prompt", "79", "43", "293,000"), not the recogniser's. Small pill low in the safe area (centre about y 1480), Archivo Black about 44 px, cream text on a dark semi-opaque pill, numbers in Claude orange. Captions must never overlap a tag or the meter bar (move the meter up if needed).

LOOK QUALITY BAR
- It must look as premium as the existing shot: warm lamp pool, soft shadows, depth, nothing flat or grey. Claude must be well lit, eyes visible, never clipped by the frame or hidden by a tag.
- Tags: same paper style as Look.jsx (Tag component, slight rotation, pop-in from the frame number). Big words in Anton. At most 3 tags on screen at once. Nothing overlaps anything.
- Frame 0 matters most: the moving shot plus the viral post, readable at a glance on a phone.

HOW TO WORK
1. Read the source. Get the Ep01 skeleton rendering one still. Then build line by line.
2. After each two or three lines, render stills at the frames that matter (just after each cue, and one mid-beat) and LOOK at them with your image tool. Fix what is wrong: overlap, text outside the safe area, a prop hiding Claude, something too dark, a counter showing the wrong number, a card with a missing image.
3. When all 10 lines are in, render this check set and look at every one: one still about 8 frames after EVERY cue in timing.json, plus frames 0, 1 and the last frame. Make contact sheets (stills/sheet_1.jpg, sheet_2.jpg, ...) of about 8 stills each with hstack.
4. Stop after 75 minutes of work even if not perfect, and say what is unfinished.
Write /home/claude/ex10-3d/ep01/NOTES.md: files you added or changed, how timing is wired, what each prop is, which stills you looked at, every deviation from this brief and why, and your honest list of the weakest 5 things. Only claim what you saw in a still.

Return to me in under 200 words: done or not, the composition id, the list of source files, how many stills you checked, and the weakest points.

---

## What changed after brief 2

The stronger model changed these by hand after the lighter model finished:

1. The picture on the paper screen was replaced with a clean still (the first one had text baked in).
2. The crowd shot now plays frames 25 to 165 on line 1 and 62 to 150 on line 8, because the early part of the shot looks better than the far view.
3. Captions are larger, use the script's own words (`captions.json`), and never run across the end of a sentence.
4. The blink no longer lands on the last frame.
5. The "INSTRUCTIONS IN THE DESCRIPTION" tag now appears at the start of line 10. It was on screen for under a second.
6. A React hook after an early return in the stopwatch prop was moved up. It crashed the full render and did not show in any still. Old 3D shapes are now freed each frame.
