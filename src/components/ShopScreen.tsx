import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import {
  EGG_CONFIGS,
  RARITY_COLORS,
  RARITY_ORDER,
  formatNumber,
  getEggCost,
  getCreaturesByRarity,
} from '@/data/gameData';
import type { Rarity } from '@/types/game';
import { BackButton } from './BottomNav';
import { Lock, Coins, ShoppingCart } from 'lucide-react';

export default function ShopScreen() {
  const [selectedRarity, setSelectedRarity] = useState<Rarity>('common');
  const coins = useGameStore((s) => s.coins);
  const currentArea = useGameStore((s) => s.currentArea);
  const eggPurchaseCounts = useGameStore((s) => s.eggPurchaseCounts);
  const creatureCollection = useGameStore((s) => s.creatureCollection);
  const buyEgg = useGameStore((s) => s.buyEgg);
  const hatchery = useGameStore((s) => s.hatchery);

  const hasSpace = hatchery.some((s) => s === null);
  const selectedConfig = EGG_CONFIGS.find((e) => e.rarity === selectedRarity);
  const cost = selectedConfig ? getEggCost(selectedRarity, eggPurchaseCounts[selectedRarity]) : 0;
  const canAfford = coins >= cost;
  const creaturesOfRarity = getCreaturesByRarity(selectedRarity);
  const isUnlocked = selectedConfig ? currentArea >= selectedConfig.unlockArea : false;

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
            Tienda de Huevos
          </h2>
          <div className="flex items-center gap-2 bg-white/80 rounded-full px-3 py-1.5 shadow-sm">
            <Coins className="w-4 h-4 text-[#FFB800]" />
            <span className="font-bold text-[#3E2723] text-sm">{formatNumber(coins)}</span>
          </div>
        </div>
      </div>

      {/* Rarity Tabs */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-2">
          {RARITY_ORDER.map((rarity) => {
            const config = EGG_CONFIGS.find((e) => e.rarity === rarity);
            const unlocked = config ? currentArea >= config.unlockArea : false;
            const colors = RARITY_COLORS[rarity];
            const isSelected = selectedRarity === rarity;

            return (
              <motion.button
                key={rarity}
                onClick={() => unlocked && setSelectedRarity(rarity)}
                className={`relative py-3 px-2 rounded-xl font-bold text-xs uppercase transition-all border-2 ${
                  isSelected ? 'scale-105' : 'opacity-70 hover:opacity-100'
                } ${!unlocked ? 'cursor-not-allowed opacity-40' : 'btn-press'}`}
                style={{
                  fontFamily: 'Fredoka, sans-serif',
                  backgroundColor: isSelected ? colors.bg : 'white',
                  borderColor: isSelected ? colors.border : '#E0E0E0',
                  color: colors.text,
                  boxShadow: isSelected ? `0 0 12px ${colors.glow}` : 'none',
                }}
                whileTap={unlocked ? { scale: 0.95 } : {}}
              >
                {!unlocked && (
                  <Lock className="w-3 h-3 absolute top-1 right-1 text-[#9E9E9E]" />
                )}
                {rarity}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Egg Detail */}
      <AnimatePresence mode="wait">
        {selectedConfig && (
          <motion.div
            key={selectedRarity}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 px-4 overflow-y-auto"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border-2 border-[#D7CCC8]">
              {/* Egg display */}
              <div className="flex justify-center mb-4">
                <motion.div
                  className="egg-shape w-28 h-36 border-4 shadow-xl flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${selectedConfig.color} 0%, white 100%)`,
                    borderColor: selectedConfig.borderColor,
                    boxShadow: `0 4px 20px ${selectedConfig.glowColor}`,
                  }}
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span className="text-4xl opacity-30">?</span>
                </motion.div>
              </div>

              {/* Stats */}
              <div className="text-center mb-4">
                <h3
                  className="text-xl font-bold mb-2"
                  style={{ fontFamily: 'Fredoka, sans-serif', color: RARITY_COLORS[selectedRarity].text }}
                >
                  Huevo {selectedRarity.charAt(0).toUpperCase() + selectedRarity.slice(1)}
                </h3>
                <div className="flex items-center justify-center gap-4 text-sm text-[#795548]">
                  <span className="bg-[#FFE4B5]/50 px-3 py-1 rounded-full">
                    Incubacion: {Math.floor(selectedConfig.baseIncubation / 60)}m
                  </span>
                  <span className="bg-[#FFE4B5]/50 px-3 py-1 rounded-full">
                    {creaturesOfRarity.length} criaturas
                  </span>
                </div>
              </div>

              {/* Possible creatures */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-[#795548] mb-2 uppercase tracking-wider">
                  Posibles criaturas:
                </p>
                <div className="flex justify-center gap-3">
                  {creaturesOfRarity.map((creature) => {
                    const collected = creatureCollection[selectedRarity].includes(
                      creature.id.split('_')[1]
                    );
                    return (
                      <div
                        key={creature.id}
                        className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center overflow-hidden ${
                          collected ? '' : 'opacity-40 grayscale'
                        }`}
                        style={{ borderColor: selectedConfig.borderColor }}
                      >
                        <img
                          src={creature.image}
                          alt={creature.name}
                          className="w-10 h-10 object-contain"
                          loading="lazy"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Buy button */}
              <motion.button
                onClick={() => {
                  if (isUnlocked && canAfford && hasSpace) {
                    buyEgg(selectedRarity);
                  }
                }}
                disabled={!isUnlocked || !canAfford || !hasSpace}
                className={`w-full py-3.5 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all btn-press ${
                  isUnlocked && canAfford && hasSpace
                    ? 'bg-gradient-to-r from-[#FFB800] to-[#FF8F00] text-white shadow-lg hover:shadow-xl'
                    : 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
                }`}
                style={{ fontFamily: 'Fredoka, sans-serif' }}
                whileTap={isUnlocked && canAfford && hasSpace ? { scale: 0.97 } : {}}
              >
                {isUnlocked ? (
                  canAfford ? (
                    hasSpace ? (
                      <>
                        <ShoppingCart className="w-5 h-5" />
                        Comprar - {formatNumber(cost)}
                        <Coins className="w-4 h-4" />
                      </>
                    ) : (
                      'Incubadora llena'
                    )
                  ) : (
                    'Monedas insuficientes'
                  )
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Desbloquea Area {selectedConfig.unlockArea}
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
