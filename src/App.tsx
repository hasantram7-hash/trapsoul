import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  GameMode,
  LevelData,
  PlayerState,
  GhostFrame,
  SavedGameData,
} from './types/game';
import {
  generateAllLevels,
  generateDailyLevel,
  generateEndlessChamber,
  generateCoopRaceLevel,
} from './levels/levelData';
import { updatePlayerPhysics, PlayerInput, checkAABB } from './engine/physics';
import { updateTraps, resetTraps, updatePlatformMotion } from './engine/traps';
import { GameRenderer } from './engine/renderer';
import {
  loadAdUnlockedItems,
  loadCharacterConfig,
  saveAdUnlockedItems,
  saveCharacterConfig,
} from './characterConfig';
import type { CharacterConfig } from './characterConfig';
import { retroAudio } from './audio/retroAudio';
import { gameStorage } from './storage/gameStorage';
import { getTrollComment } from './narrator/trollNarrator';

// UI Components
import { MainMenu } from './ui/MainMenu';
import { LevelSelectModal } from './ui/LevelSelectModal';
import { SettingsModal } from './ui/SettingsModal';
import { AchievementsModal } from './ui/AchievementsModal';
import { DailyChallengeModal } from './ui/DailyChallengeModal';
import { ShareModal } from './ui/ShareModal';
import { InGameHUD } from './ui/InGameHUD';
import { TouchControls } from './ui/TouchControls';
import { PauseModal, LevelClearedModal } from './ui/GameModals';
import { KiroweenOverlay } from './ui/KiroweenOverlay';
import { Smartphone, RotateCw } from 'lucide-react';

const GAME_WIDTH = 800;
const GAME_HEIGHT = 480;
const Wardrobe = React.lazy(() => import('./ui/Wardrobe').then((module) => ({ default: module.Wardrobe })));

