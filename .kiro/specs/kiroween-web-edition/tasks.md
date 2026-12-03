# Tasks — TRAPSOUL Kiroween Web Edition

## Status Legend
- [ ] Not started
- [x] Complete
- [-] In progress

---

## Epic 1: Kiro Infrastructure Setup

- [x] **T-1.1** Create `.kiro/specs/kiroween-web-edition/requirements.md`
- [x] **T-1.2** Create `.kiro/specs/kiroween-web-edition/design.md`
- [x] **T-1.3** Create `.kiro/specs/kiroween-web-edition/tasks.md` (this file)
- [x] **T-1.4** Create `.kiro/steering/haunted-ui-standards.md`
- [x] **T-1.5** Create `.kiro/hooks/ts-asset-validator.json` (PostFileSave hook)

---

## Epic 2: Kiroween UI / Visual Overhaul

- [x] **T-2.1** Update `index.html` — Kiroween title, OG tags, theme-color `#050812`, favicon emoji 🎃
- [x] **T-2.2** Transform `src/ui/MainMenu.tsx` — haunted obsidian/violet/green colour scheme, animated title glitch, soul-ember particles, mute toggle, controls section
- [x] **T-2.3** Enhance `src/ui/InGameHUD.tsx` — Rage Meter bar, mute toggle button, Kiroween colour scheme
- [x] **T-2.4** Create `src/ui/KiroweenOverlay.tsx` — death flash (crimson vignette, 230 ms), "SOUL TRAPPED" text
- [x] **T-2.5** Wire `KiroweenOverlay` into `App.tsx` with death event callback
- [x] **T-2.6** Update `package.json` — rename `"react-example"` → `"trapsoul-kiroween"`

---

## Epic 3: Audio Enhancement

- [x] **T-3.1** Add `playHauntedDrone()` to `retroAudio.ts` — 3-oscillator detuned drone with LFO
- [x] **T-3.2** Add `playSoulWail()` to `retroAudio.ts` — sliding sine death sting
- [x] **T-3.3** Add `playSpikeTrigger()` to `retroAudio.ts` — metallic triangle ping
- [x] **T-3.4** Integrate `playSoulWail()` call into `triggerDeath()` in `App.tsx`
- [x] **T-3.5** Wire `startMusic()` to also start the haunted drone layer

---

## Epic 4: Deployment & Repository Hygiene

- [x] **T-4.1** Verify `.gitignore` does NOT exclude `.kiro/` — add explicit allow rule if needed
- [x] **T-4.2** Create `LICENSE` (MIT) in repo root
- [x] **T-4.3** Rewrite `README.md` — Kiroween branding, controls, Kiro IDE usage docs, setup & deploy instructions

---

## Epic 5: Validation & QA

- [ ] **T-5.1** Run `npm run lint` (`tsc --noEmit`) — zero errors
- [ ] **T-5.2** Run `npm run build` — zero Vite bundling errors, `dist/` produced
- [ ] **T-5.3** Smoke-test in Chrome: menu renders, game launches, death overlay fires, audio plays
- [ ] **T-5.4** Smoke-test in mobile viewport (375×667): touch controls appear, canvas scales correctly
- [ ] **T-5.5** Confirm `.kiro/` directory is tracked by Git: `git status .kiro/`
