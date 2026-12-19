import { DEFAULT_CHARACTER_CONFIG, type CharacterConfig } from './characterConfig';
import type { SavedGameData } from './types/game';

export type WardrobeTab =
  | 'Skins'
  | 'Skin Tone'
  | 'Hair'
  | 'Face'
  | 'Outfit'
  | 'Hats'
  | 'Shoes'
  | 'Accessories'
  | 'Aura';

export type CharacterField = keyof CharacterConfig;

export type UnlockRequirement =
  | { type: 'free' }
  | { type: 'deaths'; count: number }
  | { type: 'level'; level: number }
  | { type: 'ad' };

export interface CharacterItem {
  id: string;
  name: string;
  field: CharacterField;
  tab: WardrobeTab;
  requirement: UnlockRequirement;
  color?: string;
  accent?: string;
  description?: string;
}

type ItemDefinition = [id: string, name: string, requirement: UnlockRequirement, color?: string, accent?: string];

const free: UnlockRequirement = { type: 'free' };
const deaths = (count: number): UnlockRequirement => ({ type: 'deaths', count });
const level = (number: number): UnlockRequirement => ({ type: 'level', level: number });
const ad: UnlockRequirement = { type: 'ad' };

function makeItems(
  field: CharacterField,
  tab: WardrobeTab,
  definitions: ItemDefinition[]
): CharacterItem[] {
  return definitions.map(([id, name, requirement, color, accent]) => ({
    id,
    name,
    field,
    tab,
    requirement,
    color,
    accent,
  }));
}

export const SKINS = makeItems('skin', 'Skins', [
  ['cursed_wraith', 'Cursed Wraith', free, '#4C1D95', '#A855F7'],
  ['silhouette_default', 'Soul Knight', free, '#F7FAFF', '#00E5FF'],
  ['pumpkin_soul', 'Pumpkin Troll', deaths(20), '#8A3B16', '#F97316'],
  ['golden_phantom', 'Golden Phantom', deaths(50), '#9A741A', '#FACC15'],
  ['neon_demon', 'Neon Glitch', ad, '#43225F', '#EC4899'],
  ['crimson_spectre', 'Crimson Spectre', deaths(100), '#70232B', '#EF4444'],
]);

export const SKIN_TONES = makeItems('skinTone', 'Skin Tone', [
  ['tone_light', 'Porcelain', free, '#F7D9C6'],
  ['tone_fair', 'Fair', free, '#F0BE9D'],
  ['tone_warm', 'Warm Sand', deaths(5), '#DDA27D'],
  ['tone_olive', 'Olive', level(2), '#C28A5C'],
  ['tone_caramel', 'Caramel', deaths(15), '#A96D45'],
  ['tone_cocoa', 'Cocoa', level(5), '#825438'],
  ['tone_mahogany', 'Mahogany', deaths(35), '#603A2D'],
  ['tone_ebony', 'Ebony', level(10), '#3C2928'],
]);

export const HAIR_STYLES = makeItems('hair', 'Hair', [
  ['hair_buzz', 'Buzz Cut', free],
  ['hair_spiky', 'Spiky Anime', level(2)],
  ['hair_mohawk', 'Mohawk', deaths(8)],
  ['hair_long', 'Long Straight', deaths(12)],
  ['hair_ponytail', 'Ponytail', level(4)],
  ['hair_afro', 'Afro', deaths(20)],
  ['hair_curly_bob', 'Curly Bob', level(6)],
  ['hair_man_bun', 'Man Bun', deaths(28)],
  ['hair_pompadour', 'Pompadour', level(8)],
  ['hair_twin_tails', 'Twin Tails', ad],
  ['hair_messy_emo', 'Messy Emo', deaths(40)],
  ['hair_bald', 'Bald', free],
]);

