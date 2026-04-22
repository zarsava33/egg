import { create } from 'zustand';
import type { GameState, Rarity, EggInHatchery, OwnedCreature, GameScreen, DailyRewardsState } from '@/types/game';
import {
  getEggConfig,
  getAreaConfig,
  getEggCost,
  getUpgradeCost,
  getCreaturesByRarity,
  UPGRADES,
} from '@/data/gameData';
import {
  getTodayKey,
  getYesterdayKey,
  canClaimToday,
  shouldResetStreak,
  getDayReward,
} from '@/data/dailyRewards';

const SAVE_KEY = 'egg_farm_idle_save';
const INITIAL_HATCHERY_SLOTS = 3;

function createInitialState(): GameState {
  return {
    coins: 0,
    gems: 5,
    totalLifetimeCoins: 0,
    currentArea: 1,
    unlockedAreas: [1],
    hatchery: Array(INITIAL_HATCHERY_SLOTS).fill(null),
    creatures: [],
    creatureCollection: {
      common: [],
      uncommon: [],
      rare: [],
      epic: [],
      legendary: [],
      mythic: [],
    },
    upgrades: {
      fasterIncubation: 0,
      incomeBoost: 0,
      hatcherySlots: 0,
      criticalHatch: 0,
      autoHatch: 0,
    },
    prestigeCount: 0,
    soulGems: 0,
    prestigeUpgrades: {
      startingIncome: 0,
      offlineCap: 0,
      freeRareEgg: false,
      fastIncubation: false,
      autoPurchase: false,
    },
    lastSaveTime: Date.now(),
    lastIncomeTime: Date.now(),
    eggPurchaseCounts: {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
      mythic: 0,
    },
    gameStarted: false,
    dailyRewards: {
      lastClaimDate: null,
      currentStreak: 0,
      maxStreak: 0,
      claimedDays: [],
    },
  };
}

function loadState(): GameState {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...createInitialState(), ...parsed };
    }
  } catch {
    // ignore
  }
  return createInitialState();
}

interface GameActions {
  setScreen: (screen: GameScreen) => void;
  startGame: () => void;
  resetGame: () => void;
  buyEgg: (rarity: Rarity) => boolean;
  hatchEgg: (slotIndex: number) => void;
  processOfflineIncome: () => void;
  tick: () => void;
  buyUpgrade: (upgradeId: keyof GameState['upgrades']) => boolean;
  upgradeCreature: (typeId: string) => boolean;
  unlockArea: (areaId: number) => boolean;
  prestige: () => void;
  buyPrestigeUpgrade: (upgrade: string) => boolean;
  getTotalIPS: () => number;
  getHatcherySlots: () => number;
  getIncubationMultiplier: () => number;
  getIncomeMultiplier: () => number;
  getCriticalChance: () => number;
  saveGame: () => void;
  claimDailyReward: () => { success: boolean; reward?: { type: string; amount: number; description: string } };
  canClaimDaily: () => boolean;
  getDailyRewardForToday: () => import('@/types/game').DailyRewardConfig | undefined;
}

