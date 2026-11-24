'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

interface RainContextType {
  isRainActive: boolean;
  toggleRain: () => void;
  rainVolume: number;
  setRainVolume: (val: number) => void;
}

const RainContext = createContext<RainContextType | undefined>(undefined);

export function RainProvider({ children }: { children: React.ReactNode }) {
  const [isRainActive, setIsRainActive] = useState<boolean>(false);
  const [rainVolume, setRainVolumeState] = useState<number>(0.35); // 0.0 to 1.0

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const initRainAudio = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtxClass();
      audioCtxRef.current = ctx;

      // Generate 5 seconds of realistic pink/brown filtered noise buffer
      const bufferSize = ctx.sampleRate * 5;
      const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
      const left = buffer.getChannelData(0);
      const right = buffer.getChannelData(1);

      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        left[i] = pink * 0.08;
        right[i] = (pink + (Math.random() * 0.04 - 0.02)) * 0.08;
      }

      // Filter to simulate natural rainfall on window pane / tin roof
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      filter.Q.value = 1.2;

      // Highpass to eliminate harsh rumble
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 220;

      // Master Rain Gain
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gainNodeRef.current = gain;

      // Source setup with looping
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(filter);
      filter.connect(highpass);
      highpass.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      noiseSourceRef.current = source;
    } catch (e) {
      console.warn('Web Audio rain synth failed:', e);
    }
  };

  const toggleRain = () => {
    initRainAudio();
    const ctx = audioCtxRef.current;
    const gain = gainNodeRef.current;

    if (!isRainActive) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume();
      }
      if (gain && ctx) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(rainVolume * 0.25, ctx.currentTime + 1.2);
      }
      setIsRainActive(true);
    } else {
      if (gain && ctx) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      }
      setIsRainActive(false);
    }
  };

  const setRainVolume = (val: number) => {
    setRainVolumeState(val);
    const ctx = audioCtxRef.current;
    const gain = gainNodeRef.current;
    if (isRainActive && gain && ctx) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(val * 0.25, ctx.currentTime + 0.1);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close();
        }
      } catch {}
    };
  }, []);

  return (
    <RainContext.Provider
      value={{
        isRainActive,
        toggleRain,
        rainVolume,
        setRainVolume,
      }}
    >
      {children}
    </RainContext.Provider>
  );
}

export function useRain() {
  const context = useContext(RainContext);
  if (!context) {
    throw new Error('useRain must be used within a RainProvider');
  }
  return context;
}
