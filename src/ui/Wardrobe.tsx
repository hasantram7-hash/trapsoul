import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, RotateCcw, Shuffle, Sparkles, Tv, X } from 'lucide-react';
import type { SavedGameData } from '../types/game';
import type { CharacterConfig } from '../characterConfig';
import { DEFAULT_CHARACTER_CONFIG } from '../characterConfig';
import {
  CHARACTER_ITEMS,
  isCharacterItemUnlocked,
  randomUnlockedConfig,
  requirementLabel,
  type CharacterItem,
  type WardrobeTab,
} from '../items';
import type { GameRenderer } from '../engine/renderer';
import { retroAudio } from '../audio/retroAudio';

interface Props {
  config: CharacterConfig;
  saveData: SavedGameData;
  adUnlockedItems: string[];
  renderer: GameRenderer;
  onChange: (config: CharacterConfig) => void;
  onUnlockAd: (itemId: string) => void;
  onClose: () => void;
}

const TABS: WardrobeTab[] = ['Skins', 'Skin Tone', 'Hair', 'Face', 'Outfit', 'Hats', 'Shoes', 'Accessories', 'Aura'];

export const Wardrobe: React.FC<Props> = ({
  config,
  saveData,
  adUnlockedItems,
  renderer,
  onChange,
  onUnlockAd,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<WardrobeTab>('Skins');
  const [watchingItem, setWatchingItem] = useState<string | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const adTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = previewRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let frameId = 0;
    const startedAt = performance.now();
    const draw = (now: number): void => {
      renderer.renderCharacterPreview(context, config, (now - startedAt) / 1000);
      frameId = requestAnimationFrame(draw);
    };
    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, [config, renderer]);

  useEffect(() => () => {
    if (adTimerRef.current !== null) window.clearTimeout(adTimerRef.current);
  }, []);

  const unequipPreviousInCategory = (field: keyof CharacterConfig): void => {
    // Find all items in this category that are currently equipped (not the default)
    const currentlyEquipped = CHARACTER_ITEMS.filter(
      (i: CharacterItem) => i.field === field && i.id !== DEFAULT_CHARACTER_CONFIG[field] && config[i.field] as string === i.id
    );
    // Unequip each one by resetting to default
    currentlyEquipped.forEach((item) => {
      onChange({ ...config, [item.field]: DEFAULT_CHARACTER_CONFIG[item.field] });
    });
  };

const equip = (item: CharacterItem): void => {
    if (!isCharacterItemUnlocked(item, saveData, adUnlockedItems)) return;
    retroAudio.playClick();
    // Unequip any previously equipped item in the same category
    unequipPreviousInCategory(item.field);
    onChange({ ...config, [item.field]: item.id });
  };

  const startAdUnlock = (item: CharacterItem): void => {
    if (watchingItem) return;
    retroAudio.playClick();
    setWatchingItem(item.id);
    adTimerRef.current = window.setTimeout(() => {
      onUnlockAd(item.id);
      onChange({ ...config, [item.field]: item.id });
      setWatchingItem(null);
      retroAudio.playDoorEnter();
    }, 2500);
  };

  const items = CHARACTER_ITEMS.filter((item) => item.tab === activeTab);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Character wardrobe"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050b]/90 p-2 backdrop-blur-md"
    >
      <div className="relative flex max-h-[90dvh] w-full max-w-full flex-col overflow-hidden rounded-2xl border border-violet-400/40 bg-[#0b0d17] shadow-[0_0_48px_rgba(87,48,150,0.28)]">
        <header className="flex items-center justify-between gap-3 border-b border-violet-300/15 bg-[#111320] px-4 py-2">
          <div className="min-w-0">
            <p className="font-['Press_Start_2P'] text-xs leading-relaxed text-cyan-200">
              CHARACTER WARDROBE
            </p>
            <p className="mt-1 font-['Silkscreen'] text-[9px] text-slate-400">
              Build a look. Keep your hitbox unchanged.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close wardrobe"
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-300/20 bg-white/5 text-slate-300 transition hover:border-cyan-300/60 hover:text-cyan-200"
          >
            <X size={16} />
          </button>
        </header>

        <nav aria-label="Character categories" className="flex shrink-0 gap-1 overflow-x-auto border-b border-violet-300/15 bg-[#0e101b] px-3 py-2">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                retroAudio.playClick();
              }}
              aria-current={activeTab === tab ? 'page' : undefined}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-['Silkscreen'] text-[9px] transition ${
                activeTab === tab
                  ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.1)]'
                  : 'border-transparent text-slate-400 hover:border-violet-300/25 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <aside className="flex shrink-0 flex-col items-center gap-2 border-b border-violet-300/15 bg-[#090b13] p-3">
            <div className="flex w-full items-center justify-between">
              <span className="font-['Silkscreen'] text-[9px] tracking-[0.18em] text-cyan-200/80">LIVE PREVIEW</span>
              <Sparkles size={12} className="text-violet-300" />
            </div>
            <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl border border-cyan-300/20 bg-[radial-gradient(ellipse_at_50%_70%,rgba(34,211,238,0.12),transparent_60%),linear-gradient(180deg,#101321,#080a11)]">
              <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(139,92,246,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.12)_1px,transparent_1px)] [background-size:16px_16px]" />
              <canvas ref={previewRef} width={180} height={220} className="relative z-10 h-full max-h-56 w-full object-contain" />
              <span className="absolute bottom-1 left-2 font-['Silkscreen'] text-[8px] text-cyan-100/50">IDLE / TURN / BREATHE</span>
            </div>
            <div className="grid w-full grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange(randomUnlockedConfig(saveData, adUnlockedItems));
                  retroAudio.playDoorEnter();
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-violet-300/30 bg-violet-400/10 px-2 py-2 font-['Silkscreen'] text-[8px] text-violet-100 transition hover:border-violet-200/70 hover:bg-violet-400/20"
              >
                <Shuffle size={12} /> Randomize
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange({ ...DEFAULT_CHARACTER_CONFIG });
                  retroAudio.playClick();
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-500/30 bg-white/5 px-2 py-2 font-['Silkscreen'] text-[8px] text-slate-300 transition hover:border-slate-300/60 hover:text-white"
              >
                <RotateCcw size={12} /> Reset
              </button>
            </div>
            <p className="w-full font-['Silkscreen'] text-[8px] text-slate-500">
              {saveData.totalDeaths} deaths · {Object.values(saveData.levels).filter((entry) => entry.cleared).length} levels cleared
            </p>
          </aside>

          <main className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="mb-2 flex items-end justify-between gap-2">
              <div>
                <h2 className="font-['Press_Start_2P'] text-[10px] text-[#E8E0D0]">{activeTab.toUpperCase()}</h2>
                <p className="mt-1 font-['Silkscreen'] text-[8px] text-slate-500">
                  Select an unlocked item or meet its unlock requirement.
                </p>
              </div>
              <span className="font-['Silkscreen'] text-[8px] text-cyan-200/70">{items.length} items</span>
            </div>

            <div className="grid grid-cols-1 gap-1">
              {items.map((item) => {
                const unlocked = isCharacterItemUnlocked(item, saveData, adUnlockedItems);
                const equipped = config[item.field] === item.id;
                const isWatching = watchingItem === item.id;
                const swatch = item.color === 'rainbow'
                  ? 'conic-gradient(#f87171,#fbbf24,#34d399,#60a5fa,#c084fc,#f87171)'
                  : item.color ?? 'linear-gradient(135deg,#374151,#111827)';

                return (
                  <button
                    type="button"
                    key={item.id}
                    disabled={!unlocked && item.requirement.type !== 'ad'}
                    onClick={() => unlocked ? equip(item) : startAdUnlock(item)}
                    className={`group flex min-h-[76px] items-center gap-3 rounded-xl border p-3 text-left transition ${
                      equipped
                        ? 'border-cyan-300/70 bg-cyan-300/10 shadow-[0_0_18px_rgba(34,211,238,0.12)]'
                        : unlocked
                          ? 'border-violet-300/15 bg-white/[0.025] hover:border-violet-300/50 hover:bg-violet-300/[0.06]'
                          : 'cursor-not-allowed border-slate-700/50 bg-black/30 text-slate-500 opacity-65'
                    }`}
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 shadow-inner"
                      style={{ background: swatch }}
                      aria-hidden="true"
                    >
                      {equipped ? <Check size={17} className="text-white drop-shadow" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate font-['Silkscreen'] text-[11px] ${equipped ? 'text-cyan-100' : unlocked ? 'text-slate-200' : 'text-slate-400'}`}>
                        {item.name}
                      </span>
                      <span className="mt-1 flex items-center gap-1 font-['Silkscreen'] text-[9px] text-slate-500">
                        {!unlocked && (item.requirement.type === 'ad' ? <Tv size={11} /> : <Lock size={11} />)}
                        {unlocked ? (equipped ? 'Equipped' : 'Unlocked') : isWatching ? 'Unlocking…' : requirementLabel(item)}
                      </span>
                    </span>
                    {isWatching && <span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-300 border-t-transparent" aria-label="Unlocking" />}
                  </button>
                );
              })}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
