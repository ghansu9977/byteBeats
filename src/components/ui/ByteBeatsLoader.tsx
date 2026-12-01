'use client';

import React from 'react';

interface ByteBeatsLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export default function ByteBeatsLoader({
  label = 'Tuning your beats...',
  fullScreen = false,
}: ByteBeatsLoaderProps) {
  return (
    <div
      className={
        fullScreen
          ? 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090d]/95 backdrop-blur-xl'
          : 'flex flex-col items-center justify-center py-12 px-4'
      }
    >
      {/* Ambient Rose Glow */}
      <div className="relative flex items-center justify-center">
        <div
          className="absolute w-28 h-28 rounded-full blur-2xl opacity-45 animate-pulse"
          style={{ background: 'radial-gradient(circle, #ff2d55 0%, transparent 70%)' }}
        />

        {/* Outer Spinning Ring */}
        <div
          className="w-20 h-20 rounded-full p-[2px] animate-spin"
          style={{
            animationDuration: '1.6s',
            background: 'conic-gradient(from 0deg, #ff2d55, #ff6b8b, transparent 65%, #ff2d55)',
          }}
        >
          <div className="w-full h-full rounded-full bg-[#0d0d14] flex items-center justify-center" />
        </div>

        {/* Center Animated Equalizer Bars */}
        <div className="absolute flex items-end gap-1 h-7">
          {[0, 1, 2, 3, 4].map((bar) => (
            <span
              key={bar}
              className="w-1 rounded-full animate-bounce"
              style={{
                height: bar % 2 === 0 ? '18px' : '26px',
                background: 'linear-gradient(180deg, #ff6b8b 0%, #ff2d55 100%)',
                boxShadow: '0 0 10px rgba(255, 45, 85, 0.7)',
                animationDuration: `${0.55 + bar * 0.12}s`,
                animationDelay: `${bar * 0.08}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Brand + Status Text */}
      <div className="mt-5 text-center space-y-1">
        <p className="text-base font-black tracking-wide bg-gradient-to-r from-white via-rose-200 to-rose-400 bg-clip-text text-transparent">
          ByteBeats
        </p>
        <p className="text-xs text-gray-400 font-medium tracking-wider">{label}</p>
      </div>
    </div>
  );
}
