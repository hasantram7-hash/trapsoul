import React from 'react';
import { SavedGameData } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { X, Calendar, Flame, Play, Trophy } from 'lucide-react';

interface Props {
  saveData: SavedGameData;
  onPlayDaily: () => void;
  onClose: () => void;
}

export const DailyChallengeModal: React.FC<Props> = ({ saveData, onPlayDaily, onClose }) => {
  const lang = saveData.settings.language;
  const todayStr = new Date().toISOString().slice(0, 10);
  const alreadyClearedToday = saveData.lastDailyDate === todayStr;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-xl bg-[#190b06] border-2 border-amber-600 rounded-2xl shadow-[0_0_35px_rgba(234,88,12,0.3)] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900 bg-[#261008]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-600/20 border border-amber-500 rounded-lg text-amber-400">
              <Calendar size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-['Press_Start_2P'] text-amber-400">
                {lang === 'hi' ? 'दैनिक ट्रोल चुनौती' : 'DAILY TROLL CHALLENGE'}
              </h2>
              <p className="text-xs text-amber-200/60 font-['Silkscreen'] mt-0.5">
                {todayStr}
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

        {/* Body */}
        <div className="p-6 space-y-5 text-center font-['Silkscreen']">
          {/* Daily Streak display */}
          <div className="flex items-center justify-center gap-4 bg-[#120603] p-4 rounded-xl border border-amber-900/60">
            <div className="flex items-center gap-2 text-orange-400 font-bold text-lg">
              <Flame size={24} className="animate-bounce text-orange-500" />
              <span>{saveData.dailyStreak} {lang === 'hi' ? 'दिनों का स्ट्रीक!' : 'Day Streak!'}</span>
            </div>
            <div className="h-6 w-px bg-amber-900" />
            <div className="flex items-center gap-2 text-amber-300 text-sm">
              <Trophy size={18} className="text-amber-400" />
              <span>+5 ⭐ {lang === 'hi' ? 'दैनिक इनाम' : 'Daily Reward'}</span>
            </div>
          </div>

          <p className="text-xs text-amber-200/80 leading-relaxed">
            {lang === 'hi'
              ? 'हर 24 घंटे में एक नया अप्रत्याशित जाल तैयार किया जाता है! क्या आप आज की परीक्षा बिना गुस्सा किए पार कर सकते हैं?'
              : 'A brand-new surprise troll level is generated every 24 hours. Can you beat today\'s deceptive layout without smashing your device?'}
          </p>

          {alreadyClearedToday && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-700 text-emerald-300 rounded-lg text-xs">
              {lang === 'hi' ? '✓ आपने आज की दैनिक चुनौती पूरी कर ली है! फिर भी अभ्यास के लिए खेल सकते हैं।' : '✓ You already completed today\'s challenge! You can replay to improve your speedrun time.'}
            </div>
          )}

          <button
            onClick={() => {
              retroAudio.playDoorEnter();
              onPlayDaily();
            }}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 hover:from-amber-500 hover:to-orange-400 text-black font-bold font-['Press_Start_2P'] text-xs sm:text-sm cursor-pointer shadow-[0_0_20px_rgba(245,158,11,0.5)] transition flex items-center justify-center gap-2"
          >
            <Play size={16} className="fill-black" />
            <span>{lang === 'hi' ? 'चुनौती शुरू करें' : 'ENTER DAILY GAUNTLET'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
