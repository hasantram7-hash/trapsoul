export interface CharacterConfig {
  skin: string;
  skinTone: string;
  hair: string;
  hairColor: string;
  face: string;
  hat: string;
  outfit: string;
  shoes: string;
  accessory: string;
  aura: string;
}

export const DEFAULT_CHARACTER_CONFIG: CharacterConfig = {
  skin: 'cursed_wraith',
  skinTone: 'tone_light',
  hair: 'hair_bald',
  hairColor: 'hair_black',
  face: 'face_normal',
  hat: 'hat_none',
  outfit: 'outfit_soul_knight',
  shoes: 'shoes_sneakers',
  accessory: 'accessory_none',
  aura: 'aura_none',
};

const CONFIG_KEY = 'TRAPSOUL_CHARACTER_CONFIG_V1';
const AD_UNLOCKS_KEY = 'TRAPSOUL_CHARACTER_AD_UNLOCKS_V1';
const CONFIG_FIELDS: (keyof CharacterConfig)[] = [
  'skin',
  'skinTone',
  'hair',
  'hairColor',
  'face',
  'hat',
  'outfit',
  'shoes',
  'accessory',
  'aura',
];

export function loadCharacterConfig(fallback: Partial<CharacterConfig> = {}): CharacterConfig {
  const config = { ...DEFAULT_CHARACTER_CONFIG, ...fallback };
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return config;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return config;

    const saved = parsed as Record<string, unknown>;
    for (const field of CONFIG_FIELDS) {
      if (typeof saved[field] === 'string') {
        config[field] = saved[field];
      }
    }
  } catch (error) {
    console.warn('Failed to load character configuration', error);
  }
  return config;
}

export function saveCharacterConfig(config: CharacterConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save character configuration', error);
  }
}

export function loadAdUnlockedItems(): string[] {
  try {
    const raw = localStorage.getItem(AD_UNLOCKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch (error) {
    console.warn('Failed to load character unlocks', error);
    return [];
  }
}

export function saveAdUnlockedItems(ids: string[]): void {
  try {
    localStorage.setItem(AD_UNLOCKS_KEY, JSON.stringify([...new Set(ids)]));
  } catch (error) {
    console.error('Failed to save character unlocks', error);
  }
}
