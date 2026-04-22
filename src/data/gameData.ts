import type { Rarity, CreatureType, EggConfig, AreaConfig, UpgradeConfig } from '@/types/game';

export const RARITY_COLORS: Record<Rarity, { bg: string; border: string; text: string; glow: string }> = {
  common: { bg: '#F5F5F5', border: '#9E9E9E', text: '#757575', glow: 'rgba(158,158,158,0.4)' },
  uncommon: { bg: '#E8F5E9', border: '#4CAF50', text: '#388E3C', glow: 'rgba(76,175,80,0.4)' },
  rare: { bg: '#E3F2FD', border: '#2196F3', text: '#1976D2', glow: 'rgba(33,150,243,0.4)' },
  epic: { bg: '#F3E5F5', border: '#9C27B0', text: '#7B1FA2', glow: 'rgba(156,39,176,0.4)' },
  legendary: { bg: '#FFF3E0', border: '#FF9800', text: '#F57C00', glow: 'rgba(255,152,0,0.5)' },
  mythic: { bg: '#FFEBEE', border: '#F44336', text: '#D32F2F', glow: 'rgba(244,67,54,0.5)' },
};

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

export const CREATURES: CreatureType[] = [
  { id: 'common_chick', name: 'Pollito', rarity: 'common', baseIPS: 1, image: '/creature_common_chick.png' },
  { id: 'common_bunny', name: 'Conejito', rarity: 'common', baseIPS: 1.2, image: '/creature_common_bunny.png' },
  { id: 'common_lamb', name: 'Ovejita', rarity: 'common', baseIPS: 0.8, image: '/creature_common_chick.png' },
  { id: 'common_piglet', name: 'Cerdito', rarity: 'common', baseIPS: 1.5, image: '/creature_common_bunny.png' },
  { id: 'common_kitten', name: 'Gatito', rarity: 'common', baseIPS: 1.1, image: '/creature_common_chick.png' },
  { id: 'uncommon_duck', name: 'Patito', rarity: 'uncommon', baseIPS: 4, image: '/creature_uncommon_duck.png' },
  { id: 'uncommon_goat', name: 'Cabrita', rarity: 'uncommon', baseIPS: 3.5, image: '/creature_uncommon_duck.png' },
  { id: 'uncommon_turkey', name: 'Pavito', rarity: 'uncommon', baseIPS: 5, image: '/creature_uncommon_duck.png' },
  { id: 'uncommon_puppy', name: 'Perrito', rarity: 'uncommon', baseIPS: 4.5, image: '/creature_uncommon_duck.png' },
  { id: 'uncommon_hamster', name: 'Hamster', rarity: 'uncommon', baseIPS: 3, image: '/creature_uncommon_duck.png' },
  { id: 'rare_fox', name: 'Zorrito', rarity: 'rare', baseIPS: 12, image: '/creature_rare_fox.png' },
  { id: 'rare_owl', name: 'Buho', rarity: 'rare', baseIPS: 10, image: '/creature_rare_fox.png' },
  { id: 'rare_deer', name: 'Ciervo', rarity: 'rare', baseIPS: 15, image: '/creature_rare_fox.png' },
  { id: 'rare_raccoon', name: 'Mapache', rarity: 'rare', baseIPS: 11, image: '/creature_rare_fox.png' },
  { id: 'rare_squirrel', name: 'Ardilla', rarity: 'rare', baseIPS: 13, image: '/creature_rare_fox.png' },
  { id: 'epic_wolf', name: 'Lobo', rarity: 'epic', baseIPS: 45, image: '/creature_legendary_dragon.png' },
  { id: 'epic_bear', name: 'Oso', rarity: 'epic', baseIPS: 60, image: '/creature_legendary_dragon.png' },
  { id: 'epic_eagle', name: 'Aguila', rarity: 'epic', baseIPS: 50, image: '/creature_legendary_dragon.png' },
  { id: 'epic_tiger', name: 'Tigre', rarity: 'epic', baseIPS: 55, image: '/creature_legendary_dragon.png' },
  { id: 'epic_panther', name: 'Pantera', rarity: 'epic', baseIPS: 48, image: '/creature_legendary_dragon.png' },
  { id: 'legendary_dragon', name: 'Dragon', rarity: 'legendary', baseIPS: 200, image: '/creature_legendary_dragon.png' },
  { id: 'legendary_unicorn', name: 'Unicornio', rarity: 'legendary', baseIPS: 250, image: '/creature_legendary_dragon.png' },
  { id: 'legendary_griffin', name: 'Grifo', rarity: 'legendary', baseIPS: 180, image: '/creature_legendary_dragon.png' },
  { id: 'legendary_phoenix', name: 'Fenix', rarity: 'legendary', baseIPS: 300, image: '/creature_legendary_dragon.png' },
  { id: 'legendary_kraken', name: 'Kraken', rarity: 'legendary', baseIPS: 220, image: '/creature_legendary_dragon.png' },
  { id: 'mythic_phoenix', name: 'Ave Fenix', rarity: 'mythic', baseIPS: 1000, image: '/creature_mythic_phoenix.png' },
  { id: 'mythic_chimera', name: 'Quimera', rarity: 'mythic', baseIPS: 1200, image: '/creature_mythic_phoenix.png' },
  { id: 'mythic_leviathan', name: 'Leviatan', rarity: 'mythic', baseIPS: 1500, image: '/creature_mythic_phoenix.png' },
  { id: 'mythic_behemoth', name: 'Behemoth', rarity: 'mythic', baseIPS: 1100, image: '/creature_mythic_phoenix.png' },
  { id: 'mythic_seraph', name: 'Serafin', rarity: 'mythic', baseIPS: 1300, image: '/creature_mythic_phoenix.png' },
];

