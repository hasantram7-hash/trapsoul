import React, { useState } from 'react';
import { SavedGameData } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { SpookyTooltip } from './SpookyTooltip';
import { DevDock } from './DevDock';
import { Shield, FileText } from 'lucide-react';

// ── Rounded-line SVG icons (1.75 px stroke, no fill) ─────────────────────────

const IconPlay = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const IconFlame = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c1.38 0 2.5-1.12 2.5-2.5 0-1.04-.58-1.95-1.5-2.4V8a1 1 0 0 0-2 0v4.1A2.5 2.5 0 0 0 8.5 14.5z"/>
    <path d="M12 2C6.48 2 2 6.48 2 12c0 3.69 2 6.91 4.98 8.65A9.95 9.95 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"/>
  </svg>
);

const IconTrophy = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M6 9H4a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1h3"/>
    <path d="M18 9h2a2 2 0 0 0 2-2V5a1 1 0 0 0-1-1h-3"/>
    <path d="M12 17c-5 0-7-3-7-7V4h14v6c0 4-2 7-7 7z"/>
    <line x1="12" y1="17" x2="12" y2="21"/>
    <line x1="8" y1="21" x2="16" y2="21"/>
  </svg>
);

const IconCalendar = (): React.ReactElement => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const IconUsers = (): React.ReactElement => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const IconShirt = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>
  </svg>
);

const IconHelpCircle = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <circle cx="12" cy="12" r="10"/>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const IconVolume2 = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
  </svg>
);

const IconVolumeX = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <line x1="23" y1="9" x2="17" y2="15"/>
    <line x1="17" y1="9" x2="23" y2="15"/>
  </svg>
);

const IconSettings = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);

const IconSkull = (): React.ReactElement => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M12 2a9 9 0 0 1 9 9c0 4.6-3.4 8.4-8 9v3H7v-2.5A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
    <circle cx="9" cy="11" r="1.5" fill="currentColor"/>
    <circle cx="15" cy="11" r="1.5" fill="currentColor"/>
    <path d="M10 17v1M14 17v1"/>
  </svg>
);

// ── Shared hover style helpers ────────────────────────────────────────────────

const btnBase: React.CSSProperties = {
  background: '#0D0F1A',
  border: '1px solid rgba(139,92,246,0.25)',
  transition: 'border-color 0.15s, box-shadow 0.15s, transform 0.12s',
};

interface Props {
  saveData: SavedGameData;
  onPlayCampaign: () => void;
  onPlayEndless: () => void;
  onOpenDaily: () => void;
  onPlayCoop: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
}

