import { useGameStore } from '@/store/gameStore';
import type { GameScreen } from '@/types/game';
import { ShoppingCart, Egg, PawPrint, ArrowUpCircle, Star, ChevronLeft, CalendarDays } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems: { screen: GameScreen; label: string; icon: typeof ShoppingCart; badge?: string }[] = [
  { screen: 'shop', label: 'Tienda', icon: ShoppingCart },
  { screen: 'hatchery', label: 'Incubar', icon: Egg, badge: 'hatchery' },
  { screen: 'playing', label: 'Granja', icon: PawPrint },
  { screen: 'daily', label: 'Diario', icon: CalendarDays, badge: 'daily' },
  { screen: 'upgrades', label: 'Mejoras', icon: ArrowUpCircle },
  { screen: 'prestige', label: 'Prestigio', icon: Star },
];

export default function BottomNav() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const hatchery = useGameStore((s) => s.hatchery);
  const canClaimDaily = useGameStore((s) => s.canClaimDaily);

  const readyEggs = hatchery.filter((e) => e && e.readyHatched).length;
  const hasDailyReward = canClaimDaily();

  return (
    <div className="relative z-20">
      <div className="bg-white/90 backdrop-blur-md border-t border-[#D7CCC8] px-2 pb-safe">
        <div className="flex items-center justify-around py-2">
          {navItems.map((item) => {
            const isActive = screen === item.screen;
            const Icon = item.icon;

            return (
              <motion.button
                key={item.screen}
                onClick={() => setScreen(item.screen)}
                className={`relative flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all btn-press ${
                  isActive
                    ? 'bg-[#FFB800]/15 text-[#FFB800]'
                    : 'text-[#795548] hover:bg-[#FFE4B5]/30'
                }`}
                whileTap={{ scale: 0.9 }}
              >
                <div className="relative">
                  <Icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
                  {item.badge === 'hatchery' && readyEggs > 0 && (
                    <motion.span
                      className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' }}
                    >
                      {readyEggs}
                    </motion.span>
                  )}
                  {item.badge === 'daily' && hasDailyReward && (
                    <motion.span
                      className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' }}
                    />
                  )}
                </div>
                <span className="text-[10px] font-semibold">{item.label}</span>
                {isActive && (
                  <motion.div
                    className="absolute -bottom-0.5 w-6 h-0.5 bg-[#FFB800] rounded-full"
                    layoutId="nav-indicator"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BackButton() {
  const setScreen = useGameStore((s) => s.setScreen);
  return (
    <motion.button
      onClick={() => setScreen('playing')}
      className="flex items-center gap-1 text-[#795548] font-semibold btn-press px-3 py-2 rounded-xl hover:bg-[#FFE4B5]/30 transition-colors"
      whileTap={{ scale: 0.9 }}
    >
      <ChevronLeft className="w-5 h-5" />
      <span className="text-sm">Volver</span>
    </motion.button>
  );
}
