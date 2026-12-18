import { EcoQuest, ShopItem } from '../types';

/**
 * Researched daily eco-quests grounded in IPCC, UNEP, EPA, WWF, and Our World in Data
 * findings on the highest-impact daily household habits causing global warming:
 * - Mobility & transport (car trips, active travel, transit)
 * - Diet & food waste (ruminant meat, dairy, leftovers/meal planning)
 * - Residential energy & heating/cooling (thermostat, cold-water laundry, air-drying, standby power)
 * - Water heating & conservation
 * - Single-use plastics & waste sorting
 */
export const QUEST_POOL: EcoQuest[] = [
  // Transport & Mobility
  {
    id: 1,
    title: 'Walk or bike for a short trip instead of driving',
    basePoints: 15,
    co2Kg: 1.8,
    waterL: 0,
    category: 'transport',
  },
  {
    id: 2,
    title: 'Take public transit or carpool instead of driving solo',
    basePoints: 15,
    co2Kg: 1.5,
    waterL: 0,
    category: 'transport',
  },
  {
    id: 3,
    title: 'Combine errands into one trip to skip extra driving',
    basePoints: 10,
    co2Kg: 1.1,
    waterL: 0,
    category: 'transport',
  },

  // Diet & Food Waste
  {
    id: 4,
    title: 'Eat a plant-based meal instead of beef or lamb',
    basePoints: 20,
    co2Kg: 2.1,
    waterL: 150,
    category: 'food',
  },
  {
    id: 5,
    title: 'Swap dairy milk for oat, soy, or almond milk today',
    basePoints: 10,
    co2Kg: 0.6,
    waterL: 40,
    category: 'food',
  },
  {
    id: 6,
    title: 'Finish your leftovers so zero edible food goes to waste',
    basePoints: 15,
    co2Kg: 0.8,
    waterL: 25,
    category: 'food',
  },
  {
    id: 7,
    title: 'Choose local, seasonal produce over packaged snacks',
    basePoints: 10,
    co2Kg: 0.5,
    waterL: 10,
    category: 'food',
  },

  // Residential Energy & Heating/Cooling
  {
    id: 8,
    title: 'Adjust your thermostat by 1–2°C (layer up or use a fan)',
    basePoints: 15,
    co2Kg: 1.2,
    waterL: 0,
    category: 'energy',
  },
  {
    id: 9,
    title: 'Wash laundry in cold water (30°C or lower)',
    basePoints: 15,
    co2Kg: 0.6,
    waterL: 0,
    category: 'energy',
  },
  {
    id: 10,
    title: 'Air-dry clothes instead of using a tumble dryer',
    basePoints: 15,
    co2Kg: 1.1,
    waterL: 0,
    category: 'energy',
  },
  {
    id: 11,
    title: 'Unplug idle chargers, TVs, and standby electronics',
    basePoints: 10,
    co2Kg: 0.4,
    waterL: 0,
    category: 'energy',
  },
  {
    id: 12,
    title: 'Turn off lights in empty rooms & use natural daylight',
    basePoints: 10,
    co2Kg: 0.3,
    waterL: 0,
    category: 'energy',
  },

  // Water & Heating
  {
    id: 13,
    title: 'Take a 5-minute shorter shower to save hot water',
    basePoints: 15,
    co2Kg: 0.35,
    waterL: 45,
    category: 'water',
  },
  {
    id: 14,
    title: 'Turn off the tap while brushing teeth or scrubbing dishes',
    basePoints: 10,
    co2Kg: 0.15,
    waterL: 20,
    category: 'water',
  },

  // Single-Use & Waste
  {
    id: 15,
    title: 'Use a reusable water bottle & coffee cup all day',
    basePoints: 10,
    co2Kg: 0.25,
    waterL: 3,
    category: 'waste',
  },
  {
    id: 16,
    title: 'Bring a reusable tote bag instead of plastic bags',
    basePoints: 10,
    co2Kg: 0.2,
    waterL: 0,
    category: 'waste',
  },
  {
    id: 17,
    title: 'Sort and recycle paper, glass, metal, and plastics',
    basePoints: 10,
    co2Kg: 0.4,
    waterL: 0,
    category: 'waste',
  },
];

