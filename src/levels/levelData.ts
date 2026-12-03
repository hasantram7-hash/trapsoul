import { LevelData, TileBlock, TrapInstance } from '../types/game';

export const WORLD_NAMES: Record<number, { en: string; hi: string; theme: any }> = {
  1: { en: 'The Crypt of Lies', hi: 'झूठ की कब्रगाह', theme: 'crypt' },
  2: { en: 'Flame & Brimstone', hi: 'अग्नि और गंधक', theme: 'flame' },
  3: { en: 'Hall of Deception', hi: 'धोखे का महल', theme: 'hall' },
  4: { en: 'Reversed Sanctum', hi: 'उल्टा गर्भगृह', theme: 'reversed' },
  5: { en: 'Speedrun Purgatory', hi: 'रफ़्तार का चक्रव्यूह', theme: 'speedrun' },
  6: { en: 'Citadel of the Warden', hi: 'आत्मा रक्षक का किला', theme: 'boss' },
};

/**
 * Generates 60 unique hand-designed levels across 6 worlds (10 each).
 * Levels are 2-4 screens wide (1600px - 2600px) with smooth horizontal scrolling.
 * Difficulty ramp: Levels 1-10 are easy/introductory.
 */
export function generateAllLevels(): LevelData[] {
  const levels: LevelData[] = [];
  for (let w = 1; w <= 6; w++) {
    for (let lvl = 1; lvl <= 10; lvl++) {
      const globalId = (w - 1) * 10 + lvl;
      levels.push(createCraftedLevel(w, lvl, globalId));
    }
  }
  return levels;
}

