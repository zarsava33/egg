import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { RARITY_COLORS, formatTime, getEggConfig } from '@/data/gameData';
import type { EggInHatchery } from '@/types/game';
import { BackButton } from './BottomNav';
import { Egg, Zap, Clock } from 'lucide-react';

export default function HatcheryScreen() {
  const hatchery = useGameStore((s) => s.hatchery);
  const hatchEgg = useGameStore((s) => s.hatchEgg);
  const getHatcherySlots = useGameStore((s) => s.getHatcherySlots);
  const setScreen = useGameStore((s) => s.setScreen);

  const slots = getHatcherySlots();
  const filledSlots = hatchery.filter((s) => s !== null).length;
  const [hatchingSlot, setHatchingSlot] = useState<number | null>(null);

  const handleHatch = (index: number) => {
    const egg = hatchery[index];
    if (!egg) return;
    if (egg.readyHatched) {
      setHatchingSlot(index);
      setTimeout(() => {
        hatchEgg(index);
        setHatchingSlot(null);
      }, 600);
    } else {
      // Check if actually done (in case readyHatched flag missed)
      const elapsed = Date.now() - egg.startTime;
      if (elapsed >= egg.duration) {
        setHatchingSlot(index);
        setTimeout(() => {
          hatchEgg(index);
          setHatchingSlot(null);
        }, 600);
      }
    }
  };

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
            Incubadora
          </h2>
          <div className="text-sm font-bold text-[#795548] bg-white/80 rounded-full px-3 py-1.5 shadow-sm">
            {filledSlots}/{slots}
          </div>
        </div>
      </div>

      {/* Slots Grid */}
      <div className="flex-1 px-4 overflow-y-auto pb-6">
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: slots }).map((_, index) => {
            const egg = hatchery[index];
            return (
              <EggSlot
                key={index}
                egg={egg}
                index={index}
                onHatch={() => handleHatch(index)}
                isHatching={hatchingSlot === index}
              />
            );
          })}
        </div>

        {/* Empty state */}
        {filledSlots === 0 && (
          <motion.div
            className="flex flex-col items-center justify-center py-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-20 h-20 rounded-full bg-[#FFE4B5]/50 flex items-center justify-center mb-4">
              <Egg className="w-10 h-10 text-[#FFB800]/40" />
            </div>
            <p className="text-[#795548] font-semibold" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              No hay huevos incubando
            </p>
            <button
              onClick={() => setScreen('shop')}
              className="mt-3 text-[#FFB800] font-bold text-sm underline"
            >
              Ir a la tienda
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function EggSlot({
  egg,
  onHatch,
  isHatching,
}: {
  egg: EggInHatchery | null;
  index: number;
  onHatch: () => void;
  isHatching: boolean;
}) {
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!egg) return;

    const update = () => {
      const elapsed = Date.now() - egg.startTime;
      const pct = Math.min(100, (elapsed / egg.duration) * 100);
      setProgress(pct);
      const remaining = Math.max(0, egg.duration - elapsed);
      setTimeLeft(formatTime(remaining / 1000));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [egg]);

  if (!egg) {
    return (
      <motion.button
        onClick={() => {}}
        className="aspect-square rounded-2xl border-2 border-dashed border-[#D7CCC8] bg-white/40 flex flex-col items-center justify-center gap-2 text-[#9E9E9E] btn-press"
        whileTap={{ scale: 0.95 }}
      >
        <span className="text-3xl">+</span>
        <span className="text-xs font-semibold">Vacio</span>
      </motion.button>
    );
  }

  const colors = RARITY_COLORS[egg.rarity];
  const eggConfig = getEggConfig(egg.rarity);
  const isReady = progress >= 100 || egg.readyHatched;

  return (
    <motion.button
      onClick={onHatch}
      className={`relative aspect-square rounded-2xl border-3 flex flex-col items-center justify-center gap-1 transition-all btn-press overflow-hidden ${
        isReady ? 'animate-pulse-glow' : ''
      } ${isHatching ? 'animate-pop-in' : ''}`}
      style={{
        background: isReady
          ? `linear-gradient(135deg, ${colors.bg} 0%, #FFF8E7 100%)`
          : `linear-gradient(135deg, white 0%, ${colors.bg}30 100%)`,
        borderColor: isReady ? '#FFB800' : colors.border,
      }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Progress ring (background) */}
      {!isReady && (
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#E0E0E0"
            strokeWidth="3"
          />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={colors.border}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 46}`}
            strokeDashoffset={`${2 * Math.PI * 46 * (1 - progress / 100)}`}
            className="transition-all duration-1000"
          />
        </svg>
      )}

      {/* Egg */}
      <motion.div
        className="egg-shape w-16 h-20 border-2 flex items-center justify-center relative z-10"
        style={{
          background: `linear-gradient(135deg, ${eggConfig?.color || '#FFF9C4'} 0%, white 100%)`,
          borderColor: eggConfig?.borderColor || '#FFB800',
        }}
        animate={isReady ? { rotate: [0, -5, 5, -5, 0], scale: [1, 1.05, 1] } : { rotate: [-1, 1, -1] }}
        transition={isReady ? { duration: 0.5, repeat: Infinity } : { duration: 2, repeat: Infinity }}
      >
        {isReady && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Zap className="w-6 h-6 text-[#FFB800]" />
          </motion.div>
        )}
      </motion.div>

      {/* Timer / Ready text */}
      <div className="relative z-10 mt-1">
        {isReady ? (
          <motion.span
            className="text-xs font-bold text-[#FFB800] uppercase"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            !Listo!
          </motion.span>
        ) : (
          <div className="flex items-center gap-1 text-[#795548]">
            <Clock className="w-3 h-3" />
            <span className="text-xs font-semibold">{timeLeft}</span>
          </div>
        )}
      </div>

      {/* Rarity label */}
      <span
        className="absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full text-white z-10"
        style={{ backgroundColor: colors.border }}
      >
        {egg.rarity}
      </span>
    </motion.button>
  );
}
