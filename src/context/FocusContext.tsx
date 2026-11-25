'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { usePlayer } from '@/context/PlayerContext';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

export interface AmbientChannel {
  id: 'rain' | 'thunder' | 'fireplace' | 'cafe' | 'wind';
  name: string;
  icon: string;
  volume: number; // 0.0 to 1.0
  isActive: boolean;
}

interface FocusContextType {
  // Modal state
  isFocusModalOpen: boolean;
  setFocusModalOpen: (open: boolean) => void;
  activeTab: 'pomodoro' | 'sleep' | 'ambient';
  setActiveTab: (tab: 'pomodoro' | 'sleep' | 'ambient') => void;

  // Sleep Timer
  sleepTimerActive: boolean;
  sleepTimeLeft: number; // in seconds
  startSleepTimer: (minutes: number) => void;
  cancelSleepTimer: () => void;

  // Pomodoro Timer
  pomodoroState: 'idle' | 'running' | 'paused';
  pomodoroMode: PomodoroMode;
  pomodoroTimeLeft: number; // in seconds
  pomodoroDuration: number; // in seconds
  completedSessions: number;
  dailyStreakMinutes: number;
  startPomodoro: () => void;
  pausePomodoro: () => void;
  resetPomodoro: () => void;
  switchPomodoroMode: (mode: PomodoroMode) => void;

  // Ambient Mixer
  isAmbientMasterActive: boolean;
  ambientMasterVolume: number;
  ambientChannels: Record<string, AmbientChannel>;
  toggleMasterAmbient: () => void;
  setAmbientMasterVolume: (vol: number) => void;
  setChannelVolume: (channelId: string, vol: number) => void;
  toggleChannel: (channelId: string) => void;
  applyPreset: (presetName: string) => void;
}

const FocusContext = createContext<FocusContextType | undefined>(undefined);

const DEFAULT_POMODORO_DURATIONS: Record<PomodoroMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

