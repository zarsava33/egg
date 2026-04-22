import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import {
  CREATURES,
  RARITY_COLORS,
  RARITY_ORDER,
  formatNumber,
  getCreatureById,
} from '@/data/gameData';
import type { Rarity, OwnedCreature } from '@/types/game';
import { BackButton } from './BottomNav';
import { TrendingUp, ArrowUpCircle, Star } from 'lucide-react';

export default function CreaturesScreen() {
  const creatures = useGameStore((s) => s.creatures);
  const creatureCollection = useGameStore((s) => s.creatureCollection);
  const [filterRarity, setFilterRarity] = useState<Rarity | 'all'>('all');

  const sortedCreatures = [...creatures].sort((a, b) => {
    const typeA = getCreatureById(a.typeId);
    const typeB = getCreatureById(b.typeId);
    if (!typeA || !typeB) return 0;
    const rarityDiff = RARITY_ORDER.indexOf(typeB.rarity) - RARITY_ORDER.indexOf(typeA.rarity);
    if (rarityDiff !== 0) return rarityDiff;
    return b.level - a.level;
  });

  const filtered =
    filterRarity === 'all' ? sortedCreatures : sortedCreatures.filter((c) => {
      const type = getCreatureById(c.typeId);
      return type?.rarity === filterRarity;
    });

  const totalCreatures = creatures.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="h-full w-full flex flex-col bg-[#FFF8E7]">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-3">
          <BackButton />
          <h2
            className="text-2xl font-bold text-[#3E2723]"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            Criaturas
          </h2>
          <div className="text-sm font-bold text-[#795548] bg-white/80 rounded-full px-3 py-1.5 shadow-sm">
            {totalCreatures}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setFilterRarity('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              filterRarity === 'all'
                ? 'bg-[#FFB800] text-white'
                : 'bg-white/60 text-[#795548]'
            }`}
          >
            Todas
          </button>
          {RARITY_ORDER.map((r) => (
            <button
              key={r}
              onClick={() => setFilterRarity(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase whitespace-nowrap transition-all`}
              style={{
                backgroundColor: filterRarity === r ? RARITY_COLORS[r].border : RARITY_COLORS[r].bg,
                color: filterRarity === r ? 'white' : RARITY_COLORS[r].text,
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Collection Progress */}
      <div className="px-4 mb-3">
        <div className="bg-white/60 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#795548]">Progreso de Coleccion</span>
            <span className="text-xs font-bold text-[#FFB800]">
              {Object.values(creatureCollection).flat().length}/{CREATURES.length}
            </span>
          </div>
          <div className="w-full h-2 bg-[#E0E0E0] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#FFB800] to-[#FF8F00] rounded-full"
              initial={{ width: 0 }}
              animate={{
                width: `${(Object.values(creatureCollection).flat().length / CREATURES.length) * 100}%`,
              }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Creatures List */}
      <div className="flex-1 px-4 overflow-y-auto pb-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <PawPrintIcon />
            <p className="text-[#795548] font-semibold mt-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              No tienes criaturas {filterRarity !== 'all' ? `de rareza ${filterRarity}` : ''}
            </p>
            <p className="text-[#795548]/60 text-sm mt-1">
              Eclosiona huevos para obtener criaturas
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((owned, index) => (
                <CreatureListItem key={owned.typeId} owned={owned} index={index} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

function CreatureListItem({ owned, index }: { owned: OwnedCreature; index: number }) {
  const [showUpgrade, setShowUpgrade] = useState(false);
  const creatureType = getCreatureById(owned.typeId);
  const upgradeCreature = useGameStore((s) => s.upgradeCreature);
  const coins = useGameStore((s) => s.coins);

  if (!creatureType) return null;

  const rarityColor = RARITY_COLORS[creatureType.rarity];
  const upgradeCost = Math.floor(100 * Math.pow(2, owned.level));
  const canUpgrade = coins >= upgradeCost && owned.level < 50;
  const creatureIPS = creatureType.baseIPS * owned.count * owned.level;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-sm border border-[#D7CCC8]"
    >
      <div className="flex items-center gap-3">
        {/* Image */}
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center border-2 flex-shrink-0"
          style={{ borderColor: rarityColor.border, backgroundColor: rarityColor.bg }}
        >
          <img
            src={creatureType.image}
            alt={creatureType.name}
            className="w-11 h-11 object-contain"
            loading="lazy"
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3
              className="font-bold text-[#3E2723] text-sm truncate"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            >
              {creatureType.name}
            </h3>
            <span
              className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full text-white"
              style={{ backgroundColor: rarityColor.border }}
            >
              {creatureType.rarity}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-[#795548]">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-[#FFB800]" />
              Lv.{owned.level}
            </span>
            <span>x{owned.count}</span>
            <span className="flex items-center gap-1 text-[#4CAF50]">
              <TrendingUp className="w-3 h-3" />
              +{formatNumber(creatureIPS)}/s
            </span>
          </div>
        </div>

        {/* Upgrade button */}
        <button
          onClick={() => setShowUpgrade(!showUpgrade)}
          className="flex-shrink-0 p-2 rounded-lg bg-[#FFB800]/10 text-[#FFB800] hover:bg-[#FFB800]/20 transition-colors"
        >
          <ArrowUpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Upgrade panel */}
      <AnimatePresence>
        {showUpgrade && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-3 border-t border-[#E0E0E0]">
              {owned.level >= 50 ? (
                <p className="text-center text-[#9E9E9E] font-semibold text-sm">Nivel Maximo</p>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#795548]">
                      Subir a nivel {owned.level + 1}
                    </p>
                    <p className="text-xs text-[#4CAF50]">
                      +{formatNumber(creatureType.baseIPS * owned.count)}/s extra
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (upgradeCreature(owned.typeId)) {
                        // upgraded
                      }
                    }}
                    disabled={!canUpgrade}
                    className={`px-4 py-2 rounded-lg font-bold text-sm btn-press ${
                      canUpgrade
                        ? 'bg-[#FFB800] text-white'
                        : 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
                    }`}
                  >
                    {formatNumber(upgradeCost)}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function PawPrintIcon() {
  return (
    <div className="w-16 h-16 rounded-full bg-[#FFE4B5]/50 flex items-center justify-center">
      <svg className="w-8 h-8 text-[#FFB800]/40" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C10 2 8.5 3.5 8.5 5.5S10 9 12 9s3.5-1.5 3.5-3.5S14 2 12 2zM6.5 6C5 6 4 7 4 8.5S5 11 6.5 11 9 10 9 8.5 8 6 6.5 6zm11 0C16 6 15 7 15 8.5s1 2.5 2.5 2.5S20 10 20 8.5 19 6 17.5 6zM4 13c-1.5 0-2.5 1-2.5 2.5S2.5 18 4 18s2.5-1 2.5-2.5S5.5 13 4 13zm16 0c-1.5 0-2.5 1-2.5 2.5s1 2.5 2.5 2.5 2.5-1 2.5-2.5S21.5 13 20 13zm-8 2c-2.5 0-4.5 1.5-5 3.5-.2.8.3 1.5 1 1.5h8c.7 0 1.2-.7 1-1.5-.5-2-2.5-3.5-5-3.5z" />
      </svg>
    </div>
  );
}
