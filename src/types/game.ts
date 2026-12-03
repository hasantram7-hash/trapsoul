export type GameMode =
  | 'menu'
  | 'level_select'
  | 'playing'
  | 'paused'
  | 'level_cleared'
  | 'editor'
  | 'daily'
  | 'speedrun'
  | 'coop'
  | 'shop'
  | 'achievements'
  | 'settings'
  | 'endless';

export type TrapType =
  | 'spike'              // standard stationary spike
  | 'rising_spike'       // spike that rises when player approaches
  | 'falling_spike'      // ceiling spike that drops when player walks under
  | 'crumbling_floor'    // floor that breaks 0.18s after step
  | 'invisible_block'    // hidden solid block that appears when bumped
  | 'fake_door'          // looks like exit, but kills or trolls player
  | 'gravity_flip'       // inverts gravity (up is down)
  | 'reversed_controls'  // inverts left & right
  | 'moving_wall'        // crushing block moving back and forth
  | 'homing_saw'         // sawblade patrolling or chasing
  | 'troll_spring'       // launches player into spikes
  | 'fake_star'           // looks like a collectible life, actually a bomb
  | 'falling_block'
  | 'trolling_pumpkin'
  | 'pop_spike'
  | 'fake_tile'
  | 'soul_wisp'
  | 'moving_platform'
  | 'soul_bridge'
  | 'checkpoint'
  | 'wind_zone';

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TileBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  type?: 'ground' | 'brick' | 'lava' | 'ice' | 'bouncy' | 'soul_bridge' | 'moving_platform';
  id?: string;
  vx?: number;
  vy?: number;
}

export interface TrapInstance {
  id: string;
  type: TrapType;
  x: number;
  y: number;
  w: number;
  h: number;
  triggered?: boolean;
  state?: number; // custom timer or animation frame
  revealed?: boolean; // visible or hidden
  initialX: number;
  initialY: number;
  targetX?: number;
  targetY?: number;
  speed?: number;
  customData?: Record<string, any>;
}

export interface LevelData {
  id: number | string;
  world: number;
  levelNumber: number;
  name: string;
  nameHi?: string;
  theme: 'crypt' | 'flame' | 'hall' | 'reversed' | 'speedrun' | 'boss';
  width: number;
  height: number;
  playerStart: Point;
  player2Start?: Point;
  exitDoor: Point;
  blocks: TileBlock[];
  traps: TrapInstance[];
  signs?: { x: number; y: number; text: string; textHi?: string }[];
  parTime?: number; // in seconds for 3-star rating
  trollNotice?: string;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  width: number;
  height: number;
  grounded: boolean;
  facing: 1 | -1;
  alive: boolean;
  coyoteTimer: number;
  jumpBuffered: boolean;
  jumpBufferTimer: number;
  gravityFlipped: boolean;
  reversedControls: boolean;
  reversedControlsTimer: number;
  squashStretch: { sx: number; sy: number };
  animFrame: number;
  animTimer: number;
  skinId: string;
  hatId: string;
  isPlayer2?: boolean;
}

export interface GhostFrame {
  t: number; // timestamp in seconds
  x: number;
  y: number;
  facing: 1 | -1;
  grounded: boolean;
  alive: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  titleHi: string;
  desc: string;
  descHi: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

export interface SkinItem {
  id: string;
  name: string;
  nameHi: string;
  type: 'skin' | 'hat';
  bodyColor: string;
  accentColor: string;
  eyeColor: string;
  hatType?: 'none' | 'horns' | 'crown' | 'halo' | 'troll' | 'tophat' | 'santa' | 'diya';
  unlocked: boolean;
  costDeaths?: number; // unlock by dying N times
  costAd?: boolean;
}

export type ColorBlindMode = 'normal' | 'deuteranopia' | 'protanopia' | 'high_contrast';

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  crtFilter: boolean;
  screenShake: boolean;
  touchControlsSize: 'compact' | 'normal' | 'large';
  language: 'en' | 'hi';
  colorBlindMode: ColorBlindMode;
  showTimer: boolean;
  showGhost: boolean;
}

export interface LevelProgress {
  cleared: boolean;
  bestTime: number; // in seconds
  deathCount: number;
  stars: number; // 1 to 5 stars
  ghostTrail?: GhostFrame[];
}

export interface SavedGameData {
  totalDeaths: number;
  soulsTrapped: number;
  stars: number;
  levels: Record<string | number, LevelProgress>;
  unlockedSkins: string[];
  currentSkin: string;
  currentHat: string;
  achievements: Record<string, boolean>;
  customLevels: LevelData[];
  settings: GameSettings;
  adsRemoved: boolean;
  dailyStreak: number;
  lastDailyDate: string;
}
