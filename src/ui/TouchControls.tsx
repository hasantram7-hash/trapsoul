import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';

interface Props {
  onInputState: (action: 'left' | 'right' | 'jump', active: boolean) => void;
  size: 'compact' | 'normal' | 'large';
  visible: boolean;
}

export const TouchControls: React.FC<Props> = ({
  onInputState,
  visible,
}) => {
  if (!visible) return null;

  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(15);
      }
    } catch {}
  };

  // Dedicated multi-touch handler: each finger triggers independently
  const handleTouch = (action: 'left' | 'right' | 'jump', isDown: boolean, e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (isDown) triggerHaptic();
    onInputState(action, isDown);
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-30 flex items-end justify-between p-2 pb-3">
      {/* Bottom-Left Corner: Left and Right buttons (64px, opacity 0.5) */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Left Arrow Button */}
        <button
          type="button"
          onTouchStart={(e) => handleTouch('left', true, e)}
          onTouchEnd={(e) => handleTouch('left', false, e)}
          onTouchCancel={(e) => handleTouch('left', false, e)}
          onMouseDown={(e) => handleTouch('left', true, e)}
          onMouseUp={(e) => handleTouch('left', false, e)}
          onMouseLeave={(e) => handleTouch('left', false, e)}
          style={{ touchAction: 'manipulation' }}
          className="w-16 h-16 rounded-2xl bg-black/45 opacity-55 hover:opacity-85 active:opacity-100 border-2 border-[#FFD84D]/80 text-[#FFD84D] flex items-center justify-center active:bg-[#FFD84D] active:text-black active:scale-95 shadow-[0_0_15px_rgba(0,0,0,0.6)] backdrop-blur-xs transition cursor-pointer"
          aria-label="Move Left"
        >
          <ArrowLeft className="stroke-[3] w-7 h-7" />
        </button>

        {/* Right Arrow Button */}
        <button
          type="button"
          onTouchStart={(e) => handleTouch('right', true, e)}
          onTouchEnd={(e) => handleTouch('right', false, e)}
          onTouchCancel={(e) => handleTouch('right', false, e)}
          onMouseDown={(e) => handleTouch('right', true, e)}
          onMouseUp={(e) => handleTouch('right', false, e)}
          onMouseLeave={(e) => handleTouch('right', false, e)}
          style={{ touchAction: 'manipulation' }}
          className="w-16 h-16 rounded-2xl bg-black/45 opacity-55 hover:opacity-85 active:opacity-100 border-2 border-[#FFD84D]/80 text-[#FFD84D] flex items-center justify-center active:bg-[#FFD84D] active:text-black active:scale-95 shadow-[0_0_15px_rgba(0,0,0,0.6)] backdrop-blur-xs transition cursor-pointer"
          aria-label="Move Right"
        >
          <ArrowRight className="stroke-[3] w-7 h-7" />
        </button>
      </div>

      {/* Bottom-Right Corner: Jump button (64px, opacity 0.5) */}
      <div className="pointer-events-auto">
        <button
          type="button"
          onTouchStart={(e) => handleTouch('jump', true, e)}
          onTouchEnd={(e) => handleTouch('jump', false, e)}
          onTouchCancel={(e) => handleTouch('jump', false, e)}
          onMouseDown={(e) => handleTouch('jump', true, e)}
          onMouseUp={(e) => handleTouch('jump', false, e)}
          onMouseLeave={(e) => handleTouch('jump', false, e)}
          style={{ touchAction: 'manipulation' }}
          className="w-16 h-16 rounded-full bg-black/50 opacity-55 hover:opacity-85 active:opacity-100 border-2 border-[#FF4D4D]/90 text-[#FFF1C9] flex flex-col items-center justify-center active:bg-[#FF4D4D] active:text-black active:scale-95 shadow-[0_0_20px_rgba(255,77,77,0.4)] backdrop-blur-xs transition cursor-pointer"
          aria-label="Jump"
        >
          <ArrowUp className="stroke-[3.5] w-7 h-7" />
          <span className="text-[8px] font-['Press_Start_2P'] tracking-wider -mt-1 font-bold text-[#FFD84D]">JUMP</span>
        </button>
      </div>
    </div>
  );
};
