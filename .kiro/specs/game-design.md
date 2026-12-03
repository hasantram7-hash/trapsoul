# TRAPSOUL: CURSED EDITION — Game Design

## Product requirements

1. Retain the fast, readable 2D platform game and its keyboard, touch, and
   existing sound/settings controls.
2. Keep the hooded purple Cursed Wraith as the default appearance while allowing
   unlocked Wardrobe items to remain selectable and persisted.
3. Make traps telegraph their activation with readable motion, color, and sound;
   danger must remain distinguishable from ordinary stonework.
4. Preserve all existing modes: Campaign Chambers, Endless Troll Chambers,
   Daily Troll, Local 2-Player Race, Wardrobe, and Trophies.
5. Award collectible soul wisps once per chamber instance, play a short chime,
   and persist the `SOULS TRAPPED` total.
6. Keep the game performant at 60 FPS with cached character artwork and bounded
   particle effects.

## Player and physics

- Use the existing logical world coordinates and a stable physics collision box;
  sprite animation and squash/stretch must never alter collision dimensions.
- Support variable jump height, jump buffering, and 80 ms of coyote time after
  leaving a ledge.
- Lethal hazard contact should use a centered hit region no larger than 75% of
  the player's visual width and height. Platform, wall, and exit collisions
  continue to use their gameplay geometry.
- Restarting with R returns the player and mutable chamber objects to their
  current spawn/checkpoint without resetting saved wardrobe choices or settings.

## Trap and collectible mechanics

- **Falling ceiling stones:** rumble and shed dust when approached, then drop;
  stone blocks stop at solid terrain and can crush the player.
- **Jack-o'-lanterns:** wake with a laugh/flash and use a fireball, knockback, or
  concealed-spike behavior.
- **Pop-up spikes:** begin as low-contrast floor plates and extend with a short
  metallic cue when the player approaches.
- **Crumbling bricks:** shake after contact and collapse after 0.4 seconds.
- **Decoy portals:** reveal their trick on contact; configured sliding decoys
  move aside while ordinary fake exits retain their established behavior.
- **Soul wisps:** bob in risky routes, collect once, update `SOULS TRAPPED`, and
  emit an absorption effect and chime.
- **Spectral bridges and moving platforms:** phase on a clear rhythm or travel
  along bounded routes; moving platforms carry grounded players consistently.
- **Checkpoints and wind zones:** communicate their active state and apply
  predictable respawn positions or horizontal force.

## Dungeon levels and atmosphere

- Build a deep-purple brick dungeon with layered stone roads, readable bevels,
  mortar, parallax pillars, orange wall torches, and sparse embers.
- Campaign chambers should introduce hazards progressively and retain distinct
  silhouettes and clear routes toward the exit.
- Endless chambers should combine deterministic, bounded procedural routes with
  varied hazards, wisps, spectral bridges, moving platforms, and checkpoints.
- Daily Troll should remain deterministic for a given date.
- Local 2-Player Race should give each player a legible route, responsive
  controls, and independent checkpoint respawns.
- Keep the image-rendering mode pixelated and preserve contrast around the
  player, platforms, traps, and exit.