export function pickDailyQuests(count = 5): EcoQuest[] {
  const categories: EcoQuest['category'][] = ['transport', 'food', 'energy', 'water', 'waste'];
  const picked: EcoQuest[] = [];

  for (const cat of categories) {
    const pool = QUEST_POOL.filter((q) => q.category === cat);
    if (pool.length > 0 && picked.length < count) {
      const choice = pool[Math.floor(Math.random() * pool.length)];
      picked.push({ ...choice });
    }
  }

  while (picked.length < count && picked.length < QUEST_POOL.length) {
    const remaining = QUEST_POOL.filter((q) => !picked.some((p) => p.id === q.id));
    const choice = remaining[Math.floor(Math.random() * remaining.length)];
    picked.push({ ...choice });
  }

  return picked;
}

export const DEFAULT_QUESTS: EcoQuest[] = [
  QUEST_POOL[0], // Walk or bike
  QUEST_POOL[3], // Plant-based meal
  QUEST_POOL[7], // Thermostat 1-2C
  QUEST_POOL[12], // 5-min shorter shower
  QUEST_POOL[14], // Reusable water bottle
];

export const STREAK_TIERS = [
  { minDays: 14, multiplier: 2.5, label: '2.5x Planet Hero' },
  { minDays: 7, multiplier: 2.0, label: '2.0x Eco Champion' },
  { minDays: 4, multiplier: 1.5, label: '1.5x Green Guardian' },
  { minDays: 2, multiplier: 1.2, label: '1.2x Rising Spark' },
  { minDays: 0, multiplier: 1.0, label: '1.0x Starter' },
];

export function getStreakMultiplier(streak: number): number {
  const tier = STREAK_TIERS.find((t) => streak >= t.minDays);
  return tier ? tier.multiplier : 1.0;
}

export function getStreakLabel(streak: number): string {
  const tier = STREAK_TIERS.find((t) => streak >= t.minDays);
  return tier ? tier.label : '1.0x Starter';
}

export const CLIFF_DIALOGUE = {
  bad: [
    "My glaciers are melting! I'm Cliff, not a cliff diver!",
    "I feel like a roasted chestnut right now. Complete a quest to cool me down!",
    "My oceans are steaming! Help me before I turn into a giant sauna.",
    "Too hot! Even the penguins are asking for ice cubes.",
    "Every small eco-quest helps cool my core. Let's do one together!",
  ],
  mid: [
    "Ooh, feeling a gentle breeze! The polar bears send their thanks.",
    "One more quest, one more glacier saved. We've got this!",
    "Cooling down nicely! I'm down from boiling to a warm cup of tea.",
    "Look at that green sprouting back on my continents!",
    "Keep going! My atmosphere is already breathing easier.",
  ],
  ok: [
    "I'm the happiest planet in the galaxy! You're my hero!",
    "100% HP & cool as a cucumber! The birds are singing and oceans are sparkling.",
    "Global warming? Not on our watch! Check out the Shop for cool gear.",
    "Thank you for taking care of me today. Same time tomorrow?",
  ],
};