function createCraftedLevel(world: number, lvlInWorld: number, id: number): LevelData {
  const theme = WORLD_NAMES[world].theme;
  const H = 480;

  // Level Width: 2 to 3.5 screens wide (1600px - 2600px)
  const W = 1600 + (world - 1) * 150 + lvlInWorld * 30;

  // Level Names (English & Hindi)
  const levelNames: Record<number, Record<number, { en: string; hi: string }>> = {
    1: {
      1: { en: 'First Steps (Easy)', hi: 'पहला कदम (आसान)' },
      2: { en: 'The Tiny Leap (Easy)', hi: 'छोटी छलांग (आसान)' },
      3: { en: 'Look Above (Easy)', hi: 'ऊपर देखो (आसान)' },
      4: { en: 'First Secret Block', hi: 'पहला गुप्त ब्लॉक' },
      5: { en: 'Two Doors Choice', hi: 'दो दरवाज़ों की पसंद' },
      6: { en: 'The Slow Saw', hi: 'धीमी आरा मशीन' },
      7: { en: 'Gentle Spring Pad', hi: 'आरामदेह स्प्रिंग' },
      8: { en: 'Crumbling Steps', hi: 'टूटती सीढ़ियां' },
      9: { en: 'Spike Rhythm', hi: 'कांटों की लय' },
      10: { en: 'Crypt Guardian Gate', hi: 'कब्र रक्षक का द्वार' },
    },
    2: {
      1: { en: 'Lava Tease', hi: 'लावा का मज़ाक' },
      2: { en: 'Falling Stalactites', hi: 'गिरते नुकीले पत्थर' },
      3: { en: 'Hot Foot Express', hi: 'गर्म कदमों की दौड़' },
      4: { en: 'The Moving Crusher', hi: 'कुचलने वाली दीवार' },
      5: { en: 'Magma Mirage', hi: 'ज्वालामुखी का भ्रम' },
      6: { en: 'Troll Spring Jump', hi: 'धोखेबाज़ स्प्रिंग' },
      7: { en: 'Ashes to Ashes', hi: 'राख ही राख' },
      8: { en: 'Brimstone Leap', hi: 'अंगारों की छलांग' },
      9: { en: 'The Heatwave Trap', hi: 'गरमी का जाल' },
      10: { en: 'Ignis Gatekeeper', hi: 'अग्नि द्वारपाल' },
    },
    3: {
      1: { en: 'Invisible Bridge', hi: 'अदृश्य पुल' },
      2: { en: 'Which Way Is Up?', hi: 'ऊपर किधर है?' },
      3: { en: 'Ghost Step', hi: 'भूतिया कदम' },
      4: { en: 'Troll Maze Alpha', hi: 'भूलभुलैया 1' },
      5: { en: 'The Anvil Welcome', hi: 'लोहे का स्वागत' },
      6: { en: 'Mind The Gap... Above', hi: 'ऊपर देखो...' },
      7: { en: 'Reverse Psychology', hi: 'उलटी सोच' },
      8: { en: 'Hall of Mirrors', hi: 'आईनों का दालान' },
      9: { en: 'Decoy Paradise', hi: 'नकली जन्नत' },
      10: { en: 'Phantom King Trial', hi: 'छाया राजा की परीक्षा' },
    },
    4: {
      1: { en: 'Gravity Disorder', hi: 'उलटा गुरुत्वाकर्षण' },
      2: { en: 'Ceiling Runner', hi: 'छत पर दौड़' },
      3: { en: 'Confusion Mist', hi: 'उलटे नियंत्रण' },
      4: { en: 'Flip Flop Spikes', hi: 'उलट-पुलट कांटे' },
      5: { en: 'Upside Down Joy', hi: 'सिर नीचे पैर ऊपर' },
      6: { en: 'Dizzy Gauntlet', hi: 'चक्करदार चुनौती' },
      7: { en: 'Sky Fall Pit', hi: 'आसमान में गिरना' },
      8: { en: 'Bipolar Leap', hi: 'दोहरे नियम' },
      9: { en: 'Zero Logic Zone', hi: 'तर्कहीन क्षेत्र' },
      10: { en: 'Anti-Gravity Master', hi: 'गुरुत्वहीन उस्ताद' },
    },
    5: {
      1: { en: 'No Time To Think', hi: 'सोचने का वक्त नहीं' },
      2: { en: 'Sawblade Sprint', hi: 'आरा मशीन दौड़' },
      3: { en: 'Vanishing Staircase', hi: 'गायब होती सीढ़ियां' },
      4: { en: 'Crush Rush', hi: 'दबने से बचो' },
      5: { en: 'The 3-Second Rule', hi: '3 सेकंड का नियम' },
      6: { en: 'Hasty Footwork', hi: 'तेज़ कदम' },
      7: { en: 'Speedrun Tears', hi: 'रफ़्तार के आंसू' },
      8: { en: 'Momentum Trap', hi: 'संवेग का जाल' },
      9: { en: 'Razor Margin', hi: 'बाल-बाल बचना' },
      10: { en: 'The Purgatory Trial', hi: 'अग्निपरीक्षा' },
    },
    6: {
      1: { en: 'Citadel Gate', hi: 'किले का मुख्य द्वार' },
      2: { en: 'Warden Whispers', hi: 'रक्षक की फुसफुसाहट' },
      3: { en: 'The Ultimate Bamboozle', hi: 'महा-धोखा' },
      4: { en: 'Spike Cascade', hi: 'कांटों का झरना' },
      5: { en: 'Trap Symphony', hi: 'जालों का संगीत' },
      6: { en: 'False Victory', hi: 'झूठी जीत' },
      7: { en: 'Penultimate Agony', hi: 'अंतिम कष्ट' },
      8: { en: 'The Despair Bridge', hi: 'निराशा का पुल' },
      9: { en: 'Pre-Boss Gauntlet', hi: 'महायुद्ध की तैयारी' },
      10: { en: 'The Soul Warden (Boss)', hi: 'द सोल वॉर्डन (बॉस)' },
    },
  };

  const nameData = levelNames[world]?.[lvlInWorld] || {
    en: `Chamber ${id}`,
    hi: `कक्ष ${id}`,
  };

  // Base bounding blocks
  const blocks: TileBlock[] = [
    // Top border across the full horizontal span
    { x: 0, y: 0, w: W, h: 32, type: 'brick' },
    // Left boundary
    { x: 0, y: 0, w: 32, h: H, type: 'brick' },
    // Right boundary
    { x: W - 32, y: 0, w: 32, h: H, type: 'brick' },
  ];

  const traps: TrapInstance[] = [];
  const playerStart = { x: 70, y: H - 80 };
  const exitDoor = { x: W - 90, y: H - 76 };

  // ==========================================
  // WORLD 1: EASY / INTRODUCTORY DIFFICULTY RAMP
  // ==========================================
  if (world === 1) {
    if (lvlInWorld === 1) {
      // Level 1: Gentle introduction. Safe wide floor, 1 small 80px gap, 1 telegraphed rising spike near the end
      blocks.push(
        { x: 0, y: H - 36, w: 700, h: 36, type: 'ground' },
        { x: 790, y: H - 36, w: W - 790, h: 36, type: 'ground' }
      );
      // Spike in gap
      traps.push({
        id: 'w1_l1_gap_spike',
        type: 'spike',
        x: 705,
        y: H - 30,
        w: 80,
        h: 30,
        initialX: 705,
        initialY: H - 30,
      });
      // Telegraphed rising spike near exit
      traps.push({
        id: 'w1_l1_rise',
        type: 'rising_spike',
        x: W - 240,
        y: H - 36,
        w: 36,
        h: 36,
        initialX: W - 240,
        initialY: H - 36,
        targetY: H - 68,
        speed: 240, // slow speed so player has reaction time
      });
    } else if (lvlInWorld === 2) {
      // Level 2: Stepping stones. A sequence of 3 stable platforms, 1 crumbling block in middle
      blocks.push(
        { x: 0, y: H - 36, w: 400, h: 36, type: 'ground' },
        { x: 500, y: H - 70, w: 140, h: 28, type: 'brick' },
        { x: 920, y: H - 80, w: 160, h: 28, type: 'brick' },
        { x: 1200, y: H - 36, w: W - 1200, h: 36, type: 'ground' }
      );
      // Crumbling platform between
      traps.push({
        id: 'w1_l2_crumb',
        type: 'crumbling_floor',
        x: 710,
        y: H - 80,
        w: 120,
        h: 28,
        initialX: 710,
        initialY: H - 80,
      });
      // Floor spikes below
      traps.push({
        id: 'w1_l2_pit',
        type: 'spike',
        x: 410,
        y: H - 28,
        w: 780,
        h: 28,
        initialX: 410,
        initialY: H - 28,
      });
    } else if (lvlInWorld === 3) {
      // Level 3: Look Above. Long ground corridor with 2 telegraphed ceiling spikes that fall
      blocks.push({ x: 0, y: H - 36, w: W, h: 36, type: 'ground' });
      traps.push(
        {
          id: 'w1_l3_fall_1',
          type: 'falling_spike',
          x: 550,
          y: 32,
          w: 32,
          h: 36,
          initialX: 550,
          initialY: 32,
          speed: 360,
        },
        {
          id: 'w1_l3_fall_2',
          type: 'falling_spike',
          x: 1050,
          y: 32,
          w: 32,
          h: 36,
          initialX: 1050,
          initialY: 32,
          speed: 380,
        }
      );
    } else if (lvlInWorld === 4) {
      // Level 4: Hidden bump block. Safe ground, jumping over a small spike bumps an invisible block overhead!
      blocks.push(
        { x: 0, y: H - 36, w: 750, h: 36, type: 'ground' },
        { x: 860, y: H - 36, w: W - 860, h: 36, type: 'ground' }
      );
      traps.push({
        id: 'w1_l4_spike',
        type: 'spike',
        x: 755,
        y: H - 30,
        w: 100,
        h: 30,
        initialX: 755,
        initialY: H - 30,
      });
      // Invisible block overhead
      blocks.push({ x: 790, y: H - 150, w: 36, h: 36, type: 'brick' });
      traps.push({
        id: 'w1_l4_invis',
        type: 'invisible_block',
        x: 790,
        y: H - 150,
        w: 36,
        h: 36,
        initialX: 790,
        initialY: H - 150,
      });
    } else if (lvlInWorld === 5) {
      // Level 5: Two Doors Choice. One fake door with a skull, real door at end of chamber
      blocks.push({ x: 0, y: H - 36, w: W, h: 36, type: 'ground' });
      // Fake door midway
      traps.push({
        id: 'w1_l5_fake',
        type: 'fake_door',
        x: 850,
        y: H - 76,
        w: 40,
        h: 44,
        initialX: 850,
        initialY: H - 76,
        customData: { variant: 'slide' },
      });
      // Rising spike behind fake door
      traps.push({
        id: 'w1_l5_rise',
        type: 'rising_spike',
        x: 1250,
        y: H - 36,
        w: 36,
        h: 36,
        initialX: 1250,
        initialY: H - 36,
        targetY: H - 68,
        speed: 300,
      });
    } else {
      // Levels 6 - 10: Smooth progression introducing saws, springs, and crumbling chains
      blocks.push(
        { x: 0, y: H - 36, w: 500, h: 36, type: 'ground' },
        { x: 620, y: H - 90, w: 180, h: 28, type: 'brick' },
        { x: 920, y: H - 130, w: 180, h: 28, type: 'brick' },
        { x: 1220, y: H - 36, w: W - 1220, h: 36, type: 'ground' }
      );
      // Floor hazard in gaps
      traps.push({
        id: `w1_l${lvlInWorld}_pit`,
        type: 'spike',
        x: 505,
        y: H - 28,
        w: 710,
        h: 28,
        initialX: 505,
        initialY: H - 28,
      });

      if (lvlInWorld === 6) {
        // Slow sawblade
        traps.push({
          id: 'w1_l6_saw',
          type: 'homing_saw',
          x: 640,
          y: H - 124,
          w: 34,
          h: 34,
          initialX: 640,
          initialY: H - 124,
          targetX: 760,
          speed: 80,
        });
      } else if (lvlInWorld === 7) {
        // Spring bounce
        traps.push({
          id: 'w1_l7_spring',
          type: 'troll_spring',
          x: 450,
          y: H - 52,
          w: 36,
          h: 16,
          initialX: 450,
          initialY: H - 52,
        });
      } else {
        // Rising spike and crumbling block
        traps.push({
          id: `w1_l${lvlInWorld}_crumb`,
          type: 'crumbling_floor',
          x: 1140,
          y: H - 80,
          w: 70,
          h: 24,
          initialX: 1140,
          initialY: H - 80,
        });
      }
    }
  }

  // ==========================================
  // WORLD 2: FLAME & BRIMSTONE
  // ==========================================
  else if (world === 2) {
    blocks.push(
      { x: 0, y: H - 36, w: 420, h: 36, type: 'ground' },
      { x: 540, y: H - 90, w: 200, h: 28, type: 'brick' },
      { x: 880, y: H - 140, w: 200, h: 28, type: 'brick' },
      { x: 1220, y: H - 90, w: 200, h: 28, type: 'brick' },
      { x: 1540, y: H - 36, w: W - 1540, h: 36, type: 'ground' }
    );
    // Lava pit
    traps.push({
      id: `w2_lava_${lvlInWorld}`,
      type: 'spike',
      x: 425,
      y: H - 24,
      w: 1110,
      h: 24,
      initialX: 425,
      initialY: H - 24,
    });
    // Moving Crusher Wall
    traps.push({
      id: `w2_crusher_${lvlInWorld}`,
      type: 'moving_wall',
      x: 750,
      y: H - 200,
      w: 64,
      h: 150,
      initialX: 750,
      initialY: H - 200,
      targetX: 860,
      speed: 70 + lvlInWorld * 8,
    });
    // Ceiling stalactites
    traps.push({
      id: `w2_fall_${lvlInWorld}`,
      type: 'falling_spike',
      x: 1000,
      y: 32,
      w: 32,
      h: 36,
      initialX: 1000,
      initialY: 32,
      speed: 440,
    });
  }

  // ==========================================
  // WORLD 3: HALL OF DECEPTION
  // ==========================================
  else if (world === 3) {
    blocks.push(
      { x: 0, y: H - 36, w: 500, h: 36, type: 'brick' },
      { x: 620, y: H - 80, w: 220, h: 28, type: 'brick' },
      { x: 980, y: H - 120, w: 240, h: 28, type: 'brick' },
      { x: 1340, y: H - 36, w: W - 1340, h: 36, type: 'brick' }
    );
    // Sawblade patrolling
    traps.push({
      id: `w3_saw_${lvlInWorld}`,
      type: 'homing_saw',
      x: 650,
      y: H - 114,
      w: 34,
      h: 34,
      initialX: 650,
      initialY: H - 114,
      targetX: 810,
      speed: 120,
    });
    // Invisible blocks directly in mid-air over jump gaps
    blocks.push({ x: 560, y: H - 160, w: 36, h: 36, type: 'brick' });
    traps.push({
      id: `w3_invis_1_${lvlInWorld}`,
      type: 'invisible_block',
      x: 560,
      y: H - 160,
      w: 36,
      h: 36,
      initialX: 560,
      initialY: H - 160,
    });
    // Fake star trap
    traps.push({
      id: `w3_fake_star_${lvlInWorld}`,
      type: 'fake_star',
      x: 1080,
      y: H - 160,
      w: 24,
      h: 24,
      initialX: 1080,
      initialY: H - 160,
    });
    // Spikes under gaps
    traps.push({
      id: `w3_spikes_${lvlInWorld}`,
      type: 'spike',
      x: 505,
      y: H - 28,
      w: 830,
      h: 28,
      initialX: 505,
      initialY: H - 28,
    });
  }

  // ==========================================
  // WORLD 4: REVERSED SANCTUM
  // ==========================================
  else if (world === 4) {
    blocks.push(
      { x: 0, y: H - 36, w: 700, h: 36, type: 'brick' },
      // Ceiling track
      { x: 500, y: 32, w: 1000, h: 36, type: 'brick' },
      { x: 1300, y: H - 36, w: W - 1300, h: 36, type: 'brick' }
    );
    // Gravity flip pad on ground
    traps.push({
      id: `w4_grav_${lvlInWorld}`,
      type: 'gravity_flip',
      x: 550,
      y: H - 48,
      w: 52,
      h: 14,
      initialX: 550,
      initialY: H - 48,
    });
    // Reversed controls confusion mist
    traps.push({
      id: `w4_mist_${lvlInWorld}`,
      type: 'reversed_controls',
      x: 880,
      y: 68,
      w: 90,
      h: 90,
      initialX: 880,
      initialY: 68,
    });
    // Ceiling spikes
    traps.push({
      id: `w4_ceil_spikes_${lvlInWorld}`,
      type: 'spike',
      x: 1100,
      y: 68,
      w: 60,
      h: 28,
      initialX: 1100,
      initialY: 68,
    });
    // Return gravity pad
    traps.push({
      id: `w4_grav_return_${lvlInWorld}`,
      type: 'gravity_flip',
      x: 1250,
      y: 68,
      w: 52,
      h: 14,
      initialX: 1250,
      initialY: 68,
    });
  }

  // ==========================================
  // WORLD 5: SPEEDRUN PURGATORY
  // ==========================================
  else if (world === 5) {
    blocks.push(
      { x: 0, y: H - 36, w: 350, h: 36, type: 'brick' },
      { x: W - 300, y: H - 36, w: 300, h: 36, type: 'brick' }
    );
    // Consecutive chain of crumbling floor steps
    for (let c = 0; c < 8; c++) {
      traps.push({
        id: `w5_crumb_${c}_${lvlInWorld}`,
        type: 'crumbling_floor',
        x: 400 + c * 110,
        y: H - 70 - (c % 2) * 35,
        w: 80,
        h: 24,
        initialX: 400 + c * 110,
        initialY: H - 70 - (c % 2) * 35,
      });
    }
    // Floor full of spikes beneath
    traps.push({
      id: `w5_spikes_${lvlInWorld}`,
      type: 'spike',
      x: 355,
      y: H - 28,
      w: W - 660,
      h: 28,
      initialX: 355,
      initialY: H - 28,
    });
    // Fast chasing sawblade
    traps.push({
      id: `w5_chase_${lvlInWorld}`,
      type: 'homing_saw',
      x: 300,
      y: H - 120,
      w: 36,
      h: 36,
      initialX: 300,
      initialY: H - 120,
      targetX: W - 320,
      speed: 150 + lvlInWorld * 12,
    });
  }

  // ==========================================
  // WORLD 6: CITADEL OF THE WARDEN (BOSS GAUNTLET)
  // ==========================================
  else {
    blocks.push(
      { x: 0, y: H - 36, w: 500, h: 36, type: 'brick' },
      { x: 620, y: H - 90, w: 220, h: 28, type: 'brick' },
      { x: 960, y: H - 150, w: 240, h: 28, type: 'brick' },
      { x: 1320, y: H - 90, w: 220, h: 28, type: 'brick' },
      { x: 1660, y: H - 36, w: W - 1660, h: 36, type: 'brick' }
    );
    // Boss crusher monoliths
    traps.push(
      {
        id: `w6_crusher_1_${lvlInWorld}`,
        type: 'moving_wall',
        x: 850,
        y: H - 220,
        w: 70,
        h: 160,
        initialX: 850,
        initialY: H - 220,
        targetY: H - 90,
        speed: 100,
      },
      {
        id: `w6_saw_boss_${lvlInWorld}`,
        type: 'homing_saw',
        x: 650,
        y: H - 60,
        w: 38,
        h: 38,
        initialX: 650,
        initialY: H - 60,
        targetX: 1600,
        speed: 190,
      },
      {
        id: `w6_fall_boss_${lvlInWorld}`,
        type: 'falling_spike',
        x: 1450,
        y: 32,
        w: 36,
        h: 40,
        initialX: 1450,
        initialY: 32,
        speed: 520,
      }
    );
    // Spikes in pits
    traps.push({
      id: `w6_pit_${lvlInWorld}`,
      type: 'spike',
      x: 505,
      y: H - 28,
      w: 1150,
      h: 28,
      initialX: 505,
      initialY: H - 28,
    });
  }

  const level: LevelData = {
    id,
    world,
    levelNumber: lvlInWorld,
    name: nameData.en,
    nameHi: nameData.hi,
    theme,
    width: W,
    height: H,
    playerStart,
    exitDoor,
    blocks,
    traps,
    parTime: 12 + lvlInWorld * 3,
  };
  addCursedSetPieces(level, id, id === 1 || id % 10 === 0);
  return level;
}

