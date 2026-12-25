'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useFocus, PomodoroMode } from '@/context/FocusContext';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Moon,
  Timer,
  Sliders,
  Volume2,
  Flame,
  CheckCircle2,
  Sparkles,
  Coffee,
  CloudRain,
  Zap,
  Wind
} from 'lucide-react';

export default function FocusSleepModal() {
  const {
    isFocusModalOpen,
    setFocusModalOpen,
    activeTab,
    setActiveTab,

    // Sleep Timer
    sleepTimerActive,
    sleepTimeLeft,
    startSleepTimer,
    cancelSleepTimer,

    // Pomodoro
    pomodoroState,
    pomodoroMode,
    pomodoroTimeLeft,
    pomodoroDuration,
    completedSessions,
    dailyStreakMinutes,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    switchPomodoroMode,

    // Ambient Mixer
    isAmbientMasterActive,
    ambientMasterVolume,
    ambientChannels,
    toggleMasterAmbient,
    setAmbientMasterVolume,
    setChannelVolume,
    toggleChannel,
    applyPreset,
  } = useFocus();

  const [customSleepMinutes, setCustomSleepMinutes] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFocusModalOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocusModalOpen(false);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [isFocusModalOpen, setFocusModalOpen]);

  if (!isFocusModalOpen) return null;

  // Format seconds to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Pomodoro progress percentage
  const pomodoroProgress = pomodoroDuration > 0
    ? ((pomodoroDuration - pomodoroTimeLeft) / pomodoroDuration) * 100
    : 0;

  const handleCustomSleepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customSleepMinutes, 10);
    if (val && val > 0 && val <= 360) {
      startSleepTimer(val);
      setCustomSleepMinutes('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => setFocusModalOpen(false)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="focus-sleep-modal-title"
        tabIndex={-1}
        className="relative w-full max-w-lg bg-[#121218]/95 border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[90vh] focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-[#171720]/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 id="focus-sleep-modal-title" className="text-base font-bold text-white tracking-wide">Focus & Sleep Hub</h2>
              <p className="text-xs text-gray-400">Timers, Ambient Soundscapes & Daily Flow</p>
            </div>
          </div>
          <button
            onClick={() => setFocusModalOpen(false)}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 px-4 pt-3 pb-2 bg-[#101015]/60 border-b border-white/5 text-xs font-medium">
          <button
            onClick={() => setActiveTab('pomodoro')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl transition ${
              activeTab === 'pomodoro'
                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-semibold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Timer className="w-4 h-4" />
            Pomodoro Focus
          </button>
          <button
            onClick={() => setActiveTab('sleep')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl transition ${
              activeTab === 'sleep'
                ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 font-semibold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Moon className="w-4 h-4" />
            Sleep Timer
          </button>
          <button
            onClick={() => setActiveTab('ambient')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl transition ${
              activeTab === 'ambient'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-semibold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Soundscapes
          </button>
        </div>

        {/* Content Area with smooth scroll */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
          {/* ========================================================= */}
          {/* TAB 1: POMODORO FOCUS */}
          {/* ========================================================= */}
          {activeTab === 'pomodoro' && (
            <div className="flex flex-col items-center space-y-6">
              {/* Mode Selector */}
              <div className="flex p-1 bg-white/5 rounded-xl border border-white/10 w-full max-w-xs text-xs font-medium">
                {(['focus', 'shortBreak', 'longBreak'] as PomodoroMode[]).map((mode) => {
                  const labels = {
                    focus: 'Focus (25m)',
                    shortBreak: 'Short (5m)',
                    longBreak: 'Long (15m)',
                  };
                  return (
                    <button
                      key={mode}
                      onClick={() => switchPomodoroMode(mode)}
                      className={`flex-1 py-1.5 rounded-lg transition ${
                        pomodoroMode === mode
                          ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30 font-semibold'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {labels[mode]}
                    </button>
                  );
                })}
              </div>

              {/* Big Circular Timer Display */}
              <div className="relative w-48 h-48 flex flex-col items-center justify-center">
                <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="transparent"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="transparent"
                    stroke={pomodoroMode === 'focus' ? '#f43f5e' : '#10b981'}
                    strokeWidth="6"
                    strokeDasharray="276.46"
                    strokeDashoffset={276.46 - (276.46 * pomodoroProgress) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-4xl font-extrabold tracking-tight text-white font-mono">
                    {formatTime(pomodoroTimeLeft)}
                  </span>
                  <span className="text-xs font-semibold text-rose-400 uppercase tracking-widest mt-1">
                    {pomodoroMode === 'focus' ? 'Deep Work' : 'Rest Break'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={resetPomodoro}
                  aria-label="Reset Timer"
                  title="Reset Timer"
                  className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                {pomodoroState === 'running' ? (
                  <button
                    onClick={pausePomodoro}
                    className="px-6 py-3 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-semibold flex items-center gap-2 shadow-lg shadow-rose-500/30 active:scale-95 transition"
                  >
                    <Pause className="w-5 h-5 fill-current" />
                    Pause
                  </button>
                ) : (
                  <button
                    onClick={startPomodoro}
                    className="px-6 py-3 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-semibold flex items-center gap-2 shadow-lg shadow-rose-500/30 active:scale-95 transition"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    {pomodoroState === 'paused' ? 'Resume' : 'Start Focus'}
                  </button>
                )}

                <button
                  onClick={() => switchPomodoroMode(pomodoroMode === 'focus' ? 'shortBreak' : 'focus')}
                  title="Skip Mode"
                  className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Streaks & Progress Card */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm pt-2">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Today's Focus</div>
                    <div className="text-sm font-bold text-white">{dailyStreakMinutes} mins</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Completed</div>
                    <div className="text-sm font-bold text-white">{completedSessions} sessions</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: SLEEP TIMER */}
          {/* ========================================================= */}
          {activeTab === 'sleep' && (
            <div className="space-y-6">
              {sleepTimerActive ? (
                <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 flex flex-col items-center text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 animate-pulse">
                    <Moon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
                      Sleep Timer Active
                    </div>
                    <div className="text-3xl font-mono font-bold text-white mt-1">
                      {formatTime(sleepTimeLeft)}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Music will gently fade out in the last 15 seconds.
                    </p>
                  </div>
                  <button
                    onClick={cancelSleepTimer}
                    className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition mt-2"
                  >
                    Cancel Sleep Timer
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <h3 className="text-sm font-semibold text-white">Sleep Without Worry</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Choose when you want the music and ambient soundscapes to stop.
                    </p>
                  </div>

                  {/* Preset Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[15, 30, 45, 60].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => startSleepTimer(mins)}
                        className="py-3 px-4 rounded-xl bg-white/5 hover:bg-indigo-500/15 hover:border-indigo-500/40 border border-white/10 text-white font-medium text-xs flex flex-col items-center justify-center gap-1 transition active:scale-95"
                      >
                        <span className="text-lg font-bold">{mins}</span>
                        <span className="text-[10px] text-gray-400">minutes</span>
                      </button>
                    ))}
                  </div>

                  {/* Custom minutes form */}
                  <form onSubmit={handleCustomSleepSubmit} className="flex gap-2 pt-2">
                    <input
                      type="number"
                      min="1"
                      max="360"
                      placeholder="Custom minutes (e.g. 20)"
                      value={customSleepMinutes}
                      onChange={(e) => setCustomSleepMinutes(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={!customSleepMinutes}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs transition"
                    >
                      Set Timer
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: AMBIENT SOUNDSCAPES */}
          {/* ========================================================= */}
          {activeTab === 'ambient' && (
            <div className="space-y-5">
              {/* Master Control */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isAmbientMasterActive ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-400'}`}>
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Master Soundscape</div>
                    <div className="text-[11px] text-gray-400">
                      {!isAmbientMasterActive
                        ? 'Turned off'
                        : Object.values(ambientChannels).some((ch) => ch.isActive && ch.volume > 0)
                          ? 'Ambient audio playing'
                          : 'Idle — enable a channel below'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={ambientMasterVolume}
                    onChange={(e) => setAmbientMasterVolume(parseFloat(e.target.value))}
                    disabled={!isAmbientMasterActive}
                    aria-label="Master Soundscape Volume"
                    className="w-20 accent-cyan-400"
                    title="Master Volume"
                  />
                  <button
                    onClick={toggleMasterAmbient}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      isAmbientMasterActive
                        ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                    }`}
                  >
                    {isAmbientMasterActive ? 'Active' : 'Enable'}
                  </button>
                </div>
              </div>

              {/* 1-Click Presets */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Quick Focus Presets
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => applyPreset('study')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-2.5 text-left transition"
                  >
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-base">📚</div>
                    <div>
                      <div className="text-xs font-semibold text-white">Deep Study</div>
                      <div className="text-[10px] text-gray-400">Rain + Soft Wind</div>
                    </div>
                  </button>

                  <button
                    onClick={() => applyPreset('sleep')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-2.5 text-left transition"
                  >
                    <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 text-base">🌙</div>
                    <div>
                      <div className="text-xs font-semibold text-white">Deep Sleep</div>
                      <div className="text-[10px] text-gray-400">Rain + Fireplace</div>
                    </div>
                  </button>

                  <button
                    onClick={() => applyPreset('cafe')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-2.5 text-left transition"
                  >
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 text-base">☕</div>
                    <div>
                      <div className="text-xs font-semibold text-white">Lofi Cafe</div>
                      <div className="text-[10px] text-gray-400">Cafe + Gentle Rain</div>
                    </div>
                  </button>

                  <button
                    onClick={() => applyPreset('storm')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-2.5 text-left transition"
                  >
                    <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 text-base">⚡</div>
                    <div>
                      <div className="text-xs font-semibold text-white">Stormy Night</div>
                      <div className="text-[10px] text-gray-400">Rain + Thunder</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Channels List */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Mix Individual Sounds
                </div>
                {Object.values(ambientChannels).map((ch) => (
                  <div
                    key={ch.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                      ch.isActive
                        ? 'bg-white/5 border-cyan-500/30'
                        : 'bg-white/[0.02] border-white/5 opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-[120px]">
                      <button
                        onClick={() => toggleChannel(ch.id)}
                        className={`text-base p-1 rounded-lg transition ${
                          ch.isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]' : 'grayscale'
                        }`}
                        title={ch.isActive ? 'Mute' : 'Enable'}
                      >
                        {ch.icon}
                      </button>
                      <span className="text-xs font-medium text-white">{ch.name}</span>
                    </div>

                    <div className="flex items-center gap-2.5 flex-1 max-w-[180px] ml-2">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={ch.volume}
                        onChange={(e) => setChannelVolume(ch.id, parseFloat(e.target.value))}
                        disabled={!ch.isActive}
                        aria-label={`${ch.name} volume`}
                        className="w-full accent-cyan-400 disabled:opacity-30 cursor-pointer"
                      />
                      <span className="text-[10px] text-gray-400 font-mono w-8 text-right">
                        {ch.isActive ? `${Math.round(ch.volume * 100)}%` : 'Off'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