export const SHOP_ITEMS: ShopItem[] = [
  // Accessories
  {
    id: 'sunglasses',
    name: 'Cool Shades',
    description: 'Block out that harsh UV glare in style.',
    emoji: '🕶️',
    cost: 40,
    category: 'accessory',
    slot: 'eyes',
  },
  {
    id: 'bow',
    name: 'Coral Bow',
    description: 'A bright ribbon celebrating healthy coral reefs.',
    emoji: '🎀',
    cost: 30,
    category: 'accessory',
    slot: 'neck',
  },
  {
    id: 'sprout',
    name: 'Eco Sprout',
    description: 'A fresh green leaf growing right on top of Cliff.',
    emoji: '🌱',
    cost: 35,
    category: 'accessory',
    slot: 'head',
  },
  {
    id: 'headphones',
    name: 'Ocean Beats',
    description: 'Listen to soothing whale songs all day long.',
    emoji: '🎧',
    cost: 60,
    category: 'accessory',
    slot: 'ears',
  },
  {
    id: 'tophat',
    name: 'Dapper Top Hat',
    description: 'For a very distinguished, low-carbon planet.',
    emoji: '🎩',
    cost: 55,
    category: 'accessory',
    slot: 'head',
  },
  {
    id: 'crown',
    name: 'Solar Crown',
    description: 'Powered by 100% renewable sunshine.',
    emoji: '👑',
    cost: 90,
    category: 'accessory',
    slot: 'head',
  },

  // Cliff Avatars / Skins
  {
    id: 'classic',
    name: 'Classic Earth',
    description: 'The original blue-and-green Cliff we know and love.',
    emoji: '🌍',
    cost: 0,
    category: 'avatar',
    previewColor: '#2a9df4',
  },
  {
    id: 'pastel',
    name: 'Pastel Dream',
    description: 'Soft cotton-candy clouds & minty continents.',
    emoji: '🫧',
    cost: 75,
    category: 'avatar',
    previewColor: '#a8e6cf',
  },
  {
    id: 'cyber',
    name: 'Cyber Neon',
    description: 'Obsidian oceans with glowing emerald energy.',
    emoji: '💠',
    cost: 110,
    category: 'avatar',
    previewColor: '#00f5d4',
  },
  {
    id: 'ice',
    name: 'Glacier Crystal',
    description: 'Extra frosty polar caps and crisp sapphire seas.',
    emoji: '❄️',
    cost: 95,
    category: 'avatar',
    previewColor: '#90e0ef',
  },
  {
    id: 'solarpunk',
    name: 'Solarpunk Oasis',
    description: 'Lush golden-emerald paradise powered by nature.',
    emoji: '🌻',
    cost: 130,
    category: 'avatar',
    previewColor: '#ffd166',
  },

  // Main Page Backgrounds
  {
    id: 'sky',
    name: 'Dynamic Sky',
    description: 'Shifts from heat-wave orange to crisp sky blue as Cliff heals.',
    emoji: '🌤️',
    cost: 0,
    category: 'background',
    previewColor: '#d8f3ff',
  },
  {
    id: 'meadow',
    name: 'Wildflower Meadow',
    description: 'Breezy sunlit hills & fresh spring greenery.',
    emoji: '🌼',
    cost: 50,
    category: 'background',
    previewColor: '#a7f3d0',
  },
  {
    id: 'ocean',
    name: 'Coral Reef Lagoon',
    description: 'Sunbeams shimmering through turquoise tropical waters.',
    emoji: '🐠',
    cost: 65,
    category: 'background',
    previewColor: '#0ea5e9',
  },
  {
    id: 'cosmos',
    name: 'Starry Cosmos',
    description: 'Deep space nebula with twinkling stars behind Cliff.',
    emoji: '🌌',
    cost: 70,
    category: 'background',
    previewColor: '#1a1b4b',
  },
  {
    id: 'forest',
    name: 'Emerald Canopy',
    description: 'Peaceful misty rainforest greens.',
    emoji: '🌲',
    cost: 80,
    category: 'background',
    previewColor: '#1b4332',
  },
  {
    id: 'sunset',
    name: 'Tropical Horizon',
    description: 'Warm golden-hour coastal gradient.',
    emoji: '🌅',
    cost: 85,
    category: 'background',
    previewColor: '#ff9a8b',
  },
  {
    id: 'cherry',
    name: 'Sakura Breeze',
    description: 'Soft pink blossom skies for a serene spring vibe.',
    emoji: '🌸',
    cost: 90,
    category: 'background',
    previewColor: '#fbcfe8',
  },
  {
    id: 'glacier',
    name: 'Arctic Glacier',
    description: 'Cool polar frost & crystalline icebergs.',
    emoji: '🧊',
    cost: 95,
    category: 'background',
    previewColor: '#bae6fd',
  },
  {
    id: 'aurora',
    name: 'Aurora Borealis',
    description: 'Shimmering northern lights across a polar night.',
    emoji: '✨',
    cost: 105,
    category: 'background',
    previewColor: '#0f3443',
  },
  {
    id: 'volcano',
    name: 'Magma Core',
    description: 'Dramatic basalt & ember glow behind Cliff.',
    emoji: '🌋',
    cost: 115,
    category: 'background',
    previewColor: '#7f1d1d',
  },

  // Premium Photo Backgrounds
  {
    id: 'starry_galaxy',
    name: 'Deep Space Galaxy',
    description: 'Real cosmic nebula photography with golden stardust.',
    emoji: '🌌',
    cost: 200,
    category: 'background',
    imageUrl: '/backgrounds/StarryGalaxy.jpg',
    isPremium: true,
  },
  {
    id: 'underwater_deep',
    name: 'Abyssal Ocean',
    description: 'Crystal-clear underwater sunbeams & deep sea serenity.',
    emoji: '🐋',
    cost: 180,
    category: 'background',
    imageUrl: '/backgrounds/underwater.jpg',
    isPremium: true,
  },
  {
    id: 'winxp_bliss',
    name: 'Nostalgic Bliss',
    description: 'Iconic rolling green hills under a timeless blue sky.',
    emoji: '🏞️',
    cost: 250,
    category: 'background',
    imageUrl: '/backgrounds/WinXP.jpg',
    isPremium: true,
  },
];