/** Haunted Kiroween landing screen — TRAPSOUL: CURSED EDITION */
export const MainMenu: React.FC<Props> = ({
  saveData,
  onPlayCampaign,
  onPlayEndless,
  onOpenDaily,
  onPlayCoop,
  onOpenShop,
  onOpenAchievements,
  onOpenSettings,
}) => {
  const lang = saveData.settings.language;
  const [muted, setMuted] = useState<boolean>(!saveData.settings.musicEnabled);
  const [showControls, setShowControls] = useState<boolean>(false);

  const handleMuteToggle = (): void => {
    const next = !muted;
    setMuted(next);
    retroAudio.setSoundEnabled(!next);
    retroAudio.setMusicEnabled(!next);
    retroAudio.playClick();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between overflow-y-auto select-none bg-[#050812]">

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(139,92,246,0.07) 0%, rgba(5,8,18,0) 60%, rgba(5,8,18,0.6) 100%)',
          zIndex: 0,
        }}
        aria-hidden="true"
      />

      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-4xl flex justify-between items-center px-4 py-3 font-['Silkscreen']">
        <div className="flex items-center gap-3 flex-wrap">
          <span
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444' }}
          >
            <IconSkull />
            {saveData.soulsTrapped} {lang === 'hi' ? 'आत्माएं फंसीं' : 'Souls Trapped'}
          </span>
          <span
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444' }}
          >
            <IconSkull />
            {saveData.totalDeaths} {lang === 'hi' ? 'मौतें' : 'Deaths'}
          </span>
          <span
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
            style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', color: '#F59E0B' }}
          >
            ⭐ {saveData.stars}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <SpookyTooltip
            label={muted ? 'Unmute Haunted Audio' : 'Mute Haunted Audio'}
            shortcut="[M]"
            placement="bottom"
          >
            <button
              onClick={handleMuteToggle}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer transition"
              style={{
                ...btnBase,
                color: muted ? '#9B99A8' : '#10B981',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(139,92,246,0.7)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 10px rgba(139,92,246,0.3)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(139,92,246,0.25)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
              }}
            >
              {muted ? <IconVolumeX /> : <IconVolume2 />}
            </button>
          </SpookyTooltip>

          <SpookyTooltip label="Game & Display Settings" placement="bottom">
            <button
              onClick={() => { retroAudio.playClick(); onOpenSettings(); }}
              aria-label="Open settings"
              className="w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer transition"
              style={{ ...btnBase, color: '#9B99A8' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(139,92,246,0.7)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 10px rgba(139,92,246,0.3)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(139,92,246,0.25)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
              }}
            >
              <IconSettings />
            </button>
          </SpookyTooltip>
        </div>
      </div>

      {/* ── Centre lockup ────────────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-lg mx-auto px-4 py-2 flex flex-col items-center gap-4">

        {/* Title with glitch layers */}
        <div className="relative select-none text-center mb-1">
          {/* Glitch layer violet */}
          <div
            className="absolute inset-0 font-['Press_Start_2P'] font-extrabold text-2xl sm:text-4xl kiroween-glitch-layer pointer-events-none"
            style={{ color: '#8B5CF6', left: 3, top: 2, opacity: 0.55 }}
            aria-hidden="true"
          >TRAPSOUL: CURSED EDITION</div>
          {/* Glitch layer crimson */}
          <div
            className="absolute inset-0 font-['Press_Start_2P'] font-extrabold text-2xl sm:text-4xl kiroween-glitch-layer pointer-events-none"
            style={{ color: '#EF4444', left: -3, top: -2, opacity: 0.4, animationDelay: '0.15s' }}
            aria-hidden="true"
          >TRAPSOUL: CURSED EDITION</div>
          {/* Primary */}
          <h1
            className="relative font-['Press_Start_2P'] font-extrabold text-2xl sm:text-4xl soul-flicker leading-tight"
            style={{ color: '#E8E0D0', textShadow: '0 0 20px rgba(139,92,246,0.8), 0 0 40px rgba(139,92,246,0.3)' }}
          >
            TRAPSOUL: CURSED EDITION
          </h1>
          <p className="font-['Silkscreen'] text-[10px] sm:text-xs text-[#8B5CF6] tracking-widest mt-2 uppercase">
            🎃 {lang === 'hi' ? '• 2D रेज ट्रोल प्लैटफ़ॉर्मर •' : '• Kiroween 2D Rage Troll Platformer •'}
          </p>
        </div>

        <div className="w-full max-w-md flex flex-col gap-3">
          {/* Play Now */}
          <SpookyTooltip label="Enter the cursed campaign and survive deadly troll traps" placement="bottom">
            <button
              onClick={() => { retroAudio.playDoorEnter(); onPlayCampaign(); }}
              aria-label="Play campaign"
              className="w-full min-h-[52px] px-4 py-3 rounded-xl border font-['Press_Start_2P'] text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-center gap-2.5 transition"
              style={{
                background: 'linear-gradient(135deg, #6D28D9, #8B5CF6, #7C3AED)',
                color: '#E8E0D0',
                border: '1px solid rgba(139,92,246,0.8)',
                boxShadow: '0 0 24px rgba(139,92,246,0.5)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 36px rgba(139,92,246,0.75)';
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 24px rgba(139,92,246,0.5)';
                (e.currentTarget as HTMLButtonElement).style.transform = '';
              }}
            >
              <span style={{ transform: 'scale(1)', transition: 'transform 0.15s', display: 'inline-flex' }}>
                <IconPlay />
              </span>
              {lang === 'hi' ? 'अभियान खेलें' : 'PLAY NOW'}
            </button>
          </SpookyTooltip>

          {/* Endless */}
          <SpookyTooltip label="Survive infinite procedurally generated nightmare rooms" placement="bottom">
            <button
              onClick={() => { retroAudio.playDoorEnter(); onPlayEndless(); }}
              aria-label="Play endless troll chambers"
              className="w-full min-h-[52px] px-4 py-3 rounded-xl border font-['Silkscreen'] text-xs cursor-pointer flex items-center justify-center gap-2 transition"
              style={{ ...btnBase, color: '#10B981', border: '1px solid rgba(16,185,129,0.5)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#10B981';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 14px rgba(16,185,129,0.3)';
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.01)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(16,185,129,0.5)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
                (e.currentTarget as HTMLButtonElement).style.transform = '';
              }}
            >
              <IconFlame />
              {lang === 'hi' ? 'अनंत कक्षाएं' : 'ENDLESS TROLL CHAMBERS'}
            </button>
          </SpookyTooltip>

          {/* Trophies */}
          <SpookyTooltip label="View unlocked cursed achievements and soul stats" placement="bottom">
            <button
              onClick={() => { retroAudio.playClick(); onOpenAchievements(); }}
              aria-label="Trophies and progress"
              className="w-full min-h-[52px] px-4 py-3 rounded-xl border font-['Silkscreen'] text-xs cursor-pointer flex items-center justify-center gap-2 transition"
              style={{ ...btnBase, color: '#F59E0B', border: '1px solid rgba(245,158,11,0.35)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(245,158,11,0.7)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 12px rgba(245,158,11,0.2)';
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.01)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(245,158,11,0.35)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
                (e.currentTarget as HTMLButtonElement).style.transform = '';
              }}
            >
              <IconTrophy />
              {lang === 'hi' ? 'उपलब्धियां' : 'TROPHIES & PROGRESS'}
            </button>
          </SpookyTooltip>
        </div>

        {/* 2-col grid */}
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <SpookyTooltip label="Play today's global cursed seed challenge" placement="bottom">
            <button
              onClick={() => { retroAudio.playClick(); onOpenDaily(); }}
              aria-label="Daily troll challenge"
              className="w-full py-3 px-2 rounded-xl font-['Silkscreen'] text-xs cursor-pointer flex items-center justify-center gap-2 transition"
              style={{ ...btnBase, color: '#E8E0D0', border: '1px solid rgba(239,68,68,0.3)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(239,68,68,0.7)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 10px rgba(239,68,68,0.2)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(239,68,68,0.3)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
              }}
            >
              <span style={{ color: '#EF4444', display: 'inline-flex' }}><IconCalendar /></span>
              {lang === 'hi' ? 'दैनिक चुनौती' : 'Daily Troll'}
            </button>
          </SpookyTooltip>

          <SpookyTooltip label="Local split/shared-keyboard soul race against a friend" placement="bottom">
            <button
              onClick={() => { retroAudio.playDoorEnter(); onPlayCoop(); }}
              aria-label="2-player co-op race"
              className="w-full py-3 px-2 rounded-xl font-['Silkscreen'] text-xs cursor-pointer flex items-center justify-center gap-2 transition"
              style={{ ...btnBase, color: '#E8E0D0', border: '1px solid rgba(16,185,129,0.3)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(16,185,129,0.7)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 10px rgba(16,185,129,0.2)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(16,185,129,0.3)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
              }}
            >
              <span style={{ color: '#10B981', display: 'inline-flex' }}><IconUsers /></span>
              {lang === 'hi' ? '2-खिलाड़ी' : '2-Player Race'}
            </button>
          </SpookyTooltip>
        </div>

        {/* 3-col grid */}
        <div className="grid grid-cols-2 gap-2 w-full">
          {[
            {
              label: lang === 'hi' ? 'पोशाक' : 'Wardrobe',
              tooltip: 'Customize your ghost character skins and trails',
              icon: <IconShirt />,
              action: onOpenShop,
            },
            {
              label: lang === 'hi' ? 'नियंत्रण' : 'Controls',
              tooltip: 'View movement, jump, and quick-restart keybinds',
              icon: <IconHelpCircle />,
              action: () => setShowControls(true),
            },
            {
              label: lang === 'hi' ? 'गोपनीयता' : 'Privacy',
              tooltip: 'View our Privacy Policy and data practices',
              icon: <FileText />,
              action: () => {
                retroAudio.playClick();
                window.open('https://policies.google.com/privacy', '_blank', 'noopener,noreferrer');
              },
            },
          ].map(({ label, tooltip, icon, action }) => (
            <SpookyTooltip key={label} label={tooltip} placement="top">
              <button
                onClick={() => { retroAudio.playClick(); action(); }}
                aria-label={label}
                className="w-full py-2.5 rounded-lg font-['Silkscreen'] text-[11px] cursor-pointer flex flex-col items-center justify-center gap-1 transition"
                style={{ ...btnBase, color: '#9B99A8' }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(139,92,246,0.6)';
                  (e.currentTarget as HTMLButtonElement).style.color = '#E8E0D0';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 8px rgba(139,92,246,0.2)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(139,92,246,0.25)';
                  (e.currentTarget as HTMLButtonElement).style.color = '#9B99A8';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
                }}
              >
                {icon}
                <span>{label}</span>
              </button>
            </SpookyTooltip>
          ))}
        </div>

        {/* Controls panel */}
        {showControls && (
          <div
            className="w-full rounded-xl p-4 font-['Silkscreen'] text-xs text-[#E8E0D0] space-y-2"
            style={{ background: '#0D0F1A', border: '1px solid rgba(139,92,246,0.4)' }}
          >
            <div className="flex justify-between items-center mb-3">
              <span className="font-['Press_Start_2P'] text-[10px] text-[#8B5CF6]">
                🎮 {lang === 'hi' ? 'नियंत्रण' : 'CONTROLS & HOW TO PLAY'}
              </span>
              <button
                onClick={() => setShowControls(false)}
                aria-label="Close controls"
                className="text-[#9B99A8] hover:text-[#EF4444] cursor-pointer text-sm font-bold"
              >✕</button>
            </div>
            {[
              ['A / ←', lang === 'hi' ? 'बाईं ओर चलें' : 'Move Left'],
              ['D / →', lang === 'hi' ? 'दाईं ओर चलें' : 'Move Right'],
              ['W / ↑ / Space', lang === 'hi' ? 'कूदें' : 'Jump'],
              ['R', lang === 'hi' ? 'तुरंत पुनः प्रयास' : 'Quick Restart'],
              ['Esc', lang === 'hi' ? 'रोकें' : 'Pause'],
            ].map(([key, desc]) => (
              <div key={key} className="flex justify-between gap-4">
                <span
                  className="px-2 py-0.5 rounded text-[#10B981] text-[10px]"
                  style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}
                >{key}</span>
                <span className="text-[#9B99A8] text-right text-[11px]">{desc}</span>
              </div>
            ))}
            <p className="text-[#9B99A8] text-[10px] pt-2 border-t border-[#8B5CF6]/20 mt-2">
              {lang === 'hi'
                ? 'ट्रैप्स से बचें, दरवाज़े तक पहुँचें। आत्मा को बंधन से मुक्त करें!'
                : 'Avoid traps, reach the exit door. Free your soul from the cursed chamber!'}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="relative z-10 w-full text-center pb-5 pt-2 font-['Silkscreen'] text-[10px] text-[#9B99A8]">
        <span style={{ color: '#A855F7' }}>✦ {saveData.soulsTrapped}</span>
        {' '}
        {lang === 'hi' ? 'कुल आत्माएं मुक्त कीं' : 'souls freed from the dungeon'}
        {'  ·  '}
        {lang === 'hi'
          ? 'WASD या ←/→ चलना · Space कूद · R रीस्टार्ट'
          : 'WASD / Arrows Move · Space Jump · R Restart'}
      </div>

      <DevDock />
    </div>
  );
};
