import React, { useState } from 'react';
import { WORLD_NAMES } from '../levels/levelData';
import { SavedGameData } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { X, Star, Skull, Lock } from 'lucide-react';

interface Props {
  saveData: SavedGameData;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<Props> = ({ saveData, onSelectLevel, onClose }) => {
  const [selectedWorld, setSelectedWorld] = useState<number>(1);
  const lang = saveData.settings.language;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 select-none">
      <div className="relative w-full max-w-4xl bg-[#3B1E14] border-2 border-[#F2A65A] rounded-2xl shadow-[0_0_35px_rgba(200,102,58,0.5)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[#5A2E1E] bg-[#2A1209]">
          <div>
            <h2 className="text-base sm:text-lg font-bold font-['Press_Start_2P'] text-[#FFD84D] drop-shadow-[0_2px_2px_#000]">
              {lang === 'hi' ? 'कब्रगाह नक्शा (स्तर चुनें)' : 'GRAVESTONE MAP (LEVELS)'}
            </h2>
            <p className="text-xs text-[#FFF1C9] font-['Silkscreen'] mt-1">
              {lang === 'hi' ? '6 संसार • 60 घातक स्तर (एक-एक करके अनलॉक करें)' : '6 Worlds • 60 Trap Chambers (Unlocks One by One)'}
            </p>
          </div>
          <button
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="p-2 rounded-lg bg-red-950/80 hover:bg-red-800 text-[#FFF1C9] border border-[#FF4D4D] transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* World Tabs */}
        <div className="flex gap-2 px-6 py-3 border-b border-[#5A2E1E] bg-[#220E08] overflow-x-auto scrollbar-none">
          {[1, 2, 3, 4, 5, 6].map((w) => {
            const worldInfo = WORLD_NAMES[w];
            const isActive = selectedWorld === w;
            return (
              <button
                key={w}
                onClick={() => {
                  retroAudio.playClick();
                  setSelectedWorld(w);
                }}
                className={`px-3 py-2 rounded-md font-['Silkscreen'] text-xs whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#FFD84D] text-black font-bold shadow-[0_0_12px_rgba(255,216,77,0.6)]'
                    : 'bg-[#3B1E14] text-[#FFF1C9] hover:bg-[#5A2E1E] border border-[#C8663A]'
                }`}
              >
                <span>W{w}: {lang === 'hi' ? worldInfo.hi : worldInfo.en}</span>
              </button>
            );
          })}
        </div>

        {/* Levels Grid with Gravestone aesthetic */}
        <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, idx) => {
            const lvlInWorld = idx + 1;
            const globalId = (selectedWorld - 1) * 10 + lvlInWorld;
            const progress = saveData.levels[String(globalId)];

            // Strictly unlock one level at a time
            const isUnlocked =
              globalId === 1 ||
              saveData.levels[String(globalId - 1)]?.cleared === true ||
              saveData.levels[String(globalId)]?.cleared === true;

            const isCleared = progress?.cleared === true;
            const stars = progress?.stars || 0;
            const deaths = progress?.deathCount || 0;

            return (
              <button
                key={globalId}
                disabled={!isUnlocked}
                onClick={() => {
                  if (isUnlocked) {
                    retroAudio.playClick();
                    onSelectLevel(globalId);
                  }
                }}
                className={`relative flex flex-col items-center justify-between p-4 rounded-t-3xl rounded-b-md border-2 transition group cursor-pointer ${
                  isUnlocked
                    ? isCleared
                      ? 'bg-[#5A2E1E] border-[#FFD84D] hover:scale-105 shadow-[0_4px_15px_rgba(255,216,77,0.3)]'
                      : 'bg-[#421D12] border-[#C8663A] hover:scale-105 hover:border-[#F2A65A]'
                    : 'bg-[#1F0C06]/90 border-stone-800 opacity-45 cursor-not-allowed'
                }`}
              >
                {/* Gravestone badge */}
                <div className="w-8 h-8 rounded-full border border-[#F2A65A] flex items-center justify-center text-[#FFD84D] mb-2">
                  {isUnlocked ? (
                    <span className="font-['Silkscreen'] text-xs font-bold text-[#FFD84D]">
                      #{globalId}
                    </span>
                  ) : (
                    <Lock size={14} className="text-stone-400" />
                  )}
                </div>

                <div className="text-center my-1">
                  <span className="font-['Press_Start_2P'] text-sm text-[#FFF1C9] [text-shadow:_1px_1px_2px_#000]">
                    {lvlInWorld}
                  </span>
                </div>

                {/* Stars & Deaths status */}
                {isUnlocked && (
                  <div className="w-full mt-2 pt-2 border-t border-[#5A2E1E] flex flex-col items-center gap-1">
                    <div className="flex gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={13}
                          className={s <= stars ? 'fill-[#FFD84D] text-[#FFD84D]' : 'text-stone-700'}
                        />
                      ))}
                    </div>
                    {deaths > 0 && (
                      <div className="flex items-center gap-1 text-[11px] text-[#FF4D4D] font-['Silkscreen'] font-bold">
                        <Skull size={11} />
                        <span>{deaths}</span>
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-[#2A1209] border-t border-[#5A2E1E] flex justify-between items-center text-xs font-['Silkscreen'] text-[#FFF1C9]">
          <span>{lang === 'hi' ? 'कुल अर्जित सितारे:' : 'Total Stars Collected:'} <span className="text-[#FFD84D] font-bold">{saveData.stars} ⭐</span></span>
          <span>{lang === 'hi' ? 'कुल मौतें:' : 'Total Deaths:'} <span className="text-[#FF4D4D] font-bold">{saveData.totalDeaths} 💀</span></span>
        </div>
      </div>
    </div>
  );
};
