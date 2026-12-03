import { Rect, PlayerState, TileBlock } from '../types/game';

export const GRAVITY = 1100; // pixels / s^2
export const JUMP_FORCE = -460; // initial jump velocity
export const MOVE_SPEED = 210; // max horizontal speed
export const ACCELERATION = 1400; // run acceleration
export const FRICTION = 1600; // ground deceleration
export const AIR_CONTROL = 950; // air acceleration
export const MAX_FALL_SPEED = 650;
export const COYOTE_TIME = 0.08; // seconds
export const JUMP_BUFFER_TIME = 0.12; // seconds
const MIN_JUMP_CUT_SPEED = 340;

export function checkAABB(r1: Rect, r2: Rect): boolean {
  return (
    r1.x < r2.x + r2.w &&
    r1.x + r1.w > r2.x &&
    r1.y < r2.y + r2.h &&
    r1.y + r1.h > r2.y
  );
}

export interface PlayerInput {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  down?: boolean;
}

export function updatePlayerPhysics(
  player: PlayerState,
  input: PlayerInput,
  blocks: TileBlock[],
  dt: number
): { bonkedBlock?: TileBlock; landed: boolean } {
  if (!player.alive) {
    return { landed: false };
  }

  // Cap dt to prevent wild jumps on lag spikes
  const clampedDt = Math.min(dt, 0.04);

  const movingSupport = player.grounded
    ? blocks.find((block) =>
        block.type === 'moving_platform' &&
        player.x + player.width > block.x &&
        player.x < block.x + block.w &&
        Math.abs(player.y + player.height - block.y) < 3
      )
    : undefined;
  if (movingSupport) {
    player.x += (movingSupport.vx ?? 0) * clampedDt;
    player.y += (movingSupport.vy ?? 0) * clampedDt;
  }

  // Handle reversed controls if active
  let moveLeft = input.left;
  let moveRight = input.right;
  if (player.reversedControls) {
    moveLeft = input.right;
    moveRight = input.left;
  }

  // Handle jump buffer
  if (input.jumpJustPressed) {
    player.jumpBuffered = true;
    player.jumpBufferTimer = JUMP_BUFFER_TIME;
  } else if (player.jumpBuffered) {
    player.jumpBufferTimer -= clampedDt;
    if (player.jumpBufferTimer <= 0) {
      player.jumpBuffered = false;
    }
  }

  // Update coyote timer
  if (player.grounded) {
    player.coyoteTimer = COYOTE_TIME;
  } else {
    player.coyoteTimer -= clampedDt;
  }

  // Horizontal Movement & Acceleration
  let targetVx = 0;
  if (moveLeft && !moveRight) {
    targetVx = -MOVE_SPEED;
    player.facing = -1;
  } else if (moveRight && !moveLeft) {
    targetVx = MOVE_SPEED;
    player.facing = 1;
  }

  const accel = player.grounded ? ACCELERATION : AIR_CONTROL;
  const fric = FRICTION;

  if (targetVx !== 0) {
    // Accelerate toward target
    if (player.vx < targetVx) {
      player.vx = Math.min(targetVx, player.vx + accel * clampedDt);
    } else if (player.vx > targetVx) {
      player.vx = Math.max(targetVx, player.vx - accel * clampedDt);
    }
  } else {
    // Apply friction to stop
    if (player.vx > 0) {
      player.vx = Math.max(0, player.vx - fric * clampedDt);
    } else if (player.vx < 0) {
      player.vx = Math.min(0, player.vx + fric * clampedDt);
    }
  }

  // Vertical Movement & Gravity
  const gravDir = player.gravityFlipped ? -1 : 1;
  player.vy += gravDir * GRAVITY * clampedDt;

  // Clamp fall speed
  if (player.gravityFlipped) {
    if (player.vy < -MAX_FALL_SPEED) player.vy = -MAX_FALL_SPEED;
  } else {
    if (player.vy > MAX_FALL_SPEED) player.vy = MAX_FALL_SPEED;
  }

  // Check Jump Execution (Coyote time OR Grounded) + Jump Buffered
  let didJump = false;
  const canJump = player.grounded || player.coyoteTimer > 0;
  if (canJump && player.jumpBuffered) {
    player.vy = gravDir * JUMP_FORCE;
    player.grounded = false;
    player.coyoteTimer = 0;
    player.jumpBuffered = false;
    didJump = true;
    player.squashStretch = { sx: 0.75, sy: 1.35 }; // vertical stretch on jump
  }

  // Variable Jump Height: release early cuts jump
  if (input.jumpJustReleased) {
    if (player.gravityFlipped) {
      if (player.vy > 0) {
        player.vy = Math.max(MIN_JUMP_CUT_SPEED, player.vy * 0.45);
      }
    } else {
      if (player.vy < 0) {
        player.vy = Math.min(-MIN_JUMP_CUT_SPEED, player.vy * 0.45);
      }
    }
  }

  // Sub-step movement & collision resolution (X then Y)
  const playerRect: Rect = { x: player.x, y: player.y, w: player.width, h: player.height };

  // --- Horizontal Step ---
  player.x += player.vx * clampedDt;
  playerRect.x = player.x;

  for (const block of blocks) {
    if (checkAABB(playerRect, block)) {
      if (player.vx > 0) {
        // Moving right, hit left edge of block
        player.x = block.x - player.width;
        player.vx = 0;
      } else if (player.vx < 0) {
        // Moving left, hit right edge of block
        player.x = block.x + block.w;
        player.vx = 0;
      }
      playerRect.x = player.x;
    }
  }

  // --- Vertical Step ---
  player.y += player.vy * clampedDt;
  playerRect.y = player.y;

  const wasGrounded = player.grounded;
  player.grounded = false;
  let bonkedBlock: TileBlock | undefined;
  let landed = false;

  for (const block of blocks) {
    if (checkAABB(playerRect, block)) {
      if (!player.gravityFlipped) {
        // Standard gravity
        if (player.vy > 0) {
          // Falling down onto ground
          player.y = block.y - player.height;
          player.vy = 0;
          player.grounded = true;
          if (!wasGrounded) {
            landed = true;
            player.squashStretch = { sx: 1.3, sy: 0.75 }; // squash on land
          }
        } else if (player.vy < 0) {
          // Jumping up, hit ceiling / invisible block
          player.y = block.y + block.h;
          player.vy = 0;
          bonkedBlock = block;
        }
      } else {
        // Inverted gravity
        if (player.vy < 0) {
          // Falling UP onto ceiling
          player.y = block.y + block.h;
          player.vy = 0;
          player.grounded = true;
          if (!wasGrounded) {
            landed = true;
            player.squashStretch = { sx: 1.3, sy: 0.75 };
          }
        } else if (player.vy > 0) {
          // Falling down into ground (now ceiling)
          player.y = block.y - player.height;
          player.vy = 0;
          bonkedBlock = block;
        }
      }
      playerRect.y = player.y;
    }
  }

  // Return squash-stretch to 1 smoothly
  player.squashStretch.sx += (1 - player.squashStretch.sx) * 14 * clampedDt;
  player.squashStretch.sy += (1 - player.squashStretch.sy) * 14 * clampedDt;

  // Running animation frame update
  if (Math.abs(player.vx) > 10 && player.grounded) {
    player.animTimer += clampedDt * 14;
    player.animFrame = Math.floor(player.animTimer) % 8;
  } else {
    player.animFrame = 0;
    player.animTimer = 0;
  }

  // Reversed controls timer decay
  if (player.reversedControls) {
    player.reversedControlsTimer -= clampedDt;
    if (player.reversedControlsTimer <= 0) {
      player.reversedControls = false;
    }
  }

  return { bonkedBlock, landed };
}