export const useGameStore = create<GameState & GameActions & { screen: GameScreen }>((set, get) => ({
  ...loadState(),
  screen: 'menu',

  setScreen: (screen) => set({ screen }),

  startGame: () => {
    set({ gameStarted: true, screen: 'playing' });
    get().processOfflineIncome();
  },

  resetGame: () => {
    localStorage.removeItem(SAVE_KEY);
    set({ ...createInitialState(), screen: 'menu' });
  },

  buyEgg: (rarity) => {
    const state = get();
    const eggConfig = getEggConfig(rarity);
    if (!eggConfig) return false;

    const cost = getEggCost(rarity, state.eggPurchaseCounts[rarity]);
    if (state.coins < cost) return false;

    const emptySlot = state.hatchery.findIndex((slot) => slot === null);
    if (emptySlot === -1) return false;

    const incubationTime =
      eggConfig.baseIncubation *
      1000 *
      (1 - state.upgrades.fasterIncubation * 0.05) *
      (state.prestigeUpgrades.fastIncubation ? 0.5 : 1);

    const newEgg: EggInHatchery = {
      id: `egg_${Date.now()}_${Math.random()}`,
      rarity,
      startTime: Date.now(),
      duration: Math.max(5000, incubationTime),
      readyHatched: false,
    };

    const newHatchery = [...state.hatchery];
    newHatchery[emptySlot] = newEgg;

    set({
      coins: state.coins - cost,
      hatchery: newHatchery,
      eggPurchaseCounts: {
        ...state.eggPurchaseCounts,
        [rarity]: state.eggPurchaseCounts[rarity] + 1,
      },
    });

    return true;
  },

  hatchEgg: (slotIndex) => {
    const state = get();
    const egg = state.hatchery[slotIndex];
    if (!egg || egg.readyHatched) {
      if (egg && !egg.readyHatched) {
        const elapsed = Date.now() - egg.startTime;
        if (elapsed < egg.duration) return;
      } else {
        return;
      }
    }

    const creaturesOfRarity = getCreaturesByRarity(egg.rarity);
    const randomCreature = creaturesOfRarity[Math.floor(Math.random() * creaturesOfRarity.length)];

    const criticalChance = state.upgrades.criticalHatch * 0.02;
    const isCritical = Math.random() < criticalChance;
    const count = isCritical ? 2 : 1;

    const existingCreature = state.creatures.find((c) => c.typeId === randomCreature.id);
    let newCreatures: OwnedCreature[];

    if (existingCreature) {
      newCreatures = state.creatures.map((c) =>
        c.typeId === randomCreature.id ? { ...c, count: c.count + count } : c
      );
    } else {
      newCreatures = [...state.creatures, { typeId: randomCreature.id, level: 1, count }];
    }

    const bonusCoins = Math.floor(
      (getEggConfig(egg.rarity)?.baseCost || 0) * 0.1 * state.currentArea
    );

    const collection = { ...state.creatureCollection };
    if (!collection[egg.rarity].includes(randomCreature.id.split('_')[1])) {
      collection[egg.rarity] = [...collection[egg.rarity], randomCreature.id.split('_')[1]];
    }

    const newHatchery = [...state.hatchery];
    newHatchery[slotIndex] = null;

    set({
      creatures: newCreatures,
      creatureCollection: collection,
      coins: state.coins + bonusCoins,
      totalLifetimeCoins: state.totalLifetimeCoins + bonusCoins,
      hatchery: newHatchery,
      gems: state.gems + (Math.random() < 0.01 ? 1 : 0),
    });
  },

  processOfflineIncome: () => {
    const state = get();
    const now = Date.now();
    const offlineTime = (now - state.lastSaveTime) / 1000;
    const maxOffline = 8 * 3600 + state.prestigeUpgrades.offlineCap * 0.05 * 8 * 3600;
    const cappedOffline = Math.min(offlineTime, maxOffline);

    if (cappedOffline > 60) {
      const ips = get().getTotalIPS();
      const offlineEarnings = ips * cappedOffline * 0.5;
      if (offlineEarnings > 0) {
        set({
          coins: state.coins + offlineEarnings,
          totalLifetimeCoins: state.totalLifetimeCoins + offlineEarnings,
          lastIncomeTime: now,
        });
      }
    }
  },

  tick: () => {
    const state = get();
    const now = Date.now();
    const delta = (now - state.lastIncomeTime) / 1000;

    if (delta >= 1) {
      const ips = get().getTotalIPS();
      const income = ips * Math.floor(delta);

      const updatedHatchery = state.hatchery.map((egg) => {
        if (!egg || egg.readyHatched) return egg;
        const elapsed = now - egg.startTime;
        if (elapsed >= egg.duration) {
          return { ...egg, readyHatched: true };
        }
        return egg;
      });

      // Auto-hatch
      if (state.upgrades.autoHatch > 0) {
        updatedHatchery.forEach((egg, i) => {
          if (egg && egg.readyHatched) {
            get().hatchEgg(i);
          }
        });
      }

      set({
        coins: state.coins + income,
        totalLifetimeCoins: state.totalLifetimeCoins + income,
        lastIncomeTime: now,
        hatchery: updatedHatchery,
      });
    }
  },

  buyUpgrade: (upgradeId) => {
    const state = get();
    const upgrade = UPGRADES.find((u) => u.id === upgradeId);
    if (!upgrade) return false;

    const currentLevel = state.upgrades[upgradeId];
    const cost = getUpgradeCost(upgrade, currentLevel);
    if (state.coins < cost || currentLevel >= upgrade.maxLevel) return false;

    const newUpgrades = { ...state.upgrades, [upgradeId]: currentLevel + 1 };
    const newHatchery =
      upgradeId === 'hatcherySlots' ? [...state.hatchery, null] : state.hatchery;

    set({
      coins: state.coins - cost,
      upgrades: newUpgrades,
      hatchery: newHatchery,
    });

    return true;
  },

  upgradeCreature: (typeId) => {
    const state = get();
    const creature = state.creatures.find((c) => c.typeId === typeId);
    if (!creature || creature.level >= 50) return false;

    const baseCost = 100;
    const cost = Math.floor(baseCost * Math.pow(2, creature.level));
    if (state.coins < cost) return false;

    const newCreatures = state.creatures.map((c) =>
      c.typeId === typeId ? { ...c, level: c.level + 1 } : c
    );

    set({
      coins: state.coins - cost,
      creatures: newCreatures,
    });

    return true;
  },

  unlockArea: (areaId) => {
    const state = get();
    const area = getAreaConfig(areaId);
    if (!area || state.unlockedAreas.includes(areaId)) return false;
    if (state.totalLifetimeCoins < area.unlockCost) return false;

    set({
      currentArea: areaId,
      unlockedAreas: [...state.unlockedAreas, areaId],
    });

    return true;
  },

  prestige: () => {
    const state = get();
    if (state.currentArea < 6) return;

    const soulGemsEarned = Math.floor(Math.sqrt(state.totalLifetimeCoins / 1e12));
    if (soulGemsEarned <= 0) return;

    const baseState = createInitialState();
    const startingIncomeBonus = 1 + state.prestigeUpgrades.startingIncome * 0.1;

    set({
      ...baseState,
      soulGems: state.soulGems + soulGemsEarned,
      prestigeCount: state.prestigeCount + 1,
      prestigeUpgrades: state.prestigeUpgrades,
      gems: state.gems,
      totalLifetimeCoins: state.totalLifetimeCoins,
      coins: 100 * startingIncomeBonus,
      gameStarted: true,
      screen: 'playing',
    });
  },

  buyPrestigeUpgrade: (upgrade) => {
    const state = get();
    const costs: Record<string, number> = {
      startingIncome: 1,
      offlineCap: 2,
      freeRareEgg: 5,
      fastIncubation: 10,
      autoPurchase: 15,
    };

    const cost = costs[upgrade];
    if (!cost || state.soulGems < cost) return false;

    const pu = { ...state.prestigeUpgrades };
    if (upgrade === 'startingIncome' || upgrade === 'offlineCap') {
      if ((pu[upgrade as keyof typeof pu] as number) >= (upgrade === 'startingIncome' ? 10 : 20))
        return false;
      (pu[upgrade as keyof typeof pu] as number)++;
    } else {
      if (pu[upgrade as keyof typeof pu] as boolean) return false;
      (pu[upgrade as keyof typeof pu] as boolean) = true;
    }

    set({ soulGems: state.soulGems - cost, prestigeUpgrades: pu });
    return true;
  },

  getTotalIPS: () => {
    const state = get();
    const area = getAreaConfig(state.currentArea);
    const areaMultiplier = area?.incomeMultiplier || 1;
    const incomeBoostMultiplier = 1 + state.upgrades.incomeBoost * 0.1;
    const startingMultiplier = 1 + state.prestigeUpgrades.startingIncome * 0.1;

    let total = 0;
    for (const owned of state.creatures) {
      const creatureType = owned.typeId;
      const baseIPS = getCreatureBaseIPS(creatureType);
      total += baseIPS * owned.count * owned.level * incomeBoostMultiplier * startingMultiplier;
    }

    return total * areaMultiplier;
  },

  getHatcherySlots: () => {
    const state = get();
    return INITIAL_HATCHERY_SLOTS + state.upgrades.hatcherySlots;
  },

  getIncubationMultiplier: () => {
    const state = get();
    const upgradeReduction = 1 - state.upgrades.fasterIncubation * 0.05;
    const prestigeReduction = state.prestigeUpgrades.fastIncubation ? 0.5 : 1;
    return upgradeReduction * prestigeReduction;
  },

  getIncomeMultiplier: () => {
    const state = get();
    const area = getAreaConfig(state.currentArea);
    return (area?.incomeMultiplier || 1) * (1 + state.upgrades.incomeBoost * 0.1);
  },

  getCriticalChance: () => {
    const state = get();
    return state.upgrades.criticalHatch * 0.02;
  },

  saveGame: () => {
    const state = get();
    const toSave = {
      coins: state.coins,
      gems: state.gems,
      totalLifetimeCoins: state.totalLifetimeCoins,
      currentArea: state.currentArea,
      unlockedAreas: state.unlockedAreas,
      hatchery: state.hatchery,
      creatures: state.creatures,
      creatureCollection: state.creatureCollection,
      upgrades: state.upgrades,
      prestigeCount: state.prestigeCount,
      soulGems: state.soulGems,
      prestigeUpgrades: state.prestigeUpgrades,
      lastSaveTime: Date.now(),
      lastIncomeTime: state.lastIncomeTime,
      eggPurchaseCounts: state.eggPurchaseCounts,
      gameStarted: state.gameStarted,
      dailyRewards: state.dailyRewards,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(toSave));
    } catch {
      // ignore
    }
  },

  claimDailyReward: () => {
    const state = get();
    const dr = state.dailyRewards;

    if (!canClaimToday(dr.claimedDays)) {
      return { success: false };
    }

    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    // Check streak
    let newStreak = dr.currentStreak;
    if (dr.lastClaimDate === yesterday || dr.lastClaimDate === today) {
      // Consecutive day (or re-claim same day - shouldn't happen)
      if (dr.lastClaimDate === yesterday) {
        newStreak = dr.currentStreak + 1;
      }
    } else if (shouldResetStreak(dr.lastClaimDate)) {
      // Streak broken
      newStreak = 1;
    } else if (!dr.lastClaimDate) {
      // First time
      newStreak = 1;
    }

    const rewardConfig = getDayReward(newStreak);
    if (!rewardConfig) return { success: false };

    let newCoins = state.coins;
    let newGems = state.gems;
    const newHatchery = [...state.hatchery];
    const newTotalLifetime = state.totalLifetimeCoins;

    switch (rewardConfig.type) {
      case 'coins':
        newCoins += rewardConfig.amount;
        break;
      case 'gems':
        newGems += rewardConfig.amount;
        break;
      case 'egg': {
        const emptySlot = newHatchery.findIndex((slot) => slot === null);
        if (emptySlot !== -1 && rewardConfig.eggRarity) {
          const eggConfig = getEggConfig(rewardConfig.eggRarity);
          if (eggConfig) {
            newHatchery[emptySlot] = {
              id: `egg_daily_${Date.now()}`,
              rarity: rewardConfig.eggRarity,
              startTime: Date.now(),
              duration: eggConfig.baseIncubation * 1000 * 0.5, // Half time for daily rewards
              readyHatched: false,
            };
          }
        }
        break;
      }
      case 'booster':
        // Booster is applied as a one-time coin bonus
        newCoins += rewardConfig.amount * 100;
        break;
    }

    const newDailyRewards: DailyRewardsState = {
      lastClaimDate: today,
      currentStreak: newStreak,
      maxStreak: Math.max(dr.maxStreak, newStreak),
      claimedDays: [...dr.claimedDays, today],
    };

    set({
      coins: newCoins,
      gems: newGems,
      totalLifetimeCoins: newTotalLifetime + (rewardConfig.type === 'coins' ? rewardConfig.amount : 0) + (rewardConfig.type === 'booster' ? rewardConfig.amount * 100 : 0),
      hatchery: newHatchery,
      dailyRewards: newDailyRewards,
    });

    return {
      success: true,
      reward: {
        type: rewardConfig.type,
        amount: rewardConfig.amount,
        description: rewardConfig.description,
      },
    };
  },

  canClaimDaily: () => {
    const state = get();
    return canClaimToday(state.dailyRewards.claimedDays);
  },

  getDailyRewardForToday: () => {
    const state = get();
    const dr = state.dailyRewards;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    let effectiveStreak = dr.currentStreak;
    if (!dr.lastClaimDate) {
      effectiveStreak = 1;
    } else if (dr.lastClaimDate === today) {
      // Already claimed today
      return undefined;
    } else if (dr.lastClaimDate === yesterday) {
      effectiveStreak = dr.currentStreak + 1;
    } else if (shouldResetStreak(dr.lastClaimDate)) {
      effectiveStreak = 1;
    }

    return getDayReward(effectiveStreak);
  },
}));

