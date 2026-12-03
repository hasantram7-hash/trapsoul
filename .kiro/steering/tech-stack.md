# TRAPSOUL: CURSED EDITION — Tech Stack Steering

## Runtime and framework

- Write application code in React and TypeScript with strict type checking.
- The current repository is a Vite-powered React application, not a Next.js
  application. Keep changes compatible with its existing Vite entry points and
  static Cloudflare Pages deployment; do not introduce Next.js server features
  without an approved migration.
- Keep game simulation and rendering in the existing `src/engine` modules.

## Rendering and performance

- Render the game with the HTML5 Canvas 2D API at the existing logical
  resolution. Preserve the current canvas resize and device-pixel-ratio handling.
- Keep pixel art crisp with `image-rendering: pixelated` and
  `ctx.imageSmoothingEnabled = false` for game sprites.
- Keep the animation loop requestAnimationFrame-driven and target 60 FPS.
  Avoid per-frame allocations, unbounded particle lists, and rebuilding cached
  character sprites while their configuration has not changed.
- Preserve the established physics hitbox when changing character artwork.

## Input and audio

- Keep movement responsive for WASD and Arrow Keys, jump on Space (and existing
  supported jump keys), and instant restart on R.
- Continue using the Web Audio API for synthesized retro music and sound
  effects; do not require external audio files for core feedback.
- Respect the existing sound/music settings and user mute controls.

## Visual direction

- Use the cursed dungeon palette: midnight purple `#0F0A1F`, wraith violet
  `#A855F7`, and torch orange `#F97316`, with readable contrast for platforms,
  hazards, HUD text, and controls.
- Favor small, deliberately placed pixel details, parallax depth, and restrained
  glows that do not obscure gameplay silhouettes or hazard timing.

## Compatibility

- Preserve Play Now, Endless Troll Chambers, Daily Troll, 2-Player Race,
  Wardrobe, and Trophies when changing shared game systems.
- Run `npm run lint` and `npm run build` after TypeScript or rendering changes.