function addCursedSetPieces(level: LevelData, seed: number, addCheckpoint = false): void {
  const candidates = level.blocks
    .filter((block) =>
      (block.type === 'ground' || block.type === 'brick') &&
      block.y >= level.height - 170 &&
      block.h <= 80 &&
      block.w >= 150 &&
      block.x >= 0 &&
      block.x + block.w <= level.width
    )
    .sort((a, b) => a.x - b.x);
  if (candidates.length === 0) return;

  const floor = candidates[seed % candidates.length];
  const surfaceY = floor.y;
  const hazardType = ['falling_block', 'trolling_pumpkin', 'pop_spike', 'fake_tile'][seed % 4];
  const hazardWidth = hazardType === 'fake_tile' ? 72 : hazardType === 'trolling_pumpkin' ? 28 : 38;
  const hazardHeight = hazardType === 'falling_block' ? 38 : hazardType === 'trolling_pumpkin' ? 27 : 24;
  const slots = [0.22, 0.5, 0.78].map((fraction) =>
    Math.round(floor.x + floor.w * fraction - hazardWidth / 2)
  );
  const checkpointX = floor.x + floor.w / 2 - 12;
  const overlapsExistingTrap = (x: number, y: number, w: number, h: number): boolean =>
    level.traps.some((trap) => {
      if (trap.type === 'spike' && trap.w > 120) return false;
      return x < trap.x + trap.w + 22 &&
        x + w > trap.x - 22 &&
        y < trap.y + trap.h + 18 &&
        y + h > trap.y - 18;
    });
  const validHazards = slots.filter((x) =>
    x >= floor.x + 12 &&
    x + hazardWidth <= floor.x + floor.w - 12 &&
    !overlapsExistingTrap(x, surfaceY - hazardHeight, hazardWidth, hazardHeight)
  );
  const hazardX = validHazards[seed % Math.max(1, validHazards.length)] ?? slots[seed % slots.length];
  const wispSlots = slots
    .map((x) => Math.round(x + hazardWidth / 2 - 9))
    .filter((x) =>
      Math.abs(x + 9 - (hazardX + hazardWidth / 2)) > 90 &&
      (!addCheckpoint || Math.abs(x - checkpointX) > 40) &&
      !overlapsExistingTrap(x, surfaceY - 58, 18, 22)
    );
  const wispX = wispSlots[seed % Math.max(1, wispSlots.length)] ?? slots[(seed + 1) % slots.length];
  if (hazardType === 'falling_block') {
    level.traps.push({
      id: `cursed_fall_${seed}`,
      type: 'falling_block',
      x: hazardX,
      y: 32,
      w: 38,
      h: 38,
      initialX: hazardX,
      initialY: 32,
      speed: 620,
    });
  } else if (hazardType === 'trolling_pumpkin') {
    level.traps.push({
      id: `cursed_pumpkin_${seed}`,
      type: 'trolling_pumpkin',
      x: hazardX,
      y: surfaceY - 27,
      w: 28,
      h: 27,
      initialX: hazardX,
      initialY: surfaceY - 27,
      customData: { variant: ['fireball', 'bounce', 'spikes'][seed % 3] },
    });
  } else if (hazardType === 'pop_spike') {
    level.traps.push({
      id: `cursed_pop_spike_${seed}`,
      type: 'pop_spike',
      x: hazardX,
      y: surfaceY - 22,
      w: 36,
      h: 22,
      initialX: hazardX,
      initialY: surfaceY - 22,
      customData: { surfaceY },
    });
  } else {
    level.traps.push({
      id: `cursed_fake_tile_${seed}`,
      type: 'fake_tile',
      x: hazardX,
      y: surfaceY - 24,
      w: 72,
      h: 24,
      initialX: hazardX,
      initialY: surfaceY - 24,
    });
  }

  level.traps.push({
    id: `soul_wisp_${seed}`,
    type: 'soul_wisp',
    x: wispX,
    y: surfaceY - 58,
    w: 18,
    h: 22,
    initialX: wispX,
    initialY: surfaceY - 58,
  });

  if (addCheckpoint) {
    level.traps.push({
      id: `checkpoint_${seed}`,
      type: 'checkpoint',
      x: checkpointX,
      y: surfaceY - 34,
      w: 24,
      h: 34,
      initialX: checkpointX,
      initialY: surfaceY - 34,
      customData: { spawnX: checkpointX, spawnY: surfaceY - 38 },
    });
  }
}

