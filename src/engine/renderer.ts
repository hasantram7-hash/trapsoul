import {
  LevelData,
  PlayerState,
  TrapInstance,
  TileBlock,
  ColorBlindMode,
  GhostFrame,
} from '../types/game';
import { DEFAULT_CHARACTER_CONFIG, type CharacterConfig } from '../characterConfig';
import { ITEMS_BY_ID } from '../items';
import { HATS_LIST, SKINS_LIST } from '../storage/gameStorage';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

type CharacterPose = 'idle' | 'run' | 'jump' | 'land' | 'death';

interface CharacterSpriteSet {
  idle: HTMLCanvasElement[];
  run: HTMLCanvasElement[];
  jump: HTMLCanvasElement[];
  land: HTMLCanvasElement[];
  death: HTMLCanvasElement[];
}

export class GameRenderer {
  private particles: Particle[] = [];
  private embers: { x: number; y: number; speed: number; size: number }[] = [];
  private characterSprites = new Map<string, CharacterSpriteSet>();
  public screenShakeTime = 0;
  public screenShakeMagnitude = 0;

  constructor() {
    // Pre-populate ambient floating embers across wide horizontal level
    for (let i = 0; i < 60; i++) {
      this.embers.push({
        x: Math.random() * 2600,
        y: Math.random() * 480,
        speed: 15 + Math.random() * 25,
        size: 1.5 + Math.random() * 2.5,
      });
    }
  }

