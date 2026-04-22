import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { AnimatePresence, motion } from 'framer-motion';
import MenuScreen from '@/components/MenuScreen';
import PlayingScreen from '@/components/PlayingScreen';
import ShopScreen from '@/components/ShopScreen';
import HatcheryScreen from '@/components/HatcheryScreen';
import CreaturesScreen from '@/components/CreaturesScreen';
import UpgradesScreen from '@/components/UpgradesScreen';
import PrestigeScreen from '@/components/PrestigeScreen';
import DailyRewardsScreen from '@/components/DailyRewardsScreen';
import './App.css';

function App() {
  const screen = useGameStore((s) => s.screen);
  const tick = useGameStore((s) => s.tick);
  const saveGame = useGameStore((s) => s.saveGame);
  // game state is managed by the store

  const tickRef = useRef(tick);
  tickRef.current = tick;

  const saveRef = useRef(saveGame);
  saveRef.current = saveGame;

  const gameLoop = useCallback(() => {
    tickRef.current();
  }, []);

  useEffect(() => {
    const interval = setInterval(gameLoop, 1000);
    return () => clearInterval(interval);
  }, [gameLoop]);

  useEffect(() => {
    const saveInterval = setInterval(() => {
      saveRef.current();
    }, 10000);
    return () => clearInterval(saveInterval);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        saveRef.current();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const renderScreen = () => {
    switch (screen) {
      case 'menu':
        return <MenuScreen key="menu" />;
      case 'playing':
        return <PlayingScreen key="playing" />;
      case 'shop':
        return <ShopScreen key="shop" />;
      case 'hatchery':
        return <HatcheryScreen key="hatchery" />;
      case 'creatures':
        return <CreaturesScreen key="creatures" />;
      case 'upgrades':
        return <UpgradesScreen key="upgrades" />;
      case 'prestige':
        return <PrestigeScreen key="prestige" />;
      case 'daily':
        return <DailyRewardsScreen key="daily" />;
      default:
        return <MenuScreen key="menu" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] overflow-hidden relative select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="h-screen w-full"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