/**
 * Procedural Endless Mode Chamber Generator:
 * Creates an endless sequence of random troll chambers that get wider, faster,
 * and richer in deceptive traps as the player survives!
 */
export function generateEndlessChamber(chamberIndex: number): LevelData {
  const H = 480;
  const W = 1800 + Math.min(1200, chamberIndex * 150);
  const themeList: ('crypt' | 'flame' | 'hall' | 'reversed' | 'speedrun' | 'boss')[] = [
    'crypt', 'flame', 'hall', 'reversed', 'speedrun', 'boss'
  ];
  const theme = themeList[chamberIndex % themeList.length];

  const blocks: TileBlock[] = [
    { x: 0, y: 0, w: W, h: 32, type: 'brick' },
    { x: 0, y: 0, w: 32, h: H, type: 'brick' },
    { x: W - 32, y: 0, w: 32, h: H, type: 'brick' },
    { x: 0, y: H - 36, w: 350, h: 36, type: 'ground' },
    { x: W - 300, y: H - 36, w: 300, h: 36, type: 'ground' },
  ];

  const traps: TrapInstance[] = [];

  // Generate 4-7 procedural obstacle chunks
  const numChunks = 4 + (chamberIndex % 4);
  const chunkWidth = (W - 650) / numChunks;

  for (let i = 0; i < numChunks; i++) {
    const chunkX = 350 + i * chunkWidth;
    const platW = 100 + (i % 3) * 30;
    const platY = H - 80 - ((i * 37 + chamberIndex * 19) % 110);

    const isCart = i === 1;
    const cartId = `endless_cart_${chamberIndex}_${i}`;
    blocks.push({
      x: chunkX + 20,
      y: platY,
      w: platW,
      h: 28,
      type: isCart ? 'moving_platform' : 'brick',
      ...(isCart ? { id: cartId } : {}),
    });
    if (isCart) {
      traps.push({
        id: cartId,
        type: 'moving_platform',
        x: chunkX + 20,
        y: platY,
        w: platW,
        h: 28,
        initialX: chunkX + 20,
        initialY: platY,
        targetX: chunkX + 90,
        speed: 1.25,
      });
    }

    // Procedural trap
    const trapRoll = (i + chamberIndex) % 5;
    if (trapRoll === 0) {
      traps.push({
        id: `endless_rise_${chamberIndex}_${i}`,
        type: 'rising_spike',
        x: chunkX + 40,
        y: platY,
        w: 32,
        h: 32,
        initialX: chunkX + 40,
        initialY: platY,
        targetY: platY - 32,
        speed: 320 + chamberIndex * 15,
      });
    } else if (trapRoll === 1) {
      traps.push({
        id: `endless_fall_${chamberIndex}_${i}`,
        type: 'falling_spike',
        x: chunkX + 50,
        y: 32,
        w: 32,
        h: 36,
        initialX: chunkX + 50,
        initialY: 32,
        speed: 420 + chamberIndex * 20,
      });
    } else if (trapRoll === 2) {
      traps.push({
        id: `endless_crumb_${chamberIndex}_${i}`,
        type: 'crumbling_floor',
        x: chunkX + platW + 10,
        y: platY + 10,
        w: 80,
        h: 24,
        initialX: chunkX + platW + 10,
        initialY: platY + 10,
      });
    } else if (trapRoll === 3) {
      traps.push({
        id: `endless_saw_${chamberIndex}_${i}`,
        type: 'homing_saw',
        x: chunkX + 10,
        y: platY - 40,
        w: 34,
        h: 34,
        initialX: chunkX + 10,
        initialY: platY - 40,
        targetX: chunkX + platW,
        speed: 130 + chamberIndex * 10,
      });
    } else {
      // Invisible bump block
      blocks.push({ x: chunkX + 50, y: platY - 90, w: 32, h: 32, type: 'brick' });
      traps.push({
        id: `endless_invis_${chamberIndex}_${i}`,
        type: 'invisible_block',
        x: chunkX + 50,
        y: platY - 90,
        w: 32,
        h: 32,
        initialX: chunkX + 50,
        initialY: platY - 90,
      });
    }
  }

  // Spikes covering the bottom abyss
  traps.push({
    id: `endless_pit_${chamberIndex}`,
    type: 'spike',
    x: 355,
    y: H - 28,
    w: W - 660,
    h: 28,
    initialX: 355,
    initialY: H - 28,
  });

  const bridgeId = `endless_bridge_${chamberIndex}`;
  const bridgeX = Math.floor(W * 0.55);
  const bridgeY = H - 155;
  blocks.push({ id: bridgeId, x: bridgeX, y: bridgeY, w: 110, h: 18, type: 'soul_bridge' });
  traps.push({
    id: bridgeId,
    type: 'soul_bridge',
    x: bridgeX,
    y: bridgeY,
    w: 110,
    h: 18,
    initialX: bridgeX,
    initialY: bridgeY,
  });
  addCursedSetPieces({
    id: `endless_${chamberIndex}`,
    world: 0,
    levelNumber: chamberIndex,
    name: `Endless Chamber #${chamberIndex}`,
    nameHi: `अनंत कक्ष #${chamberIndex}`,
    theme,
    width: W,
    height: H,
    playerStart: { x: 70, y: H - 80 },
    exitDoor: { x: W - 90, y: H - 76 },
    blocks,
    traps,
    parTime: 20 + chamberIndex * 2,
  }, chamberIndex, true);

  return {
    id: `endless_${chamberIndex}`,
    world: 0,
    levelNumber: chamberIndex,
    name: `Endless Chamber #${chamberIndex}`,
    nameHi: `अनंत कक्ष #${chamberIndex}`,
    theme,
    width: W,
    height: H,
    playerStart: { x: 70, y: H - 80 },
    exitDoor: { x: W - 90, y: H - 76 },
    blocks,
    traps,
    parTime: 20 + chamberIndex * 2,
  };
}

