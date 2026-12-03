import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SpookyTooltip } from './SpookyTooltip';
import { retroAudio } from '../audio/retroAudio';

// ── Brand SVG icons (1.75 px rounded-line stroke) ────────────────────────────

const IconGlobe = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

const IconGithub = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
  </svg>
);

const IconLinkedin = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);

const IconYoutube = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/>
  </svg>
);

const IconTiktok = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>
  </svg>
);

const IconFacebook = (): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const IconChevronUp = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor">
    <polyline points="18 15 12 9 6 15"/>
  </svg>
);

// ── Link definitions ──────────────────────────────────────────────────────────

interface SocialLink {
  icon: React.ReactElement;
  label: string;
  url: string;
  color: string;
}

const LINKS: SocialLink[] = [
  {
    icon: <IconGlobe />,
    label: 'Portfolio Website',
    url: 'https://ramhemcr7.vercel.app/',
    color: '#8B5CF6',
  },
  {
    icon: <IconGithub />,
    label: 'GitHub (@hem-narayan)',
    url: 'https://github.com/hem-narayan',
    color: '#E8E0D0',
  },
  {
    icon: <IconLinkedin />,
    label: 'LinkedIn Profile',
    url: 'https://www.linkedin.com/in/ram-hem-7874b5384/',
    color: '#0A66C2',
  },
  {
    icon: <IconYoutube />,
    label: 'YouTube (@its_me_ram_07)',
    url: 'https://youtube.com/@its_me_ram_07?si=ojK1NbuzQzvdncks',
    color: '#EF4444',
  },
  {
    icon: <IconTiktok />,
    label: 'TikTok (@ram____hem)',
    url: 'https://www.tiktok.com/@ram____hem',
    color: '#10B981',
  },
  {
    icon: <IconFacebook />,
    label: 'Facebook Profile',
    url: 'https://www.facebook.com/hemnarayan.78',
    color: '#1877F2',
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * macOS-style floating glass dock — visible only on the main menu.
 * Shows a "Crafted by Hem Narayan Ram" pill. On click it expands to show
 * all social links with dock-magnification on hover.
 */
export const DevDock: React.FC = () => {
  const [hovered, setHovered] = useState<boolean>(false);
  const [pinned, setPinned] = useState<boolean>(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const open = hovered || pinned;

  const toggle = (): void => {
    retroAudio.playClick();
    setPinned((v) => !v);
  };

  const getScale = (idx: number): number => {
    if (hoveredIdx === null) return 1;
    const dist = Math.abs(idx - hoveredIdx);
    if (dist === 0) return 1.55;
    if (dist === 1) return 1.2;
    if (dist === 2) return 1.08;
    return 1;
  };

  return (
    <div
      className="fixed bottom-3 right-3 z-30 flex flex-col items-end gap-2 font-['Silkscreen'] sm:bottom-5 sm:right-5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setHoveredIdx(null);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setHovered(false);
          setPinned(false);
        }
      }}
    >
      <AnimatePresence>
        {open && (
          <motion.section
            key="developer-card"
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            aria-label="Developer information"
            className="w-[min(21rem,calc(100vw-1.5rem))] rounded-3xl border border-violet-500/30 bg-slate-950/85 p-4 shadow-2xl backdrop-blur-xl"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] tracking-[0.24em] text-cyan-300/70">DEVELOPER / SOCIALS</p>
                <p className="mt-1 text-[11px] text-[#E8E0D0]">Find Hem across the web</p>
              </div>
              <button
                type="button"
                aria-label="Close developer information"
                onClick={() => {
                  setPinned(false);
                  setHovered(false);
                }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-violet-400/20 bg-white/5 text-[#9B99A8] transition hover:border-cyan-300/60 hover:text-cyan-200"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-1 rounded-2xl border border-white/5 bg-black/20 px-2 py-2">
              {LINKS.map((link, idx) => (
                <SpookyTooltip key={link.url} label={link.label} placement="top">
                  <motion.a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    onHoverStart={() => {
                      setHoveredIdx(idx);
                      retroAudio.playHoverTick();
                    }}
                    onHoverEnd={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    animate={{
                      scale: getScale(idx),
                      y: hoveredIdx === idx ? -7 : hoveredIdx !== null && Math.abs(idx - hoveredIdx) === 1 ? -2 : 0,
                    }}
                    whileHover={{ scale: 1.55, y: -7 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-slate-950/90 outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    style={{
                      borderColor: hoveredIdx === idx ? '#67E8F9' : `${link.color}55`,
                      color: hoveredIdx === idx ? '#67E8F9' : link.color,
                      boxShadow: hoveredIdx === idx
                        ? '0 0 16px rgba(34,211,238,0.42), 0 0 25px rgba(139,92,246,0.28)'
                        : 'none',
                      transformOrigin: 'bottom center',
                    }}
                  >
                    {link.icon}
                  </motion.a>
                </SpookyTooltip>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={toggle}
        aria-label={open ? 'Toggle developer information' : 'Open developer information'}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-violet-500/30 bg-slate-950/80 px-4 py-2 text-[11px] text-[#E8E0D0] shadow-2xl backdrop-blur-xl transition hover:border-violet-400/70 hover:shadow-[0_0_24px_rgba(139,92,246,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      >
        <span
          className={`inline-flex text-violet-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <IconChevronUp />
        </span>
        <span className="text-[#9B99A8]">Crafted by</span>
        <span className="font-['Silkscreen'] text-violet-300 [text-shadow:0_0_8px_rgba(139,92,246,0.5)]">
          Hem Narayan Ram
        </span>
      </button>
    </div>
  );
};
