import React, { useState } from 'react';
import { LevelData, GameSettings } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { SpookyTooltip } from './SpookyTooltip';
import { HeartPulse, Zap } from 'lucide-react';

// ── Rounded-line SVG icons (1.75 px stroke) ───────────────────────────────────

const IconSkull = (): React.ReactElement => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M12 2a9 9 0 0 1 9 9c0 4.6-3.4 8.4-8 9v3H7v-2.5A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
    <circle cx="9" cy="11" r="1.5" fill="currentColor"/>
    <circle cx="15" cy="11" r="1.5" fill="currentColor"/>
    <path d="M10 17v1M14 17v1"/>
  </svg>
);

const IconClock = (): React.ReactElement => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const IconSparkles = (): React.ReactElement => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/>
    <path d="M5 3l.75 2.25L8 6l-2.25.75L5 9l-.75-2.25L2 6l2.25-.75z"/>
    <path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75z"/>
  </svg>
);

const IconVolume2 = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
  </svg>
);

const IconVolumeX = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <line x1="23" y1="9" x2="17" y2="15"/>
    <line x1="17" y1="9" x2="23" y2="15"/>
  </svg>
);

const IconRotateCcw = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
  </svg>
);

const IconPause = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <rect x="6" y="4" width="4" height="16"/>
    <rect x="14" y="4" width="4" height="16"/>
  </svg>
);

// ── Shared hover helpers ──────────────────────────────────────────────────────

const hudBtnStyle: React.CSSProperties = {
  background: 'rgba(13,15,26,0.9)',
  border: '1px solid rgba(139,92,246,0.3)',
  transition: 'border-color 0.12s, box-shadow 0.12s, transform 0.1s',
};

const applyHover = (el: HTMLButtonElement, on: boolean, color = '139,92,246'): void => {
  el.style.borderColor = on ? `rgba(${color},0.8)` : `rgba(${color},0.3)`;
  el.style.boxShadow = on ? `0 0 10px rgba(${color},0.3)` : '';
  el.style.transform = on ? 'scale(1.08)' : '';
};

// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  level: LevelData;
  deathCount: number;
  totalDeaths: number;
  soulsTrapped: number;
  stars: number;
  timeSec: number;
  bestTime: number;
  settings: GameSettings;
  trollMessage: string | null;
  hintActive: boolean;
  onTriggerHint: () => void;
  onPause: () => void;
  onRestart: () => void;
  onRevive?: () => void;
  isCoop?: boolean;
}

