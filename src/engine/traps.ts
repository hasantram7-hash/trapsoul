import { TrapInstance, PlayerState, TileBlock, Rect, Point } from '../types/game';
import { checkAABB } from './physics';
import { retroAudio } from '../audio/retroAudio';

export interface TrapUpdateResult {
  playerKilled: boolean;
  killReason?: string;
  trapTriggered?: string;
  soulsCollected?: number;
  checkpoint?: Point;
  newBlocks?: TileBlock[];
  removedBlockIds?: string[];
  gravityFlipped?: boolean;
  reversedControls?: boolean;
}

export function updateTraps(
  traps: TrapInstance[],
  player: PlayerState,
  activeSolidBlocks: TileBlock[],
  dt: number,
  highlightTraps: boolean = false
): TrapUpdateResult {
  let playerKilled = false;
  let killReason = '';
  let triggeredTrapId: string | undefined;
  let soulsCollected = 0;
  let checkpoint: Point | undefined;

  const playerRect: Rect = { x: player.x, y: player.y, w: player.width, h: player.height };

  for (const trap of traps) {
    // NOTE: Do NOT set trap.revealed here during hint mode.
    // The renderer reads `highlightTraps` directly for the glow outline.
    // Setting revealed=true was incorrectly making invisible_block traps
    // solid mid-run, which pushed the player out of the collision volume
    // (effectively making them disappear). Revealed state is only set
    // permanently when the player physically bonks the block (in App.tsx).

    switch (trap.type) {
      case 'spike': {
        const spikeRect: Rect = {
          x: trap.x + 3,
          y: trap.y + 4,
          w: trap.w - 6,
          h: trap.h - 4,
        };
        if (checkAABB(playerRect, spikeRect) && player.alive) {
          playerKilled = true;
          killReason = 'Impaled by spikes! You should watch your step.';
        }
        break;
      }

      case 'checkpoint': {
        if (!trap.triggered && checkAABB(playerRect, {
          x: trap.x,
          y: trap.y,
          w: trap.w,
          h: trap.h,
        })) {
          trap.triggered = true;
          checkpoint = {
            x: Number(trap.customData?.spawnX ?? trap.x),
            y: Number(trap.customData?.spawnY ?? trap.y),
          };
          retroAudio.playSoulCollect();
          triggeredTrapId = trap.id;
        }
        break;
      }

      case 'wind_zone': {
        if (checkAABB(playerRect, { x: trap.x, y: trap.y, w: trap.w, h: trap.h })) {
          const direction = trap.customData?.direction === -1 ? -1 : 1;
          player.vx += direction * (trap.speed ?? 140) * dt;
        }
        break;
      }

      case 'moving_platform':
      case 'soul_bridge': {
        break;
      }

      case 'rising_spike': {
        // Trigger if player is close horizontally and near the ground level
        const dist = Math.abs((player.x + player.width / 2) - (trap.x + trap.w / 2));
        const yDist = Math.abs((player.y + player.height / 2) - (trap.y + trap.h / 2));

        if (!trap.triggered && dist < 55 && yDist < 80) {
          trap.triggered = true;
          trap.revealed = true;
          retroAudio.playTrapSnap();
          triggeredTrapId = trap.id;
        }

        if (trap.triggered) {
          // Rapidly extend upwards
          const targetY = trap.targetY ?? (trap.initialY - trap.h);
          if (trap.y > targetY) {
            trap.y -= (trap.speed || 300) * dt;
            if (trap.y <= targetY) trap.y = targetY;
          }

          const risingRect: Rect = {
            x: trap.x + 3,
            y: trap.y + 2,
            w: trap.w - 6,
            h: trap.h - 2,
          };
          if (checkAABB(playerRect, risingRect) && player.alive) {
            playerKilled = true;
            killReason = 'Surprise! Spikes popped right under your feet!';
          }
        }
        break;
      }

      case 'falling_spike': {
        // Trigger if player walks underneath
        const xDist = Math.abs((player.x + player.width / 2) - (trap.x + trap.w / 2));
        const isBelow = player.y > trap.y && player.y - trap.y < 350;

        if (!trap.triggered && xDist < 28 && isBelow) {
          trap.triggered = true;
          trap.revealed = true;
          retroAudio.playTrapSnap();
          triggeredTrapId = trap.id;
        }

        if (trap.triggered) {
          trap.y += (trap.speed || 480) * dt;

          const fallRect: Rect = {
            x: trap.x + 3,
            y: trap.y,
            w: trap.w - 6,
            h: trap.h,
          };
          if (checkAABB(playerRect, fallRect) && player.alive) {
            playerKilled = true;
            killReason = 'Never look up... or down. Falling stalactite!';
          }
        }
        break;
      }

      case 'crumbling_floor': {
        // Player standing on it?
        const floorTopRect: Rect = {
          x: trap.x,
          y: trap.y - 4,
          w: trap.w,
          h: 8,
        };

        if (!trap.triggered && checkAABB(playerRect, floorTopRect) && player.grounded) {
          trap.triggered = true;
          trap.state = 0.4;
          retroAudio.playTrapSnap();
          triggeredTrapId = trap.id;
        }

        if (trap.triggered && trap.state !== undefined) {
          if (trap.state > 0) {
            // Countdown phase: shaking
            trap.state -= dt;
          } else {
            // Fully collapsed: fall out of view but stop decrementing
            // (resetTraps will restore y to initialY on respawn)
            trap.y += 500 * dt;
            if (trap.y > 600) trap.y = 600; // clamp so it doesn't drift to Infinity
          }
        }
        break;
      }

      case 'falling_block': {
        const xDistance = Math.abs((player.x + player.width / 2) - (trap.x + trap.w / 2));
        if (!trap.triggered && xDistance < 62 && player.y > trap.y && player.y - trap.y < 460) {
          trap.triggered = true;
          trap.state = 0.32;
          retroAudio.playTrapSnap();
          triggeredTrapId = trap.id;
        }

        if (trap.triggered && trap.state !== undefined && trap.state > 0) {
          trap.state = Math.max(0, trap.state - dt);
        } else if (trap.triggered && trap.state !== -1) {
          const previousBottom = trap.y + trap.h;
          trap.y += (trap.speed || 620) * dt;
          const hitBlock = activeSolidBlocks.find((block) =>
            trap.x < block.x + block.w &&
            trap.x + trap.w > block.x &&
            previousBottom <= block.y &&
            trap.y + trap.h >= block.y
          );
          if (hitBlock) {
            trap.y = hitBlock.y - trap.h;
            trap.state = -1;
          }
          if (trap.y > 600) {
            trap.y = 600;
            trap.state = -1;
          }
          if (checkAABB(playerRect, { x: trap.x + 3, y: trap.y, w: trap.w - 6, h: trap.h }) && player.alive) {
            playerKilled = true;
            killReason = 'The ceiling had a very heavy opinion about your timing.';
          }
        }
        break;
      }

      case 'trolling_pumpkin': {
        const pumpkinRect: Rect = { x: trap.x + 3, y: trap.y + 3, w: trap.w - 6, h: trap.h - 3 };
        if (!trap.triggered && checkAABB(playerRect, {
          x: trap.x - 78,
          y: trap.y - 56,
          w: trap.w + 156,
          h: trap.h + 112,
        })) {
          trap.triggered = true;
          trap.state = 0;
          retroAudio.playTrollLaugh();
          triggeredTrapId = trap.id;
        }

        if (trap.triggered && trap.state !== undefined) {
          trap.state += dt;
          const variant = trap.customData?.variant ?? 'fireball';
          if (variant === 'bounce' && trap.state < 0.3 && checkAABB(playerRect, pumpkinRect)) {
            player.vx = (player.x + player.width / 2 < trap.x + trap.w / 2 ? -1 : 1) * 260;
            player.vy = -190;
            player.grounded = false;
            trap.customData = { ...trap.customData, bounced: true };
          } else if (
            variant === 'spikes' &&
            trap.state > 0.22 &&
            checkAABB(playerRect, { x: trap.x, y: trap.y + trap.h - 8, w: trap.w, h: 12 }) &&
            player.alive
          ) {
            playerKilled = true;
            killReason = 'That pumpkin was hiding a very pointy punchline.';
          } else if (variant === 'fireball') {
            const data = trap.customData ?? {};
            if (trap.state > 0.42 && !data.projectileActive) {
              const direction = player.x + player.width / 2 < trap.x + trap.w / 2 ? -1 : 1;
              trap.customData = {
                ...data,
                projectileActive: true,
                projectileX: trap.x + trap.w / 2,
                projectileY: trap.y + 10,
                projectileVx: direction * 225,
              };
            } else if (data.projectileActive) {
              const projectileX = Number(data.projectileX ?? trap.x);
              const projectileY = Number(data.projectileY ?? trap.y);
              const projectileVx = Number(data.projectileVx ?? 0);
              const nextX = projectileX + projectileVx * dt;
              trap.customData = { ...data, projectileX: nextX };
              if (checkAABB(playerRect, { x: nextX - 6, y: projectileY - 6, w: 12, h: 12 }) && player.alive) {
                playerKilled = true;
                killReason = 'A jack-o-lantern sent you a tiny, extremely rude fireball.';
              } else if (Math.abs(nextX - trap.x) > 280) {
                trap.customData = { ...trap.customData, projectileActive: false };
              }
            }
          }

          if (trap.state > 2.2) {
            trap.triggered = false;
            trap.state = 0;
            trap.customData = { ...trap.customData, bounced: false, projectileActive: false };
          }
        }
        break;
      }

      case 'pop_spike': {
        const surfaceY = Number(trap.customData?.surfaceY ?? trap.initialY + trap.h);
        const proximity = Math.abs((player.x + player.width / 2) - (trap.x + trap.w / 2)) < 46 &&
          Math.abs((player.y + player.height) - surfaceY) < 70;
        if (!trap.triggered && proximity) {
          trap.triggered = true;
          trap.state = 0;
          retroAudio.playSpikeTrigger();
          triggeredTrapId = trap.id;
        }
        if (trap.triggered && trap.state !== undefined) {
          trap.state += dt;
          if (trap.state < 0.72 && checkAABB(playerRect, {
            x: trap.x + 2,
            y: surfaceY - trap.h,
            w: trap.w - 4,
            h: trap.h,
          }) && player.alive) {
            playerKilled = true;
            killReason = 'Metal spikes popped up just as you stepped over them.';
          } else if (trap.state > 1.6) {
            trap.triggered = false;
            trap.state = 0;
          }
        }
        break;
      }

      case 'fake_tile': {
        const tileRect: Rect = { x: trap.x, y: trap.y - 4, w: trap.w, h: 8 };
        if (!trap.triggered && player.grounded && checkAABB(playerRect, tileRect)) {
          trap.triggered = true;
          trap.state = 0.4;
          retroAudio.playTrapSnap();
          triggeredTrapId = trap.id;
        }
        if (trap.triggered && trap.state !== undefined && trap.state > 0) {
          trap.state = Math.max(0, trap.state - dt);
          if (trap.state === 0) trap.state = -1;
        }
        break;
      }

      case 'soul_wisp': {
        if (!trap.triggered && checkAABB(playerRect, {
          x: trap.x + 3,
          y: trap.y + 3,
          w: trap.w - 6,
          h: trap.h - 6,
        })) {
          trap.triggered = true;
          soulsCollected++;
          retroAudio.playSoulCollect();
          triggeredTrapId = trap.id;
        }
        break;
      }

      case 'invisible_block': {
        // Normally invisible solid block.
        // It's in the solid blocks array if revealed or solid.
        // If player hits head on it, reveal it and play bonk sound
        break;
      }

      case 'fake_door': {
        const doorRect: Rect = {
          x: trap.x + 6,
          y: trap.y + 4,
          w: trap.w - 12,
          h: trap.h - 4,
        };

        if (checkAABB(playerRect, doorRect) && player.alive) {
          trap.revealed = true;
          if (trap.customData?.variant === 'slide') {
            if (!trap.triggered) {
              trap.triggered = true;
              trap.state = 0;
              retroAudio.playTrollLaugh();
              triggeredTrapId = trap.id;
            }
          } else {
            trap.triggered = true;
            retroAudio.playTrollLaugh();
            playerKilled = true;
            killReason = 'The door was a lie! A fake exit designed just for you.';
          }
        }
        if (trap.customData?.variant === 'slide' && trap.triggered) {
          trap.state = (trap.state ?? 0) + dt;
          trap.x = trap.initialX + Math.min(1, trap.state * 2.5) * 54;
        }
        break;
      }

      case 'gravity_flip': {
        const padRect: Rect = {
          x: trap.x,
          y: trap.y,
          w: trap.w,
          h: trap.h,
        };

        if (checkAABB(playerRect, padRect) && player.alive) {
          if (!trap.triggered) {
            trap.triggered = true;
            player.gravityFlipped = !player.gravityFlipped;
            player.vy = player.gravityFlipped ? -250 : 250;
            retroAudio.playGravityFlip();
            triggeredTrapId = trap.id;
          }
        } else {
          // Reset trigger once player leaves pad
          trap.triggered = false;
        }
        break;
      }

      case 'reversed_controls': {
        const zoneRect: Rect = {
          x: trap.x,
          y: trap.y,
          w: trap.w,
          h: trap.h,
        };

        if (checkAABB(playerRect, zoneRect) && player.alive) {
          if (!player.reversedControls) {
            player.reversedControls = true;
            player.reversedControlsTimer = 6.0; // 6 seconds of confusion
            retroAudio.playTrapSnap();
            triggeredTrapId = trap.id;
          }
        }
        break;
      }

      case 'moving_wall': {
        const speed = trap.speed || 100;
        trap.state = (trap.state || 0) + dt;
        // Ping-pong between initial and target
        const range = (trap.targetX ?? trap.initialX + 120) - trap.initialX;
        if (range !== 0) {
          trap.x = trap.initialX + (Math.sin(trap.state * (speed / 30)) + 1) * 0.5 * range;
        }
        const yRange = (trap.targetY ?? trap.initialY) - trap.initialY;
        if (yRange !== 0) {
          trap.y = trap.initialY + (Math.sin(trap.state * (speed / 30)) + 1) * 0.5 * yRange;
        }

        const wallRect: Rect = {
          x: trap.x,
          y: trap.y,
          w: trap.w,
          h: trap.h,
        };

        if (checkAABB(playerRect, wallRect) && player.alive) {
          playerKilled = true;
          killReason = 'Crushed into a fine paste by the moving monolith!';
        }
        break;
      }

      case 'homing_saw': {
        const speed = trap.speed || 140;
        trap.state = (trap.state || 0) + dt;
        const range = (trap.targetX ?? trap.initialX + 160) - trap.initialX;
        trap.x = trap.initialX + (Math.sin(trap.state * 3) + 1) * 0.5 * range;

        const sawRect: Rect = {
          x: trap.x + 4,
          y: trap.y + 4,
          w: trap.w - 8,
          h: trap.h - 8,
        };

        if (checkAABB(playerRect, sawRect) && player.alive) {
          playerKilled = true;
          killReason = 'Buzzsaw haircut! 100% off!';
        }
        break;
      }

      case 'troll_spring': {
        const springRect: Rect = {
          x: trap.x,
          y: trap.y,
          w: trap.w,
          h: trap.h,
        };

        if (checkAABB(playerRect, springRect) && player.alive) {
          // Launch upward straight toward a ceiling trap!
          player.vy = -750;
          player.grounded = false;
          trap.triggered = true;
          retroAudio.playJump();
        }
        break;
      }

      case 'fake_star': {
        const starRect: Rect = {
          x: trap.x,
          y: trap.y,
          w: trap.w,
          h: trap.h,
        };

        if (checkAABB(playerRect, starRect) && player.alive) {
          trap.revealed = true;
          trap.triggered = true;
          playerKilled = true;
          killReason = 'Greed is dangerous! That star was a mini-nuke!';
          retroAudio.playDeath();
        }
        break;
      }
    }
  }

  return { playerKilled, killReason, trapTriggered: triggeredTrapId, soulsCollected, checkpoint };
}