function getSolidBlocks(level: LevelData) {
  const activeTraps = level.traps;
  const solidFakeTiles = activeTraps
    .filter((trap) =>
      (trap.type === 'fake_tile' || trap.type === 'crumbling_floor') &&
      (!trap.triggered || (trap.state ?? 0) > 0)
    )
    .map((trap) => ({
      x: trap.x,
      y: trap.y,
      w: trap.w,
      h: trap.h,
      type: 'brick' as const,
    }));
  const activeBridges = level.blocks.filter((block) => {
    if (block.type !== 'soul_bridge') return true;
    return !activeTraps.find((trap) => trap.id === block.id)?.triggered;
  });
  return [...activeBridges, ...solidFakeTiles];
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<GameRenderer>(new GameRenderer());

  // Fit the logical game view to the available viewport at device resolution.
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const fit = (): void => {
      const { width: ww, height: wh } = wrap.getBoundingClientRect();
      if (ww === 0 || wh === 0) return;
      const scaleX = ww / GAME_WIDTH;
      const scaleY = wh / GAME_HEIGHT;
      const scale = Math.min(scaleX, scaleY);
      const cssWidth = GAME_WIDTH * scale;
      const cssHeight = GAME_HEIGHT * scale;
      const dpr = window.devicePixelRatio || 1;
      const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));

      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  // Game Persistence State
  const [saveData, setSaveData] = useState<SavedGameData>(gameStorage.getData());
  const [characterConfig, setCharacterConfig] = useState<CharacterConfig>(() =>
    loadCharacterConfig({ skin: saveData.currentSkin, hat: saveData.currentHat })
  );
  const [adUnlockedItems, setAdUnlockedItems] = useState<string[]>(loadAdUnlockedItems);
  const [gameMode, setGameMode] = useState<GameMode>('menu');

  // Portrait Mode Detection
  const [isPortrait, setIsPortrait] = useState<boolean>(false);

  // Active Level & Levels List
  const allLevelsRef = useRef<LevelData[]>(generateAllLevels());
  const [currentLevelId, setCurrentLevelId] = useState<number | string>(1);
  const currentLevelRef = useRef<LevelData>(allLevelsRef.current[0]);
  const checkpointSpawnRef = useRef<{ x: number; y: number }>({ ...allLevelsRef.current[0].playerStart });
  const checkpointSpawn2Ref = useRef<{ x: number; y: number }>({ ...allLevelsRef.current[0].playerStart });

  // Endless Mode Progression Chamber Counter
  const endlessChamberRef = useRef<number>(1);

  // Time since player spawned or respawned (for 3s arrow indicator)
  const spawnAgeRef = useRef<number>(0);

  // Camera Horizontal Tracking
  const cameraRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Player 1 Simulation State (1.5x bigger: width 28, height 38)
  const playerRef = useRef<PlayerState>({
    x: 70,
    y: 380,
    vx: 0,
    vy: 0,
    w: 28,
    h: 38,
    width: 28,
    height: 38,
    grounded: false,
    facing: 1,
    alive: true,
    coyoteTimer: 0,
    jumpBuffered: false,
    jumpBufferTimer: 0,
    gravityFlipped: false,
    reversedControls: false,
    reversedControlsTimer: 0,
    squashStretch: { sx: 1, sy: 1 },
    animFrame: 0,
    animTimer: 0,
    skinId: characterConfig.skin,
    hatId: characterConfig.hat,
  });

  // Player 2 Simulation State (for 2P Race)
  const isCoopRef = useRef<boolean>(false);
  const player2Ref = useRef<PlayerState>({
    x: 40,
    y: 380,
    vx: 0,
    vy: 0,
    w: 28,
    h: 38,
    width: 28,
    height: 38,
    grounded: false,
    facing: 1,
    alive: true,
    coyoteTimer: 0,
    jumpBuffered: false,
    jumpBufferTimer: 0,
    gravityFlipped: false,
    reversedControls: false,
    reversedControlsTimer: 0,
    squashStretch: { sx: 1, sy: 1 },
    animFrame: 0,
    animTimer: 0,
    skinId: 'silhouette_default',
    hatId: 'hat_none',
    isPlayer2: true,
  });

  // Input states
  const p1Keys = useRef<{ left: boolean; right: boolean; jump: boolean; jumpJustPressed: boolean; jumpJustReleased: boolean }>({
    left: false,
    right: false,
    jump: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
  });

  const p2Keys = useRef<{ left: boolean; right: boolean; jump: boolean; jumpJustPressed: boolean; jumpJustReleased: boolean }>({
    left: false,
    right: false,
    jump: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
  });

  // Touch controls input
  const touchInputRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });

  // Speedrun and Replay Ghost Tracking
  const timeElapsedRef = useRef<number>(0);
  const currentGhostTrailRef = useRef<GhostFrame[]>([]);
  const levelDeathsRef = useRef<number>(0);

  // Troll Narrator message banner
  const [trollMessage, setTrollMessage] = useState<string | null>(null);
  const trollMessageTimerRef = useRef<any>(null);

  // 3-Second Hint system
  const [hintActive, setHintActive] = useState<boolean>(false);
  const hintTimerRef = useRef<any>(null);

  // Level Clear statistics
  const [clearedStats, setClearedStats] = useState<{ timeSec: number; deaths: number; starsAwarded: number } | null>(null);

  // Respawn timer lock
  const isRespawningRef = useRef<boolean>(false);

  // Kiroween death flash overlay (230ms)
  const [deathFlashActive, setDeathFlashActive] = useState<boolean>(false);

  // Portrait Orientation Check
  useEffect(() => {
    const handleCheckOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 850;
      setIsPortrait(portrait);
    };

    handleCheckOrientation();
    window.addEventListener('resize', handleCheckOrientation);
    window.addEventListener('orientationchange', handleCheckOrientation);
    return () => {
      window.removeEventListener('resize', handleCheckOrientation);
      window.removeEventListener('orientationchange', handleCheckOrientation);
    };
  }, []);

  // Sync skin changes
  useEffect(() => {
    playerRef.current.skinId = characterConfig.skin;
    playerRef.current.hatId = characterConfig.hat;
  }, [characterConfig.skin, characterConfig.hat]);

  // Reload save data helper
  const refreshSaveData = () => {
    setSaveData({ ...gameStorage.getData() });
  };

  const handleCharacterConfigChange = (next: CharacterConfig) => {
    if (next.skin !== characterConfig.skin) gameStorage.setSkin(next.skin);
    if (next.hat !== characterConfig.hat) gameStorage.setHat(next.hat);
    saveCharacterConfig(next);
    setCharacterConfig(next);
    refreshSaveData();
  };

  const handleAdUnlock = (itemId: string) => {
    const updated = [...new Set([...adUnlockedItems, itemId])];
    saveAdUnlockedItems(updated);
    gameStorage.unlockSkin(itemId);
    setAdUnlockedItems(updated);
    refreshSaveData();
  };

  // Fullscreen and Orientation Lock on first tap
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

