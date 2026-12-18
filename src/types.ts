export type TabView = 'home' | 'shop' | 'wardrobe' | 'recap' | 'settings';

export type ShopCategory = 'accessory' | 'avatar' | 'background';

export type CliffAvatarId = 'classic' | 'pastel' | 'cyber' | 'ice' | 'solarpunk';
export type StageBackgroundId =
  | 'sky'
  | 'cosmos'
  | 'aurora'
  | 'forest'
  | 'sunset'
  | 'ocean'
  | 'glacier'
  | 'cherry'
  | 'volcano'
  | 'meadow'
  | 'starry_galaxy'
  | 'underwater_deep'
  | 'winxp_bliss';

export interface EcoQuest {
  id: number;
  title: string;
  basePoints: number;
  co2Kg: number;
  waterL: number;
  category: 'energy' | 'water' | 'waste' | 'transport' | 'food' | 'custom';
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  emoji: string;
  cost: number;
  category: ShopCategory;
  slot?: 'head' | 'eyes' | 'ears' | 'neck';
  previewColor?: string;
  imageUrl?: string;
  isPremium?: boolean;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  questsDone: number;
  pointsEarned: number;
  co2Kg: number;
  waterL: number;
}

export interface AppSettings {
  spin: number;
  near: number;
  fx: boolean;
  talk: boolean;
  theme: 'auto' | 'light' | 'dark';
}

export interface AppState {
  quests: EcoQuest[];
  done: Record<number, boolean>;
  points: number;
  totalPoints: number;
  streak: number;
  lastFullDate: string | null;
  fullClearBonusClaimed: boolean;
  nextId: number;
  owned: string[];
  wornAccessories: string[];
  activeAvatar: CliffAvatarId;
  activeBackground: StageBackgroundId;
  periodKey: string;
  weeklyLogs: Record<string, DayLog>;
  settings: AppSettings;
}