export const HAIR_COLORS = makeItems('hairColor', 'Hair', [
  ['hair_black', 'Black', free, '#17151A'],
  ['hair_brown', 'Brown', free, '#583321'],
  ['hair_blonde', 'Blonde', deaths(6), '#EFC65A'],
  ['hair_red', 'Red', deaths(10), '#B83232'],
  ['hair_blue', 'Blue', level(3), '#2584D8'],
  ['hair_pink', 'Pink', level(5), '#EC72B7'],
  ['hair_green', 'Green', deaths(18), '#55A95C'],
  ['hair_silver', 'Silver', deaths(25), '#AAB7C5'],
  ['hair_white', 'White', level(9), '#F5F5F1'],
  ['hair_rainbow', 'Rainbow', ad, 'rainbow'],
]);

export const FACES = makeItems('face', 'Face', [
  ['face_normal', 'Normal', free],
  ['face_angry', 'Angry', deaths(4)],
  ['face_happy', 'Happy', level(2)],
  ['face_shades', 'Cool Shades', deaths(12)],
  ['face_crying', 'Crying', level(4)],
  ['face_sleepy', 'Sleepy', free],
  ['face_evil_grin', 'Evil Grin', deaths(20)],
  ['face_wink', 'Wink', level(6)],
  ['face_scared', 'Scared', deaths(30)],
  ['face_dead_eyes', 'Dead Eyes (X_X)', ad],
]);

export const OUTFITS = makeItems('outfit', 'Outfit', [
  ['outfit_soul_knight', 'Soul Knight', free, '#E8F4F4', '#00D5E8'],
  ['outfit_ninja', 'Ninja', deaths(8), '#202634', '#C43B48'],
  ['outfit_hoodie', 'Hoodie Street', level(2), '#536179', '#FFB34C'],
  ['outfit_cyber', 'Cyber Suit', level(5), '#273B59', '#24E2E7'],
  ['outfit_samurai', 'Samurai Armor', deaths(25), '#762D35', '#E6B85C'],
  ['outfit_pirate', 'Pirate Coat', level(7), '#3C2630', '#D6B365'],
  ['outfit_astronaut', 'Astronaut', ad, '#DCE5EC', '#7FC9FF'],
  ['outfit_hero_cape', 'Hero Cape', deaths(35), '#214C80', '#F3D34A'],
  ['outfit_zombie', 'Zombie Rags', deaths(18), '#56664B', '#93D06A'],
  ['outfit_royal', 'Royal Prince', level(10), '#52347D', '#F2CC74'],
  ['outfit_hazmat', 'Hazmat', deaths(50), '#A3A52A', '#F4D84F'],
  ['outfit_pumpkin', 'Pumpkin Costume', ad, '#B84C20', '#F5A623'],
]);

export const HATS = makeItems('hat', 'Hats', [
  ['hat_none', 'No Hat', free],
  ['hat_horns', 'Horns', deaths(15), '#E55353'],
  ['hat_crown', 'Crown', level(5), '#F3C653'],
  ['hat_halo', 'Halo', ad, '#7DEBFA'],
  ['hat_tophat', 'Gentleman Hat', deaths(45), '#D89B43'],
  ['hat_troll', 'Troll Mask', deaths(150), '#F0F0E8'],
  ['hat_santa', 'Santa Hat', level(6), '#E64D54'],
  ['hat_diya', 'Festival Diya', level(3), '#FFB83D'],
  ['hat_cap', 'Cap', free, '#316EB5'],
  ['hat_beanie', 'Beanie', deaths(5), '#D35467'],
  ['hat_hockey_mask', 'Hockey Mask', deaths(22), '#D8D6C7'],
  ['hat_kitsune', 'Kitsune Mask', level(8), '#EEE6D7'],
  ['hat_headphones', 'Headphones', ad, '#8B5CF6'],
  ['hat_cowboy', 'Cowboy Hat', deaths(32), '#A8743D'],
  ['hat_oni', 'Oni Mask', level(11), '#B93240'],
  ['hat_visor', 'Neon Visor', deaths(60), '#282C3A', '#24E2E7'],
  ['hat_pumpkin', 'Pumpkin Mask', level(12), '#E36C27'],
]);

