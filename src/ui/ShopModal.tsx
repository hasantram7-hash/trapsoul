import React, { useState } from 'react';
import { SavedGameData, SkinItem } from '../types/game';
import { SKINS_LIST, HATS_LIST, gameStorage } from '../storage/gameStorage';
import { retroAudio } from '../audio/retroAudio';
import { X, Check, Lock, Tv, Sparkles } from 'lucide-react';

interface Props {
  saveData: SavedGameData;
  onUpdate: () => void;
  onClose: () => void;
}

export const ShopModal: React.FC<Props> = ({ saveData, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState<'skins' | 'hats'>('skins');
  const [adWatchingItem, setAdWatchingItem] = useState<SkinItem | null>(null);
  const [adTimer, setAdTimer] = useState<number>(0);
  const lang = saveData.settings.language;

  const handleSelectSkin = (item: SkinItem) => {
    if (saveData.unlockedSkins.includes(item.id)) {
      gameStorage.setSkin(item.id);
      retroAudio.playClick();
      onUpdate();
    }
  };

  const handleSelectHat = (item: SkinItem) => {
    if (saveData.unlockedSkins.includes(item.id)) {
      gameStorage.setHat(item.id);
      retroAudio.playClick();
      onUpdate();
    }
  };

  const handleSimulateWatchAd = (item: SkinItem) => {
    setAdWatchingItem(item);
    setAdTimer(3);
    retroAudio.playClick();

    const interval = setInterval(() => {
      setAdTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setAdWatchingItem(null);
          gameStorage.unlockSkin(item.id);
          if (item.type === 'skin') gameStorage.setSkin(item.id);
          else gameStorage.setHat(item.id);
          retroAudio.playDoorEnter();
          onUpdate();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const currentSkinItem = SKINS_LIST.find((s) => s.id === saveData.currentSkin) || SKINS_LIST[0];
  const currentHatItem = HATS_LIST.find((h) => h.id === saveData.currentHat) || HATS_LIST[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-3xl bg-[#1a0c07] border-2 border-amber-600 rounded-2xl shadow-[0_0_35px_rgba(234,88,12,0.3)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900 bg-[#261008]">
          <div>
            <h2 className="text-lg font-bold font-['Press_Start_2P'] text-amber-400">
              {lang === 'hi' ? 'वेशभूषा और टोपी की दुकान' : 'WARDROBE & TROLL SKINS'}
            </h2>
            <p className="text-xs text-amber-200/60 font-['Silkscreen'] mt-1">
              {lang === 'hi' ? 'मौतों से अनलॉक करें या छोटा ऐड देखकर पहनें!' : 'Unlock by dying repeatedly or watching quick rewarded ads!'}
            </p>
          </div>
          <button
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="p-2 rounded-lg bg-red-950 hover:bg-red-800 text-amber-200 border border-red-700 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Live Hero Preview Bar */}
        <div className="flex items-center justify-center gap-6 py-4 bg-[#140804] border-b border-amber-950">
          <div className="relative w-20 h-24 bg-[#230d06] border border-amber-800/80 rounded-lg flex flex-col items-center justify-center shadow-inner">
            {/* Visual preview representation */}
            <div className="relative w-8 h-10 flex flex-col items-center justify-center">
              {/* Hat preview */}
              {currentHatItem.hatType === 'crown' && (
                <div className="w-5 h-2 bg-amber-400 border-t border-yellow-200 mb-0.5 rounded-xs" />
              )}
              {currentHatItem.hatType === 'horns' && (
                <div className="flex justify-between w-5 mb-0.5 text-[8px] text-red-500 font-bold">
                  <span>▲</span><span>▲</span>
                </div>
              )}
              {currentHatItem.hatType === 'halo' && (
                <div className="w-5 h-1.5 border border-cyan-300 rounded-full mb-0.5" />
              )}
              {currentHatItem.hatType === 'tophat' && (
                <div className="w-4 h-3 bg-indigo-950 border border-amber-600 mb-0.5" />
              )}
              {currentHatItem.hatType === 'troll' && (
                <div className="w-4 h-2 bg-white text-black text-[6px] text-center mb-0.5">☺</div>
              )}

              {/* Body */}
              <div
                className="w-6 h-8 rounded-xs relative flex items-center justify-center shadow-sm"
                style={{ backgroundColor: currentSkinItem.bodyColor }}
              >
                {/* Eyes */}
                <div className="flex gap-1 absolute top-2">
                  <div className="w-1 h-1 rounded-full" style={{ backgroundColor: currentSkinItem.eyeColor }} />
                  <div className="w-1 h-1 rounded-full" style={{ backgroundColor: currentSkinItem.eyeColor }} />
                </div>
                {/* Scarf */}
                <div
                  className="w-7 h-1.5 absolute top-4 rounded-xs"
                  style={{ backgroundColor: currentSkinItem.accentColor }}
                />
              </div>
            </div>
          </div>
          <div className="text-left font-['Silkscreen'] text-xs text-amber-200">
            <div><span className="text-amber-500 font-bold">{lang === 'hi' ? 'स्किन:' : 'Skin:'}</span> {lang === 'hi' ? currentSkinItem.nameHi : currentSkinItem.name}</div>
            <div><span className="text-amber-500 font-bold">{lang === 'hi' ? 'टोपी:' : 'Hat:'}</span> {lang === 'hi' ? currentHatItem.nameHi : currentHatItem.name}</div>
            <div className="text-amber-400/70 mt-1">{lang === 'hi' ? 'कुल मौतें:' : 'Total Deaths:'} {saveData.totalDeaths} 💀</div>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-amber-950 bg-[#160a06]">
          <button
            onClick={() => {
              retroAudio.playClick();
              setActiveTab('skins');
            }}
            className={`flex-1 py-3 text-xs font-['Silkscreen'] text-center cursor-pointer transition ${
              activeTab === 'skins'
                ? 'bg-amber-700/50 text-amber-300 border-b-2 border-amber-400 font-bold'
                : 'text-amber-400/60 hover:bg-[#200e07]'
            }`}
          >
            {lang === 'hi' ? 'स्किन्स (शरीर)' : 'SKINS (BODY)'}
          </button>
          <button
            onClick={() => {
              retroAudio.playClick();
              setActiveTab('hats');
            }}
            className={`flex-1 py-3 text-xs font-['Silkscreen'] text-center cursor-pointer transition ${
              activeTab === 'hats'
                ? 'bg-amber-700/50 text-amber-300 border-b-2 border-amber-400 font-bold'
                : 'text-amber-400/60 hover:bg-[#200e07]'
            }`}
          >
            {lang === 'hi' ? 'टोपियां और मुखौटे' : 'HATS & MASKS'}
          </button>
        </div>

        {/* Items List */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(activeTab === 'skins' ? SKINS_LIST : HATS_LIST).map((item) => {
            const isUnlocked = saveData.unlockedSkins.includes(item.id);
            const isEquipped =
              activeTab === 'skins'
                ? saveData.currentSkin === item.id
                : saveData.currentHat === item.id;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border flex items-center justify-between transition ${
                  isEquipped
                    ? 'bg-amber-950/60 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : isUnlocked
                    ? 'bg-[#220d06] border-amber-800/60 hover:border-amber-600'
                    : 'bg-[#150703] border-stone-800/80 opacity-70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center border border-amber-700/60 shadow-sm"
                    style={{ backgroundColor: item.bodyColor || '#261208' }}
                  >
                    <span className="text-lg">
                      {item.hatType === 'horns'
                        ? '😈'
                        : item.hatType === 'crown'
                        ? '👑'
                        : item.hatType === 'halo'
                        ? '😇'
                        : item.hatType === 'tophat'
                        ? '🎩'
                        : item.hatType === 'troll'
                        ? '🤡'
                        : '👤'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-['Silkscreen'] text-xs font-bold text-amber-200">
                      {lang === 'hi' ? item.nameHi : item.name}
                    </h3>
                    <p className="text-[10px] text-amber-400/60 font-['Silkscreen'] mt-0.5">
                      {isUnlocked
                        ? (lang === 'hi' ? 'अनलॉक किया गया' : 'Unlocked')
                        : item.costDeaths
                        ? (lang === 'hi' ? `${item.costDeaths} मौतों पर अनलॉक` : `Die ${item.costDeaths} times`)
                        : (lang === 'hi' ? 'ऐड देखकर अनलॉक' : 'Watch Rewarded Ad')}
                    </p>
                  </div>
                </div>

                <div>
                  {isEquipped ? (
                    <span className="px-3 py-1.5 rounded bg-amber-500 text-black text-[10px] font-['Silkscreen'] font-bold flex items-center gap-1">
                      <Check size={12} /> {lang === 'hi' ? 'पहना हुआ' : 'EQUIPPED'}
                    </span>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => (activeTab === 'skins' ? handleSelectSkin(item) : handleSelectHat(item))}
                      className="px-3 py-1.5 rounded bg-amber-800 hover:bg-amber-700 text-amber-100 text-[10px] font-['Silkscreen'] cursor-pointer"
                    >
                      {lang === 'hi' ? 'पहनें' : 'EQUIP'}
                    </button>
                  ) : item.costAd ? (
                    <button
                      onClick={() => handleSimulateWatchAd(item)}
                      className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-emerald-100 text-[10px] font-['Silkscreen'] flex items-center gap-1 cursor-pointer"
                    >
                      <Tv size={12} />
                      <span>{lang === 'hi' ? 'ऐड देखें (3s)' : 'Watch Ad'}</span>
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 text-[10px] font-['Silkscreen'] text-stone-500 flex items-center gap-1">
                      <Lock size={12} /> {item.costDeaths}💀
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Rewarded Ad Overlay Simulation */}
        {adWatchingItem && (
          <div className="absolute inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-6 text-center select-none">
            <div className="w-16 h-16 rounded-full bg-amber-600/30 border-2 border-amber-400 flex items-center justify-center mb-4 animate-spin">
              <Sparkles className="text-amber-300" size={28} />
            </div>
            <h3 className="text-base font-bold font-['Press_Start_2P'] text-amber-400 mb-2">
              {lang === 'hi' ? 'ट्रोल प्रायोजक ऐड चल रहा है...' : 'TROLL SPONSOR AD PLAYING...'}
            </h3>
            <p className="font-['Silkscreen'] text-sm text-amber-200/80 mb-4">
              "Tired of dying? Buy our Invisible Block Detector for 999 Gems!"
            </p>
            <div className="px-4 py-2 bg-amber-950 border border-amber-700 rounded-lg text-amber-300 font-['Silkscreen'] text-sm">
              {lang === 'hi' ? `इनाम मिलने में: ${adTimer}s` : `Reward in: ${adTimer}s`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
