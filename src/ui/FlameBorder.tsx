import React from 'react';

export const FlameBorder: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`relative p-1 rounded-xl bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-[0_0_25px_rgba(249,115,22,0.4)] ${className}`}>
      {/* Animated flame glow effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 rounded-xl blur-sm opacity-60 animate-pulse pointer-events-none" />
      <div className="relative bg-[#150a06] rounded-lg overflow-hidden border border-amber-900/60 z-10">
        {children}
      </div>
    </div>
  );
};
