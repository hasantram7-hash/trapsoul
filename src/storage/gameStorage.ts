import {
  SavedGameData,
  GameSettings,
  SkinItem,
  Achievement,
  LevelProgress,
  GhostFrame,
  LevelData,
} from '../types/game';

const STORAGE_KEY = 'TRAPSOUL_SAVE_V1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  sfxVolume: 0.5,
  musicVolume: 0.35,
  crtFilter: true,
  screenShake: true,
  touchControlsSize: 'normal',
  language: 'en',
  colorBlindMode: 'normal',
  showTimer: true,
  showGhost: true,
};

export const SKINS_LIST: SkinItem[] = [
  {
    id: 'cursed_wraith',
    name: 'Cursed Wraith',
    nameHi: 'शापित प्रेत',
    type: 'skin',
    bodyColor: '#4C1D95',
    accentColor: '#A855F7',
    eyeColor: '#FFFFFF',
    unlocked: true,
  },
  {
    id: 'silhouette_default',
    name: 'Soul Knight',
    nameHi: 'आत्मा योद्धा',
    type: 'skin',
    bodyColor: '#FFFFFF',
    accentColor: '#00E5FF',
    eyeColor: '#FFE600',
    unlocked: true,
  },
  {
    id: 'pumpkin_soul',
    name: 'Pumpkin Troll',
    nameHi: 'कद्दू भूत',
    type: 'skin',
    bodyColor: '#2b1104',
    accentColor: '#f97316',
    eyeColor: '#22c55e',
    unlocked: false,
    costDeaths: 20,
  },
  {
    id: 'golden_phantom',
    name: 'Golden Phantom',
    nameHi: 'सुनहरा साया',
    type: 'skin',
    bodyColor: '#3a2802',
    accentColor: '#eab308',
    eyeColor: '#ffffff',
    unlocked: false,
    costDeaths: 50,
  },
  {
    id: 'neon_demon',
    name: 'Neon Glitch',
    nameHi: 'नियॉन ग्लिच',
    type: 'skin',
    bodyColor: '#150824',
    accentColor: '#ec4899',
    eyeColor: '#06b6d4',
    unlocked: false,
    costAd: true,
  },
  {
    id: 'crimson_spectre',
    name: 'Crimson Spectre',
    nameHi: 'लाल प्रेत',
    type: 'skin',
    bodyColor: '#280509',
    accentColor: '#ef4444',
    eyeColor: '#facc15',
    unlocked: false,
    costDeaths: 100,
  },
];

