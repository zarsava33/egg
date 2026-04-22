import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { DAILY_REWARDS } from '@/data/dailyRewards';
import { RARITY_COLORS } from '@/data/gameData';
import { BackButton } from './BottomNav';
import {
  Coins,
  Gem,
  Egg,
  Zap,
  Check,
  Lock,
  Gift,
  Flame,
  ChevronRight,
  Star,
} from 'lucide-react';

const rewardIcons: Record<string, typeof Coins> = {
  coins: Coins,
  gems: Gem,
  egg: Egg,
  booster: Zap,
};

const rewardColors: Record<string, { bg: string; text: string; border: string }> = {
  coins: { bg: '#FFF8E1', text: '#FFB800', border: '#FFB800' },
  gems: { bg: '#E3F2FD', text: '#2196F3', border: '#2196F3' },
  egg: { bg: '#F3E5F5', text: '#9C27B0', border: '#9C27B0' },
  booster: { bg: '#E8F5E9', text: '#4CAF50', border: '#4CAF50' },
};

export default function DailyRewardsScreen() {
  const dailyRewards = useGameStore((s) => s.dailyRewards);
  const claimDailyReward = useGameStore((s) => s.claimDailyReward);
  const canClaimDaily = useGameStore((s) => s.canClaimDaily);
  const getDailyRewardForToday = useGameStore((s) => s.getDailyRewardForToday);

  const [claimedAnimation, setClaimedAnimation] = useState<{
    type: string;
    amount: number;
    description: string;
  } | null>(null);
  const [shakingDay, setShakingDay] = useState<number | null>(null);

  const todayReward = getDailyRewardForToday();
  const canClaim = canClaimDaily();

  const handleClaim = () => {
    if (!canClaim) return;
    const result = claimDailyReward();
    if (result.success && result.reward) {
      setClaimedAnimation(result.reward);
      setTimeout(() => setClaimedAnimation(null), 3000);
    }
  };

  const handleDayClick = (index: number) => {
    setShakingDay(index);
    setTimeout(() => setShakingDay(null), 300);
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#FFF8E7]">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          <BackButton />
          <h2
            className="text-2xl font-bold text-[#3E2723]"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            Recompensas
          </h2>
          <div className="w-16" />
        </div>
      </div>

      {/* Streak Banner */}
      <div className="px-4 mb-4">
        <motion.div
          className="bg-gradient-to-r from-[#FFB800] to-[#FF8F00] rounded-2xl p-4 shadow-lg relative overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Decorative circles */}
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full" />
          <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full" />

          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-5 h-5 text-white" />
                <span
                  className="text-white/80 text-sm font-semibold"
                  style={{ fontFamily: 'Fredoka, sans-serif' }}
                >
                  Racha Actual
                </span>
              </div>
              <p
                className="text-4xl font-bold text-white"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                {dailyRewards.currentStreak}{' '}
                <span className="text-lg text-white/70">dias</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-white/70 text-xs mb-1">Mejor racha</p>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-white" />
                <span
                  className="text-xl font-bold text-white"
                  style={{ fontFamily: 'Fredoka, sans-serif' }}
                >
                  {dailyRewards.maxStreak}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Today's Reward - Claim Button */}
      {todayReward && (
        <div className="px-4 mb-4">
          <motion.div
            className={`rounded-2xl p-5 shadow-lg border-2 text-center relative overflow-hidden ${
              canClaim ? 'animate-pulse-glow' : ''
            }`}
            style={{
              background: canClaim
                ? `linear-gradient(135deg, ${rewardColors[todayReward.type].bg} 0%, white 100%)`
                : '#F5F5F5',
              borderColor: canClaim ? rewardColors[todayReward.type].border : '#E0E0E0',
            }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring' }}
          >
            <p className="text-xs text-[#795548] font-semibold mb-2 uppercase tracking-wider">
              {canClaim ? 'Recompensa de Hoy' : 'Ya reclamaste hoy'}
            </p>

            <div className="flex items-center justify-center gap-3 mb-3">
              {(() => {
                const Icon = rewardIcons[todayReward.type] || Gift;
                return (
                  <motion.div
                    animate={canClaim ? { rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Icon
                      className="w-10 h-10"
                      style={{ color: rewardColors[todayReward.type].text }}
                    />
                  </motion.div>
                );
              })()}
              <div>
                <p
                  className="text-xl font-bold text-[#3E2723]"
                  style={{ fontFamily: 'Fredoka, sans-serif' }}
                >
                  {todayReward.description}
                </p>
                <p className="text-xs text-[#795548]">
                  Dia {dailyRewards.currentStreak + (dailyRewards.lastClaimDate !== new Date().toISOString().split('T')[0] ? 1 : 0)}
                </p>
              </div>
            </div>

            {canClaim && (
              <motion.button
                onClick={handleClaim}
                className="w-full py-3 rounded-xl font-bold text-white shadow-md btn-press"
                style={{
                  fontFamily: 'Fredoka, sans-serif',
                  background: `linear-gradient(135deg, ${rewardColors[todayReward.type].border} 0%, ${rewardColors[todayReward.type].text} 100%)`,
                }}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-center gap-2">
                  <Gift className="w-5 h-5" />
                  Reclamar Recompensa
                </div>
              </motion.button>
            )}

            {!canClaim && dailyRewards.lastClaimDate && (
              <div className="flex items-center justify-center gap-2 text-[#4CAF50] font-semibold">
                <Check className="w-5 h-5" />
                <span style={{ fontFamily: 'Fredoka, sans-serif' }}>Reclamado</span>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Reward Calendar */}
      <div className="flex-1 px-4 overflow-y-auto pb-6">
        <p
          className="text-sm font-bold text-[#795548] mb-3 uppercase tracking-wider"
          style={{ fontFamily: 'Fredoka, sans-serif' }}
        >
          Calendario de Recompensas
        </p>

        <div className="grid grid-cols-2 gap-3">
          {DAILY_REWARDS.map((reward, index) => {
            const dayNum = index + 1;
            const isClaimed =
              !canClaim &&
              todayReward &&
              reward.day === todayReward.day &&
              dailyRewards.lastClaimDate === new Date().toISOString().split('T')[0];
            const isToday = todayReward?.day === reward.day;
            const isFuture = !isToday && !isClaimed;
            const Icon = rewardIcons[reward.type] || Gift;
            const colors = rewardColors[reward.type];

            return (
              <motion.button
                key={reward.day}
                onClick={() => handleDayClick(index)}
                className={`relative rounded-xl p-3 border-2 text-left transition-all ${
                  isClaimed
                    ? 'opacity-60'
                    : isToday && canClaim
                    ? 'animate-pulse-glow'
                    : ''
                } ${shakingDay === index ? 'animate-shake' : ''}`}
                style={{
                  background: isClaimed
                    ? '#F5F5F5'
                    : isToday
                    ? `linear-gradient(135deg, ${colors.bg} 0%, white 100%)`
                    : 'white',
                  borderColor: isClaimed
                    ? '#E0E0E0'
                    : isToday
                    ? colors.border
                    : '#E0E0E0',
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                disabled={isFuture}
              >
                {/* Day number badge */}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isToday ? colors.border : '#E0E0E0',
                      color: isToday ? 'white' : '#9E9E9E',
                    }}
                  >
                    Dia {dayNum}
                  </span>
                  {isClaimed && (
                    <div className="w-5 h-5 rounded-full bg-[#4CAF50] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  {isFuture && <Lock className="w-3.5 h-3.5 text-[#BDBDBD]" />}
                </div>

                {/* Reward icon & desc */}
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: isClaimed ? '#E0E0E0' : colors.bg }}
                  >
                    <Icon
                      className="w-4 h-4"
                      style={{ color: isClaimed ? '#9E9E9E' : colors.text }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-xs font-bold text-[#3E2723]"
                      style={{ fontFamily: 'Fredoka, sans-serif' }}
                    >
                      {reward.description}
                    </p>
                    {reward.eggRarity && (
                      <p
                        className="text-[10px] font-semibold"
                        style={{ color: RARITY_COLORS[reward.eggRarity].text }}
                      >
                        {reward.eggRarity}
                      </p>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Cycle info */}
        <p className="text-center text-xs text-[#9E9E9E] mt-4">
          Despues del dia 14, las recompensas se reinician con mejoras
        </p>
      </div>

      {/* Claimed Animation Overlay */}
      <AnimatePresence>
        {claimedAnimation && (
          <motion.div
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-xs mx-4"
              initial={{ scale: 0.3, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {(() => {
                  const Icon = rewardIcons[claimedAnimation.type] || Gift;
                  return (
                    <motion.div
                      className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                      style={{
                        backgroundColor: rewardColors[claimedAnimation.type]?.bg || '#FFF8E1',
                      }}
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 10, -10, 0],
                      }}
                      transition={{ duration: 0.6 }}
                    >
                      <Icon
                        className="w-10 h-10"
                        style={{
                          color: rewardColors[claimedAnimation.type]?.text || '#FFB800',
                        }}
                      />
                    </motion.div>
                  );
                })()}

                <h3
                  className="text-2xl font-bold text-[#3E2723] mb-1"
                  style={{ fontFamily: 'Fredoka, sans-serif' }}
                >
                  ¡Reclamado!
                </h3>
                <p className="text-lg font-bold text-[#FFB800] mb-1">
                  {claimedAnimation.description}
                </p>
                <p className="text-sm text-[#795548]">
                  Vuelve mañana por más recompensas
                </p>

                {/* Particles */}
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-[#FFB800]"
                    style={{
                      left: '50%',
                      top: '40%',
                    }}
                    initial={{ opacity: 1, scale: 0 }}
                    animate={{
                      opacity: 0,
                      scale: [0, 1, 0],
                      x: (Math.random() - 0.5) * 200,
                      y: (Math.random() - 0.5) * 200,
                    }}
                    transition={{ duration: 1, delay: i * 0.05 }}
                  />
                ))}
              </motion.div>

              <motion.button
                onClick={() => setClaimedAnimation(null)}
                className="mt-6 px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#FFB800] to-[#FF8F00] shadow-md btn-press"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="flex items-center gap-2">
                  Genial
                  <ChevronRight className="w-4 h-4" />
                </div>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
