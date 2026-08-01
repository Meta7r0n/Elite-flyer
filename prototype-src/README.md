# Elite Flyer — Two-Reel Prototype

A touch-first rubberhose airplane obstacle-course game built with plain HTML,
CSS, JavaScript, and a custom Canvas 2D renderer. It opens with a short Lobster
Labz flyby and animated Elite Flyer title card.

## Play

Open `index.html` in a modern browser, or open the generated
`Elite-Flyer-Prototype.html` for a single-file build.

- Tap **Tap to Fly**, choose a pilot and course, then take off.
- Hold the screen, Space, Up Arrow, or W to climb.
- Release to dive.
- P or Escape pauses.
- Clear Morning Menace through storm clouds and sunflowers, or fly Claw Coast
  through seagull flocks and giant lobster claws.

The plane has three hearts, so a single collision does not end the run. Clean
gates build a score combo.

## Expansion chassis

`game.js` begins with the `PILOTS` and `LEVELS` registries.

- Four pilot records are active: Smoke, Larry, Stoned Phillips, and Pyro.
- Two courses are playable and six more level records are reserved.
- Levels 4 and 8 are typed as boss encounters.
- Per-level speed, gate count, spawn timing, gap size, and palette are data
  fields rather than hardcoded campaign logic.

Future boss behavior should plug into a mode controller selected by
`level.mode` (`course` or `boss`) while reusing the same canvas, input, health,
audio, particle, and state systems.

## Files

- `index.html` — semantic interface and game surfaces
- `styles.css` — responsive rubberhose/film presentation
- `game.js` — content registry, state machine, physics, rendering, input, audio
- `assets/` — cleaned transparent cutouts for all four pilots, plus dedicated
  illustrated cloud, sunflower, seagull-flock, and lobster-claw enemy sprites
- `tools/build-standalone.mjs` — bundles the source and character art into one
  shareable HTML file
- `tools/smoke-test.mjs` — verifies the touchscreen path from splash through
  pause and resume
