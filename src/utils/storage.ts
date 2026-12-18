import { DEFAULT_QUESTS, pickDailyQuests } from '../data/catalog';
import { AppState } from '../types';

const STORAGE_KEY = 'cliffriend-mobile-v1';

export function getDayString(offsetDays = 0): string {
  const d = new Date(Date.now() - offsetDays * 86400000);
  return d.toLocaleDateString('sv-SE'); // YYYY-MM-DD
}

export function getCurrentPeriodKey(): string {
  const d = new Date();
  const h = d.getHours();
  let k = 21;
  if (h >= 21) k = 21;
  else if (h >= 15) k = 15;
  else if (h >= 6) k = 6;
  else d.setDate(d.getDate() - 1);
  return `${d.toLocaleDateString('sv-SE')}-${k}`;
}

export function getNextBoundary(): Date {
  const d = new Date();
  for (const h of [6, 15, 21]) {
    const t = new Date(d);
    t.setHours(h, 0, 0, 0);
    if (t > d) return t;
  }
  const t = new Date(d);
  t.setDate(t.getDate() + 1);
  t.setHours(6, 0, 0, 0);
  return t;
}

export function createInitialState(): AppState {
  return {
    quests: DEFAULT_QUESTS.map((q) => ({ ...q })),
    done: {},
    points: 0,
    totalPoints: 0,
    streak: 0,
    lastFullDate: null,
    fullClearBonusClaimed: false,
    nextId: 100,
    owned: ['classic', 'sky'],
    wornAccessories: [],
    activeAvatar: 'classic',
    activeBackground: 'sky',
    periodKey: getCurrentPeriodKey(),
    weeklyLogs: {},
    settings: {
      spin: 1,
      near: 35,
      fx: true,
      talk: true,
      theme: 'auto',
    },
  };
}

export function loadState(): AppState {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.quests)) {
        const merged: AppState = {
          ...base,
          ...parsed,
          settings: { ...base.settings, ...(parsed.settings || {}) },
          owned: Array.from(new Set(['classic', 'sky', ...(parsed.owned || [])])),
          weeklyLogs: parsed.weeklyLogs || {},
        };
        const currentPeriod = getCurrentPeriodKey();
        if (merged.periodKey !== currentPeriod) {
          merged.periodKey = currentPeriod;
          merged.quests = pickDailyQuests(5);
          merged.done = {};
          merged.fullClearBonusClaimed = false;
        }
        return merged;
      }
    }
  } catch {
    // ignore storage errors
  }
  return base;
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const a = parse(hexA);
  const b = parse(hexB);
  const r = Math.round(b[0] + (a[0] - b[0]) * t);
  const g = Math.round(b[1] + (a[1] - b[1]) * t);
  const bl = Math.round(b[2] + (a[2] - b[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}