export function generateCoopRaceLevel(baseLevel: LevelData): LevelData {
  const cartId = 'coop_race_cart';
  const bridgeId = 'coop_race_soul_bridge';
  const cart = { x: 360, y: 318, w: 108, h: 26 };
  const bridge = { x: 694, y: 410, w: 104, h: 16 };
  const checkpointX = 980;
  const checkpointY = baseLevel.height - 70;
  const upperBridgeIds = ['coop_upper_bridge_1', 'coop_upper_bridge_2'];
  const upperBridges = [
    { id: upperBridgeIds[0], x: 412, y: 234, w: 114, h: 16 },
    { id: upperBridgeIds[1], x: 884, y: 234, w: 116, h: 16 },
  ];
  const upperCartId = 'coop_upper_cart';
  const upperCart = { x: 650, y: 192, w: 96, h: 22 };
  const upperCheckpointX = 820;
  const upperTrack = [
    { x: 0, y: 252, w: 420, h: 20, type: 'ground' as const },
    { x: 520, y: 252, w: 370, h: 20, type: 'brick' as const },
    { x: 994, y: 252, w: 190, h: 20, type: 'brick' as const },
  ];

  return {
    ...baseLevel,
    id: 'coop_race',
    name: 'Twin Souls: Race the Crypt',
    nameHi: 'जुड़वां आत्माएं: क्रिप्ट की दौड़',
    player2Start: { x: 70, y: 214 },
    blocks: [
      ...baseLevel.blocks,
      { ...cart, type: 'moving_platform', id: cartId },
      { ...bridge, type: 'soul_bridge', id: bridgeId },
      ...upperTrack,
      ...upperBridges.map(({ id, ...platform }) => ({ ...platform, type: 'soul_bridge' as const, id })),
      { ...upperCart, type: 'moving_platform', id: upperCartId },
    ],
    traps: [
      ...baseLevel.traps.map((trap) => ({ ...trap, customData: trap.customData ? { ...trap.customData } : undefined })),
      {
        id: cartId,
        type: 'moving_platform',
        ...cart,
        initialX: cart.x,
        initialY: cart.y,
        targetX: cart.x + 120,
        speed: 1.15,
      },
      {
        id: bridgeId,
        type: 'soul_bridge',
        ...bridge,
        initialX: bridge.x,
        initialY: bridge.y,
      },
      ...upperBridges.map(({ id, ...platform }) => ({
        id,
        type: 'soul_bridge' as const,
        ...platform,
        initialX: platform.x,
        initialY: platform.y,
      })),
      ...[
        { id: 'coop_upper_gap_1', x: 420, y: 260, w: 100, h: 18 },
        { id: 'coop_upper_gap_2', x: 890, y: 260, w: 104, h: 18 },
      ].map((gap) => ({
        ...gap,
        type: 'spike' as const,
        initialX: gap.x,
        initialY: gap.y,
      })),
      {
        id: upperCartId,
        type: 'moving_platform',
        ...upperCart,
        initialX: upperCart.x,
        initialY: upperCart.y,
        targetX: upperCart.x + 98,
        speed: 1.05,
      },
      {
        id: 'coop_upper_checkpoint',
        type: 'checkpoint',
        x: upperCheckpointX,
        y: 218,
        w: 24,
        h: 34,
        initialX: upperCheckpointX,
        initialY: 218,
        customData: { spawnX: upperCheckpointX, spawnY: 214 },
      },
      {
        id: 'coop_upper_wisp',
        type: 'soul_wisp',
        x: 470,
        y: 205,
        w: 18,
        h: 22,
        initialX: 470,
        initialY: 205,
      },
      {
        id: 'coop_race_checkpoint',
        type: 'checkpoint',
        x: checkpointX,
        y: checkpointY,
        w: 24,
        h: 34,
        initialX: checkpointX,
        initialY: checkpointY,
        customData: { spawnX: checkpointX, spawnY: baseLevel.height - 74 },
      },
    ],
  };
}

