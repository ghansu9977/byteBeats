'use client';

import React from 'react';
import { useMusic } from '@/context/MusicContext';
import { X, Smartphone, Download, CheckCircle2, ShieldCheck, Zap, Radio, Music } from 'lucide-react';

export default function DownloadAppModal() {
  const { isDownloadAppOpen, setDownloadAppOpen } = useMusic();

  if (!isDownloadAppOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#14141c] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 bg-rose-600/20 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => setDownloadAppOpen(false)}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-600/30 flex-shrink-0">
            <Smartphone size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black text-white tracking-tight">ByteBeats for Android</h3>
              <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                v1.0.0 APK
              </span>
            </div>
            <p className="text-xs text-gray-400">Official WebApp • Ultra-fast • Ad-Free</p>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="space-y-2.5 mb-6 bg-white/[0.03] p-4 rounded-2xl border border-white/5 text-xs text-gray-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={16} className="text-rose-500 flex-shrink-0" />
            <span>Auto-Syncs with latest songs & daily charts</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Zap size={16} className="text-amber-400 flex-shrink-0" />
            <span>Instant background loading & buttery-smooth gestures</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={16} className="text-emerald-400 flex-shrink-0" />
            <span>100% Safe direct APK download (Zero malware)</span>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="space-y-3">
          <a
            href="/bytebeats.apk"
            download="bytebeats.apk"
            onClick={() => {
              setTimeout(() => setDownloadAppOpen(false), 2000);
            }}
            className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2.5 transition active:scale-95 cursor-pointer"
          >
            <Download size={18} />
            <span>Download Android App (.APK)</span>
          </a>

          <p className="text-center text-[10px] text-gray-500">
            Compatible with Android 8.0 and above • Direct Install
          </p>
        </div>
      </div>
    </div>
  );
}