export const SHOES = makeItems('shoes', 'Shoes', [
  ['shoes_sneakers', 'Sneakers', free, '#E8F4F4', '#00D5E8'],
  ['shoes_boots', 'Boots', deaths(10), '#65452F'],
  ['shoes_sandals', 'Sandals', level(3), '#A96F44'],
  ['shoes_rocket', 'Rocket Boots', ad, '#768AA1', '#24E2E7'],
  ['shoes_slippers', 'Slippers', deaths(5), '#9A6CBD'],
  ['shoes_barefoot', 'Barefoot', level(6), '#B5825D'],
]);

export const ACCESSORIES = makeItems('accessory', 'Accessories', [
  ['accessory_none', 'None', free],
  ['accessory_sunglasses', 'Sunglasses', free, '#151922'],
  ['accessory_scarf', 'Scarf', deaths(8), '#E34D59'],
  ['accessory_cape', 'Cape', level(4), '#5B2C82'],
  ['accessory_angel_wings', 'Angel Wings', ad, '#F5F8FF'],
  ['accessory_demon_wings', 'Demon Wings', deaths(28), '#8F2838'],
  ['accessory_backpack', 'Backpack', level(7), '#8B683E'],
  ['accessory_katana', 'Katana on Back', deaths(45), '#C9D3DC'],
]);

export const AURAS = makeItems('aura', 'Aura', [
  ['aura_none', 'None', free],
  ['aura_fire', 'Fire', deaths(10), '#F05A32'],
  ['aura_ice', 'Ice', level(3), '#54D9F5'],
  ['aura_lightning', 'Lightning', level(6), '#E3E74A'],
  ['aura_shadow', 'Shadow', deaths(24), '#9D55E8'],
  ['aura_rainbow', 'Rainbow', ad, 'rainbow'],
  ['aura_stars', 'Stars', level(10), '#F4DB7D'],
]);

export const CHARACTER_ITEMS: CharacterItem[] = [
  ...SKINS,
  ...SKIN_TONES,
  ...HAIR_STYLES,
  ...HAIR_COLORS,
  ...FACES,
  ...OUTFITS,
  ...HATS,
  ...SHOES,
  ...ACCESSORIES,
  ...AURAS,
];

export const ITEMS_BY_ID = new Map(CHARACTER_ITEMS.map((item) => [item.id, item]));

export function isCharacterItemUnlocked(
  item: CharacterItem,
  saveData: SavedGameData,
  adUnlockedItems: string[]
): boolean {
  switch (item.requirement.type) {
    case 'free':
      return true;
    case 'deaths':
      return saveData.totalDeaths >= item.requirement.count;
    case 'level':
      return Boolean(saveData.levels[String(item.requirement.level)]?.cleared);
    case 'ad':
      return adUnlockedItems.includes(item.id);
  }
}

export function requirementLabel(item: CharacterItem): string {
  switch (item.requirement.type) {
    case 'free':
      return 'Free';
    case 'deaths':
      return `Die ${item.requirement.count} times`;
    case 'level':
      return `Clear level ${item.requirement.level}`;
    case 'ad':
      return 'Watch sponsor ad';
  }
}

export function randomUnlockedConfig(
  saveData: SavedGameData,
  adUnlockedItems: string[]
): CharacterConfig {
  const fields: CharacterField[] = [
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
  const next: CharacterConfig = { ...DEFAULT_CHARACTER_CONFIG };
  for (const field of fields) {
    const available = CHARACTER_ITEMS.filter(
      (item) => item.field === field && isCharacterItemUnlocked(item, saveData, adUnlockedItems)
    );
    next[field] = available[Math.floor(Math.random() * available.length)]?.id ?? DEFAULT_CHARACTER_CONFIG[field];
  }
  return next;
}