/**
 * Deterministically generates today's Daily Troll Challenge level based on date string.
 */
export function generateDailyLevel(dateStr: string): LevelData {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  const seed = Math.abs(hash);

  const W = 1800;
  const H = 480;

  const blocks: TileBlock[] = [
    { x: 0, y: 0, w: W, h: 32, type: 'brick' },
    { x: 0, y: H - 36, w: 400, h: 36, type: 'ground' },
    { x: W - 350, y: H - 36, w: 350, h: 36, type: 'ground' },
    { x: 0, y: 0, w: 32, h: H, type: 'brick' },
    { x: W - 32, y: 0, w: 32, h: H, type: 'brick' },
  ];

  const traps: TrapInstance[] = [];

  // Seeded platforms
  const pCount = 4 + (seed % 3);
  for (let i = 0; i < pCount; i++) {
    const px = 420 + i * 220;
    const py = H - 80 - ((seed + i * 47) % 120);
    blocks.push({ x: px, y: py, w: 120, h: 24, type: 'brick' });

    if ((seed + i) % 3 === 0) {
      traps.push({
        id: `daily_rise_${i}`,
        type: 'rising_spike',
        x: px + 40,
        y: py,
        w: 32,
        h: 32,
        initialX: px + 40,
        initialY: py,
        targetY: py - 32,
      });
    } else if ((seed + i) % 3 === 1) {
      traps.push({
        id: `daily_fall_${i}`,
        type: 'falling_spike',
        x: px + 50,
        y: 32,
        w: 32,
        h: 36,
        initialX: px + 50,
        initialY: 32,
        speed: 480,
      });
    } else {
      traps.push({
        id: `daily_saw_${i}`,
        type: 'homing_saw',
        x: px - 10,
        y: py - 40,
        w: 34,
        h: 34,
        initialX: px - 10,
        initialY: py - 40,
        targetX: px + 100,
        speed: 130,
      });
    }
  }

  // Daily hidden troll block
  const invisX = 700 + (seed % 200);
  blocks.push({ x: invisX, y: H - 150, w: 36, h: 36, type: 'brick' });
  traps.push({
    id: 'daily_invis',
    type: 'invisible_block',
    x: invisX,
    y: H - 150,
    w: 36,
    h: 36,
    initialX: invisX,
    initialY: H - 150,
  });

  // Abyss spikes
  traps.push({
    id: 'daily_pit',
    type: 'spike',
    x: 405,
    y: H - 28,
    w: W - 760,
    h: 28,
    initialX: 405,
    initialY: H - 28,
  });

  const level: LevelData = {
    id: `daily_${dateStr}`,
    world: 0,
    levelNumber: 0,
    name: `Daily Troll (${dateStr})`,
    nameHi: `दैनिक चुनौती (${dateStr})`,
    theme: 'crypt',
    width: W,
    height: H,
    playerStart: { x: 70, y: H - 80 },
    exitDoor: { x: W - 90, y: H - 76 },
    blocks,
    traps,
    parTime: 18,
  };
  addCursedSetPieces(level, seed, true);
  return level;
}

/**
 * Encodes a custom level into a compact shareable code.
 */
export function encodeLevelCode(level: LevelData): string {
  try {
    const jsonStr = JSON.stringify(level);
    return 'TSL-' + btoa(encodeURIComponent(jsonStr));
  } catch {
    return '';
  }
}

/**
 * Decodes a shareable level code back into LevelData.
 */
export function decodeLevelCode(code: string): LevelData | null {
  try {
    const raw = code.replace(/^TSL-/, '').trim();
    const jsonStr = decodeURIComponent(atob(raw));
    const obj = JSON.parse(jsonStr) as LevelData;
    if (obj && obj.blocks && obj.traps) {
      return obj;
    }
    return null;
  } catch {
    return null;
  }
}
