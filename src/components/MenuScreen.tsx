import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Play, RotateCcw, Egg } from 'lucide-react';

export default function MenuScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const resetGame = useGameStore((s) => s.resetGame);
  const gameStarted = useGameStore((s) => s.gameStarted);

  return (
    <div className="h-full w-full relative flex flex-col items-center justify-center overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/bg_title.jpg)' }}
      />
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#FFF8E7]/90" />

      {/* Floating eggs decoration */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute egg-shape bg-gradient-to-b from-[#FFF9C4] to-[#FFE082] border-2 border-[#FFB800]/30"
          style={{
            width: 30 + i * 10,
            height: 40 + i * 12,
            left: `${10 + i * 20}%`,
            top: `${20 + (i % 3) * 20}%`,
          }}
          animate={{
            y: [0, -15, 0],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.3,
          }}
        />
      ))}

      {/* Title */}
      <motion.div
        className="relative z-10 text-center mb-12"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <Egg className="w-10 h-10 text-[#FFB800]" />
          <h1
            className="text-5xl font-bold tracking-tight"
            style={{
              fontFamily: 'Fredoka, sans-serif',
              color: '#FFB800',
              textShadow: '2px 2px 0 #8B4513, -1px -1px 0 #8B4513, 1px -1px 0 #8B4513, -1px 1px 0 #8B4513, 0 3px 6px rgba(0,0,0,0.2)',
            }}
          >
            Egg Farm
          </h1>
          <Egg className="w-10 h-10 text-[#FFB800]" />
        </div>
        <p
          className="text-xl font-semibold tracking-wider"
          style={{
            fontFamily: 'Fredoka, sans-serif',
            color: '#8B4513',
            textShadow: '0 1px 2px rgba(255,255,255,0.8)',
          }}
        >
          Idle
        </p>
      </motion.div>

      {/* Buttons */}
      <motion.div
        className="relative z-10 flex flex-col gap-4 w-64"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
      >
        <button
          onClick={startGame}
          className="btn-press flex items-center justify-center gap-3 py-4 px-8 rounded-2xl font-bold text-lg text-white shadow-lg transition-all hover:shadow-xl hover:scale-105"
          style={{
            fontFamily: 'Fredoka, sans-serif',
            background: 'linear-gradient(135deg, #FFB800 0%, #FF8F00 100%)',
            boxShadow: '0 4px 15px rgba(255,184,0,0.4)',
          }}
        >
          <Play className="w-6 h-6 fill-current" />
          {gameStarted ? 'Continuar' : 'Jugar'}
        </button>

        {gameStarted && (
          <button
            onClick={() => {
              if (window.confirm('¿Seguro que quieres reiniciar? Se perdera todo tu progreso.')) {
                resetGame();
              }
            }}
            className="btn-press flex items-center justify-center gap-3 py-3 px-8 rounded-2xl font-bold text-base text-[#8B4513] bg-white/80 backdrop-blur-sm shadow-md transition-all hover:shadow-lg hover:bg-white"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            <RotateCcw className="w-5 h-5" />
            Nuevo Juego
          </button>
        )}
      </motion.div>

      {/* Version */}
      <motion.p
        className="absolute bottom-6 text-sm text-[#8B4513]/50 font-medium"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        v1.0.0
      </motion.p>
    </div>
  );
}