const handleUserGesture = () => {
    retroAudio.playClick();
    try {
      if (!isFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(prev => !prev);
    } catch {}
  };

useEffect(() => {
    const ro = new ResizeObserver(fit);
    ro.observe(canvasWrapRef.current!);
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      fit();
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
    return () => {
      ro.disconnect();
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, [isFullscreen]);

const fit = (): void => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const availableWidth = isFullscreen ? window.innerWidth : wrap.getBoundingClientRect().width;
    const availableHeight = isFullscreen ? window.innerHeight : wrap.getBoundingClientRect().height;

    if (availableWidth === 0 || availableHeight === 0) return;
    const scaleX = availableWidth / GAME_WIDTH;
    const scaleY = availableHeight / GAME_HEIGHT;
    const scale = Math.min(scaleX, scaleY);
    const cssWidth = GAME_WIDTH * scale;
    const cssHeight = GAME_HEIGHT * scale;
    const dpr = window.devicePixelRatio || 1;
    const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
    const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));

    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
  };

const toggleFullscreen = () => {
    retroAudio.playClick();
    try {
      if (!isFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(prev => !prev);
    } catch {}
  };

  // Switch / Setup Level
  const loadLevel = useCallback((level: LevelData, coop: boolean = false) => {
    currentLevelRef.current = level;
    checkpointSpawnRef.current = { ...level.playerStart };
    checkpointSpawn2Ref.current = { ...(level.player2Start ?? level.playerStart) };
    setCurrentLevelId(level.id);
    isCoopRef.current = coop;
    levelDeathsRef.current = 0;
    timeElapsedRef.current = 0;
    currentGhostTrailRef.current = [];
    cameraRef.current = { x: 0, y: 0 };
    spawnAgeRef.current = 0;
    setTrollMessage(null);
    setHintActive(false);

    // Reset traps
    resetTraps(level.traps, level.blocks);

    // Spawn Player 1
    playerRef.current.x = level.playerStart.x;
    playerRef.current.y = level.playerStart.y;
    playerRef.current.vx = 0;
    playerRef.current.vy = 0;
    playerRef.current.alive = true;
    playerRef.current.grounded = false;
    playerRef.current.gravityFlipped = false;
    playerRef.current.reversedControls = false;
    playerRef.current.reversedControlsTimer = 0;
    playerRef.current.squashStretch = { sx: 1, sy: 1 };

    // Spawn Player 2 if Coop
    if (coop) {
      const start = level.player2Start ?? { x: level.playerStart.x - 30, y: level.playerStart.y };
      player2Ref.current.x = start.x;
      player2Ref.current.y = start.y;
      player2Ref.current.vx = 0;
      player2Ref.current.vy = 0;
      player2Ref.current.alive = true;
      player2Ref.current.grounded = false;
      player2Ref.current.gravityFlipped = false;
      player2Ref.current.reversedControls = false;
      player2Ref.current.reversedControlsTimer = 0;
    }

    // Start world music
    retroAudio.startMusic(level.theme);
  }, []);

  // Instant Respawn (<0.25s)
  const triggerDeath = useCallback((isPlayer2: boolean = false) => {
    if (isRespawningRef.current && !isPlayer2) return;
    const targetPlayer = isPlayer2 ? player2Ref.current : playerRef.current;
    if (!targetPlayer.alive) return;

    targetPlayer.alive = false;
    retroAudio.playDeath();
    retroAudio.playSoulWail();

    // Spawn radiant death particle explosion
    rendererRef.current.addDeathExplosion(
      targetPlayer.x + targetPlayer.width / 2,
      targetPlayer.y + targetPlayer.height / 2,
      isPlayer2 ? '#06b6d4' : '#A855F7'
    );

    if (!isPlayer2) {
      isRespawningRef.current = true;
      levelDeathsRef.current++;
      const total = gameStorage.recordDeath(currentLevelRef.current.id);
      refreshSaveData();

      // Trigger the Kiroween death flash overlay for 230ms
      setDeathFlashActive(true);
      setTimeout(() => setDeathFlashActive(false), 230);

      // Show troll narrator commentary
      const comment = getTrollComment(total, saveData.settings.language);
      setTrollMessage(comment);
      if (trollMessageTimerRef.current) clearTimeout(trollMessageTimerRef.current);
      trollMessageTimerRef.current = setTimeout(() => setTrollMessage(null), 3000);

      // Instant respawn in under 0.25s
      setTimeout(() => {
        resetTraps(currentLevelRef.current.traps, currentLevelRef.current.blocks);
        const checkpointTrap = currentLevelRef.current.traps.find((trap) =>
          trap.type === 'checkpoint' &&
          Math.abs(Number(trap.customData?.spawnX ?? trap.x) - checkpointSpawnRef.current.x) < 1 &&
          Math.abs(Number(trap.customData?.spawnY ?? trap.y) - checkpointSpawnRef.current.y) < 1
        );
        if (checkpointTrap) checkpointTrap.triggered = true;
        const checkpoint2Trap = currentLevelRef.current.traps.find((trap) =>
          trap.type === 'checkpoint' &&
          Math.abs(Number(trap.customData?.spawnX ?? trap.x) - checkpointSpawn2Ref.current.x) < 1 &&
          Math.abs(Number(trap.customData?.spawnY ?? trap.y) - checkpointSpawn2Ref.current.y) < 1
        );
        if (checkpoint2Trap) checkpoint2Trap.triggered = true;
        targetPlayer.x = checkpointSpawnRef.current.x;
        targetPlayer.y = checkpointSpawnRef.current.y;
        targetPlayer.vx = 0;
        targetPlayer.vy = 0;
        cameraRef.current = { x: 0, y: 0 };
        targetPlayer.alive = true;
        targetPlayer.grounded = false;
        targetPlayer.gravityFlipped = false;
        targetPlayer.reversedControls = false;
        targetPlayer.squashStretch = { sx: 1, sy: 1 };
        spawnAgeRef.current = 0;
        isRespawningRef.current = false;
      }, 230);
    } else {
      setTimeout(() => {
        targetPlayer.x = checkpointSpawn2Ref.current.x;
        targetPlayer.y = checkpointSpawn2Ref.current.y;
        targetPlayer.vx = 0;
        targetPlayer.vy = 0;
        targetPlayer.alive = true;
        targetPlayer.grounded = false;
        targetPlayer.gravityFlipped = false;
        targetPlayer.reversedControls = false;
      }, 230);
    }
  }, [saveData.settings.language]);

  // Hint button: 3-second trap glow
  const handleTriggerHint = () => {
    if (hintActive) return;
    setHintActive(true);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      setHintActive(false);
    }, 3000);
  };

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      retroAudio.playClick();

      // Quick Restart with 'R'
      if (e.key === 'r' || e.key === 'R') {
        if (gameMode === 'playing' || gameMode === 'endless') {
          triggerDeath(false);
        }
        return;
      }

      // Pause with Escape
      if (e.key === 'Escape') {
        if (gameMode === 'playing' || gameMode === 'endless') {
          setGameMode('paused');
          retroAudio.playClick();
        } else if (gameMode === 'paused') {
          setGameMode('playing');
          retroAudio.playClick();
        }
        return;
      }

      // Player 1 keys (WASD or Arrows if 1P)
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (isCoopRef.current && (e.key === 'ArrowLeft')) {
          p2Keys.current.left = true;
        } else {
          p1Keys.current.left = true;
        }
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (isCoopRef.current && (e.key === 'ArrowRight')) {
          p2Keys.current.right = true;
        } else {
          p1Keys.current.right = true;
        }
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (isCoopRef.current && (e.key === 'ArrowUp')) {
          if (!p2Keys.current.jump) p2Keys.current.jumpJustPressed = true;
          p2Keys.current.jump = true;
        } else {
          if (!p1Keys.current.jump) p1Keys.current.jumpJustPressed = true;
          p1Keys.current.jump = true;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (isCoopRef.current && (e.key === 'ArrowLeft')) {
          p2Keys.current.left = false;
        } else {
          p1Keys.current.left = false;
        }
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (isCoopRef.current && (e.key === 'ArrowRight')) {
          p2Keys.current.right = false;
        } else {
          p1Keys.current.right = false;
        }
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (isCoopRef.current && (e.key === 'ArrowUp')) {
          p2Keys.current.jump = false;
          p2Keys.current.jumpJustReleased = true;
        } else {
          p1Keys.current.jump = false;
          p1Keys.current.jumpJustReleased = true;
        }
      }
    };

    const handleBlur = () => {
      p1Keys.current = { left: false, right: false, jump: false, jumpJustPressed: false, jumpJustReleased: false };
      p2Keys.current = { left: false, right: false, jump: false, jumpJustPressed: false, jumpJustReleased: false };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [gameMode, triggerDeath]);

  // Touch input handler
  const handleTouchInput = (action: 'left' | 'right' | 'jump', active: boolean) => {
    if (action === 'left') touchInputRef.current.left = active;
    if (action === 'right') touchInputRef.current.right = active;
    if (action === 'jump') {
      if (active && !touchInputRef.current.jump) {
        p1Keys.current.jumpJustPressed = true;
      }
      if (!active && touchInputRef.current.jump) {
        p1Keys.current.jumpJustReleased = true;
      }
      touchInputRef.current.jump = active;
    }
  };

  // Main 60 FPS Canvas Game Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.05);
      lastTime = currentTime;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(canvas.width / GAME_WIDTH, canvas.height / GAME_HEIGHT);
      }
      const level = currentLevelRef.current;
      const player = playerRef.current;
      const player2 = isCoopRef.current ? player2Ref.current : undefined;

      if (ctx && level) {
        const isGameActive = gameMode === 'playing' || gameMode === 'endless';

        if (isGameActive) {
          timeElapsedRef.current += dt;
          updatePlatformMotion(level.traps, level.blocks, dt);
          const solidBlocks = getSolidBlocks(level);

          // Merge Keyboard & Touch & Gamepad inputs
          let gpLeft = false;
          let gpRight = false;
          let gpJump = false;
          try {
            const gamepads = navigator.getGamepads?.();
            if (gamepads && gamepads[0]) {
              const gp = gamepads[0];
              gpLeft = gp.axes[0] < -0.3 || gp.buttons[14]?.pressed;
              gpRight = gp.axes[0] > 0.3 || gp.buttons[15]?.pressed;
              gpJump = gp.buttons[0]?.pressed || gp.buttons[1]?.pressed;
            }
          } catch {}

          const p1CombinedInput: PlayerInput = {
            left: p1Keys.current.left || touchInputRef.current.left || gpLeft,
            right: p1Keys.current.right || touchInputRef.current.right || gpRight,
            jump: p1Keys.current.jump || touchInputRef.current.jump || gpJump,
            jumpJustPressed: p1Keys.current.jumpJustPressed || (gpJump && !p1Keys.current.jump),
            jumpJustReleased: p1Keys.current.jumpJustReleased,
          };

          // 1. Update Player 1 Physics
          const p1Phys = updatePlayerPhysics(player, p1CombinedInput, solidBlocks, dt);
          if (p1Phys.bonkedBlock) {
            retroAudio.playBonk();
            for (const trap of level.traps) {
              if (trap.type === 'invisible_block') {
                if (
                  p1Phys.bonkedBlock.x === trap.x &&
                  p1Phys.bonkedBlock.y === trap.y
                ) {
                  trap.revealed = true;
                  gameStorage.checkAchievement('bonk_victim');
                }
              }
            }
          }
          if (p1Phys.landed) {
            rendererRef.current.addDustPuff(player.x + player.width / 2, player.y + player.height);
          }

          // 2. Update Player 2 Physics if Co-op
          if (player2 && isCoopRef.current) {
            const p2CombinedInput: PlayerInput = {
              left: p2Keys.current.left,
              right: p2Keys.current.right,
              jump: p2Keys.current.jump,
              jumpJustPressed: p2Keys.current.jumpJustPressed,
              jumpJustReleased: p2Keys.current.jumpJustReleased,
            };
            const p2Phys = updatePlayerPhysics(player2, p2CombinedInput, solidBlocks, dt);
            if (p2Phys.bonkedBlock) retroAudio.playBonk();
          }

          // 3. Update Traps Simulation
          const trapResult = updateTraps(level.traps, player, solidBlocks, dt, hintActive);
          if (trapResult.soulsCollected) {
            gameStorage.recordSoulCollection(trapResult.soulsCollected);
            rendererRef.current.addSoulAbsorb(player.x + player.width / 2, player.y + player.height / 2);
            refreshSaveData();
          }
          if (trapResult.checkpoint) checkpointSpawnRef.current = trapResult.checkpoint;
          if (trapResult.playerKilled) {
            triggerDeath(false);
          }

          if (player2 && isCoopRef.current) {
            const trapResult2 = updateTraps(level.traps, player2, solidBlocks, dt, hintActive);
            if (trapResult2.soulsCollected) {
              gameStorage.recordSoulCollection(trapResult2.soulsCollected);
              rendererRef.current.addSoulAbsorb(player2.x + player2.width / 2, player2.y + player2.height / 2);
              refreshSaveData();
            }
            if (trapResult2.checkpoint) checkpointSpawn2Ref.current = trapResult2.checkpoint;
            if (trapResult2.playerKilled) {
              triggerDeath(true);
            }
          }

          // 4. Smooth Camera Horizontal Follow - centers hero in 40-60% of viewport
          const VIEW_W = 800;
          const targetCamX = Math.max(0, Math.min(level.width - VIEW_W, player.x - VIEW_W * 0.48));
          cameraRef.current.x += (targetCamX - cameraRef.current.x) * 0.12;
          spawnAgeRef.current += dt;

          // Record Ghost Frame
          if (player.alive && Math.floor(timeElapsedRef.current * 10) % 2 === 0) {
            currentGhostTrailRef.current.push({
              t: timeElapsedRef.current,
              x: player.x,
              y: player.y,
              facing: player.facing,
              grounded: player.grounded,
              alive: player.alive,
            });
          }

          // 5. Check Level Clear (Exit Door)
          const exitRect = { x: level.exitDoor.x + 4, y: level.exitDoor.y + 2, w: 32, h: 42 };
          const p1Rect = { x: player.x, y: player.y, w: player.width, h: player.height };
          if (checkAABB(p1Rect, exitRect) && player.alive) {
            retroAudio.playDoorEnter();

            if (gameMode === 'endless') {
              // Seamlessly transition to next procedural endless chamber!
              endlessChamberRef.current++;
              const nextChamber = generateEndlessChamber(endlessChamberRef.current);
              loadLevel(nextChamber, false);
            } else {
              const result = gameStorage.recordLevelCleared(
                level.id,
                timeElapsedRef.current,
                currentGhostTrailRef.current
              );
              refreshSaveData();
              setClearedStats({
                timeSec: timeElapsedRef.current,
                deaths: levelDeathsRef.current,
                starsAwarded: result.starsAwarded,
              });
              setGameMode('level_cleared');
            }
          }

          // Reset edge-triggered jump flags
          p1Keys.current.jumpJustPressed = false;
          p1Keys.current.jumpJustReleased = false;
          p2Keys.current.jumpJustPressed = false;
          p2Keys.current.jumpJustReleased = false;
        }

        // 6. Update Renderer Particles and Shake
        rendererRef.current.update(dt);

        // 7. Find current Ghost Frame
        const savedProgress = saveData.levels[String(level.id)];
        let ghostFrame: GhostFrame | undefined;
        if (saveData.settings.showGhost && savedProgress?.ghostTrail) {
          const trail = savedProgress.ghostTrail;
          ghostFrame = trail.find((gf) => Math.abs(gf.t - timeElapsedRef.current) < 0.1);
        }

        // 8. Render Frame to Canvas with Horizontal Camera & spawnAge for 3s YOU arrow tag
        rendererRef.current.render(
          ctx,
          level,
          player,
          cameraRef.current,
          player2,
          ghostFrame,
          hintActive,
          saveData.settings.colorBlindMode,
          timeElapsedRef.current,
          spawnAgeRef.current,
          characterConfig
        );
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [characterConfig, gameMode, hintActive, loadLevel, saveData, triggerDeath]);

  // Next level progression
  const handleNextLevel = () => {
    const nextId = Number(currentLevelId) + 1;
    if (nextId <= 60) {
      const nextLevel = allLevelsRef.current.find((l) => l.id === nextId);
      if (nextLevel) {
        loadLevel(nextLevel, false);
        setGameMode('playing');
        return;
      }
    }
    setGameMode('level_select');
  };

  // Launch modes
  const handlePlayCampaign = () => {
    let highestUnlocked = 1;
    for (let i = 1; i <= 60; i++) {
      if (saveData.levels[String(i)]?.cleared) {
        highestUnlocked = Math.min(60, i + 1);
      }
    }
    const lvl = allLevelsRef.current.find((l) => l.id === highestUnlocked) || allLevelsRef.current[0];
    loadLevel(lvl, false);
    setGameMode('playing');
  };

  const handlePlayEndless = () => {
    endlessChamberRef.current = 1;
    const endlessLvl = generateEndlessChamber(1);
    loadLevel(endlessLvl, false);
    setGameMode('endless');
  };

  const handlePlayDaily = () => {
    const today = new Date().toISOString().slice(0, 10);
    const dailyLevel = generateDailyLevel(today);
    loadLevel(dailyLevel, false);
    setGameMode('playing');
  };

  const handlePlayCoop = () => {
    const lvl = generateCoopRaceLevel(allLevelsRef.current[0]);
    loadLevel(lvl, true);
    setGameMode('playing');
  };


  return (
    <div
      onPointerDown={handleUserGesture}
      className="relative h-dvh w-screen overflow-hidden flex flex-col bg-[#050812] select-none font-['Silkscreen']"
    >
      {/* Rotate Your Device Overlay for Portrait mode */}
      {isPortrait && (
        <div className="fixed inset-0 z-50 bg-[#1A0B06] flex flex-col items-center justify-center p-6 text-center text-[#FFD84D] select-none">
          <div className="relative mb-6">
            <Smartphone size={64} className="text-[#FFD84D] animate-pulse" />
            <RotateCw size={32} className="absolute -top-2 -right-2 text-[#FF4D4D] animate-spin" />
          </div>
          <h2 className="text-lg font-bold font-['Press_Start_2P'] text-[#FFD84D] mb-3 leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,1)]">
            {saveData.settings.language === 'hi' ? 'फोन को घुमाएं!' : 'ROTATE YOUR DEVICE!'}
          </h2>
          <p className="text-xs text-[#FFF1C9] max-w-xs leading-relaxed font-['Silkscreen']">
            {saveData.settings.language === 'hi'
              ? 'TRAPSOUL एक लैंडस्केप-ओनली गेम है। कृपया बेहतर दृश्य और नियंत्रण के लिए अपने फोन को घुमाएं।'
              : 'TRAPSOUL is engineered for landscape orientation. Please rotate your device to landscape for full viewport vision and thumb controls.'}
          </p>
        </div>
      )}

      {/* Main Viewport Container: Fills 100% of viewport */}
      <div ref={canvasWrapRef} className="relative w-full flex-1 min-h-0 min-w-0 flex items-center justify-center bg-[#050812] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="block image-rendering-pixelated"
          style={{ display: 'block' }}
        />

        {/* CRT Scanline Filter Overlay */}
        {saveData.settings.crtFilter && (
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_60%,rgba(0,0,0,0.65)_100%)] mix-blend-multiply opacity-80 z-20">
            <div className="w-full h-full bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
          </div>
        )}

        {/* In-Game HUD (During active gameplay or endless mode) */}
        {(gameMode === 'playing' || gameMode === 'endless') && (
          <InGameHUD
            level={currentLevelRef.current}
            deathCount={levelDeathsRef.current}
            totalDeaths={saveData.totalDeaths}
            soulsTrapped={saveData.soulsTrapped}
            stars={saveData.stars}
            timeSec={timeElapsedRef.current}
            bestTime={saveData.levels[String(currentLevelRef.current.id)]?.bestTime || 0}
            settings={saveData.settings}
            trollMessage={trollMessage}
            hintActive={hintActive}
            onTriggerHint={handleTriggerHint}
            onPause={() => setGameMode('paused')}
            onRestart={() => triggerDeath(false)}
            isCoop={isCoopRef.current}
          />
        )}

        {/* Mobile Landscape On-Screen Touch Controls (64px, semi-transparent, bottom corners, multi-touch) */}
        <TouchControls
          onInputState={handleTouchInput}
          size={saveData.settings.touchControlsSize}
          visible={gameMode === 'playing' || gameMode === 'endless'}
        />

        {/* Main Menu Screen */}
        {gameMode === 'menu' && (
          <div className="absolute inset-0 z-40">
            <MainMenu
              saveData={saveData}
              onPlayCampaign={handlePlayCampaign}
              onPlayEndless={handlePlayEndless}
              onOpenDaily={() => setGameMode('daily')}
              onPlayCoop={handlePlayCoop}
              onOpenShop={() => setGameMode('shop')}
              onOpenAchievements={() => setGameMode('achievements')}
              onOpenSettings={() => setGameMode('settings')}
            />
          </div>
        )}

        {/* Level Select Modal */}
        {gameMode === 'level_select' && (
          <LevelSelectModal
            saveData={saveData}
            onSelectLevel={(id) => {
              const lvl = allLevelsRef.current.find((l) => l.id === id) || allLevelsRef.current[0];
              loadLevel(lvl, false);
              setGameMode('playing');
            }}
            onClose={() => setGameMode('menu')}
          />
        )}

        {/* Level Editor removed — feature disabled for Kiroween release */}

        {/* Daily Challenge Modal */}
        {gameMode === 'daily' && (
          <DailyChallengeModal
            saveData={saveData}
            onPlayDaily={handlePlayDaily}
            onClose={() => setGameMode('menu')}
          />
        )}

        {/* Shop / Wardrobe Modal */}
        {gameMode === 'shop' && (
          <React.Suspense fallback={<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050812] font-['Silkscreen'] text-cyan-100">Loading wardrobe…</div>}>
            <Wardrobe
              config={characterConfig}
              saveData={saveData}
              adUnlockedItems={adUnlockedItems}
              renderer={rendererRef.current}
              onChange={handleCharacterConfigChange}
              onUnlockAd={handleAdUnlock}
              onClose={() => setGameMode('menu')}
            />
          </React.Suspense>
        )}

        {/* Achievements Modal */}
        {gameMode === 'achievements' && (
          <AchievementsModal
            saveData={saveData}
            onClose={() => setGameMode('menu')}
          />
        )}

        {/* Settings Modal */}
        {gameMode === 'settings' && (
          <SettingsModal
            settings={saveData.settings}
            adsRemoved={saveData.adsRemoved}
            onUpdate={refreshSaveData}
            onClose={() => setGameMode('menu')}
          />
        )}

        {/* Pause Modal */}
        {gameMode === 'paused' && (
          <PauseModal
            onResume={() => setGameMode(endlessChamberRef.current > 1 ? 'endless' : 'playing')}
            onRestart={() => {
              loadLevel(currentLevelRef.current, isCoopRef.current);
              setGameMode(endlessChamberRef.current > 1 ? 'endless' : 'playing');
            }}
            onOpenLevelSelect={() => setGameMode('level_select')}
            onOpenMenu={() => {
              retroAudio.stopMusic();
              setGameMode('menu');
            }}
            settings={saveData.settings}
          />
        )}

        {/* Level Cleared / Victory Modal */}
        {gameMode === 'level_cleared' && clearedStats && (
          <LevelClearedModal
            level={currentLevelRef.current}
            timeSec={clearedStats.timeSec}
            deaths={clearedStats.deaths}
            starsAwarded={clearedStats.starsAwarded}
            settings={saveData.settings}
            onNextLevel={handleNextLevel}
            onRestart={() => {
              loadLevel(currentLevelRef.current, isCoopRef.current);
              setGameMode('playing');
            }}
            onOpenShare={() => setGameMode('speedrun')}
            onOpenLevelSelect={() => setGameMode('level_select')}
          />
        )}

        {/* Kiroween Ambient Overlay: soul embers, death flash, rage meter */}
        <KiroweenOverlay
          totalDeaths={saveData.totalDeaths}
          deathFlashActive={deathFlashActive}
        />

        {/* Share Troll Death / Victory Card Modal */}
        {gameMode === 'speedrun' && (
          <ShareModal
            level={currentLevelRef.current}
            deathCount={levelDeathsRef.current}
            totalDeaths={saveData.totalDeaths}
            trollQuote={getTrollComment(saveData.totalDeaths, saveData.settings.language)}
            lang={saveData.settings.language}
            onClose={() => setGameMode('level_cleared')}
          />
        )}
      </div>
    </div>
  );
}