export const HATS_LIST: SkinItem[] = [
  {
    id: 'hat_none',
    name: 'None',
    nameHi: 'कोई नहीं',
    type: 'hat',
    bodyColor: '',
    accentColor: '',
    eyeColor: '',
    hatType: 'none',
    unlocked: true,
  },
  {
    id: 'hat_horns',
    name: 'Demon Horns',
    nameHi: 'राक्षस सींग',
    type: 'hat',
    bodyColor: '',
    accentColor: '#ef4444',
    eyeColor: '',
    hatType: 'horns',
    unlocked: false,
    costDeaths: 15,
  },
  {
    id: 'hat_crown',
    name: 'Troll King Crown',
    nameHi: 'ट्रोल ताज',
    type: 'hat',
    bodyColor: '',
    accentColor: '#fbbf24',
    eyeColor: '',
    hatType: 'crown',
    unlocked: false,
    costDeaths: 75,
  },
  {
    id: 'hat_halo',
    name: 'Innocent Halo',
    nameHi: 'देवदूत चक्र',
    type: 'hat',
    bodyColor: '',
    accentColor: '#67e8f9',
    eyeColor: '',
    hatType: 'halo',
    unlocked: false,
    costAd: true,
  },
  {
    id: 'hat_troll',
    name: 'Troll Mask',
    nameHi: 'ट्रोल मुखौटा',
    type: 'hat',
    bodyColor: '',
    accentColor: '#ffffff',
    eyeColor: '',
    hatType: 'troll',
    unlocked: false,
    costDeaths: 150,
  },
  {
    id: 'hat_tophat',
    name: 'Gentleman Hat',
    nameHi: 'रईस टोपी',
    type: 'hat',
    bodyColor: '',
    accentColor: '#d97706',
    eyeColor: '',
    hatType: 'tophat',
    unlocked: false,
    costAd: true,
  },
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
  {
    id: 'first_blood',
    title: 'First Blood',
    titleHi: 'पहला रक्त',
    desc: 'Die for the very first time in TRAPSOUL.',
    descHi: 'ट्रैपसोल में अपनी पहली मौत प्राप्त करें।',
    icon: '💀',
    unlocked: false,
  },
  {
    id: 'century_deaths',
    title: 'Century of Agony',
    titleHi: 'कष्ट का शतक',
    desc: 'Reach 100 total deaths.',
    descHi: 'कुल 100 बार मरें।',
    icon: '💯',
    unlocked: false,
    maxProgress: 100,
  },
  {
    id: 'bonk_victim',
    title: 'Headache Deluxe',
    titleHi: 'सिरदर्द का तोहफ़ा',
    desc: 'Bump your head into an invisible ceiling block.',
    descHi: 'हवा में किसी अदृश्य ब्लॉक से अपना सिर फोड़ें।',
    icon: '🧱',
    unlocked: false,
  },
  {
    id: 'door_deceived',
    title: 'Wrong Door, Pal',
    titleHi: 'गलत दरवाज़ा, भाई',
    desc: 'Fall victim to a fake exit gravestone door.',
    descHi: 'नकली दरवाज़े के धोखे में आकर जान गंवाएं।',
    icon: '🚪',
    unlocked: false,
  },
  {
    id: 'speed_demon',
    title: 'Speed Demon',
    titleHi: 'रफ़्तार का भूत',
    desc: 'Clear any level in under 6 seconds.',
    descHi: 'किसी भी स्तर को 6 सेकंड से कम में पार करें।',
    icon: '⚡',
    unlocked: false,
  },
  {
    id: 'gravity_master',
    title: 'Ceiling Walker',
    titleHi: 'छत पर चलने वाला',
    desc: 'Clear a level while upside down in World 4.',
    descHi: 'संसार 4 में उल्टी ग्रेविटी में स्तर पार करें।',
    icon: '🌀',
    unlocked: false,
  },
  {
    id: 'world1_conqueror',
    title: 'Crypt Cleared',
    titleHi: 'कब्रिस्तान विजेता',
    desc: 'Beat all 10 levels of World 1.',
    descHi: 'संसार 1 के सभी 10 स्तर पार करें।',
    icon: '🏆',
    unlocked: false,
  },
  {
    id: 'level_architect',
    title: 'Level Architect',
    titleHi: 'नक्शाकार',
    desc: 'Create or test a custom level in the editor.',
    descHi: 'लेवल एडिटर में अपना स्तर बनाएं या टेस्ट करें।',
    icon: '✏️',
    unlocked: false,
  },
  {
    id: 'fashion_victim',
    title: 'Dressed for Funeral',
    titleHi: 'जनाज़े की तैयारी',
    desc: 'Equip any skin and hat at the same time.',
    descHi: 'एक साथ कोई स्किन और हैट पहनें।',
    icon: '🎩',
    unlocked: false,
  },
  {
    id: 'rage_proof',
    title: 'Rageproof Zen',
    titleHi: 'शांत मन',
    desc: 'Die 10 times in a single level and still beat it.',
    descHi: 'एक ही स्तर में 10 बार मरने के बाद भी उसे पार करें।',
    icon: '🧘',
    unlocked: false,
  },
];

