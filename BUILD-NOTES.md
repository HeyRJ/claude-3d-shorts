# Ep01 (composition "Ep01", 1080x1920, 30 fps, 1980 frames)

## Files
Added: src/common.js (timing helpers), src/Blob.jsx (Claude, props-driven), src/SetB.jsx (Claude's desk set), src/Props.jsx (paper props), src/assets.js (image loader), src/Ep01.jsx (timeline, tags, captions, overlays).
Changed: src/Scene.jsx (Scene takes `frame` prop; Desk/Dust exported; Blob moved out), src/Look.jsx (only added `export`s), src/Root.jsx (registers Ep01 next to Look). "Look" re-checked (stills/lk_150.jpg).

## Timing
common.js imports ../timing.json and ../words.json. sec(t)=round(t*30); cue(n,name); cutF(n)=sec(line start)-2 (line 1 = 0); endF(n)=next cut. Every tag, prop, counter, shake, wave, shrug reads cue(). Set A shot frame = linear map of the line's span (line 1: 88->226, line 8: 180->299, fractional frames). No frame number is hard-coded for a cue. Camera drift is linear in beat progress.
Captions: built from words.json at load (drop last 4 entries, 293+,000 -> 293,000, One prompt -> 1 prompt), groups of up to 3 words / 26 chars, shown until next group starts.

## Props (SET B)
ScreenCard (paper monitor, texture shot-still.jpg / scrambled-frame.jpg, pop on swap, seeded 10-frame shake), SheetStack (28 sheets in 15 frames), Stopwatch (paper clock, hand follows counter), ChipCard (square with pins). Meter bar is HTML (paper Tag style). Second Claude: size 1.6, color #cf5a17, hops in from right, leans in. Far robots: 320 blurred robot standees, dim. Blob props: pos, size, hopAt/from, waveFrom, shrugAt, leanIn.

## Stills looked at
34-still check set (frame = every cue +8, plus 0, 1, 1979): stills/c_*.jpg, contact sheets stills/sheet_1..4.jpg. Plus working stills t_*, d_* (strike, stack mid-growth, shrug, arrow, wave, big-Claude lean) and lk_150 (Look).

## Deviations
- shot-still.jpg itself contains baked text ("43,000 AI AGENTS", "5,300 PEOPLE", "ABOUT 8 FOR EVERY EMPLOYEE", source line). It is tiny on the card but it is not a "clean" still and those words are not in the script. Needs a clean still.
- Claude "lands on hi" is impossible (cut is 2 frames before hi): flight is 14 frames, lands at hi+10. HI tag pops at hi+8 (landing) so it does not cover the flight.
- Line 3 adds a tag "10 SECONDS" (script words) at cue ten_seconds; removed at brief.
- Meter bar is an HTML paper bar, not a 3D prop. Line 10 and the line-10 tags are two-line.
- Each set is its own ThreeCanvas, mounted/unmounted at cuts (4 mounts). Untested in a real render.
- Line 6 camera/Claude placed higher so the tags and the meter fit; line 5 camera is wide (Claude smaller).
- Variants A/C of Blob dropped (B final).

## Weakest 5
1. Mid-flight Claude frames (hop-in at hi, second Claude hop) can touch frame edges for a few frames (frame 158 left edge, frame 753 top right); not checked frame by frame.
2. Wave and shrug only seen in single stills; motion quality is unverified. Shrug looks like a squash more than a shrug.
3. Line 8 (Set A, high wide view): tags sit on a busy grey/orange crowd, readable but not elegant; Claude is a dot.
4. Line 5 composition: both Claudes small, chip card/screen card overlap the big Claude; lean-in is mild.
5. Possible GL context churn / long first-frame time on the GPU machine from canvas remounts; untested. Strike line and arrow are simple SVG strokes, not very hand-drawn.
