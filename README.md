# 🎃 TRAPSOUL — Kiroween 2D Rage Troll Platformer

> *"Your soul will be trapped. Repeatedly. Gleefully."*

**TRAPSOUL** is a haunted 16-bit troll platformer built for the **[Kiroween 2026 Hackathon](https://kiro.dev) — Costume Contest Category**. Navigate 60 cursed chambers filled with deceptive traps, invisible blocks, gravity-flipping curses, and instant respawns. The souls of fallen players power the ambient glow.

[![MIT License](https://img.shields.io/badge/license-MIT-8B5CF6.svg)](LICENSE)
[![Built with Kiro](https://img.shields.io/badge/built%20with-Kiro%20IDE-10B981.svg)](https://kiro.dev)
[![Kiroween 2026](https://img.shields.io/badge/🎃-Kiroween%202026-EF4444.svg)](https://kiro.dev)

---

## 🕹️ Gameplay

Reach the **exit door** at the end of each chamber. Every trap is designed to look safe. Nothing is safe.

### Controls

| Input | Action |
|---|---|
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |
| `W` / `↑` / `Space` | Jump |
| `R` | Instant Restart (fastest way back) |
| `Esc` | Pause |
| On-screen D-pad | Mobile / touch controls (auto-shown at ≤ 768 px) |

### Game Modes

- **Campaign** — 60 handcrafted troll chambers of increasing cruelty
- **Endless Troll Chambers** — Procedurally generated chambers, no end in sight
- **Daily Troll** — One shared curse, same seed for every player worldwide
- **2-Player Race** — WASD vs Arrow keys, same screen

---

## 👻 Kiroween Features

| Feature | Description |
|---|---|
| Haunted UI | Deep obsidian background, cursed violet `#8B5CF6`, ghostly green `#10B981`, blood crimson `#EF4444` |
| Animated title | CSS glitch layers with flicker and displacement |
| Soul ember particles | 40 ambient particles rise from the bottom, never block input |
| Death flash | "SOUL TRAPPED" crimson vignette fires for exactly 230 ms on every death |
| Rage Meter | A glowing bar at the HUD bottom tracks your suffering; shakes at milestone deaths |
| Haunted drone | 3 detuned oscillators at ~55 Hz with slow LFO breathing — pure Web Audio API |
| Soul wail SFX | Sliding sine 800 Hz → 200 Hz plays on each death, layered over the noise burst |
| Mute toggle | Accessible from both the main menu and the in-game HUD |
| Share card | End-of-run death count summary with troll quote, copyable to clipboard |

---

## 🛠️ How Kiro IDE Was Used

This transformation was designed and executed entirely inside [Kiro IDE](https://kiro.dev) using three of its core agentic features:

### 1. Kiro Specs (`.kiro/specs/kiroween-web-edition/`)

Specs provide a structured **requirements → design → tasks** workflow. Three documents govern this project:

- **`requirements.md`** — 20 functional and non-functional requirements across UI, audio, responsiveness, and deployment
- **`design.md`** — Architecture diagram, colour palette table, audio layer design, state machine, and responsive layout spec
- **`tasks.md`** — Itemised implementation checklist across 5 epics (Kiro infrastructure, UI overhaul, audio, deployment hygiene, QA)

Kiro's Spec session type let the agent iterate on requirements before writing any code, preventing scope creep and ensuring every feature traced back to a written requirement.

### 2. Kiro Steering (`.kiro/steering/haunted-ui-standards.md`)

Steering files inject persistent rules into every agent session. The `haunted-ui-standards.md` file defines:

- The mandatory Kiroween colour palette (non-negotiable)
- Typography rules (`Press Start 2P` for display, `Silkscreen` for body)
- Animation constraints (transforms/opacity only, 60 fps, no layout thrash)
- TypeScript strictness requirements (explicit return types, no unguarded `any`)
- Canvas/game-loop rules (800×480 internal resolution, single RAF loop)
- Audio rules (zero file dependencies, gesture-gated `AudioContext`)
- Git hygiene (`.kiro/` must not be gitignored)

Because it uses `inclusion: always`, these rules were automatically enforced on every file edit without needing to repeat them in prompts.

### 3. Kiro Agent Hook (`.kiro/hooks/ts-asset-validator.json`)

A `PostFileSave` hook fires automatically whenever any `src/**/*.ts` or `src/**/*.tsx` file is saved. It runs:

1. `tsc --noEmit` — catches type errors immediately
2. A Node.js asset-path scanner — reports any string literals referencing `.png/.jpg/.svg/.mp3/.wav` paths that don't exist in `public/` or `src/`

This eliminated the class of "it builds but assets are missing" bugs before they reached `npm run build`.

---

## 🚀 Local Setup

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Type-check (zero errors required)
npm run lint

# Production build (output: dist/)
npm run build
```

Requires Node.js 18+ or Bun 1.0+.

---

## ☁️ Deploy

### Vercel (recommended — zero config)

1. Push to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Framework preset: **Vite** — Vercel detects it automatically
4. Deploy — done. No environment variables needed for the game itself.

### GitHub Pages

```bash
npm run build
# Then deploy dist/ using your preferred GH Pages method, e.g.:
npx gh-pages -d dist
```

If your repo is at a sub-path (e.g. `username.github.io/trapsoul/`), add `base: '/trapsoul/'` to `vite.config.ts` before building.

---

## 📁 Project Structure

```
.kiro/
├── specs/kiroween-web-edition/   ← Requirements, design, tasks (Kiro Spec)
├── steering/haunted-ui-standards.md  ← Persistent coding + design rules
└── hooks/ts-asset-validator.json     ← PostFileSave TS + asset validator

src/
├── App.tsx              ← Root game orchestrator
├── audio/retroAudio.ts  ← Web Audio API engine (haunted drone + soul wail)
├── engine/              ← Physics, renderer, traps
├── levels/levelData.ts  ← 60 campaign levels
├── narrator/            ← Troll comment bank
├── storage/gameStorage.ts
├── types/game.ts
└── ui/
    ├── MainMenu.tsx         ← Haunted Kiroween landing screen
    ├── InGameHUD.tsx        ← Rage Meter + mute toggle
    ├── KiroweenOverlay.tsx  ← Soul embers + death flash + rage meter bar
    └── ...
```

---

## 📄 License

[MIT](LICENSE) © 2026 TrapSoul Contributors
