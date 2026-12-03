import React from 'react';
import { LevelData, GameSettings } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { Play, RotateCcw, Menu, Star, Share2, ArrowRight } from 'lucide-react';

interface PauseProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenLevelSelect: () => void;
  onOpenMenu: () => void;
  settings: GameSettings;
}

export const PauseModal: React.FC<PauseProps> = ({
  onResume,
  onRestart,
  onOpenLevelSelect,
  onOpenMenu,
  settings,
}) => {
  const lang = settings.language;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="w-full max-w-sm bg-[#1a0c07] border-2 border-amber-600 rounded-2xl p-6 text-center shadow-[0_0_35px_rgba(245,158,11,0.3)] space-y-4">
        <h2 className="text-xl font-bold font-['Press_Start_2P'] text-amber-400">
          {lang === 'hi' ? 'खेल रुका है' : 'PAUSED'}
        </h2>
        <p className="text-xs text-amber-200/60 font-['Silkscreen']">
          {lang === 'hi' ? 'जाल आपकी वापसी का इंतज़ार कर रहे हैं...' : 'The traps patiently await your return...'}
        </p>

        <div className="space-y-2.5 font-['Silkscreen'] pt-2">
          <button
            onClick={() => {
              retroAudio.playClick();
              onResume();
            }}
            className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
          >
            <Play size={16} className="fill-black" />
            <span>{lang === 'hi' ? 'खेल जारी रखें' : 'RESUME'}</span>
          </button>

          <button
            onClick={() => {
              retroAudio.playClick();
              onRestart();
            }}
            className="w-full py-3 rounded-xl bg-[#2b1208] hover:bg-[#3c1a0c] text-amber-200 border border-amber-700/60 text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <RotateCcw size={16} />
            <span>{lang === 'hi' ? 'कक्ष फिर से शुरू करें' : 'RESTART CHAMBER'}</span>
          </button>

          <button
            onClick={() => {
              retroAudio.playClick();
              onOpenLevelSelect();
            }}
            className="w-full py-3 rounded-xl bg-[#240e06] hover:bg-[#351509] text-amber-200 border border-amber-800/60 text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Star size={16} />
            <span>{lang === 'hi' ? 'स्तर सूची (Map)' : 'LEVEL MAP'}</span>
          </button>

          <button
            onClick={() => {
              retroAudio.playClick();
              onOpenMenu();
            }}
            className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Menu size={16} />
            <span>{lang === 'hi' ? 'मुख्य मेनू' : 'MAIN MENU'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ClearProps {
  level: LevelData;
  timeSec: number;
  deaths: number;
  starsAwarded: number;
  settings: GameSettings;
  onNextLevel: () => void;
  onRestart: () => void;
  onOpenShare: () => void;
  onOpenLevelSelect: () => void;
}

export const LevelClearedModal: React.FC<ClearProps> = ({
  level,
  timeSec,
  deaths,
  starsAwarded,
  settings,
  onNextLevel,
  onRestart,
  onOpenShare,
  onOpenLevelSelect,
}) => {
  const lang = settings.language;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="w-full max-w-md bg-[#1a0c07] border-2 border-amber-500 rounded-2xl p-6 text-center shadow-[0_0_40px_rgba(245,158,11,0.4)] space-y-5">
        <h2 className="text-xl font-bold font-['Press_Start_2P'] text-amber-400 animate-pulse">
          {lang === 'hi' ? 'कक्ष पार हुआ!' : 'CHAMBER CLEARED!'}
        </h2>

        {/* Stars animation */}
        <div className="flex justify-center gap-2 my-2">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              size={32}
              className={`${
                s <= starsAwarded
                  ? 'fill-amber-400 text-amber-400 animate-bounce'
                  : 'text-stone-700'
              } transition-all duration-300`}
            />
          ))}
        </div>

        {/* Chamber Stats */}
        <div className="bg-[#120502] p-4 rounded-xl border border-amber-900/60 grid grid-cols-2 gap-4 font-['Silkscreen'] text-xs">
          <div>
            <div className="text-amber-400/60">{lang === 'hi' ? 'समय:' : 'Time Elapsed:'}</div>
            <div className="text-amber-200 font-bold text-base mt-1 tabular-nums">
              {timeSec.toFixed(2)}s
            </div>
          </div>
          <div>
            <div className="text-red-400/60">{lang === 'hi' ? 'मौतें:' : 'Chamber Deaths:'}</div>
            <div className="text-red-400 font-bold text-base mt-1 tabular-nums">
              {deaths} 💀
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-2.5 font-['Silkscreen']">
          <button
            onClick={() => {
              retroAudio.playDoorEnter();
              onNextLevel();
            }}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg transition"
          >
            <span>{lang === 'hi' ? 'अगला कक्ष' : 'NEXT CHAMBER'}</span>
            <ArrowRight size={16} />
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => {
                retroAudio.playClick();
                onOpenShare();
              }}
              className="flex-1 py-2.5 rounded-xl bg-[#2d1207] hover:bg-[#3d190a] text-amber-200 border border-amber-700/60 text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Share2 size={14} />
              <span>{lang === 'hi' ? 'कार्ड शेयर करें' : 'Share Card'}</span>
            </button>
            <button
              onClick={() => {
                retroAudio.playClick();
                onRestart();
              }}
              className="flex-1 py-2.5 rounded-xl bg-[#240e06] hover:bg-[#351509] text-amber-200 border border-amber-800/60 text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <RotateCcw size={14} />
              <span>{lang === 'hi' ? 'फिर खेलें' : 'Replay'}</span>
            </button>
          </div>

          <button
            onClick={() => {
              retroAudio.playClick();
              onOpenLevelSelect();
            }}
            className="w-full py-2 rounded-xl text-amber-400/70 hover:text-amber-200 text-xs cursor-pointer"
          >
            {lang === 'hi' ? 'स्तर सूची पर वापस जाएं' : 'Back to Level Map'}
          </button>
        </div>
      </div>
    </div>
  );
};
