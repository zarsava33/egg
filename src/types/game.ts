export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface CreatureType {
  id: string;
  name: string;
  rarity: Rarity;
  baseIPS: number;
  image: string;
}

export interface OwnedCreature {
  typeId: string;
  level: number;
  count: number;
}

export interface EggInHatchery {
  id: string;
  rarity: Rarity;
  startTime: number;
  duration: number;
  readyHatched: boolean;
}

export interface UpgradeLevel {
  fasterIncubation: number;
  incomeBoost: number;
  hatcherySlots: number;
  criticalHatch: number;
  autoHatch: number;
}

export interface PrestigeUpgrades {
  startingIncome: number;
  offlineCap: number;
  freeRareEgg: boolean;
  fastIncubation: boolean;
  autoPurchase: boolean;
}

export interface GameState {
  coins: number;
  gems: number;
  totalLifetimeCoins: number;
  currentArea: number;
  unlockedAreas: number[];
  hatchery: (EggInHatchery | null)[];
  creatures: OwnedCreature[];
  creatureCollection: Record<Rarity, string[]>;
  upgrades: UpgradeLevel;
  prestigeCount: number;
  soulGems: number;
  prestigeUpgrades: PrestigeUpgrades;
  lastSaveTime: number;
  lastIncomeTime: number;
  eggPurchaseCounts: Record<Rarity, number>;
  gameStarted: boolean;
  dailyRewards: DailyRewardsState;
}

export interface EggConfig {
  rarity: Rarity;
  baseCost: number;
  baseIncubation: number;
  color: string;
  borderColor: string;
  glowColor: string;
  unlockArea: number;
}

export interface AreaConfig {
  id: number;
  name: string;
  unlockCost: number;
  incomeMultiplier: number;
  bgImage: string;
}

export interface UpgradeConfig {
  id: keyof UpgradeLevel;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  maxLevel: number;
  effectPerLevel: number;
  icon: string;
}

export type GameScreen = 'menu' | 'playing' | 'shop' | 'hatchery' | 'creatures' | 'upgrades' | 'prestige' | 'daily';

export type DailyRewardType = 'coins' | 'gems' | 'egg' | 'booster';

export interface DailyRewardConfig {
  day: number;
  type: DailyRewardType;
  amount: number;
  eggRarity?: Rarity;
  description: string;
}

export interface DailyRewardsState {
  lastClaimDate: string | null;
  currentStreak: number;
  maxStreak: number;
  claimedDays: string[];
}
