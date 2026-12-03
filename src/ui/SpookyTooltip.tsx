import React, { useState, useRef, useCallback } from 'react';

interface Props {
  /** Tooltip label text */
  label: string;
  /** Optional keyboard shortcut badge, e.g. "[R]" */
  shortcut?: string;
  /** Pass the trigger element as children */
  children: React.ReactElement;
  /** Preferred opening direction (auto-detected near edges) */
  placement?: 'top' | 'bottom';
}

/**
 * Wraps any single child element and shows a spooky glass tooltip on hover/focus.
 * Stays within screen bounds by flipping placement near edges.
 * Pointer-events are none on the tooltip so it never affects the game loop.
 */
export const SpookyTooltip: React.FC<Props> = ({
  label,
  shortcut,
  children,
  placement = 'bottom',
}) => {
  const [visible, setVisible] = useState<boolean>(false);
  const [pos, setPos] = useState<{ top: number; left: number; dir: 'top' | 'bottom' }>({
    top: 0,
    left: 0,
    dir: placement,
  });
  const wrapRef = useRef<HTMLDivElement>(null);

  const show = useCallback((): void => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const TIP_H = 44;
    const TIP_W = Math.max(label.length * 7 + (shortcut ? 48 : 0), 120);
    const GAP = 6;

    // Decide vertical direction: flip to 'top' if not enough space below
    const spaceBelow = window.innerHeight - rect.bottom;
    const dir: 'top' | 'bottom' = spaceBelow < TIP_H + GAP + 8 ? 'top' : placement;

    // Horizontal: centre over the trigger, clamped to viewport
    let left = rect.left + rect.width / 2 - TIP_W / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - TIP_W - 8));

    const top =
      dir === 'bottom'
        ? rect.bottom + GAP
        : rect.top - TIP_H - GAP;

    setPos({ top, left, dir });
    setVisible(true);
  }, [label, shortcut, placement]);

  const hide = useCallback((): void => setVisible(false), []);

  return (
    <div
      ref={wrapRef}
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}

      {/* Portal-style fixed tooltip — z-[9999] so it's always on top of HUD */}
      {visible && (
        <div
          role="tooltip"
          className="fixed pointer-events-none select-none"
          style={{
            top: pos.top,
            left: pos.left,
            zIndex: 9999,
            animation: 'spookyTooltipIn 120ms ease-out both',
          }}
        >
          {/* Arrow */}
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              width: 0,
              height: 0,
              ...(pos.dir === 'bottom'
                ? {
                    top: -6,
                    borderLeft: '6px solid transparent',
                    borderRight: '6px solid transparent',
                    borderBottom: '6px solid rgba(139,92,246,0.7)',
                  }
                : {
                    bottom: -6,
                    borderLeft: '6px solid transparent',
                    borderRight: '6px solid transparent',
                    borderTop: '6px solid rgba(139,92,246,0.7)',
                  }),
            }}
          />

          {/* Glass panel */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-['Silkscreen'] text-[11px] whitespace-nowrap"
            style={{
              background: 'rgba(5,8,18,0.96)',
              border: '1px solid rgba(139,92,246,0.7)',
              boxShadow:
                '0 0 12px rgba(139,92,246,0.3), 0 2px 8px rgba(0,0,0,0.8)',
              color: '#E8E0D0',
              backdropFilter: 'blur(8px)',
            }}
          >
            <span>{label}</span>
            {shortcut && (
              <span
                className="font-['Press_Start_2P'] text-[9px] px-1.5 py-0.5 rounded"
                style={{
                  background: 'rgba(139,92,246,0.2)',
                  border: '1px solid rgba(139,92,246,0.5)',
                  color: '#8B5CF6',
                }}
              >
                {shortcut}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Keyframe injected once via a style tag */}
      <style>{`
        @keyframes spookyTooltipIn {
          from { opacity: 0; transform: scale(0.92) translateY(4px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
      `}</style>
    </div>
  );
};
