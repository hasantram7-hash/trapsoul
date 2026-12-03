# Design — TRAPSOUL Kiroween Web Edition

## Architecture Overview

The project is a **React 19 + Vite 8 single-page application** with a plain-canvas 2D game engine embedded inside React component state. No third-party game framework is used.

```
src/
├── App.tsx                   ← Root orchestrator: game loop, input, state machine
├── audio/
│   └── retroAudio.ts         ← Web Audio API procedural engine (enhanced)
├── engine/
│   ├── physics.ts            ← AABB physics + player movement
│   ├── renderer.ts           ← Canvas 2D renderer, particles, camera
│   └── traps.ts              ← Trap update logic (spikes, invisible blocks…)
├── levels/
│   └── levelData.ts          ← 60 procedurally-defined campaign levels
├── narrator/
│   └── trollNarrator.ts      ← Death-count-reactive troll comment bank
├── storage/
│   └── gameStorage.ts        ← localStorage save/load manager
├── types/
│   └── game.ts               ← Shared TypeScript types
└── ui/
    ├── MainMenu.tsx          ← 🎃 TRANSFORMED: Haunted Kiroween landing screen
    ├── InGameHUD.tsx         ← 🎃 ENHANCED: Rage Meter + Mute toggle
    ├── GameModals.tsx        ← Pause / Level-cleared modals
    ├── ShareModal.tsx        ← Death-count share card
    ├── KiroweenParticles.tsx ← NEW: Ambient soul-ember particle canvas layer
    └── ...                   ← Other modals (unchanged)
```

---

## UI / Visual Design

### Colour Palette

| Role | Token | Hex |
|---|---|---|
| Background (deep) | `--bg-abyss` | `#050812` |
| Background (surface) | `--bg-surface` | `#0D0F1A` |
| Ghostly green accent | `--accent-ghost` | `#10B981` |
| Cursed violet accent | `--accent-curse` | `#8B5CF6` |
| Blood crimson accent | `--accent-blood` | `#EF4444` |
| Bone white text | `--text-bone` | `#E8E0D0` |
| Faded mist text | `--text-mist` | `#9B99A8` |
| Amber warning | `--accent-amber` | `#F59E0B` |

### Typography

- **Display / Logo:** `Press Start 2P` (Google Fonts, pixel art)
- **Body / HUD:** `Silkscreen` (Google Fonts, scanline aesthetic)
- **Fallback:** `monospace`

### Animation Tokens

- **Soul ember particles:** 40 canvas particles, random drift upwards, fade opacity 0 → 1 → 0 over 4–8 s.
- **Title glitch:** CSS `@keyframes glitch` — horizontal clip offset on the TRAPSOUL title text every 3 s.
- **Death flash:** crimson `rgba(239,68,68,0.6)` full-viewport overlay, opacity 0 → 1 → 0 over 230 ms.
- **Rage Meter shake:** CSS `@keyframes rageShake` — triggered at 10/25/50/100 death milestones.

---

## Audio Design

### New Layers (additions to existing `RetroAudioEngine`)

#### `playHauntedDrone()`
- 3 detuned sine oscillators at 55 Hz, 55.5 Hz, 54.7 Hz
- Master LFO (sine, 0.07 Hz) modulates gain 0.04 → 0.12
- Routes into `musicGain`; starts alongside `startMusic()`, stops with `stopMusic()`

#### `playSoulWail()`
- Sine oscillator, starts at 800 Hz, slides to 200 Hz over 0.6 s
- Exponential gain envelope 0.4 → 0.001
- Adds eerie wail character layered on top of existing `playDeath()` noise burst

#### `playSpikeTrigger()`
- Short metallic triangle wave ping at 1200 Hz, decays in 0.07 s
- Signals visible trap activation

### Mute Toggle Behaviour
- `masterGain.gain` is ramped to 0 / `sfxVolume+musicVolume` over 60 ms to avoid clicks
- State persisted via `gameStorage.updateSettings({ soundEnabled, musicEnabled })`

---

## State Machine

`gameMode` values in `App.tsx` drive all UI rendering. No new modes are needed; the existing set is sufficient:

```
menu → playing / endless / daily / editor / shop / achievements / settings
playing → paused → playing
playing → level_cleared → speedrun (share card) → level_cleared
playing → level_select → playing
```

The death flash overlay is a transient visual effect driven by a ref, not a state transition — it doesn't require a new `gameMode`.

---

## Responsive Layout

```
Viewport ≥ 768px (desktop/tablet landscape)
  └── Full 800×480 canvas, touch controls hidden

Viewport < 768px AND landscape
  └── Full-width canvas, touch controls shown (D-pad + jump)

Viewport < 850px AND portrait
  └── "Rotate Your Device" overlay covers everything
```

Canvas scaling is handled by `width: 100%; height: 100%; object-fit: contain` on the `<canvas>` element, so the internal 800×480 resolution is never changed.

---

## Deployment

### Vercel
- Zero-config static build: `npm run build` outputs to `dist/`
- Root `index.html` SPA routing works out of the box with Vercel's default static preset

### GitHub Pages
- Add `base: '/trapsoul-kiroween/'` to `vite.config.ts` only when targeting a non-root GH Pages URL
- Use the GitHub Actions `peaceiris/actions-gh-pages` workflow to deploy `dist/` on push to `main`

### Environment
- No server-side code is required at runtime; the Express dev server in `package.json` is for local AI Studio only and is not bundled
- The `.env` values (`GEMINI_API_KEY`) are only used during development and must never be committed
