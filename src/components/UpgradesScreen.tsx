import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { UPGRADES, formatNumber, getUpgradeCost } from '@/data/gameData';
import { BackButton } from './BottomNav';
import {
  Timer,
  TrendingUp,
  Grid3X3,
  Sparkles,
  Zap,
  ArrowUpCircle,
  Check,
} from 'lucide-react';

const iconMap: Record<string, typeof Timer> = {
  timer: Timer,
  'trending-up': TrendingUp,
  grid: Grid3X3,
  sparkles: Sparkles,
  zap: Zap,
};

export default function UpgradesScreen() {
  const coins = useGameStore((s) => s.coins);
  const upgrades = useGameStore((s) => s.upgrades);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);
  // upgrades screen

  return (
    <div className="h-full w-full flex flex-col bg-[#FFF8E7]">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-4">
          <BackButton />
          <h2
            className="text-2xl font-bold text-[#3E2723]"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            Mejoras
          </h2>
          <div className="flex items-center gap-2 bg-white/80 rounded-full px-3 py-1.5 shadow-sm">
            <ArrowUpCircle className="w-4 h-4 text-[#FFB800]" />
            <span className="font-bold text-[#3E2723] text-sm">{formatNumber(coins)}</span>
          </div>
        </div>
      </div>

      {/* Upgrades List */}
      <div className="flex-1 px-4 overflow-y-auto pb-6">
        <div className="space-y-3">
          {UPGRADES.map((upgrade, index) => {
            const currentLevel = upgrades[upgrade.id];
            const cost = getUpgradeCost(upgrade, currentLevel);
            const isMaxed = currentLevel >= upgrade.maxLevel;
            const canAfford = coins >= cost;
            const Icon = iconMap[upgrade.icon] || ArrowUpCircle;

            return (
              <motion.div
                key={upgrade.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-[#D7CCC8]"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FFB800]/20 to-[#FF8F00]/20 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-[#FFB800]" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3
                        className="font-bold text-[#3E2723] text-sm"
                        style={{ fontFamily: 'Fredoka, sans-serif' }}
                      >
                        {upgrade.name}
                      </h3>
                      <span className="text-xs font-bold text-[#FFB800] bg-[#FFB800]/10 px-2 py-0.5 rounded-full">
                        Lv.{currentLevel}/{upgrade.maxLevel}
                      </span>
                    </div>
                    <p className="text-xs text-[#795548] mb-2">{upgrade.description}</p>

                    {/* Progress bar */}
                    <div className="w-full h-1.5 bg-[#E0E0E0] rounded-full overflow-hidden mb-3">
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#FFB800] to-[#FF8F00] rounded-full"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(currentLevel / upgrade.maxLevel) * 100}%`,
                        }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>

                    {/* Buy button */}
                    <button
                      onClick={() => buyUpgrade(upgrade.id)}
                      disabled={!canAfford || isMaxed}
                      className={`w-full py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 btn-press transition-all ${
                        isMaxed
                          ? 'bg-gradient-to-r from-[#4CAF50]/20 to-[#66BB6A]/20 text-[#4CAF50]'
                          : canAfford
                          ? 'bg-gradient-to-r from-[#FFB800] to-[#FF8F00] text-white shadow-md'
                          : 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
                      }`}
                    >
                      {isMaxed ? (
                        <>
                          <Check className="w-4 h-4" />
                          MAX
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4" />
                          Mejorar - {formatNumber(cost)}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