/** In-game HUD with Kiroween palette, tooltips, Rage Meter, and mute toggle */
export const InGameHUD: React.FC<Props> = ({
  level,
  deathCount,
  totalDeaths,
  soulsTrapped,
  timeSec,
  bestTime,
  settings,
  trollMessage,
  hintActive,
  onTriggerHint,
  onPause,
  onRestart,
  onRevive,
  isCoop,
}) => {
  const lang = settings.language;
  const [muted, setMuted] = useState<boolean>(!settings.musicEnabled);
  const [showRevive, setShowRevive] = useState<boolean>(false);

  const formatTime = (sec: number): string => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
  };

  const handleMuteToggle = (): void => {
    const next = !muted;
    setMuted(next);
    retroAudio.setSoundEnabled(!next);
    retroAudio.setMusicEnabled(!next);
  };

  const ragePercent = Math.min(100, (totalDeaths % 50) * 2);
  const rageColor = ragePercent > 80 ? '#EF4444' : ragePercent > 50 ? '#8B5CF6' : '#10B981';

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-40 flex flex-col justify-between font-['Silkscreen']">

      {/* ── Top HUD bar ───────────────────────────────────────────────────── */}
      <div
        className="w-full flex items-center justify-between gap-2 px-3 h-12"
        style={{
          background: 'rgba(5,8,18,0.93)',
          borderBottom: '1px solid rgba(139,92,246,0.25)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.8)',
        }}
      >
        {/* Left: level name */}
        <div className="flex items-center gap-2 overflow-hidden max-w-[28%]">
          <span
            className="font-bold text-[10px] sm:text-xs font-['Press_Start_2P'] truncate"
            style={{ color: '#E8E0D0', textShadow: '0 0 8px rgba(139,92,246,0.5)' }}
          >
            {lang === 'hi' ? level.nameHi || level.name : level.name}
          </span>
          {isCoop && (
            <span
              className="hidden md:inline px-1.5 py-0.5 rounded text-[9px] font-bold"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid #10B981', color: '#10B981' }}
            >2P</span>
          )}
        </div>

        {/* Centre: deaths + timer */}
        <div className="flex items-center gap-2 text-xs">
          <div
            className="flex items-center gap-1 px-2 py-1 rounded"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.45)' }}
          >
            <span style={{ color: '#EF4444', display: 'inline-flex' }}><IconSkull /></span>
            <span className="tabular-nums font-bold text-[#EF4444]">{deathCount}</span>
            <span className="text-[9px] text-[#9B99A8]">({totalDeaths})</span>
          </div>

          <div
            className="flex items-center gap-1 px-2 py-1 rounded"
            style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.45)' }}
            aria-label={`${soulsTrapped} souls trapped`}
          >
            <span aria-hidden="true">✦</span>
            <span className="font-bold text-[#D8B4FE]">{soulsTrapped}</span>
          </div>

          {settings.showTimer && (
            <div
              className="flex items-center gap-1 px-2 py-1 rounded tabular-nums"
              style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.35)' }}
            >
              <span style={{ color: '#8B5CF6', display: 'inline-flex' }}><IconClock /></span>
              <span className="font-bold text-[#E8E0D0] text-xs">{formatTime(timeSec)}</span>
              {bestTime > 0 && (
                <span className="hidden lg:inline text-[9px] text-[#9B99A8] ml-1">
                  PB: {formatTime(bestTime)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right: HUD buttons (pointer-events-auto) */}
        <div className="flex items-center gap-2 pointer-events-auto z-50">

          {/* Hint / Ability */}
          <SpookyTooltip
            label={hintActive ? 'Traps revealed!' : 'Reveal hidden traps for 3 seconds'}
            shortcut="[H]"
            placement="bottom"
          >
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); retroAudio.playHintChime(); onTriggerHint(); }}
              disabled={hintActive}
              style={{
                ...hudBtnStyle,
                touchAction: 'manipulation',
                width: 40,
                height: 40,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: hintActive ? 'default' : 'pointer',
                color: hintActive ? '#10B981' : '#8B5CF6',
                borderColor: hintActive ? '#10B981' : 'rgba(139,92,246,0.3)',
                boxShadow: hintActive ? '0 0 12px rgba(16,185,129,0.4)' : '',
                position: 'relative',
              }}
              aria-label="Reveal hidden traps for 3 seconds"
              onMouseEnter={(e) => !hintActive && applyHover(e.currentTarget as HTMLButtonElement, true)}
              onMouseLeave={(e) => !hintActive && applyHover(e.currentTarget as HTMLButtonElement, false)}
            >
              <IconSparkles />
              <span
                style={{
                  position: 'absolute',
                  bottom: -4,
                  right: -4,
                  background: '#EF4444',
                  color: '#E8E0D0',
                  border: '1px solid #050812',
                  borderRadius: 4,
                  fontSize: 8,
                  fontWeight: 'bold',
                  padding: '0 3px',
                  lineHeight: '1.4',
                }}
              >{hintActive ? '!' : '3s'}</span>
            </button>
          </SpookyTooltip>

          {/* Mute */}
          <SpookyTooltip
            label={muted ? 'Unmute Haunted Audio' : 'Mute Haunted Audio'}
            shortcut="[M]"
            placement="bottom"
          >
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleMuteToggle(); }}
              style={{ ...hudBtnStyle, touchAction: 'manipulation', width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: muted ? '#9B99A8' : '#10B981' }}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              onMouseEnter={(e) => applyHover(e.currentTarget as HTMLButtonElement, true)}
              onMouseLeave={(e) => applyHover(e.currentTarget as HTMLButtonElement, false)}
            >
              {muted ? <IconVolumeX /> : <IconVolume2 />}
            </button>
          </SpookyTooltip>

          {/* Restart */}
          <SpookyTooltip label="Instant restart — back to chamber start" shortcut="[R]" placement="bottom">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onRestart(); }}
              style={{ ...hudBtnStyle, touchAction: 'manipulation', width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#EF4444', borderColor: 'rgba(239,68,68,0.3)' }}
              aria-label="Instant restart"
              onMouseEnter={(e) => applyHover(e.currentTarget as HTMLButtonElement, true, '239,68,68')}
              onMouseLeave={(e) => applyHover(e.currentTarget as HTMLButtonElement, false, '239,68,68')}
            >
              <IconRotateCcw />
            </button>
          </SpookyTooltip>

          {/* Pause */}
          <SpookyTooltip label="Pause game" shortcut="[Esc]" placement="bottom">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); retroAudio.playClick(); onPause(); }}
              style={{ ...hudBtnStyle, touchAction: 'manipulation', width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8B5CF6' }}
              aria-label="Pause game"
              onMouseEnter={(e) => applyHover(e.currentTarget as HTMLButtonElement, true)}
              onMouseLeave={(e) => applyHover(e.currentTarget as HTMLButtonElement, false)}
            >
              <IconPause />
            </button>
          </SpookyTooltip>

          {/* Revive via Ad */}
          {onRevive && deathCount > 0 && deathCount <= 3 && (
            <SpookyTooltip label="Watch an ad to revive at checkpoint" placement="bottom">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); retroAudio.playClick(); onRevive(); }}
                style={{ ...hudBtnStyle, touchAction: 'manipulation', width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#F59E0B', borderColor: 'rgba(245,158,11,0.5)' }}
                aria-label="Revive via rewarded ad"
                onMouseEnter={(e) => applyHover(e.currentTarget as HTMLButtonElement, true, '245,158,11')}
                onMouseLeave={(e) => applyHover(e.currentTarget as HTMLButtonElement, false, '245,158,11')}
              >
                <HeartPulse size={16} />
              </button>
            </SpookyTooltip>
          )}
        </div>
      </div>

      {/* ── Troll narrator banner ─────────────────────────────────────────── */}
      {trollMessage && (
        <div
          className="self-center mb-6 max-w-lg px-5 py-2.5 rounded-2xl text-center pointer-events-none"
          style={{
            background: 'rgba(5,8,18,0.97)',
            border: '2px solid #EF4444',
            boxShadow: '0 0 25px rgba(239,68,68,0.5)',
          }}
        >
          <div className="text-[9px] font-bold uppercase tracking-wider mb-0.5 text-[#EF4444]">
            {lang === 'hi' ? 'ट्रोल उद्घोषक:' : 'TROLL NARRATOR:'}
          </div>
          <div className="text-xs font-['Silkscreen'] text-[#E8E0D0] font-bold">
            "{trollMessage}"
          </div>
        </div>
      )}

      {/* ── Rage meter ───────────────────────────────────────────────────── */}
      <div className="w-full" style={{ height: 4, background: '#0D0F1A' }}>
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${ragePercent}%`,
            background: `linear-gradient(90deg, #8B5CF6, ${rageColor})`,
            boxShadow: `0 0 6px ${rageColor}`,
          }}
          aria-label={`Rage meter ${ragePercent}%`}
        />
      </div>
    </div>
  );
};