function getCreatureBaseIPS(typeId: string): number {
  const allCreatures = [
    { id: 'common_chick', baseIPS: 1 },
    { id: 'common_bunny', baseIPS: 1.2 },
    { id: 'common_lamb', baseIPS: 0.8 },
    { id: 'common_piglet', baseIPS: 1.5 },
    { id: 'common_kitten', baseIPS: 1.1 },
    { id: 'uncommon_duck', baseIPS: 4 },
    { id: 'uncommon_goat', baseIPS: 3.5 },
    { id: 'uncommon_turkey', baseIPS: 5 },
    { id: 'uncommon_puppy', baseIPS: 4.5 },
    { id: 'uncommon_hamster', baseIPS: 3 },
    { id: 'rare_fox', baseIPS: 12 },
    { id: 'rare_owl', baseIPS: 10 },
    { id: 'rare_deer', baseIPS: 15 },
    { id: 'rare_raccoon', baseIPS: 11 },
    { id: 'rare_squirrel', baseIPS: 13 },
    { id: 'epic_wolf', baseIPS: 45 },
    { id: 'epic_bear', baseIPS: 60 },
    { id: 'epic_eagle', baseIPS: 50 },
    { id: 'epic_tiger', baseIPS: 55 },
    { id: 'epic_panther', baseIPS: 48 },
    { id: 'legendary_dragon', baseIPS: 200 },
    { id: 'legendary_unicorn', baseIPS: 250 },
    { id: 'legendary_griffin', baseIPS: 180 },
    { id: 'legendary_phoenix', baseIPS: 300 },
    { id: 'legendary_kraken', baseIPS: 220 },
    { id: 'mythic_phoenix', baseIPS: 1000 },
    { id: 'mythic_chimera', baseIPS: 1200 },
    { id: 'mythic_leviathan', baseIPS: 1500 },
    { id: 'mythic_behemoth', baseIPS: 1100 },
    { id: 'mythic_seraph', baseIPS: 1300 },
  ];
  const creature = allCreatures.find((c) => c.id === typeId);
  return creature?.baseIPS || 1;
}
