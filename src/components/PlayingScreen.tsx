import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { getAreaConfig, formatNumber, getCreatureById, RARITY_COLORS } from '@/data/gameData';
import type { OwnedCreature } from '@/types/game';
import BottomNav from './BottomNav';
import { Coins, TrendingUp, Gem, MapPin, CalendarDays } from 'lucide-react';

interface FloatingCoin {
  id: number;
  x: number;
  y: number;
  amount: string;
}

export default function PlayingScreen() {
  const coins = useGameStore((s) => s.coins);
  const gems = useGameStore((s) => s.gems);
  const currentArea = useGameStore((s) => s.currentArea);
  const creatures = useGameStore((s) => s.creatures);
  const getTotalIPS = useGameStore((s) => s.getTotalIPS);

  const [floatingCoins, setFloatingCoins] = useState<FloatingCoin[]>([]);
  const [coinPulse, setCoinPulse] = useState(false);
  const [prevCoins, setPrevCoins] = useState(coins);

  const area = getAreaConfig(currentArea);
  const ips = getTotalIPS();
  const canClaimDaily = useGameStore((s) => s.canClaimDaily);
  const setScreen = useGameStore((s) => s.setScreen);
  const hasDailyReward = canClaimDaily();

  // Income tick effect
  useEffect(() => {
    if (coins > prevCoins) {
      setCoinPulse(true);
      setTimeout(() => setCoinPulse(false), 200);

      // Spawn floating coin
      if (creatures.length > 0 && Math.random() < 0.7) {
        const randomCreature = creatures[Math.floor(Math.random() * creatures.length)];
        const creatureType = getCreatureById(randomCreature.typeId);
        if (creatureType) {
          const index = creatures.indexOf(randomCreature);
          spawnFloatingCoin(index, ips / Math.max(creatures.length, 1));
        }
      }
    }
    setPrevCoins(coins);
  }, [coins]);

  const spawnFloatingCoin = useCallback((creatureIndex: number, amount: number) => {
    const id = Date.now() + Math.random();
    const cols = 2;
    const row = Math.floor(creatureIndex / cols);
    const col = creatureIndex % cols;
    const x = 25 + col * 50 + (Math.random() - 0.5) * 20;
    const y = 30 + row * 25 + (Math.random() - 0.5) * 10;

    setFloatingCoins((prev) => [...prev.slice(-15), { id, x, y, amount: `+${formatNumber(amount)}` }]);

    setTimeout(() => {
      setFloatingCoins((prev) => prev.filter((c) => c.id !== id));
    }, 900);
  }, [creatures.length, ips]);

  return (
    <div className="h-full w-full flex flex-col relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: `url(${area?.bgImage || '/bg_coop.jpg'})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#FFF8E7] via-[#FFF8E7]/95 to-[#FFF8E7]" />

      {/* Top Bar */}
      <div className="relative z-10 px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          {/* Coins */}
          <motion.div
            className={`flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md ${coinPulse ? 'animate-income-pulse' : ''}`}
          >
            <Coins className="w-5 h-5 text-[#FFB800]" />
            <span className="font-bold text-[#3E2723] text-lg tabular-nums" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              {formatNumber(coins)}
            </span>
          </motion.div>

          {/* Gems */}
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md">
            <Gem className="w-5 h-5 text-blue-500" />
            <span className="font-bold text-[#3E2723] text-lg tabular-nums" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              {gems}
            </span>
          </div>
        </div>

        {/* IPS + Area + Daily Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#4CAF50]">
            <TrendingUp className="w-4 h-4" />
            <span className="font-bold text-sm" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              {formatNumber(ips)}/s
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[#795548]">
              <MapPin className="w-4 h-4" />
              <span className="font-bold text-sm" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                {area?.name || 'Gallinero'}
              </span>
            </div>
            {/* Daily Rewards Floating Button */}
            <motion.button
              onClick={() => setScreen('daily')}
              className={`relative p-2.5 rounded-full shadow-md btn-press ${
                hasDailyReward
                  ? 'bg-gradient-to-br from-[#FFB800] to-[#FF8F00] text-white'
                  : 'bg-white/80 backdrop-blur-sm text-[#795548]'
              }`}
              whileTap={{ scale: 0.9 }}
              animate={hasDailyReward ? { scale: [1, 1.08, 1] } : {}}
              transition={hasDailyReward ? { duration: 2, repeat: Infinity } : {}}
            >
              <CalendarDays className="w-5 h-5" />
              {hasDailyReward && (
                <motion.span
                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-[#FFF8E7]"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' }}
                />
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Creatures Grid */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-2">
        {creatures.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="w-24 h-28 egg-shape bg-gradient-to-b from-[#FFF9C4] to-[#FFE082] border-3 border-[#FFB800]/40 shadow-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-3xl">?</span>
              </div>
            </motion.div>
            <p className="text-[#795548] font-semibold text-lg" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Tu granja esta vacia
            </p>
            <p className="text-[#795548]/60 text-sm mt-1">
              Ve a la tienda y compra tu primer huevo
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-20">
            {creatures.map((owned: OwnedCreature, index: number) => (
              <CreatureCard key={owned.typeId} owned={owned} index={index} />
            ))}
          </div>
        )}
      </div>

      {/* Floating Coins */}
      <AnimatePresence>
        {floatingCoins.map((fc) => (
          <motion.div
            key={fc.id}
            className="income-float"
            style={{ left: `${fc.x}%`, top: `${fc.y}%` }}
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -50 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          >
            {fc.amount}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Bottom Nav */}
      <BottomNav />
    </div>
  );
}

function CreatureCard({ owned, index }: { owned: OwnedCreature; index: number }) {
  const creatureType = getCreatureById(owned.typeId);
  if (!creatureType) return null;

  const rarityColor = RARITY_COLORS[creatureType.rarity];
  const creatureIPS = creatureType.baseIPS * owned.count * owned.level;

  return (
    <motion.div
      className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-3 shadow-md border-2"
      style={{ borderColor: rarityColor.border }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 300 }}
    >
      {/* Rarity badge */}
      <div
        className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase shadow-sm"
        style={{ backgroundColor: rarityColor.border }}
      >
        {creatureType.rarity}
      </div>

      {/* Creature image */}
      <div className="flex justify-center mb-2">
        <div className="animate-bob">
          <img
            src={creatureType.image}
            alt={creatureType.name}
            className="w-20 h-20 object-contain drop-shadow-md"
            loading="lazy"
          />
        </div>
      </div>

      {/* Info */}
      <div className="text-center">
        <p className="font-bold text-[#3E2723] text-sm" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          {creatureType.name}
        </p>
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="text-xs bg-[#FFB800]/20 text-[#FFB800] px-2 py-0.5 rounded-full font-bold">
            Lv.{owned.level}
          </span>
          {owned.count > 1 && (
            <span className="text-xs bg-[#4CAF50]/20 text-[#4CAF50] px-2 py-0.5 rounded-full font-bold">
              x{owned.count}
            </span>
          )}
        </div>
        <p className="text-xs text-[#4CAF50] font-semibold mt-1">
          +{formatNumber(creatureIPS)}/s
        </p>
      </div>
    </motion.div>
  );
}