export class GameStorage {
  private data: SavedGameData;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): SavedGameData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          totalDeaths: parsed.totalDeaths || 0,
          soulsTrapped: parsed.soulsTrapped || 0,
          stars: parsed.stars || 0,
          levels: parsed.levels || { '1': { cleared: false, bestTime: 0, deathCount: 0, stars: 0 } },
          unlockedSkins: [...new Set(['cursed_wraith', ...(parsed.unlockedSkins || ['silhouette_default'])])],
          currentSkin: parsed.currentSkin || 'cursed_wraith',
          currentHat: parsed.currentHat || 'hat_none',
          achievements: parsed.achievements || {},
          customLevels: parsed.customLevels || [],
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          adsRemoved: !!parsed.adsRemoved,
          dailyStreak: parsed.dailyStreak || 0,
          lastDailyDate: parsed.lastDailyDate || '',
        };
      }
    } catch (e) {
      console.warn('Failed to parse save data, initializing fresh', e);
    }

    return {
      totalDeaths: 0,
      soulsTrapped: 0,
      stars: 0,
      levels: { '1': { cleared: false, bestTime: 0, deathCount: 0, stars: 0 } },
      unlockedSkins: ['cursed_wraith', 'silhouette_default'],
      currentSkin: 'cursed_wraith',
      currentHat: 'hat_none',
      achievements: {},
      customLevels: [],
      settings: { ...DEFAULT_SETTINGS },
      adsRemoved: false,
      dailyStreak: 0,
      lastDailyDate: '',
    };
  }

  public save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  public getData(): SavedGameData {
    return this.data;
  }

  public recordDeath(levelId: number | string): number {
    this.data.totalDeaths++;
    const key = String(levelId);
    if (!this.data.levels[key]) {
      this.data.levels[key] = { cleared: false, bestTime: 0, deathCount: 0, stars: 0 };
    }

    this.data.levels[key].deathCount++;

    // Check death-based skin unlocks
    for (const skin of SKINS_LIST) {
      if (skin.costDeaths && this.data.totalDeaths >= skin.costDeaths) {
        this.unlockSkin(skin.id);
      }
    }
    for (const hat of HATS_LIST) {
      if (hat.costDeaths && this.data.totalDeaths >= hat.costDeaths) {
        this.unlockSkin(hat.id);
      }
    }

    this.checkAchievement('first_blood');
    if (this.data.totalDeaths >= 100) {
      this.checkAchievement('century_deaths');
    }

    this.save();
    return this.data.totalDeaths;
  }

  public recordSoulCollection(count: number = 1): number {
    this.data.soulsTrapped += Math.max(0, Math.floor(count));
    this.save();
    return this.data.soulsTrapped;
  }

  public recordLevelCleared(
    levelId: number | string,
    timeSec: number,
    ghostTrail?: GhostFrame[]
  ): { isNewClear: boolean; starsAwarded: number } {
    const key = String(levelId);
    if (!this.data.levels[key]) {
      this.data.levels[key] = { cleared: false, bestTime: 0, deathCount: 0, stars: 0 };
    }
    const lvl = this.data.levels[key];
    const isNewClear = !lvl.cleared;
    lvl.cleared = true;

    if (lvl.bestTime === 0 || timeSec < lvl.bestTime) {
      lvl.bestTime = Number(timeSec.toFixed(2));
      if (ghostTrail && ghostTrail.length > 0) {
        // Sample ghost trail to save storage space
        lvl.ghostTrail = ghostTrail.filter((_, idx) => idx % 2 === 0);
      }
    }

    // Award stars: 1 for clearing, 2 for under 20s, 3 for under 10s
    let stars = 1;
    if (timeSec < 15) stars = 2;
    if (timeSec < 8) stars = 3;
    if (stars > lvl.stars) {
      const diff = stars - lvl.stars;
      this.data.stars += diff;
      lvl.stars = stars;
    }

    // Unlock next level in progression if numeric
    if (typeof levelId === 'number' || !isNaN(Number(levelId))) {
      const nextId = String(Number(levelId) + 1);
      if (!this.data.levels[nextId]) {
        this.data.levels[nextId] = { cleared: false, bestTime: 0, deathCount: 0, stars: 0 };
      }
    }

    // Achievements check
    if (timeSec <= 6) {
      this.checkAchievement('speed_demon');
    }
    if (lvl.deathCount >= 10) {
      this.checkAchievement('rage_proof');
    }

    // Check World 1 completion
    let allWorld1Cleared = true;
    for (let i = 1; i <= 10; i++) {
      if (!this.data.levels[String(i)]?.cleared) {
        allWorld1Cleared = false;
        break;
      }
    }
    if (allWorld1Cleared) {
      this.checkAchievement('world1_conqueror');
    }

    this.save();
    return { isNewClear, starsAwarded: stars };
  }

  public unlockSkin(skinId: string) {
    if (!this.data.unlockedSkins.includes(skinId)) {
      this.data.unlockedSkins.push(skinId);
      this.save();
    }
  }

  public setSkin(skinId: string) {
    this.data.currentSkin = skinId;
    this.checkFashionAchievement();
    this.save();
  }

  public setHat(hatId: string) {
    this.data.currentHat = hatId;
    this.checkFashionAchievement();
    this.save();
  }

  private checkFashionAchievement() {
    if (
      this.data.currentSkin !== 'silhouette_default' &&
      this.data.currentSkin !== 'cursed_wraith' &&
      this.data.currentHat !== 'hat_none'
    ) {
      this.checkAchievement('fashion_victim');
    }
  }

  public checkAchievement(id: string) {
    if (!this.data.achievements[id]) {
      this.data.achievements[id] = true;
      this.save();
    }
  }

  public saveSettings(newSettings: Partial<GameSettings>) {
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.save();
  }

  public addCustomLevel(level: LevelData) {
    this.data.customLevels.push(level);
    this.checkAchievement('level_architect');
    this.save();
  }

  public removeAds() {
    this.data.adsRemoved = true;
    this.save();
  }

  public recordDailyClear(todayDate: string) {
    if (this.data.lastDailyDate !== todayDate) {
      this.data.dailyStreak++;
      this.data.lastDailyDate = todayDate;
      this.data.stars += 5; // Bonus 5 stars for daily completion!
      this.save();
    }
  }
}

export const gameStorage = new GameStorage();
