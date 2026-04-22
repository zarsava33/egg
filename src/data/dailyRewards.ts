import type { DailyRewardConfig } from '@/types/game';

export const DAILY_REWARDS: DailyRewardConfig[] = [
  { day: 1, type: 'coins', amount: 50, description: '50 Monedas' },
  { day: 2, type: 'coins', amount: 150, description: '150 Monedas' },
  { day: 3, type: 'gems', amount: 3, description: '3 Gemas' },
  { day: 4, type: 'coins', amount: 500, description: '500 Monedas' },
  { day: 5, type: 'egg', amount: 1, eggRarity: 'common', description: 'Huevo Comun' },
  { day: 6, type: 'coins', amount: 1200, description: '1.2K Monedas' },
  { day: 7, type: 'gems', amount: 10, description: '10 Gemas' },
  { day: 8, type: 'booster', amount: 2, description: '2x Ingresos 1h' },
  { day: 9, type: 'coins', amount: 3000, description: '3K Monedas' },
  { day: 10, type: 'egg', amount: 1, eggRarity: 'uncommon', description: 'Huevo Poco Comun' },
  { day: 11, type: 'coins', amount: 8000, description: '8K Monedas' },
  { day: 12, type: 'gems', amount: 15, description: '15 Gemas' },
  { day: 13, type: 'coins', amount: 15000, description: '15K Monedas' },
  { day: 14, type: 'egg', amount: 1, eggRarity: 'rare', description: 'Huevo Raro!' },
];

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function canClaimToday(claimedDays: string[]): boolean {
  const today = getTodayKey();
  if (claimedDays.includes(today)) return false;
  return true;
}

export function shouldResetStreak(lastClaimDate: string | null): boolean {
  if (!lastClaimDate) return false;
  const yesterday = getYesterdayKey();
  // Reset if last claim was before yesterday
  return lastClaimDate < yesterday;
}

export function getDayReward(day: number): DailyRewardConfig | undefined {
  // Cycle through rewards if beyond the defined days
  const index = ((day - 1) % DAILY_REWARDS.length);
  return DAILY_REWARDS[index];
}
