# Requirements — TRAPSOUL Kiroween Web Edition

## Project Overview

**TrapSoul - 2D Rage Troll Platformer** is being transformed from a bare React/Vite canvas game into a polished, haunted-arcade web application for the **Kiroween 2026 Hackathon — Costume Contest Category**.

The transformation must be achievable via `npm install && npm run build` and deployable to Vercel or GitHub Pages with zero runtime errors.

---

## Functional Requirements

### FR-1: Haunted Kiroween UI / Landing Screen
- **FR-1.1** The main menu must render an animated, spooky landing screen with the following navigation options: *Play Now*, *Level Select*, *Controls & How to Play*, *Death Counter / Rage Meter*, *Sound Toggle*.
- **FR-1.2** The colour palette must use deep obsidian/midnight-purple backgrounds with ghostly green (`#10B981`), cursed violet (`#8B5CF6`), and blood crimson (`#EF4444`) accents.
- **FR-1.3** The title lock-up must display animated glitch/flicker effects that evoke a haunted arcade aesthetic.
- **FR-1.4** A floating particle / "soul ember" ambient animation must run continuously behind the menu.
- **FR-1.5** A mute/unmute audio toggle button must be accessible from the main menu and the in-game HUD without navigating away.

### FR-2: Responsive Web Viewport & Mobile Controls
- **FR-2.1** The game canvas must scale cleanly to fill any desktop or mobile browser viewport using CSS `object-contain` and a 800×480 internal resolution.
- **FR-2.2** On-screen touch controls (left, right, jump) must appear automatically when viewport width is ≤ 768 px.
- **FR-2.3** A "Rotate Device" full-screen overlay must remain active when the device is in portrait orientation on screens narrower than 850 px.
- **FR-2.4** The HUD and all modal overlays must be responsive and not overflow on 320 px–wide screens.

### FR-3: "Soul Trapped" Death / Jumpscare Overlay
- **FR-3.1** On player death, a full-screen "SOUL TRAPPED" overlay must flash for 230 ms with a crimson vignette flash, then auto-dismiss.
- **FR-3.2** A persistent on-screen **Rage Meter** must reflect cumulative deaths. At milestones (10, 25, 50, 100 deaths) the meter overflows with a glitchy shake animation.
- **FR-3.3** A shareable end-of-run **Death Count Summary Card** must be reachable from the level-cleared screen, showing: level name, death count, total deaths, a troll quote, and a *Share* CTA.
- **FR-3.4** The share card must be copy-to-clipboard friendly and optionally encode data into the URL hash.

### FR-4: Procedural Spooky Web Audio
- **FR-4.1** The audio engine must be entirely Web Audio API — zero external audio file dependencies.
- **FR-4.2** A new **haunted ambient drone** background layer must be synthesised using multiple detuned oscillators and slow LFO modulation.
- **FR-4.3** The existing SFX (jump, death, bonk, trap snap, door enter) must be retained and can be enhanced for spooky character.
- **FR-4.4** A new **soul-wail death sting** must play on every death event in addition to the existing noise burst.
- **FR-4.5** The mute toggle must silence all audio channels instantly and persist the preference in `localStorage` via `gameStorage`.

### FR-5: Build & Deployment Hygiene
- **FR-5.1** `npm run build` (or `bun run build`) must complete with zero TypeScript or Vite bundling errors.
- **FR-5.2** The `.gitignore` must NOT ignore `.kiro/` — the directory must be committed and visible to hackathon judges.
- **FR-5.3** An MIT `LICENSE` file must exist in the repository root.
- **FR-5.4** `README.md` must include: project title, spooky theme description, gameplay controls, explicit Kiro IDE usage documentation (Specs, Steering, Hooks), local dev setup, and live deployment instructions.
- **FR-5.5** `package.json` `name` field must be updated from `"react-example"` to `"trapsoul-kiroween"`.
- **FR-5.6** `index.html` metadata (title, Open Graph tags, theme-color) must reflect the Kiroween theme.

---

## Non-Functional Requirements

### NFR-1: Performance
- The game loop must maintain a stable 60 fps on modern desktop and mobile browsers.
- All UI animations must use CSS transforms or `requestAnimationFrame`; no layout-triggering property animations in the hot path.

### NFR-2: Code Quality
- All new code must be TypeScript with explicit types — no `any` except where interfacing with untyped browser APIs.
- Components must follow the existing file/folder conventions in `src/ui/`, `src/audio/`, `src/engine/`.

### NFR-3: Accessibility
- All interactive buttons must have `aria-label` attributes.
- Colour contrast ratios for text on backgrounds must meet WCAG AA.

### NFR-4: Browser Compatibility
- Must function correctly in Chrome 120+, Firefox 120+, Safari 17+, and Edge 120+.
- Web Audio API usage must guard against `AudioContext` auto-suspend on mobile with `ctx.resume()` on user gesture.