const INITIAL_CHANNELS: Record<string, AmbientChannel> = {
  rain: { id: 'rain', name: 'Rainfall', icon: '🌧️', volume: 0.5, isActive: false },
  thunder: { id: 'thunder', name: 'Thunder', icon: '⚡', volume: 0.4, isActive: false },
  fireplace: { id: 'fireplace', name: 'Fireplace', icon: '🔥', volume: 0.45, isActive: false },
  cafe: { id: 'cafe', name: 'Cafe Chatter', icon: '☕', volume: 0.35, isActive: false },
  wind: { id: 'wind', name: 'Night Wind', icon: '🍃', volume: 0.4, isActive: false },
};

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const { pause: pausePlayer, volume: playerVolume, setVolume: setPlayerVolume } = usePlayer();

  // Modal State
  const [isFocusModalOpen, setFocusModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'pomodoro' | 'sleep' | 'ambient'>('pomodoro');

  // Sleep Timer State
  const [sleepTimerActive, setSleepTimerActive] = useState(false);
  const [sleepTimeLeft, setSleepTimeLeft] = useState<number>(0);
  const originalPlayerVolumeRef = useRef<number>(playerVolume);
  const isFadingOutRef = useRef<boolean>(false);

  // Pomodoro Timer State
  const [pomodoroState, setPomodoroState] = useState<'idle' | 'running' | 'paused'>('idle');
  const [pomodoroMode, setPomodoroMode] = useState<PomodoroMode>('focus');
  const [pomodoroTimeLeft, setPomodoroTimeLeft] = useState<number>(DEFAULT_POMODORO_DURATIONS.focus);
  const [pomodoroDuration, setPomodoroDuration] = useState<number>(DEFAULT_POMODORO_DURATIONS.focus);
  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [dailyStreakMinutes, setDailyStreakMinutes] = useState<number>(0);

  // Ambient Mixer State
  const [isAmbientMasterActive, setIsAmbientMasterActive] = useState(false);
  const [ambientMasterVolume, setAmbientMasterVolume] = useState<number>(0.6);
  const [ambientChannels, setAmbientChannels] = useState<Record<string, AmbientChannel>>(INITIAL_CHANNELS);

  // Web Audio Context & Node Refs for Synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const channelNodesRef = useRef<Record<string, { gain: GainNode; stop: () => void }>>({});

  // Initialize Web Audio API lazily on first user interaction
  const getAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextClass();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(ambientMasterVolume, ctx.currentTime);
        masterGain.connect(ctx.destination);

        audioCtxRef.current = ctx;
        masterGainRef.current = masterGain;
      } catch (err) {
        console.warn('Ambient AudioContext initialization failed:', err);
        return null;
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, [ambientMasterVolume]);

  // Gentle Audio Chime synthesizer for timer notifications
  const playChime = useCallback((type: 'focus_done' | 'break_done') => {
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      if (type === 'focus_done') {
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.3); // E5
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.6); // G5
      } else {
        osc.frequency.setValueAtTime(783.99, now);
        osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.4);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.2);
    } catch {}
  }, [getAudioContext]);

  // Start procedural sound generator for each channel
  const startChannelSound = useCallback((channelId: string) => {
    const ctx = getAudioContext();
    const masterGain = masterGainRef.current;
    if (!ctx || !masterGain) return;

    // If channel already playing, do nothing
    if (channelNodesRef.current[channelId]) return;

    const channelGain = ctx.createGain();
    const currentChannel = ambientChannels[channelId];
    const initialVol = currentChannel ? currentChannel.volume : 0.5;
    channelGain.gain.setValueAtTime(initialVol, ctx.currentTime);
    channelGain.connect(masterGain);

    let stopFn = () => {};

    if (channelId === 'rain') {
      // Pink noise rainfall
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
      const dataL = buffer.getChannelData(0);
      const dataR = buffer.getChannelData(1);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.96 * b1 + white * 0.15;
        b2 = 0.86 * b2 + white * 0.3;
        const pink = (b0 + b1 + b2 + white * 0.5) * 0.08;
        dataL[i] = pink;
        dataR[i] = pink + (Math.random() * 0.02 - 0.01);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;

      source.connect(filter);
      filter.connect(channelGain);
      source.start(0);

      stopFn = () => {
        try { source.stop(); source.disconnect(); } catch {}
      };
    } else if (channelId === 'thunder') {
      // Procedural storm low frequency rumble
      const bufferSize = ctx.sampleRate * 6;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastVal = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastVal = (lastVal + (0.02 * white)) / 1.02;
        data[i] = lastVal * 0.8;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;

      source.connect(filter);
      filter.connect(channelGain);
      source.start(0);

      stopFn = () => {
        try { source.stop(); source.disconnect(); } catch {}
      };
    } else if (channelId === 'fireplace') {
      // Crackle & warm sizzle
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        // Sparse impulses simulate crackle pops
        if (Math.random() < 0.002) {
          data[i] = (Math.random() * 2 - 1) * 0.7;
        } else {
          data[i] = (Math.random() * 2 - 1) * 0.015;
        }
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 1.8;

      source.connect(filter);
      filter.connect(channelGain);
      source.start(0);

      stopFn = () => {
        try { source.stop(); source.disconnect(); } catch {}
      };
    } else if (channelId === 'cafe') {
      // Ambient murmur & background clatter
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
      const dL = buffer.getChannelData(0);
      const dR = buffer.getChannelData(1);
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        last = 0.97 * last + white * 0.08;
        dL[i] = last * 0.12;
        dR[i] = last * 0.12;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 1.0;

      source.connect(filter);
      filter.connect(channelGain);
      source.start(0);

      stopFn = () => {
        try { source.stop(); source.disconnect(); } catch {}
      };
    } else if (channelId === 'wind') {
      // Soft sweeping night breeze
      const bufferSize = ctx.sampleRate * 5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let windVal = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        windVal = (windVal + (0.015 * white)) / 1.015;
        data[i] = windVal * 0.35;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 450;

      source.connect(filter);
      filter.connect(channelGain);
      source.start(0);

      stopFn = () => {
        try { source.stop(); source.disconnect(); } catch {}
      };
    }

    channelNodesRef.current[channelId] = {
      gain: channelGain,
      stop: stopFn,
    };
  }, [ambientChannels, getAudioContext]);

  // Stop channel sound
  const stopChannelSound = useCallback((channelId: string) => {
    const node = channelNodesRef.current[channelId];
    if (node) {
      try {
        node.stop();
        node.gain.disconnect();
      } catch {}
      delete channelNodesRef.current[channelId];
    }
  }, []);

  // Sync ambient channels when master switch or individual channels change
  useEffect(() => {
    if (!isAmbientMasterActive) {
      // Stop all sounds
      Object.keys(channelNodesRef.current).forEach((id) => stopChannelSound(id));
      return;
    }

    // Master is active -> start all channels marked isActive
    Object.values(ambientChannels).forEach((channel) => {
      if (channel.isActive) {
        startChannelSound(channel.id);
        const node = channelNodesRef.current[channel.id];
        if (node && audioCtxRef.current) {
          node.gain.gain.setValueAtTime(channel.volume, audioCtxRef.current.currentTime);
        }
      } else {
        stopChannelSound(channel.id);
      }
    });
  }, [isAmbientMasterActive, ambientChannels, startChannelSound, stopChannelSound]);

  // Master Volume update
  const setAmbientMasterVolumeHandler = (vol: number) => {
    setAmbientMasterVolume(vol);
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(vol, audioCtxRef.current.currentTime);
    }
  };

  const toggleMasterAmbient = () => {
    getAudioContext();
    setIsAmbientMasterActive((prev) => !prev);
  };

  const toggleChannel = (channelId: string) => {
    getAudioContext();
    setAmbientChannels((prev) => {
      const channel = prev[channelId];
      if (!channel) return prev;
      const nextActive = !channel.isActive;
      // Auto-enable master if user enables a channel
      if (nextActive && !isAmbientMasterActive) {
        setIsAmbientMasterActive(true);
      }
      return {
        ...prev,
        [channelId]: { ...channel, isActive: nextActive },
      };
    });
  };

  const setChannelVolume = (channelId: string, vol: number) => {
    setAmbientChannels((prev) => {
      const channel = prev[channelId];
      if (!channel) return prev;
      return {
        ...prev,
        [channelId]: { ...channel, volume: vol },
      };
    });

    const node = channelNodesRef.current[channelId];
    if (node && audioCtxRef.current) {
      node.gain.gain.setValueAtTime(vol, audioCtxRef.current.currentTime);
    }
  };

  const applyPreset = (presetName: string) => {
    getAudioContext();
    setIsAmbientMasterActive(true);

    setAmbientChannels((prev) => {
      const updated = { ...prev };
      // reset all
      Object.keys(updated).forEach((k) => {
        updated[k] = { ...updated[k], isActive: false };
      });

      if (presetName === 'study') {
        // Deep Study: Rain + Wind
        if (updated.rain) updated.rain = { ...updated.rain, isActive: true, volume: 0.6 };
        if (updated.wind) updated.wind = { ...updated.wind, isActive: true, volume: 0.35 };
      } else if (presetName === 'sleep') {
        // Deep Sleep: Rain + Fireplace
        if (updated.rain) updated.rain = { ...updated.rain, isActive: true, volume: 0.45 };
        if (updated.fireplace) updated.fireplace = { ...updated.fireplace, isActive: true, volume: 0.4 };
      } else if (presetName === 'cafe') {
        // Lofi Cafe: Cafe + Soft Rain
        if (updated.cafe) updated.cafe = { ...updated.cafe, isActive: true, volume: 0.5 };
        if (updated.rain) updated.rain = { ...updated.rain, isActive: true, volume: 0.3 };
      } else if (presetName === 'storm') {
        // Stormy Night: Rain + Thunder + Wind
        if (updated.rain) updated.rain = { ...updated.rain, isActive: true, volume: 0.7 };
        if (updated.thunder) updated.thunder = { ...updated.thunder, isActive: true, volume: 0.5 };
        if (updated.wind) updated.wind = { ...updated.wind, isActive: true, volume: 0.4 };
      }

      return updated;
    });
  };

  // ==========================================
  // SLEEP TIMER LOGIC
  // ==========================================
  const startSleepTimer = (minutes: number) => {
    originalPlayerVolumeRef.current = playerVolume;
    isFadingOutRef.current = false;
    setSleepTimeLeft(minutes * 60);
    setSleepTimerActive(true);
  };

  const cancelSleepTimer = () => {
    setSleepTimerActive(false);
    setSleepTimeLeft(0);
    if (isFadingOutRef.current) {
      setPlayerVolume(originalPlayerVolumeRef.current);
      isFadingOutRef.current = false;
    }
  };

  useEffect(() => {
    if (!sleepTimerActive) return;

    const timer = setInterval(() => {
      setSleepTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Time's up! Stop playback & ambient sounds
          pausePlayer();
          setIsAmbientMasterActive(false);
          setSleepTimerActive(false);
          // Restore volume for next session
          setPlayerVolume(originalPlayerVolumeRef.current);
          isFadingOutRef.current = false;
          return 0;
        }

        // Smooth fade-out in last 15 seconds
        if (prev <= 15) {
          isFadingOutRef.current = true;
          const factor = prev / 15;
          setPlayerVolume(Math.max(0, Math.round(originalPlayerVolumeRef.current * factor)));
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sleepTimerActive, pausePlayer, setPlayerVolume]);

  // ==========================================
  // POMODORO TIMER LOGIC
  // ==========================================
  const startPomodoro = () => {
    getAudioContext();
    setPomodoroState('running');
  };

  const pausePomodoro = () => {
    setPomodoroState('paused');
  };

  const resetPomodoro = () => {
    setPomodoroState('idle');
    setPomodoroTimeLeft(pomodoroDuration);
  };

  const switchPomodoroMode = (mode: PomodoroMode) => {
    setPomodoroMode(mode);
    const duration = DEFAULT_POMODORO_DURATIONS[mode];
    setPomodoroDuration(duration);
    setPomodoroTimeLeft(duration);
    setPomodoroState('idle');
  };

  // Pomodoro countdown effect
  useEffect(() => {
    if (pomodoroState !== 'running') return;

    const interval = setInterval(() => {
      setPomodoroTimeLeft((prev) => {
        if (prev <= 1) {
          // Mode completed!
          if (pomodoroMode === 'focus') {
            playChime('focus_done');
            setCompletedSessions((s) => {
              const next = s + 1;
              // Every 4 focus sessions, offer long break, else short break
              if (next % 4 === 0) {
                switchPomodoroMode('longBreak');
              } else {
                switchPomodoroMode('shortBreak');
              }
              return next;
            });
            // Add focus minutes to daily streak
            setDailyStreakMinutes((m) => {
              const updated = m + Math.round(DEFAULT_POMODORO_DURATIONS.focus / 60);
              try {
                localStorage.setItem('bytebeats_daily_focus_mins', String(updated));
              } catch {}
              return updated;
            });
          } else {
            playChime('break_done');
            switchPomodoroMode('focus');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [pomodoroState, pomodoroMode, playChime]);

  // Load streak from localStorage on mount
  useEffect(() => {
    try {
      const savedMins = localStorage.getItem('bytebeats_daily_focus_mins');
      if (savedMins) {
        setDailyStreakMinutes(parseInt(savedMins, 10) || 0);
      }
    } catch {}
  }, []);

  return (
    <FocusContext.Provider
      value={{
        isFocusModalOpen,
        setFocusModalOpen,
        activeTab,
        setActiveTab,

        // Sleep Timer
        sleepTimerActive,
        sleepTimeLeft,
        startSleepTimer,
        cancelSleepTimer,

        // Pomodoro Timer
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
        setAmbientMasterVolume: setAmbientMasterVolumeHandler,
        setChannelVolume,
        toggleChannel,
        applyPreset,
      }}
    >
      {children}
    </FocusContext.Provider>
  );
}

export function useFocus() {
  const context = useContext(FocusContext);
  if (!context) {
    throw new Error('useFocus must be used within a FocusProvider');
  }
  return context;
}
