---
inclusion: always
---

# Haunted UI Standards — TRAPSOUL Kiroween Web Edition

These rules apply to every file in this repository. Kiro must enforce them on every edit.

---

## 1. Colour Palette — Non-Negotiable

All new UI elements must use colours from the Kiroween palette:

| Role | Hex | Tailwind utility (approximate) |
|---|---|---|
| Background abyss | `#050812` | `bg-[#050812]` |
| Background surface | `#0D0F1A` | `bg-[#0D0F1A]` |
| Ghostly green | `#10B981` | `text-emerald-500` / `border-emerald-500` |
| Cursed violet | `#8B5CF6` | `text-violet-500` / `border-violet-500` |
| Blood crimson | `#EF4444` | `text-red-500` / `border-red-500` |
| Bone white | `#E8E0D0` | `text-[#E8E0D0]` |
| Faded mist | `#9B99A8` | `text-[#9B99A8]` |
| Amber warning | `#F59E0B` | `text-amber-500` |

**Do not** introduce new accent colours without updating this table.  
The old fire/amber-dominant palette (`#FFD84D`, `#F2A65A`, `#3B1E14`) may be retained in canvas rendering (game world visuals) but must NOT dominate the HTML/CSS UI layer.

---

## 2. Typography

- **Display text, titles, button labels:** `font-['Press_Start_2P']`
- **HUD, stats, body copy, tooltips:** `font-['Silkscreen']`
- **Fallback:** `font-mono`
- Minimum readable size: `10px` rendered; prefer `text-xs` (12 px) or larger.
- All text on dark backgrounds must meet WCAG AA contrast ratio (≥ 4.5:1 for normal text).

---

## 3. Animation Standards

- Use CSS `@keyframes` or Tailwind animation utilities for UI animations. Never animate `width`, `height`, `top`, or `left` — use `transform` and `opacity` only.
- Target 60 fps. Avoid `setInterval` for visual effects; use `requestAnimationFrame`.
- The game's main loop already uses `requestAnimationFrame` — do not add a second independent loop.
- Death flash overlay duration: exactly 230 ms (matches instant respawn timer).
- Soul ember particles: 30–50 count, opacity-driven lifecycle, never block pointer events (`pointer-events: none`).

---

## 4. TypeScript Strictness

- All new `.ts` and `.tsx` files must have explicit return types on exported functions and components.
- No `any` type except at untyped browser API boundaries (e.g., `(window as any).webkitAudioContext`). Every `any` must have a one-line comment explaining why.
- Prefer `interface` for object shapes; `type` for unions and computed types.
- All React components must be typed as `React.FC<Props>` with a local `Props` interface.
- No unused imports. Run `tsc --noEmit` to validate before committing.

---

## 5. Component & File Conventions

- One component per file. File name matches the exported component name (PascalCase).
- UI components live in `src/ui/`.
- Audio logic lives in `src/audio/`.
- Engine logic (physics, rendering, traps) lives in `src/engine/`.
- Shared types live in `src/types/game.ts`. Do not scatter type definitions into component files.
- Utility functions shared across components live in `src/utils/` (create the folder if needed).

---

## 6. Canvas / Game Loop Rules

- Internal canvas resolution is **800 × 480** — do NOT change these dimensions.
- CSS scaling (`object-contain`) handles all viewport adaptation.
- The canvas `z-index` is always below all HTML overlay elements (`z-index: 0`; overlays use `z-10` and above).
- Never call `ctx.clearRect` or draw outside the main `rendererRef.render()` call.

---

## 7. Responsive Layout

- Touch controls must render automatically at `window.innerWidth ≤ 768`. Use the existing `TouchControls` component.
- All modal overlays must be scrollable on small screens — use `overflow-y: auto` on the modal container.
- The portrait-rotation overlay must always sit at `z-50` and cover the full viewport.

---

## 8. Audio

- Zero external audio file dependencies. All sound must be synthesised via Web Audio API.
- `AudioContext` must only be created after a user gesture (click, touch, keydown).
- Always call `ctx.resume()` on user gesture to handle mobile autoplay policy.
- Muting must ramp `masterGain.gain` over 60 ms (avoid clicks).
- Do not create `OscillatorNode` or `BufferSourceNode` objects outside of sound-playing methods.

---

## 9. Git & Repository Rules

- `.kiro/` **must NOT** be in `.gitignore`. Hackathon judges require this directory in the public repo.
- `node_modules/`, `dist/`, `.env*` (except `.env.example`) must remain gitignored.
- Commit messages: imperative mood, ≤ 72 characters, e.g. `feat: add haunted drone audio layer`.
- Do not commit binary files > 1 MB to the repository root or `src/`.

---

## 10. Build Requirements

- `npm run build` must exit 0 with zero TypeScript errors and zero Vite warnings about missing chunks.
- `npm run lint` (`tsc --noEmit`) must exit 0 before any PR merge.
- The built `dist/` output must be deployable as a static site to Vercel or GitHub Pages with no server-side runtime.