  public addDeathExplosion(x: number, y: number, color: string = '#FFF1C9') {
    this.screenShakeTime = 0.28;
    this.screenShakeMagnitude = 12;

    // Burst of 32 radiant soul particles
    for (let i = 0; i < 32; i++) {
      const angle = (Math.PI * 2 * i) / 32 + (Math.random() - 0.5) * 0.4;
      const speed = 90 + Math.random() * 240;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        color: i % 3 === 0 ? '#E9D5FF' : i % 2 === 0 ? '#A855F7' : color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  public addDustPuff(x: number, y: number) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y,
        vx: (Math.random() - 0.5) * 60,
        vy: -20 - Math.random() * 35,
        life: 0.25 + Math.random() * 0.2,
        maxLife: 0.45,
        color: '#F2A65A',
        size: 2.5 + Math.random() * 2.5,
      });
    }
  }

  public addSoulAbsorb(x: number, y: number): void {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14;
      const speed = 26 + Math.random() * 48;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 28,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        color: i % 2 === 0 ? '#E9D5FF' : '#A855F7',
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  public update(dt: number) {
    // Screen shake decay
    if (this.screenShakeTime > 0) {
      this.screenShakeTime -= dt;
      if (this.screenShakeTime <= 0) {
        this.screenShakeMagnitude = 0;
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt; // gravity
    }

    // Update ambient embers
    for (const em of this.embers) {
      em.y -= em.speed * dt;
      em.x += Math.sin(em.y * 0.05) * 0.5;
      if (em.y < 0) {
        em.y = 480;
        em.x = Math.random() * 2600;
      }
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    level: LevelData,
    player: PlayerState,
    camera: { x: number; y: number },
    player2?: PlayerState,
    ghostFrame?: GhostFrame,
    highlightTraps: boolean = false,
    colorBlind: ColorBlindMode = 'normal',
    timeSec: number = 0,
    spawnAge: number = 0,
    characterConfig: CharacterConfig = DEFAULT_CHARACTER_CONFIG
  ) {
    const VIEW_W = 800;
    const VIEW_H = 480;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Apply color blind filter if active
    if (colorBlind === 'high_contrast') {
      ctx.filter = 'contrast(140%) brightness(105%)';
    }

    // 1. Render Background & Parallax with camera tracking
    this.renderBackground(ctx, level, camera, timeSec, VIEW_W, VIEW_H);

    // Apply Screen Shake
    if (this.screenShakeTime > 0) {
      const ox = (Math.random() - 0.5) * this.screenShakeMagnitude;
      const oy = (Math.random() - 0.5) * this.screenShakeMagnitude;
      ctx.translate(ox, oy);
    }

    // World Camera Translation: World coordinates -> Viewport coordinates
    ctx.save();
    ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));

    // 2. Render Platforms with Retro Palette (#C8663A with #F2A65A top edge)
    this.renderBlocks(ctx, level.blocks, timeSec, level.traps);

    // 3. Render Gravestone Exit Door (#FFD84D glowing yellow with pulse)
    this.renderDoor(ctx, level.exitDoor.x, level.exitDoor.y, timeSec);

    // 4. Render Spikes and Traps (#FF4D4D bright red with white highlight)
    this.renderTraps(ctx, level.traps, highlightTraps, timeSec);

    // 5. Render Speedrun Ghost Replay
    if (ghostFrame && ghostFrame.alive) {
      this.renderGhost(ctx, ghostFrame);
    }

    // 6. Render Player 2 (Co-op Azure)
    if (player2 && player2.alive) {
      this.renderPlayer(ctx, player2, true, spawnAge, timeSec, {
        ...DEFAULT_CHARACTER_CONFIG,
        skin: player2.skinId,
        hat: player2.hatId,
      });
    }

    // 7. Render Player 1 (Pure white #FFFFFF, 2px black outline, cyan #00E5FF rim glow, YOU tag)
    if (player.alive) {
      this.renderPlayer(ctx, player, false, spawnAge, timeSec, characterConfig);
    }

    // 8. Render Active Particles
    this.renderParticles(ctx);

    ctx.restore(); // Undo camera translation
    ctx.restore(); // Undo global save
  }

  public renderCharacterPreview(ctx: CanvasRenderingContext2D, config: CharacterConfig, timeSec: number): void {
    const sprites = this.getCharacterSprites(config);
    const safeTime = Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0;
    const frame = Math.floor(safeTime * 8) % sprites.idle.length;
    const sprite = sprites.idle[frame] ?? sprites.idle[0];
    if (!sprite) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2 + 34);
    ctx.scale(Math.sin(safeTime * 0.8) < 0 ? -3.2 : 3.2, 3.2);
    ctx.drawImage(sprite, -24, -64, 48, 64);
    ctx.restore();
  }

  private renderPlayer(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    isPlayer2: boolean,
    spawnAge: number,
    timeSec: number,
    config: CharacterConfig
  ): void {
    if (
      !Number.isFinite(player.x) ||
      !Number.isFinite(player.y) ||
      !Number.isFinite(player.width) ||
      !Number.isFinite(player.height) ||
      player.width <= 0 ||
      player.height <= 0
    ) {
      return;
    }

    const sprites = this.getCharacterSprites(config);

    // Determine pose including death
    let pose: CharacterPose;
    if (!player.alive) {
      pose = 'death';
    } else if (!player.grounded) {
      pose = 'jump';
    } else if (player.squashStretch.sy < 0.9) {
      pose = 'land';
    } else if (Math.abs(player.vx) > 10) {
      pose = 'run';
    } else {
      pose = 'idle';
    }

    const frames = sprites[pose];
    const animationFrame = Number.isFinite(player.animFrame) ? Math.floor(player.animFrame) : 0;
    let frame: number;

    if (pose === 'run') {
      frame = ((animationFrame % frames.length) + frames.length) % frames.length;
    } else if (pose === 'jump') {
      frame = player.vy < -250 ? 0 : player.vy < 0 ? 1 : player.vy < 220 ? 2 : 3;
    } else if (pose === 'land') {
      frame = player.squashStretch.sy < 0.8 ? 2 : player.squashStretch.sy < 0.86 ? 1 : 0;
    } else if (pose === 'death') {
      frame = Math.min(
        Math.floor((Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0) * 8) % frames.length,
        frames.length - 1
      );
    } else {
      frame = Math.floor((Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0) * 8) % frames.length;
    }

    const sprite = frames[frame] ?? frames[0];
    if (!sprite) return;

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(player.x + player.width / 2, player.y + player.height);
    ctx.scale(
      player.facing * player.squashStretch.sx,
      (player.gravityFlipped ? -1 : 1) * player.squashStretch.sy
    );
    ctx.drawImage(sprite, -19, -51, 38, 51);
    ctx.restore();

    // Landing dust particles (rendered separately from sprite)
    if (pose === 'land' && frame === 0) {
      // The dust is handled by addDustPuff in App.tsx
    }

    if (!isPlayer2 && spawnAge < 3 && player.alive) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.translate(player.x + player.width / 2, player.y - 14 + Math.sin(timeSec * 8) * 3);
      ctx.fillStyle = '#00E5FF';
      ctx.shadowColor = '#00E5FF';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  private getCharacterSprites(config: CharacterConfig): CharacterSpriteSet {
    const key = JSON.stringify(config);
    const cached = this.characterSprites.get(key);
    if (cached) return cached;

    const createFrames = (pose: CharacterPose, count: number): HTMLCanvasElement[] =>
      Array.from({ length: count }, (_, frame) => this.createCharacterSprite(config, pose, frame));
    const sprites: CharacterSpriteSet = {
      idle: createFrames('idle', 8),
      run: createFrames('run', 8),
      jump: createFrames('jump', 4),
      land: createFrames('land', 3),
      death: createFrames('death', 6),
    };

    if (this.characterSprites.size >= 24) {
      const oldestKey = this.characterSprites.keys().next().value;
      if (oldestKey) this.characterSprites.delete(oldestKey);
    }
    this.characterSprites.set(key, sprites);
    return sprites;
  }

  private createCharacterSprite(
    config: CharacterConfig,
    pose: CharacterPose,
    frame: number
  ): HTMLCanvasElement {
    if (config.skin === 'cursed_wraith') {
      return this.createWraithSprite(config, pose, frame);
    }

    const sprite = document.createElement('canvas');
    sprite.width = 48;
    sprite.height = 64;
    const ctx = sprite.getContext('2d');
    if (!ctx) return sprite;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 48, 64);

    const outfit = ITEMS_BY_ID.get(config.outfit);
    const skinToneItem = ITEMS_BY_ID.get(config.skinTone);
    const skinTone = skinToneItem?.color ?? '#F0BE9D';
    const skinItem = ITEMS_BY_ID.get(config.skin);
    const isHumanSkin = config.skin === 'silhouette_default';
    const bodyColor = isHumanSkin ? skinTone : (skinItem?.color ?? '#F0BE9D');
    const accent = outfit?.accent ?? skinItem?.accent ?? '#00E5FF';
    const outfitColor = outfit?.color ?? '#E8F0EF';
    const hairItem = ITEMS_BY_ID.get(config.hairColor);
    const auraItem = ITEMS_BY_ID.get(config.aura);
    const rainbow = ['#F87171', '#FBBF24', '#34D399', '#60A5FA'];
    const hairColor = hairItem?.color === 'rainbow'
      ? rainbow[frame % rainbow.length]
      : hairItem?.color ?? '#17151A';

    const cycle = Math.sin((frame / 8) * Math.PI * 2);
    const breathing = pose === 'idle' ? Math.round((cycle + 1) * 0.75) : 0;
    const run = pose === 'run';
    const runCycle = Math.sin((frame / 8) * Math.PI * 2);
    const leftLeg = run ? Math.round(runCycle * 4) : pose === 'jump' ? -4 : 0;
    const rightLeg = run ? -Math.round(runCycle * 4) : pose === 'jump' ? 4 : 0;
    const leftArmAngle = pose === 'jump'
      ? 2.45
      : run
        ? 0.2 + runCycle * 0.9
        : pose === 'land'
          ? 0.75
          : pose === 'death'
            ? 1.2
            : 0.18 + cycle * 0.14;
    const rightArmAngle = pose === 'jump'
      ? -2.45
      : run
        ? -0.2 - runCycle * 0.9
        : pose === 'land'
          ? -0.75
          : pose === 'death'
            ? -1.2
            : -0.18 - cycle * 0.14;
    const crouch = pose === 'land' ? frame * 1.25 : 0;
    const bodyLean = pose === 'run'
      ? -0.035 - runCycle * 0.025
      : pose === 'jump'
        ? -0.045
        : pose === 'idle'
          ? cycle * 0.018
          : 0;
    const headTilt = pose === 'run'
      ? runCycle * 0.045
      : pose === 'idle'
        ? cycle * 0.07
        : pose === 'jump'
          ? -0.06
          : 0;
    const deathLean = pose === 'death' ? frame * 5 : 0;

    ctx.save();
    ctx.translate(24 + deathLean, 58 - crouch);
    if (pose === 'death') ctx.rotate((frame - 2) * 0.18);

    // Flat pixel shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(-13, 4, 26, 3);

    ctx.save();
    ctx.translate(0, 35);
    ctx.rotate(bodyLean);
    ctx.translate(0, -35);

    const drawArm = (shoulderX: number, shoulderY: number, angle: number): void => {
      ctx.save();
      ctx.translate(shoulderX, shoulderY);
      ctx.rotate(angle);
      ctx.fillStyle = outfitColor;
      ctx.strokeStyle = '#171820';
      ctx.lineWidth = 1;
      ctx.fillRect(-3, 0, 6, 8);
      ctx.strokeRect(-3, 0, 6, 8);
      ctx.fillStyle = bodyColor;
      ctx.fillRect(-2, 7, 4, 8);
      ctx.strokeRect(-2, 7, 4, 8);
      ctx.fillRect(-3, 14, 6, 5);
      ctx.strokeRect(-3, 14, 6, 5);
      ctx.fillStyle = '#FFF4E8';
      ctx.fillRect(-1, 15, 2, 1);
      ctx.restore();
    };

    // Back arm.
    drawArm(-7, 25 - breathing, leftArmAngle);

    // Legs.
    ctx.fillStyle = '#273142';
    ctx.fillRect(-8 + leftLeg, 43 - crouch, 7, 12);
    ctx.fillRect(1 + rightLeg, 43 - crouch, 7, 12);
    ctx.fillStyle = ITEMS_BY_ID.get(config.shoes)?.color ?? '#A8C7D4';
    ctx.fillRect(-10 + leftLeg, 53 - crouch, 9, 5);
    ctx.fillRect(1 + rightLeg, 53 - crouch, 9, 5);

    // Torso/outfit.
    ctx.fillStyle = outfitColor;
    ctx.strokeStyle = '#171820';
    ctx.fillRect(-9, 23 - breathing - crouch, 18, 23);
    ctx.strokeRect(-9, 23 - breathing - crouch, 18, 23);
    ctx.fillStyle = accent;
    ctx.fillRect(-8, 37 - breathing - crouch, 16, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-6, 25 - breathing - crouch, 3, 2);

    // Front arm.
    drawArm(7, 25 - breathing, rightArmAngle);

    // Neck and face.
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-4, 18 - breathing, 8, 7);
    ctx.save();
    ctx.translate(0, 14 - breathing);
    ctx.rotate(headTilt);
    ctx.translate(0, -(14 - breathing));
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-8, 7 - breathing, 16, 14);
    ctx.strokeStyle = '#171820';
    ctx.strokeRect(-8, 7 - breathing, 16, 14);

    // Hair.
    ctx.fillStyle = hairColor;
    if (config.hair === 'hair_bald') {
      ctx.fillRect(-7, 6 - breathing, 14, 3);
    } else if (config.hair === 'hair_afro' || config.hair === 'hair_curly_bob') {
      ctx.fillRect(-10, 4 - breathing, 20, 8);
      ctx.fillRect(-8, 1 - breathing, 16, 5);
    } else if (config.hair === 'hair_mohawk') {
      ctx.fillRect(-3, -3 - breathing, 6, 10);
    } else if (config.hair === 'hair_spiky') {
      ctx.fillRect(-9, 3 - breathing, 18, 5);
      ctx.fillRect(-8, 0 - breathing, 3, 5);
      ctx.fillRect(-2, -2 - breathing, 4, 7);
      ctx.fillRect(5, 0 - breathing, 4, 5);
    } else {
      ctx.fillRect(-9, 5 - breathing, 18, 5);
      if (config.hair === 'hair_long' || config.hair === 'hair_ponytail' || config.hair === 'hair_twin_tails') {
        ctx.fillRect(-10, 8 - breathing, 4, 12);
        ctx.fillRect(6, 8 - breathing, 4, 12);
      }
    }

    // Eyes and face expression.
    ctx.fillStyle = config.face === 'face_dead_eyes' ? '#FF4D4D' : '#FFE600';
    ctx.shadowColor = '#FFE600';
    ctx.shadowBlur = 3;
    if (config.face === 'face_sleepy') {
      ctx.fillRect(-5, 12 - breathing, 4, 1);
      ctx.fillRect(3, 12 - breathing, 4, 1);
    } else if (config.face === 'face_shades' || config.accessory === 'accessory_sunglasses') {
      ctx.fillStyle = '#101725';
      ctx.fillRect(-7, 11 - breathing, 6, 4);
      ctx.fillRect(2, 11 - breathing, 6, 4);
    } else if (config.face === 'face_dead_eyes') {
      ctx.fillStyle = '#171820';
      ctx.fillRect(-6, 10 - breathing, 5, 5);
      ctx.fillRect(2, 10 - breathing, 5, 5);
      ctx.fillStyle = '#FF4D4D';
      ctx.fillRect(-5, 12 - breathing, 3, 1);
      ctx.fillRect(3, 12 - breathing, 3, 1);
    } else if (config.face === 'face_wink') {
      ctx.fillRect(-5, 11 - breathing, 4, 4);
      ctx.fillStyle = '#171820';
      ctx.fillRect(2, 13 - breathing, 4, 1);
    } else {
      ctx.fillRect(-5, 11 - breathing, 4, 4);
      ctx.fillRect(3, 11 - breathing, 4, 4);
      ctx.fillStyle = '#171820';
      ctx.fillRect(-4, 12 - breathing, 2, 2);
      ctx.fillRect(4, 12 - breathing, 2, 2);
    }
    ctx.shadowBlur = 0;

    // Hat/mask.
    if (config.hat === 'hat_crown') {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-8, 2 - breathing, 16, 4);
      ctx.fillRect(-7, -2 - breathing, 3, 5);
      ctx.fillRect(1, -4 - breathing, 3, 7);
      ctx.fillRect(6, -2 - breathing, 3, 5);
    } else if (config.hat === 'hat_halo') {
      ctx.fillStyle = '#67E8F9';
      ctx.fillRect(-9, 1 - breathing, 18, 2);
    } else if (config.hat === 'hat_horns') {
      ctx.fillStyle = '#B83232';
      ctx.fillRect(-10, 3 - breathing, 4, 5);
      ctx.fillRect(6, 3 - breathing, 4, 5);
    } else if (config.hat === 'hat_tophat') {
      ctx.fillStyle = '#24212A';
      ctx.fillRect(-8, 3 - breathing, 16, 4);
      ctx.fillRect(-5, -5 - breathing, 10, 9);
    } else if (config.hat === 'hat_cap' || config.hat === 'hat_beanie') {
      ctx.fillStyle = ITEMS_BY_ID.get(config.hat)?.color ?? '#316EB5';
      ctx.fillRect(-9, 4 - breathing, 18, 5);
    } else if (config.hat === 'hat_headphones') {
      ctx.fillStyle = '#8B5CF6';
      ctx.fillRect(-10, 7 - breathing, 3, 8);
      ctx.fillRect(7, 7 - breathing, 3, 8);
    } else if (config.hat === 'hat_visor') {
      ctx.fillStyle = '#24E2E7';
      ctx.fillRect(-8, 10 - breathing, 16, 3);
    } else if (['hat_hockey_mask', 'hat_kitsune', 'hat_troll', 'hat_oni'].includes(config.hat)) {
      ctx.fillStyle = config.hat === 'hat_oni' ? '#D63B4A' : '#EEEADF';
      ctx.fillRect(-8, 8 - breathing, 16, 11);
      ctx.fillStyle = '#171820';
      ctx.fillRect(-5, 11 - breathing, 3, 2);
      ctx.fillRect(3, 11 - breathing, 3, 2);
    }

    ctx.restore();

    // Aura and accessories add a small 2D effect without obscuring the hitbox.
    if (config.aura !== 'aura_none') {
      ctx.strokeStyle = auraItem?.color === 'rainbow'
        ? rainbow[frame % rainbow.length]
        : auraItem?.color ?? accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(-12, 3 - breathing - crouch, 24, 50);
    }
    if (config.accessory === 'accessory_scarf' || config.accessory === 'accessory_cape') {
      ctx.fillStyle = config.accessory === 'accessory_scarf' ? '#E34D59' : '#5B2C82';
      ctx.fillRect(-11, 24 - breathing, 5, 17);
    } else if (config.accessory === 'accessory_wings' || config.accessory === 'accessory_angel_wings' || config.accessory === 'accessory_demon_wings') {
      ctx.fillStyle = config.accessory === 'accessory_demon_wings' ? '#8F2838' : '#F5F8FF';
      ctx.fillRect(-16, 25, 5, 14);
      ctx.fillRect(11, 25, 5, 14);
    } else if (config.accessory === 'accessory_backpack') {
      ctx.fillStyle = '#8B683E';
      ctx.fillRect(-12, 26, 4, 16);
    } else if (config.accessory === 'accessory_katana') {
      ctx.fillStyle = '#C9D3DC';
      ctx.fillRect(-13, 20, 2, 18);
    }

    ctx.restore();
    ctx.restore();
    return sprite;
  }

  private createWraithSprite(
    config: CharacterConfig,
    pose: CharacterPose,
    frame: number
  ): HTMLCanvasElement {
    const sprite = document.createElement('canvas');
    sprite.width = 48;
    sprite.height = 64;
    const ctx = sprite.getContext('2d');
    if (!ctx) return sprite;

    ctx.imageSmoothingEnabled = false;
    const cycle = Math.sin((frame / 8) * Math.PI * 2);
    const bob = pose === 'idle' ? Math.round(cycle * 1.5) : 0;
    const runCycle = Math.sin((frame / 8) * Math.PI * 2);
    const lean = pose === 'run' ? -runCycle * 0.045 : pose === 'jump' ? -0.07 : 0;
    const squash = pose === 'jump' ? (frame < 2 ? 0.94 : 1.04) : pose === 'land' ? 0.88 : 1;
    const skin = ITEMS_BY_ID.get(config.skin);
    const robeColor = skin?.color ?? '#4C1D95';
    const glowColor = skin?.accent ?? '#A855F7';
    const robeShade = '#21133E';
    const robeDeep = '#100B20';

    ctx.clearRect(0, 0, sprite.width, sprite.height);
    ctx.save();
    ctx.translate(24, 58 + bob);
    ctx.rotate(lean);
    ctx.scale(1 / squash, squash);

    ctx.fillStyle = 'rgba(5, 3, 14, 0.65)';
    ctx.fillRect(-12, 3, 24, 3);

    const trail = pose === 'run' ? Math.round(runCycle * 3) : pose === 'jump' ? 3 : 0;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10;

    ctx.fillStyle = robeDeep;
    ctx.beginPath();
    ctx.moveTo(-9, -35);
    ctx.lineTo(-14, -29);
    ctx.lineTo(-12, -20);
    ctx.lineTo(-15, -8 + trail);
    ctx.lineTo(-12, -3);
    ctx.lineTo(-7, -7);
    ctx.lineTo(-2, -3);
    ctx.lineTo(3, -7);
    ctx.lineTo(9, -3);
    ctx.lineTo(14, -9 - trail);
    ctx.lineTo(12, -23);
    ctx.lineTo(10, -33);
    ctx.closePath();
    ctx.fill();

    const robeGradient = ctx.createLinearGradient(-12, -42, 12, 0);
    robeGradient.addColorStop(0, '#7C3AED');
    robeGradient.addColorStop(0.42, robeColor);
    robeGradient.addColorStop(1, robeShade);
    ctx.fillStyle = robeGradient;
    ctx.beginPath();
    ctx.moveTo(-10, -39);
    ctx.lineTo(-7, -43);
    ctx.lineTo(7, -43);
    ctx.lineTo(11, -38);
    ctx.lineTo(10, -29);
    ctx.lineTo(13, -17);
    ctx.lineTo(15, -8 + trail);
    ctx.lineTo(10, -4);
    ctx.lineTo(5, -8);
    ctx.lineTo(0, -4);
    ctx.lineTo(-5, -8);
    ctx.lineTo(-10, -4);
    ctx.lineTo(-15, -8 - trail);
    ctx.lineTo(-13, -19);
    ctx.lineTo(-10, -29);
    ctx.closePath();
    ctx.fill();

    // The asymmetric lower hem gives the cloak a trailing, tattered silhouette.
    ctx.fillStyle = robeShade;
    ctx.fillRect(-12, -12 + trail, 4, 5);
    ctx.fillRect(-2, -10 + trail, 4, 4);
    ctx.fillRect(8, -13 - trail, 4, 6);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = glowColor;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, -9 - trail);
    ctx.lineTo(-12, -20);
    ctx.lineTo(-10, -30);
    ctx.moveTo(10, -30);
    ctx.lineTo(13, -18);
    ctx.lineTo(15, -9 + trail);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Deep hood opening and a pair of bright, readable spirit eyes.
    ctx.fillStyle = '#100A1D';
    ctx.beginPath();
    ctx.moveTo(-9, -38);
    ctx.lineTo(-5, -43);
    ctx.lineTo(5, -43);
    ctx.lineTo(9, -38);
    ctx.lineTo(7, -29);
    ctx.lineTo(0, -25);
    ctx.lineTo(-7, -29);
    ctx.closePath();
    ctx.fill();

    const eyeY = pose === 'run' ? -34 + Math.round(runCycle) : -34;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 7;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-5, eyeY, 3, 3);
    ctx.fillRect(3, eyeY, 3, 3);
    ctx.shadowBlur = 0;

    if (config.hat === 'hat_crown') {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-8, -45, 16, 3);
      ctx.fillRect(-7, -49, 3, 5);
      ctx.fillRect(-1, -51, 3, 7);
      ctx.fillRect(5, -49, 3, 5);
    } else if (config.hat === 'hat_horns') {
      ctx.fillStyle = '#F87171';
      ctx.fillRect(-10, -43, 3, 7);
      ctx.fillRect(7, -43, 3, 7);
    } else if (config.hat === 'hat_halo') {
      ctx.strokeStyle = '#C4B5FD';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -48, 10, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (config.hat === 'hat_tophat') {
      ctx.fillStyle = '#17131F';
      ctx.fillRect(-9, -46, 18, 3);
      ctx.fillRect(-6, -55, 12, 10);
    } else if (config.hat === 'hat_cap' || config.hat === 'hat_beanie') {
      ctx.fillStyle = ITEMS_BY_ID.get(config.hat)?.color ?? '#316EB5';
      ctx.fillRect(-10, -44, 20, 4);
      ctx.fillRect(-7, -48, 14, 5);
    } else if (config.hat === 'hat_headphones') {
      ctx.fillStyle = '#67E8F9';
      ctx.fillRect(-13, -39, 3, 12);
      ctx.fillRect(10, -39, 3, 12);
      ctx.fillRect(-9, -46, 18, 2);
    }

    if (config.accessory === 'accessory_wings' ||
      config.accessory === 'accessory_angel_wings' ||
      config.accessory === 'accessory_demon_wings') {
      ctx.fillStyle = config.accessory === 'accessory_demon_wings' ? '#9F1239' : '#E9D5FF';
      ctx.fillRect(-20, -27, 6, 12);
      ctx.fillRect(14, -27, 6, 12);
      ctx.fillRect(-18, -32, 4, 6);
      ctx.fillRect(14, -32, 4, 6);
    } else if (config.accessory === 'accessory_cape' || config.accessory === 'accessory_scarf') {
      ctx.fillStyle = config.accessory === 'accessory_cape' ? '#6D28D9' : '#F97316';
      ctx.fillRect(-12, -31, 24, 4);
      ctx.fillRect(-14, -27, 5, 11);
    } else if (config.accessory === 'accessory_backpack') {
      ctx.fillStyle = '#7C5B42';
      ctx.fillRect(-16, -27, 5, 15);
    } else if (config.accessory === 'accessory_sunglasses') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(-7, eyeY - 1, 14, 5);
    }

    ctx.restore();
    return sprite;
  }

  private renderBackground(
    ctx: CanvasRenderingContext2D,
    level: LevelData,
    camera: { x: number; y: number },
    time: number,
    vw: number,
    vh: number
  ) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, vh);
    bgGrad.addColorStop(0, '#0F0A1F');
    bgGrad.addColorStop(0.58, '#17102A');
    bgGrad.addColorStop(1, '#1E1035');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, vw, vh);

    const brickOffset = (camera.x * 0.18) % 64;
    for (let row = 28; row < vh; row += 32) {
      const stagger = Math.floor(row / 32) % 2 === 0 ? 0 : 32;
      for (let x = -64 - brickOffset + stagger; x < vw + 64; x += 64) {
        ctx.fillStyle = 'rgba(63, 54, 91, 0.22)';
        ctx.fillRect(x, row, 62, 1);
        ctx.fillRect(x, row + 1, 1, 30);
      }
    }

    const pillarOffset = (camera.x * 0.28) % 260;
    for (let x = 70 - pillarOffset; x < vw + 100; x += 260) {
      ctx.fillStyle = '#171126';
      ctx.fillRect(x, 58, 24, vh - 75);
      ctx.fillStyle = '#28203D';
      ctx.fillRect(x - 5, 58, 34, 6);
      ctx.fillRect(x - 3, 64, 3, vh - 88);
      ctx.fillStyle = 'rgba(10, 7, 20, 0.6)';
      ctx.fillRect(x + 8, 70, 5, vh - 96);
    }

    for (let x = 92 - pillarOffset; x < vw + 80; x += 260) {
      const flicker = 0.7 + Math.sin(time * 17 + x) * 0.12 + Math.sin(time * 29 + x) * 0.08;
      const glow = ctx.createRadialGradient(x, 148, 2, x, 148, 92);
      glow.addColorStop(0, `rgba(249,115,22,${0.17 * flicker})`);
      glow.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 92, 56, 184, 184);
      ctx.fillStyle = '#4B3551';
      ctx.fillRect(x - 3, 113, 6, 24);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(x - 3, 106, 6, 11);
      ctx.fillStyle = '#FDBA74';
      ctx.fillRect(x - 1, 103 + Math.sin(time * 13 + x) * 2, 2, 7);
    }

    // Ambient floating embers in viewport
    for (const em of this.embers) {
      const screenX = (em.x - camera.x * 0.8) % (vw + 100);
      const renderX = screenX < -20 ? screenX + vw + 100 : screenX;
      if (renderX >= -10 && renderX <= vw + 10) {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
        ctx.fillRect(Math.floor(renderX), Math.floor(em.y), em.size, em.size);
      }
    }
  }

  private renderBlocks(
    ctx: CanvasRenderingContext2D,
    blocks: TileBlock[],
    time: number,
    traps: TrapInstance[]
  ) {
    for (const b of blocks) {
      ctx.save();

      if (b.type === 'soul_bridge') {
        const bridgeTrap = traps.find((trap) => trap.id === b.id);
        if (bridgeTrap?.triggered) {
          ctx.restore();
          continue;
        }
        ctx.globalAlpha = 0.52 + (Math.sin(time * 3 + b.x) + 1) * 0.18;
        ctx.shadowColor = '#A855F7';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#6D28D9';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#D8B4FE';
        ctx.fillRect(b.x, b.y, b.w, 3);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
        continue;
      }

      const moving = b.type === 'moving_platform';
      ctx.fillStyle = moving ? '#302746' : '#1E1B2E';
      ctx.fillRect(b.x, b.y, b.w, b.h);

      ctx.fillStyle = '#3B3355';
      ctx.fillRect(b.x, b.y, b.w, 4);
      ctx.fillRect(b.x, b.y, 3, b.h);

      ctx.fillStyle = '#0D0A1A';
      ctx.fillRect(b.x, b.y + b.h - 4, b.w, 4);

      ctx.fillStyle = '#0D0A1A';
      for (let x = b.x + 32; x < b.x + b.w - 6; x += 40) {
        ctx.fillRect(x, b.y + 5, 2, Math.max(0, b.h - 10));
        if (b.h >= 24) {
          const rowOffset = Math.floor((x - b.x) / 40) % 2 === 0 ? 8 : 25;
          ctx.fillRect(x - 38, b.y + rowOffset, 38, 2);
        }
      }

      ctx.fillStyle = '#51476B';
      for (let x = b.x + 10; x < b.x + b.w - 8; x += 40) {
        ctx.fillRect(x, b.y + 7, 12, 2);
      }

      if (b.w > 120) {
        const runeX = b.x + Math.floor(b.w * 0.53);
        ctx.save();
        ctx.globalAlpha = 0.45 + Math.sin(time * 2 + b.x) * 0.12;
        ctx.shadowColor = '#A855F7';
        ctx.shadowBlur = 7;
        ctx.fillStyle = '#A855F7';
        ctx.fillRect(runeX, b.y + 10, 2, 9);
        ctx.fillRect(runeX - 3, b.y + 13, 8, 2);
        ctx.restore();
      }

      if (moving) {
        ctx.fillStyle = '#7C6A8F';
        for (const anchorX of [b.x + 8, b.x + b.w - 8]) {
          ctx.fillRect(anchorX, b.y - 36, 1, 36);
          ctx.fillRect(anchorX - 3, b.y - 38, 7, 2);
        }
      }

      ctx.restore();
    }
  }

  private renderDoor(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
    ctx.save();

    // Doors: Glowing yellow (#FFD84D), with pulse animation
    const pulse = Math.sin(time * 5) * 0.25 + 0.75;
    const glowRadius = 26 + pulse * 6;

    // Radiant outer yellow aura
    const auraGrad = ctx.createRadialGradient(x + 20, y + 22, 4, x + 20, y + 22, glowRadius);
    auraGrad.addColorStop(0, 'rgba(168, 85, 247, 0.78)');
    auraGrad.addColorStop(0.6, 'rgba(168, 85, 247, 0.24)');
    auraGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(x + 20, y + 22, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Stone gravestone arch frame
    ctx.fillStyle = '#211833';
    ctx.strokeStyle = '#A855F7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 20, y + 20, 20, Math.PI, 0);
    ctx.lineTo(x + 40, y + 44);
    ctx.lineTo(x, y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner doorway portal
    ctx.fillStyle = '#100A1D';
    ctx.beginPath();
    ctx.arc(x + 20, y + 20, 15, Math.PI, 0);
    ctx.lineTo(x + 35, y + 44);
    ctx.lineTo(x + 5, y + 44);
    ctx.closePath();
    ctx.fill();

    // Pulsing golden vortex core
    ctx.fillStyle = '#A855F7';
    ctx.beginPath();
    ctx.arc(x + 20, y + 22, 10 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling exit core
    ctx.fillStyle = '#F3E8FF';
    ctx.fillRect(x + 18, y + 20, 4, 4);

    // Stone base
    ctx.fillStyle = '#3B3355';
    ctx.fillRect(x - 4, y + 42, 48, 6);

    ctx.restore();
  }

  private renderTraps(
    ctx: CanvasRenderingContext2D,
    traps: TrapInstance[],
    highlightTraps: boolean,
    time: number
  ) {
    for (const trap of traps) {
      ctx.save();

      // If hint is active, draw neon yellow highlight
      if (highlightTraps) {
        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#FFE600';
        ctx.shadowBlur = 8;
        ctx.strokeRect(trap.x - 2, trap.y - 2, trap.w + 4, trap.h + 4);
        ctx.shadowBlur = 0;
      }

      switch (trap.type) {
        case 'spike': {
          // Spikes/traps: Bright red (#FF4D4D) with a white highlight (#FFFFFF)
          const count = Math.max(1, Math.floor(trap.w / 14));
          const stepW = trap.w / count;

          for (let i = 0; i < count; i++) {
            const sx = trap.x + i * stepW;
            const tipX = sx + stepW / 2;
            const tipY = trap.y;

            // Spike body: Bright red #FF4D4D
            ctx.fillStyle = '#FF4D4D';
            ctx.beginPath();
            ctx.moveTo(sx, trap.y + trap.h);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(sx + stepW, trap.y + trap.h);
            ctx.closePath();
            ctx.fill();

            // 1px black outline for crisp pixel clarity
            ctx.strokeStyle = '#600C0C';
            ctx.lineWidth = 1;
            ctx.stroke();

            // White highlight (#FFFFFF) on tip and left edge
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.moveTo(tipX - 1, tipY + 1);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(tipX + 1, tipY + 1);
            ctx.lineTo(tipX - 1, tipY + 8);
            ctx.closePath();
            ctx.fill();
          }
          break;
        }

        case 'rising_spike': {
          if (trap.triggered) {
            const count = Math.max(1, Math.floor(trap.w / 14));
            const stepW = trap.w / count;
            for (let i = 0; i < count; i++) {
              const sx = trap.x + i * stepW;
              const tipX = sx + stepW / 2;
              const tipY = trap.y;

              ctx.fillStyle = '#FF4D4D';
              ctx.beginPath();
              ctx.moveTo(sx, trap.initialY);
              ctx.lineTo(tipX, tipY);
              ctx.lineTo(sx + stepW, trap.initialY);
              ctx.closePath();
              ctx.fill();

              // White highlight
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(tipX - 1, tipY, 2, 6);
            }
          } else {
            // Disguised floor plate
            ctx.fillStyle = '#9C4A25';
            ctx.fillRect(trap.x, trap.y - 4, trap.w, 4);
          }
          break;
        }

        case 'falling_spike': {
          // Bright red stalactite with white highlight
          ctx.fillStyle = '#FF4D4D';
          ctx.beginPath();
          ctx.moveTo(trap.x, trap.y);
          ctx.lineTo(trap.x + trap.w, trap.y);
          ctx.lineTo(trap.x + trap.w / 2, trap.y + trap.h);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#600C0C';
          ctx.lineWidth = 1;
          ctx.stroke();

          // White highlight on tip
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(trap.x + trap.w / 2 - 1, trap.y + trap.h - 8, 2, 8);
          break;
        }

        case 'crumbling_floor': {
          let shakeX = 0;
          if (trap.triggered && trap.state !== undefined && trap.state > 0) {
            shakeX = (Math.random() - 0.5) * 6;
          }
          ctx.fillStyle = '#8A3B1B';
          ctx.fillRect(trap.x + shakeX, trap.y, trap.w, trap.h);

          // Top edge
          ctx.fillStyle = '#F2A65A';
          ctx.fillRect(trap.x + shakeX, trap.y, trap.w, 4);

          // Heavy visible crack lines
          ctx.fillStyle = '#1A0702';
          ctx.fillRect(trap.x + trap.w * 0.35 + shakeX, trap.y + 4, 2, trap.h - 6);
          ctx.fillRect(trap.x + trap.w * 0.65 + shakeX, trap.y + 2, 3, trap.h - 6);
          break;
        }

        case 'invisible_block': {
          if (trap.revealed || highlightTraps) {
            // Translucent glowing block with troll smirk
            ctx.fillStyle = 'rgba(255, 216, 77, 0.45)';
            ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
            ctx.strokeStyle = '#FFD84D';
            ctx.lineWidth = 2;
            ctx.strokeRect(trap.x, trap.y, trap.w, trap.h);

            // Troll smirk
            ctx.fillStyle = '#FFE600';
            ctx.fillRect(trap.x + 8, trap.y + 10, 4, 4);
            ctx.fillRect(trap.x + trap.w - 12, trap.y + 10, 4, 4);
            ctx.fillRect(trap.x + 10, trap.y + 20, trap.w - 20, 3);
          }
          break;
        }

        case 'fake_door': {
          // Looks identical to real door, but has a subtle ominous skull
          ctx.fillStyle = '#211833';
          ctx.strokeStyle = trap.triggered ? '#A855F7' : '#F97316';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(trap.x + 20, trap.y + 20, 20, Math.PI, 0);
          ctx.lineTo(trap.x + 40, trap.y + 44);
          ctx.lineTo(trap.x, trap.y + 44);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#100A1D';
          ctx.beginPath();
          ctx.arc(trap.x + 20, trap.y + 20, 15, Math.PI, 0);
          ctx.lineTo(trap.x + 35, trap.y + 44);
          ctx.lineTo(trap.x + 5, trap.y + 44);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = trap.triggered
            ? 'rgba(168, 85, 247, 0.5)'
            : 'rgba(249, 115, 22, 0.35)';
          ctx.beginPath();
          ctx.arc(trap.x + 20, trap.y + 22, 10, 0, Math.PI * 2);
          ctx.fill();
          break;
        }

        case 'gravity_flip': {
          ctx.fillStyle = '#7C3AED';
          ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
          ctx.fillStyle = '#DDD6FE';
          const arrY = trap.y + (Math.sin(time * 6) + 1) * 3;
          ctx.fillRect(trap.x + trap.w / 2 - 5, arrY, 10, 4);
          break;
        }

        case 'reversed_controls': {
          ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
          ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
          ctx.fillStyle = '#F3E8FF';
          ctx.font = '12px Silkscreen, sans-serif';
          ctx.fillText('?', trap.x + 10 + Math.sin(time * 4) * 6, trap.y + 24);
          break;
        }

        case 'moving_wall': {
          ctx.fillStyle = '#5A2E1E';
          ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
          ctx.fillStyle = '#C8663A';
          ctx.fillRect(trap.x + 4, trap.y + 4, trap.w - 8, trap.h - 8);

          // Red spikes on sides
          ctx.fillStyle = '#FF4D4D';
          for (let sy = trap.y + 6; sy < trap.y + trap.h - 10; sy += 18) {
            ctx.fillRect(trap.x - 5, sy, 5, 10);
            ctx.fillRect(trap.x + trap.w, sy, 5, 10);
          }
          break;
        }

        case 'homing_saw': {
          ctx.save();
          ctx.translate(trap.x + trap.w / 2, trap.y + trap.h / 2);
          ctx.rotate(time * 14);

          ctx.fillStyle = '#FF4D4D';
          ctx.beginPath();
          ctx.arc(0, 0, trap.w / 2, 0, Math.PI * 2);
          ctx.fill();

          // White teeth
          ctx.fillStyle = '#FFFFFF';
          for (let a = 0; a < 8; a++) {
            const rot = (Math.PI * 2 * a) / 8;
            ctx.fillRect(Math.cos(rot) * (trap.w / 2), Math.sin(rot) * (trap.h / 2), 4, 4);
          }

          // Center bolt
          ctx.fillStyle = '#FFD84D';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
          break;
        }

        case 'troll_spring': {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(trap.x + 4, trap.y + 8, trap.w - 8, trap.h - 8);
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(trap.x + 2, trap.y, trap.w - 4, 5);
          break;
        }

        case 'fake_star': {
          ctx.fillStyle = '#FFD84D';
          const p = (Math.sin(time * 6) + 1) * 2;
          ctx.fillRect(trap.x + p, trap.y + p, trap.w - p * 2, trap.h - p * 2);
          break;
        }

        case 'falling_block': {
          const rumble = trap.triggered && trap.state !== undefined && trap.state > 0
            ? Math.sin(time * 48) * 2
            : 0;
          ctx.fillStyle = '#1E1B2E';
          ctx.fillRect(trap.x + rumble, trap.y, trap.w, trap.h);
          ctx.fillStyle = '#51476B';
          ctx.fillRect(trap.x + rumble, trap.y, trap.w, 4);
          ctx.fillStyle = '#0D0A1A';
          ctx.fillRect(trap.x + rumble + 10, trap.y + 10, 2, 13);
          ctx.fillRect(trap.x + rumble + 10, trap.y + 21, 9, 2);
          ctx.fillRect(trap.x + rumble + 25, trap.y + 5, 2, 12);
          if (trap.triggered && trap.state !== undefined && trap.state > 0) {
            ctx.fillStyle = 'rgba(203, 213, 225, 0.6)';
            for (let i = 0; i < 4; i++) {
              const dustX = trap.x + (i * 11 + Math.floor(time * 36) % 12);
              const dustY = trap.y + trap.h + 5 + ((i * 7 + Math.floor(time * 24)) % 10);
              ctx.fillRect(dustX, dustY, 2, 2);
            }
          }
          break;
        }

        case 'trolling_pumpkin': {
          if (trap.customData?.projectileActive) {
            const projectileX = Number(trap.customData.projectileX ?? trap.x);
            const projectileY = Number(trap.customData.projectileY ?? trap.y);
            ctx.shadowColor = '#F97316';
            ctx.shadowBlur = 9;
            ctx.fillStyle = '#F97316';
            ctx.fillRect(projectileX - 5, projectileY - 5, 10, 10);
            ctx.fillStyle = '#FDE68A';
            ctx.fillRect(projectileX - 1, projectileY - 1, 3, 3);
            ctx.shadowBlur = 0;
          }
          const awake = Boolean(trap.triggered);
          const bounce = awake && Math.floor(time * 14) % 2 === 0 ? 2 : 0;
          ctx.shadowColor = '#F97316';
          ctx.shadowBlur = awake ? 15 : 8;
          ctx.fillStyle = '#9A3412';
          ctx.fillRect(trap.x + 3, trap.y + 5 - bounce, trap.w - 6, trap.h - 4);
          ctx.fillStyle = '#F97316';
          ctx.fillRect(trap.x + 5, trap.y + 3 - bounce, trap.w - 10, trap.h - 5);
          ctx.fillRect(trap.x + 9, trap.y + 1 - bounce, 10, 3);
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#2B1023';
          ctx.fillRect(trap.x + 7, trap.y + 10 - bounce, 4, 5);
          ctx.fillRect(trap.x + trap.w - 11, trap.y + 10 - bounce, 4, 5);
          ctx.fillRect(trap.x + 10, trap.y + 19 - bounce, 3, 4);
          ctx.fillRect(trap.x + trap.w - 13, trap.y + 19 - bounce, 3, 4);
          ctx.fillRect(trap.x + 12, trap.y + 17 - bounce, trap.w - 24, 2);
          break;
        }

        case 'pop_spike': {
          const raised = trap.triggered && (trap.state ?? 0) < 0.72;
          const surfaceY = Number(trap.customData?.surfaceY ?? trap.initialY + trap.h);
          ctx.fillStyle = '#64748B';
          ctx.fillRect(trap.x, surfaceY - 3, trap.w, 3);
          ctx.fillStyle = '#CBD5E1';
          ctx.fillRect(trap.x + 3, surfaceY - 2, trap.w - 6, 2);
          if (raised) {
            ctx.fillStyle = '#CBD5E1';
            for (let i = 0; i < 3; i++) {
              const spikeX = trap.x + 2 + i * 11;
              ctx.beginPath();
              ctx.moveTo(spikeX, surfaceY);
              ctx.lineTo(spikeX + 6, surfaceY - trap.h);
              ctx.lineTo(spikeX + 12, surfaceY);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#F8FAFC';
              ctx.fillRect(spikeX + 5, surfaceY - trap.h + 4, 2, 8);
              ctx.fillStyle = '#CBD5E1';
            }
          }
          break;
        }

        case 'fake_tile': {
          if (trap.state === -1) break;
          const wobble = trap.triggered && (trap.state ?? 0) > 0 ? Math.sin(time * 44) * 2 : 0;
          ctx.fillStyle = '#1E1B2E';
          ctx.fillRect(trap.x + wobble, trap.y, trap.w, trap.h);
          ctx.fillStyle = '#51476B';
          ctx.fillRect(trap.x + wobble, trap.y, trap.w, 4);
          ctx.fillStyle = '#0D0A1A';
          ctx.fillRect(trap.x + 23 + wobble, trap.y + 5, 2, 15);
          ctx.fillRect(trap.x + 23 + wobble, trap.y + 12, 12, 2);
          ctx.fillStyle = '#6B4E35';
          ctx.fillRect(trap.x + 53 + wobble, trap.y + 5, 8, 2);
          break;
        }

        case 'soul_wisp': {
          if (trap.triggered) break;
          const bob = Math.sin(time * 4 + trap.x) * 4;
          ctx.save();
          ctx.translate(trap.x + trap.w / 2, trap.y + trap.h / 2 + bob);
          ctx.shadowColor = '#A855F7';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#6D28D9';
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(8, -4);
          ctx.lineTo(6, 5);
          ctx.lineTo(0, 10);
          ctx.lineTo(-6, 5);
          ctx.lineTo(-8, -4);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#F5F3FF';
          ctx.fillRect(-4, -3, 2, 3);
          ctx.fillRect(3, -3, 2, 3);
          ctx.restore();
          break;
        }

        case 'checkpoint': {
          ctx.fillStyle = '#8B7BA9';
          ctx.fillRect(trap.x + 2, trap.y, 3, trap.h);
          ctx.fillStyle = trap.triggered ? '#A855F7' : '#F97316';
          ctx.beginPath();
          ctx.moveTo(trap.x + 5, trap.y + 2);
          ctx.lineTo(trap.x + 22, trap.y + 7);
          ctx.lineTo(trap.x + 5, trap.y + 14);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#C4B5FD';
          ctx.fillRect(trap.x - 3, trap.y + trap.h, 12, 4);
          break;
        }

        case 'wind_zone': {
          ctx.fillStyle = 'rgba(168, 85, 247, 0.12)';
          ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
          ctx.fillStyle = 'rgba(216, 180, 254, 0.55)';
          for (let i = 0; i < 3; i++) {
            const rowY = trap.y + 8 + i * 10;
            const offset = (time * 38 + i * 24) % trap.w;
            ctx.fillRect(trap.x + offset, rowY, Math.max(8, trap.w * 0.12), 1);
          }
          break;
        }

        case 'moving_platform':
        case 'soul_bridge': {
          break;
        }
      }

      ctx.restore();
    }
  }

  private renderPlayerLegacy(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    isPlayer2: boolean,
    spawnAge: number = 0,
    timeSec: number = 0
  ) {
    if (
      !Number.isFinite(player.x) ||
      !Number.isFinite(player.y) ||
      !Number.isFinite(player.width) ||
      !Number.isFinite(player.height) ||
      player.width <= 0 ||
      player.height <= 0
    ) {
      return;
    }

    ctx.save();
    ctx.globalAlpha = 1;

    const skinConfig = SKINS_LIST.find((s) => s.id === player.skinId) || SKINS_LIST[0];
    const hatConfig = HATS_LIST.find((h) => h.id === player.hatId) || HATS_LIST[0];

    // High contrast hero: Pure white (#FFFFFF) body, bright cyan (#00E5FF) scarf/rim, glowing yellow eyes (#FFE600)
    const bodyColor = isPlayer2 ? '#A5F3FC' : (player.skinId === 'silhouette_default' ? '#FFFFFF' : skinConfig.bodyColor);
    const accentColor = isPlayer2 ? '#06B6D4' : (player.skinId === 'silhouette_default' ? '#00E5FF' : skinConfig.accentColor);
    const eyeColor = isPlayer2 ? '#082F49' : (player.skinId === 'silhouette_default' ? '#FFE600' : skinConfig.eyeColor);

    // Center pivot
    const cx = player.x + player.width / 2;
    const cy = player.y + player.height / 2;

    ctx.translate(cx, cy);

    // Gravity flip
    if (player.gravityFlipped) {
      ctx.scale(1, -1);
    }

    // Facing direction
    ctx.scale(    player.facing * player.squashStretch.sx, 1);

    // Squash & Stretch
    ctx.scale(player.squashStretch.sx, player.squashStretch.sy);

    const halfW = player.width / 2;
    const halfH = player.height / 2;

    // 0. Bright Cyan (#00E5FF) Rim Light Glow Effect
    ctx.shadowColor = isPlayer2 ? '#38BDF8' : '#00E5FF';
    ctx.shadowBlur = 14;

    // 1. Cloak / Body Silhouette: Pure White (#FFFFFF)
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-halfW + 2, -halfH + 4, player.width - 4, player.height - 8, [5]);
    ctx.fill();

    // Head arch
    ctx.beginPath();
    ctx.arc(0, -halfH + 9, halfW - 2, 0, Math.PI * 2);
    ctx.fill();

    // 2. Thick 2px Black Outline (#000000) for sharp crisp contrast against all terrain
    ctx.shadowBlur = 0; // Outline shouldn't blur
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-halfW + 2, -halfH + 4, player.width - 4, player.height - 8, [5]);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -halfH + 9, halfW - 2, 0, Math.PI * 2);
    ctx.stroke();

    // Keep the full silhouette outlined in cyan even when using a dark skin.
    ctx.strokeStyle = isPlayer2 ? '#38BDF8' : '#00E5FF';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = isPlayer2 ? '#38BDF8' : '#00E5FF';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(-halfW + 2, -halfH + 4, player.width - 4, player.height - 8, [5]);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -halfH + 9, halfW - 1, Math.PI * 0.7, Math.PI * 1.3);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 3. Glowing Yellow Eyes (#FFE600)
    ctx.fillStyle = eyeColor;
    ctx.shadowColor = '#FFE600';
    ctx.shadowBlur = 8;
    ctx.fillRect(2, -halfH + 7, 5, 5);
    ctx.fillRect(-6, -halfH + 7, 5, 5);

    // Dark pupil centers
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000000';
    ctx.fillRect(4, -halfH + 8, 2, 3);
    ctx.fillRect(-4, -halfH + 8, 2, 3);

    // 4. Flowing Cyan Scarf / Cape (#00E5FF)
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    const scarfOffset = Math.sin(player.animTimer) * 4;
    ctx.fillRect(-halfW - 3, -halfH + 16, 7, 6);
    ctx.strokeRect(-halfW - 3, -halfH + 16, 7, 6);
    ctx.fillRect(-halfW - 8, -halfH + 18 + scarfOffset, 7, 5);
    ctx.strokeRect(-halfW - 8, -halfH + 18 + scarfOffset, 7, 5);

    // 5. Running Legs Animation
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    if (Math.abs(player.vx) > 10 && player.grounded) {
      if (player.animFrame % 2 === 0) {
        ctx.fillRect(-halfW + 4, halfH - 8, 7, 8);
        ctx.strokeRect(-halfW + 4, halfH - 8, 7, 8);
        ctx.fillRect(halfW - 11, halfH - 5, 7, 5);
        ctx.strokeRect(halfW - 11, halfH - 5, 7, 5);
      } else {
        ctx.fillRect(-halfW + 4, halfH - 5, 7, 5);
        ctx.strokeRect(-halfW + 4, halfH - 5, 7, 5);
        ctx.fillRect(halfW - 11, halfH - 8, 7, 8);
        ctx.strokeRect(halfW - 11, halfH - 8, 7, 8);
      }
    } else {
      // Standing
      ctx.fillRect(-halfW + 4, halfH - 7, 7, 7);
      ctx.strokeRect(-halfW + 4, halfH - 7, 7, 7);
      ctx.fillRect(halfW - 11, halfH - 7, 7, 7);
      ctx.strokeRect(halfW - 11, halfH - 7, 7, 7);
    }

    // 6. Render Hat
    if (hatConfig.hatType && hatConfig.hatType !== 'none') {
      this.renderHat(ctx, hatConfig.hatType, hatConfig.accentColor, halfH);
    }

    // 7. Confused indicator if reversed controls
    if (player.reversedControls) {
      ctx.fillStyle = '#FF4D4D';
      ctx.font = 'bold 12px Silkscreen, sans-serif';
      ctx.fillText('?!', -6, -halfH - 12);
    }

    // 8. Pulsing Cyan Arrow & "YOU" Name Tag for the first 3 seconds of the level/respawn
    if (!isPlayer2 && spawnAge < 3.0) {
      ctx.save();
      const bounce = Math.sin(timeSec * 8) * 4;
      const tagY = -halfH - 22 + bounce;

      // Glowing Cyan Arrow pointing down to hero
      ctx.fillStyle = '#00E5FF';
      ctx.shadowColor = '#00E5FF';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, tagY + 10);
      ctx.lineTo(-7, tagY);
      ctx.lineTo(7, tagY);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // "YOU" pill badge
      ctx.fillStyle = '#00E5FF';
      ctx.beginPath();
      ctx.roundRect(-16, tagY - 14, 32, 13, [3]);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', 0, tagY - 4);

      ctx.restore();
    }

    ctx.restore();
  }

  private renderHat(
    ctx: CanvasRenderingContext2D,
    type: string,
    accent: string,
    halfH: number
  ) {
    ctx.save();
    if (type === 'horns') {
      ctx.fillStyle = accent || '#FF4D4D';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.fillRect(-8, -halfH - 6, 4, 7);
      ctx.strokeRect(-8, -halfH - 6, 4, 7);
      ctx.fillRect(4, -halfH - 6, 4, 7);
      ctx.strokeRect(4, -halfH - 6, 4, 7);
    } else if (type === 'crown') {
      ctx.fillStyle = accent || '#FFD84D';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.fillRect(-9, -halfH - 5, 18, 5);
      ctx.strokeRect(-9, -halfH - 5, 18, 5);
      ctx.fillRect(-9, -halfH - 9, 4, 4);
      ctx.fillRect(-2, -halfH - 10, 4, 5);
      ctx.fillRect(5, -halfH - 9, 4, 4);
    } else if (type === 'halo') {
      ctx.strokeStyle = accent || '#67E8F9';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-9, -halfH - 11, 18, 5);
    } else if (type === 'tophat') {
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(-10, -halfH - 4, 20, 4);
      ctx.fillRect(-7, -halfH - 16, 14, 12);
      ctx.fillStyle = accent || '#FFD84D';
      ctx.fillRect(-7, -halfH - 6, 14, 3);
    } else if (type === 'troll') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.fillRect(-8, -halfH + 2, 16, 10);
      ctx.strokeRect(-8, -halfH + 2, 16, 10);
      ctx.fillStyle = '#000000';
      ctx.fillRect(-5, -halfH + 4, 3, 3);
      ctx.fillRect(2, -halfH + 4, 3, 3);
      ctx.fillRect(-4, -halfH + 9, 8, 2);
    }
    ctx.restore();
  }

  private renderGhost(ctx: CanvasRenderingContext2D, ghost: GhostFrame) {
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 1;
    ctx.fillRect(ghost.x, ghost.y, 28, 38);
    ctx.strokeRect(ghost.x, ghost.y, 28, 38);
    ctx.restore();
  }

  private renderParticles(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
  }
}