export const EGG_CONFIGS: EggConfig[] = [
  { rarity: 'common', baseCost: 10, baseIncubation: 30, color: '#F5F5F5', borderColor: '#9E9E9E', glowColor: 'rgba(158,158,158,0.4)', unlockArea: 1 },
  { rarity: 'uncommon', baseCost: 100, baseIncubation: 120, color: '#E8F5E9', borderColor: '#4CAF50', glowColor: 'rgba(76,175,80,0.4)', unlockArea: 1 },
  { rarity: 'rare', baseCost: 1000, baseIncubation: 300, color: '#E3F2FD', borderColor: '#2196F3', glowColor: 'rgba(33,150,243,0.4)', unlockArea: 2 },
  { rarity: 'epic', baseCost: 10000, baseIncubation: 900, color: '#F3E5F5', borderColor: '#9C27B0', glowColor: 'rgba(156,39,176,0.4)', unlockArea: 3 },
  { rarity: 'legendary', baseCost: 100000, baseIncubation: 1800, color: '#FFF3E0', borderColor: '#FF9800', glowColor: 'rgba(255,152,0,0.5)', unlockArea: 4 },
  { rarity: 'mythic', baseCost: 1000000, baseIncubation: 3600, color: '#FFEBEE', borderColor: '#F44336', glowColor: 'rgba(244,67,54,0.5)', unlockArea: 5 },
];

export const AREAS: AreaConfig[] = [
  { id: 1, name: 'Gallinero', unlockCost: 0, incomeMultiplier: 1, bgImage: '/bg_coop.jpg' },
  { id: 2, name: 'Granero', unlockCost: 5000, incomeMultiplier: 2, bgImage: '/bg_coop.jpg' },
  { id: 3, name: 'Pradera', unlockCost: 50000, incomeMultiplier: 4, bgImage: '/bg_coop.jpg' },
  { id: 4, name: 'Bosque', unlockCost: 500000, incomeMultiplier: 8, bgImage: '/bg_coop.jpg' },
  { id: 5, name: 'Cueva', unlockCost: 5000000, incomeMultiplier: 16, bgImage: '/bg_coop.jpg' },
  { id: 6, name: 'Montana', unlockCost: 50000000, incomeMultiplier: 32, bgImage: '/bg_coop.jpg' },
  { id: 7, name: 'Isla Nube', unlockCost: 500000000, incomeMultiplier: 64, bgImage: '/bg_coop.jpg' },
  { id: 8, name: 'Volcan', unlockCost: 5000000000, incomeMultiplier: 128, bgImage: '/bg_coop.jpg' },
  { id: 9, name: 'Reino Cristal', unlockCost: 50000000000, incomeMultiplier: 256, bgImage: '/bg_coop.jpg' },
  { id: 10, name: 'Nido Espacial', unlockCost: 500000000000, incomeMultiplier: 512, bgImage: '/bg_coop.jpg' },
];

export const UPGRADES: UpgradeConfig[] = [
  {
    id: 'fasterIncubation',
    name: 'Incubacion Rapida',
    description: '-5% tiempo de incubacion',
    baseCost: 500,
    costMultiplier: 3,
    maxLevel: 10,
    effectPerLevel: 0.05,
    icon: 'timer',
  },
  {
    id: 'incomeBoost',
    name: 'Impulso de Ingresos',
    description: '+10% ingresos globales',
    baseCost: 1000,
    costMultiplier: 2.5,
    maxLevel: 20,
    effectPerLevel: 0.1,
    icon: 'trending-up',
  },
  {
    id: 'hatcherySlots',
    name: 'Espacios de Incubadora',
    description: '+1 espacio en incubadora',
    baseCost: 2000,
    costMultiplier: 4,
    maxLevel: 6,
    effectPerLevel: 1,
    icon: 'grid',
  },
  {
    id: 'criticalHatch',
    name: 'Eclosion Critica',
    description: '+2% doble criatura',
    baseCost: 5000,
    costMultiplier: 5,
    maxLevel: 10,
    effectPerLevel: 0.02,
    icon: 'sparkles',
  },
  {
    id: 'autoHatch',
    name: 'Auto-Eclosion',
    description: 'Eclosiona automaticamente',
    baseCost: 50000,
    costMultiplier: 1,
    maxLevel: 1,
    effectPerLevel: 1,
    icon: 'zap',
  },
];

export function getCreaturesByRarity(rarity: Rarity): CreatureType[] {
  return CREATURES.filter(c => c.rarity === rarity);
}

export function getCreatureById(id: string): CreatureType | undefined {
  return CREATURES.find(c => c.id === id);
}

export function getEggConfig(rarity: Rarity): EggConfig | undefined {
  return EGG_CONFIGS.find(e => e.rarity === rarity);
}

export function getAreaConfig(id: number): AreaConfig | undefined {
  return AREAS.find(a => a.id === id);
}

export function formatNumber(num: number): string {
  if (num >= 1e12) return (num / 1e12).toFixed(1) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
  return Math.floor(num).toString();
}

export function formatTime(seconds: number): string {
  if (seconds <= 0) return 'Listo!';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

export function getEggCost(rarity: Rarity, purchaseCount: number): number {
  const config = getEggConfig(rarity);
  if (!config) return Infinity;
  return Math.floor(config.baseCost * Math.pow(1.1, purchaseCount));
}

export function getUpgradeCost(upgrade: UpgradeConfig, level: number): number {
  if (level >= upgrade.maxLevel) return Infinity;
  return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, level));
}