export function updatePlatformMotion(traps: TrapInstance[], blocks: TileBlock[], dt: number): void {
  for (const trap of traps) {
    if (trap.type !== 'moving_platform' && trap.type !== 'soul_bridge') continue;
    const block = blocks.find((candidate) => candidate.id === trap.id);
    if (!block) continue;

    const previousX = block.x;
    const previousY = block.y;
    trap.state = (trap.state ?? 0) + dt;

    if (trap.type === 'moving_platform') {
      const rangeX = (trap.targetX ?? trap.initialX + 120) - trap.initialX;
      const rangeY = (trap.targetY ?? trap.initialY) - trap.initialY;
      const phase = trap.state * (trap.speed ?? 1.4);
      trap.x = trap.initialX + (Math.sin(phase) + 1) * 0.5 * rangeX;
      trap.y = trap.initialY + (Math.sin(phase) + 1) * 0.5 * rangeY;
      block.x = trap.x;
      block.y = trap.y;
      block.vx = dt > 0 ? (block.x - previousX) / dt : 0;
      block.vy = dt > 0 ? (block.y - previousY) / dt : 0;
    } else {
      trap.triggered = trap.state % 3 > 2.25;
    }
  }
}

export function resetTraps(traps: TrapInstance[], blocks: TileBlock[] = []) {
  for (const trap of traps) {
    trap.x = trap.initialX;
    trap.y = trap.initialY;
    trap.triggered = false;
    trap.state = 0; // reset countdown / collapse timer
    if (trap.type === 'trolling_pumpkin') {
      trap.customData = { ...trap.customData, bounced: false, projectileActive: false };
    }
    if (trap.type === 'fake_door' && trap.customData?.variant === 'slide') {
      trap.x = trap.initialX;
    }
    if (trap.type === 'moving_platform') {
      const block = blocks.find((candidate) => candidate.id === trap.id);
      if (block) {
        block.x = trap.initialX;
        block.y = trap.initialY;
        block.vx = 0;
        block.vy = 0;
      }
    }
    // Don't un-reveal invisible blocks so players remember what tricked them
    if (trap.type !== 'invisible_block') {
      trap.revealed = false;
    }
  }
}
