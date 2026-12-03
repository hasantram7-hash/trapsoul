import React from 'react';
import { SavedGameData } from '../types/game';
import { ACHIEVEMENTS_LIST } from '../storage/gameStorage';
import { retroAudio } from '../audio/retroAudio';
import { X, Trophy, CheckCircle2, Lock } from 'lucide-react';

interface Props {
  saveData: SavedGameData;
  onClose: () => void;
}

export const AchievementsModal: React.FC<Props> = ({ saveData, onClose }) => {
  const lang = saveData.settings.language;
  const unlockedCount = ACHIEVEMENTS_LIST.filter((a) => saveData.achievements[a.id]).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-3xl bg-[#190b06] border-2 border-amber-600 rounded-2xl shadow-[0_0_35px_rgba(234,88,12,0.3)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900 bg-[#261008]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-600/20 border border-amber-500 rounded-lg text-amber-400">
              <Trophy size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-['Press_Start_2P'] text-amber-400">
                {lang === 'hi' ? 'उपलब्धियां और ट्राफियां' : 'TROLL ACHIEVEMENTS'}
              </h2>
              <p className="text-xs text-amber-200/60 font-['Silkscreen'] mt-0.5">
                {unlockedCount} / {ACHIEVEMENTS_LIST.length} {lang === 'hi' ? 'अनलॉक की गईं' : 'Unlocked'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-red-950 hover:bg-red-800 text-amber-200 border border-red-700 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* List */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ACHIEVEMENTS_LIST.map((ach) => {
            const isUnlocked = !!saveData.achievements[ach.id];
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border flex items-start gap-3 transition ${
                  isUnlocked
                    ? 'bg-amber-950/40 border-amber-500/70 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                    : 'bg-[#140703] border-stone-800/80 opacity-60'
                }`}
              >
                <div className="text-2xl mt-0.5">{ach.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3
                      className={`font-['Silkscreen'] text-xs font-bold ${
                        isUnlocked ? 'text-amber-300' : 'text-stone-400'
                      }`}
                    >
                      {lang === 'hi' ? ach.titleHi : ach.title}
                    </h3>
                    {isUnlocked ? (
                      <CheckCircle2 size={16} className="text-emerald-400" />
                    ) : (
                      <Lock size={14} className="text-stone-600" />
                    )}
                  </div>
                  <p className="text-[11px] font-['Silkscreen'] text-amber-200/70 mt-1">
                    {lang === 'hi' ? ach.descHi : ach.desc}
                  </p>
                  {ach.maxProgress && !isUnlocked && (
                    <div className="mt-2 w-full bg-stone-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-full"
                        style={{
                          width: `${Math.min(100, (saveData.totalDeaths / ach.maxProgress) * 100)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
