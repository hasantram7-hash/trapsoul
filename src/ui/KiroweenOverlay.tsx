import React, { useEffect, useRef, useState } from 'react';

interface Props {
  /** Total deaths accumulated this session — drives the Rage Meter */
  totalDeaths: number;
  /** Set to true for exactly 230 ms on each death to trigger the soul-flash */
  deathFlashActive: boolean;
}

/** Milestone death counts that trigger the rage-shake animation */
const RAGE_MILESTONES = [10, 25, 50, 100, 200, 500];

/** Soul ember particle definition */
interface Ember {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
}

const EMBER_COLORS = ['#8B5CF6', '#10B981', '#EF4444', '#6D28D9', '#059669'];

function generateEmbers(count: number): Ember[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 6,
    duration: 4 + Math.random() * 5,
    size: 2 + Math.random() * 4,
    color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
  }));
}

const EMBERS = generateEmbers(40);

/**
 * Full-viewport ambient overlay that renders:
 * - Soul ember particles (always visible, pointer-events:none)
 * - "SOUL TRAPPED" crimson death flash (230 ms, triggered per death)
 * - Rage Meter bar at the very bottom of the screen
 */
export const KiroweenOverlay: React.FC<Props> = ({ totalDeaths, deathFlashActive }) => {
  const [shaking, setShaking] = useState<boolean>(false);
  const prevDeathsRef = useRef<number>(totalDeaths);

  // Trigger rage-shake on milestone deaths
  useEffect(() => {
    const prev = prevDeathsRef.current;
    prevDeathsRef.current = totalDeaths;
    if (prev === totalDeaths) return;
    const crossedMilestone = RAGE_MILESTONES.some(
      (m) => totalDeaths >= m && prev < m,
    );
    if (crossedMilestone) {
      setShaking(true);
      const t = setTimeout(() => setShaking(false), 450);
      return () => clearTimeout(t);
    }
  }, [totalDeaths]);

  // Rage meter fill — capped at 100% visual, resets conceptually every 50 deaths
  const ragePercent = Math.min(100, (totalDeaths % 50) * 2);
  const rageColor =
    ragePercent > 80
      ? '#EF4444'
      : ragePercent > 50
        ? '#8B5CF6'
        : '#10B981';

  return (
    <>
      {/* ── Soul Ember Particles ─────────────────────────────────────────── */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 5 }}
        aria-hidden="true"
      >
        {EMBERS.map((e) => (
          <div
            key={e.id}
            className="absolute rounded-full"
            style={{
              left: `${e.x}%`,
              bottom: 0,
              width: e.size,
              height: e.size,
              background: e.color,
              boxShadow: `0 0 ${e.size * 2}px ${e.color}`,
              animationName: 'emberRise',
              animationDuration: `${e.duration}s`,
              animationDelay: `${e.delay}s`,
              animationTimingFunction: 'ease-out',
              animationIterationCount: 'infinite',
              animationFillMode: 'both',
            }}
          />
        ))}
      </div>

      {/* ── Death Flash Overlay ──────────────────────────────────────────── */}
      {deathFlashActive && (
        <div
          className="fixed inset-0 pointer-events-none death-flash"
          style={{
            zIndex: 45,
            background:
              'radial-gradient(ellipse at center, rgba(239,68,68,0.15) 0%, rgba(239,68,68,0.6) 100%)',
          }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="font-['Press_Start_2P'] text-[#EF4444] text-2xl sm:text-4xl font-bold tracking-widest"
              style={{
                textShadow: '0 0 30px #EF4444, 0 0 60px #8B5CF6',
                opacity: 0.9,
              }}
            >
              SOUL TRAPPED
            </span>
          </div>
        </div>
      )}

      {/* ── Rage Meter Bar ───────────────────────────────────────────────── */}
      <div
        className={`fixed bottom-0 left-0 right-0 pointer-events-none ${shaking ? 'rage-shake' : ''}`}
        style={{ zIndex: 6, height: '6px' }}
        aria-label={`Rage meter: ${totalDeaths} total deaths`}
        aria-hidden="true"
      >
        <div className="w-full h-full bg-[#0D0F1A]">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${ragePercent}%`,
              background: `linear-gradient(90deg, #8B5CF6, ${rageColor})`,
              boxShadow: `0 0 8px ${rageColor}`,
            }}
          />
        </div>
      </div>
    </>
  );
};
