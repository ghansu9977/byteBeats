'use client';

import React from 'react';
import { useMusic } from '@/context/MusicContext';
import { X, Command, Keyboard } from 'lucide-react';

export default function KeyboardShortcutsModal() {
  const { isShortcutsOpen, setShortcutsOpen } = useMusic();

  if (!isShortcutsOpen) return null;

  const shortcuts = [
    { key: 'Space', desc: 'Play / Pause Current Track' },
    { key: '→', desc: 'Seek Forward 10 Seconds' },
    { key: '←', desc: 'Seek Backward 10 Seconds' },
    { key: '↑', desc: 'Volume Up (+10%)' },
    { key: '↓', desc: 'Volume Down (-10%)' },
    { key: 'N', desc: 'Play Next Track' },
    { key: 'P', desc: 'Play Previous Track' },
    { key: 'M', desc: 'Mute / Unmute Audio' },
    { key: 'L', desc: 'Like / Save Track to Library' },
    { key: '?', desc: 'Open / Close Shortcuts Help' },
    { key: 'Esc', desc: 'Close Active Modals / Drawers' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[#161620] border border-white/10 rounded-3xl p-6 shadow-2xl relative">
        <button
          onClick={() => setShortcutsOpen(false)}
          className="absolute top-5 right-5 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-rose-600/20 text-rose-500 flex items-center justify-center">
            <Keyboard size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-white">Keyboard Shortcuts</h3>
            <p className="text-xs text-gray-400">Control your music playback effortlessly like a pro</p>
          </div>
        </div>

        <div className="divide-y divide-white/5 space-y-1">
          {shortcuts.map((item) => (
            <div key={item.key} className="flex items-center justify-between py-2 text-xs">
              <span className="text-gray-300 font-medium">{item.desc}</span>
              <kbd className="px-2.5 py-1 bg-[#20202d] border border-white/10 rounded-lg text-[11px] font-mono font-bold text-rose-400 shadow-sm">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-3 border-t border-white/5 text-center">
          <p className="text-[11px] text-gray-500">
            Press <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px] text-gray-300">?</kbd> anywhere on ByteBeats to open this guide
          </p>
        </div>
      </div>
    </div>
  );
}
