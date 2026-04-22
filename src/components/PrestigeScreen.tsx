import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { BackButton } from './BottomNav';
import {
  Star,
  Sparkles,
  TrendingUp,
  Clock,
  Gift,
  Zap,
  ShoppingBag,
  Lock,
  AlertTriangle,
  Check,
} from 'lucide-react';

interface PrestigeUpgradeItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: typeof Star;
  maxLevel?: number;
  oneTime?: boolean;
}

const prestigeUpgrades: PrestigeUpgradeItem[] = [
  {
    id: 'startingIncome',
    name: 'Ingreso Inicial',
    description: '+10% monedas iniciales tras prestigio',
    cost: 1,
    icon: TrendingUp,
    maxLevel: 10,
  },
  {
    id: 'offlineCap',
    name: 'Limite Offline',
    description: '+5% ganancias offline',
    cost: 2,
    icon: Clock,
    maxLevel: 20,
  },
  {
    id: 'freeRareEgg',
    name: 'Huevo Raro Gratis',
    description: 'Obtienes un huevo raro gratis al iniciar',
    cost: 5,
    icon: Gift,
    oneTime: true,
  },
  {
    id: 'fastIncubation',
    name: 'Incubacion Veloz',
    description: 'Incubacion 2x mas rapida permanentemente',
    cost: 10,
    icon: Zap,
    oneTime: true,
  },
  {
    id: 'autoPurchase',
    name: 'Compra Auto',
    description: 'Compra automaticamente el huevo mas barato',
    cost: 15,
    icon: ShoppingBag,
    oneTime: true,
  },
];

export default function PrestigeScreen() {
  const currentArea = useGameStore((s) => s.currentArea);
  const totalLifetimeCoins = useGameStore((s) => s.totalLifetimeCoins);
  const soulGems = useGameStore((s) => s.soulGems);
  const prestigeCount = useGameStore((s) => s.prestigeCount);
  const prestigeUpgradesState = useGameStore((s) => s.prestigeUpgrades);
  const prestige = useGameStore((s) => s.prestige);
  const buyPrestigeUpgrade = useGameStore((s) => s.buyPrestigeUpgrade);

  const [showConfirm, setShowConfirm] = useState(false);

  const soulGemsIfPrestige = Math.floor(Math.sqrt(totalLifetimeCoins / 1e12));
  const canPrestige = currentArea >= 6 && soulGemsIfPrestige > 0;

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
            Prestigio
          </h2>
          <div className="flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full px-3 py-1.5 shadow-sm border border-purple-300">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span className="font-bold text-purple-700 text-sm">{soulGems}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 overflow-y-auto pb-6">
        {/* Prestige Info Card */}
        <motion.div
          className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl p-5 shadow-lg border border-purple-200 mb-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-4">
            <Star className="w-10 h-10 text-purple-500 mx-auto mb-2" />
            <h3
              className="text-xl font-bold text-[#3E2723]"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            >
              Ascender
            </h3>
            <p className="text-sm text-[#795548] mt-1">
              Reinicia tu progreso para obtener Gemas de Alma permanentes
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white/60 rounded-xl p-3 text-center">
              <p className="text-xs text-[#795548]">Gemas si Ascienes</p>
              <p
                className="text-2xl font-bold text-purple-600"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                {soulGemsIfPrestige}
              </p>
            </div>
            <div className="bg-white/60 rounded-xl p-3 text-center">
              <p className="text-xs text-[#795548]">Veces Ascendido</p>
              <p
                className="text-2xl font-bold text-purple-600"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                {prestigeCount}
              </p>
            </div>
          </div>

          {!canPrestige ? (
            <div className="flex items-center justify-center gap-2 text-[#9E9E9E] text-sm bg-white/40 rounded-xl py-3">
              <Lock className="w-4 h-4" />
              Desbloquea el Area 6 (Montana) para ascender
            </div>
          ) : (
            <button
              onClick={() => setShowConfirm(true)}
              className="w-full py-3.5 rounded-xl font-bold text-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg btn-press"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            >
              Ascender Ahora
            </button>
          )}
        </motion.div>

        {/* Prestige Upgrades */}
        <h3
          className="text-lg font-bold text-[#3E2723] mb-3"
          style={{ fontFamily: 'Fredoka, sans-serif' }}
        >
          Mejoras de Alma
        </h3>

        <div className="space-y-3">
          {prestigeUpgrades.map((upgrade, index) => {
            const currentValue = prestigeUpgradesState[upgrade.id as keyof typeof prestigeUpgradesState];
            const isMaxed = upgrade.maxLevel
              ? (currentValue as number) >= upgrade.maxLevel
              : upgrade.oneTime
              ? currentValue === true
              : false;
            const canAfford = soulGems >= upgrade.cost;

            return (
              <motion.div
                key={upgrade.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.08 }}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-[#D7CCC8]"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0">
                    <upgrade.icon className="w-6 h-6 text-purple-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3
                        className="font-bold text-[#3E2723] text-sm"
                        style={{ fontFamily: 'Fredoka, sans-serif' }}
                      >
                        {upgrade.name}
                      </h3>
                      {isMaxed && (
                        <span className="text-xs font-bold text-[#4CAF50] bg-[#4CAF50]/10 px-2 py-0.5 rounded-full">
                          MAX
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#795548] mb-2">{upgrade.description}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-purple-600">
                        <Sparkles className="w-3 h-3" />
                        <span className="text-xs font-bold">{upgrade.cost} GA</span>
                      </div>

                      <button
                        onClick={() => buyPrestigeUpgrade(upgrade.id)}
                        disabled={!canAfford || isMaxed}
                        className={`px-4 py-2 rounded-lg font-bold text-xs btn-press transition-all ${
                          isMaxed
                            ? 'bg-[#4CAF50]/10 text-[#4CAF50]'
                            : canAfford
                            ? 'bg-purple-500 text-white shadow-md'
                            : 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
                        }`}
                      >
                        {isMaxed ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          'Comprar'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Confirm Dialog */}
      {showConfirm && (
        <motion.div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="bg-white rounded-2xl p-6 shadow-2xl max-w-sm w-full"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="flex items-center gap-2 mb-3 text-amber-600">
              <AlertTriangle className="w-6 h-6" />
              <h3
                className="text-lg font-bold"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                Confirmar Ascenso
              </h3>
            </div>
            <p className="text-sm text-[#795548] mb-4">
              Esto reiniciara tu granja, monedas, criaturas y areas. Conservaras tus Gemas de Alma y mejoras de prestigio.
            </p>
            <p className="text-sm text-purple-600 font-semibold mb-5">
              Obtendras <strong>{soulGemsIfPrestige}</strong> Gemas de Alma
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-[#E0E0E0] text-[#795548] btn-press"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  prestige();
                  setShowConfirm(false);
                }}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white btn-press shadow-lg"
              >
                Ascender
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
