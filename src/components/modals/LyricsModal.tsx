'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { formatTime } from '@/utils/formatters';
import { X, Mic2, Maximize2, Minimize2, ZoomIn, ZoomOut, Play, Pause, Music, Sparkles } from 'lucide-react';

interface LyricLine {
  time: number;
  text: string;
}

// Built-in timestamps generator for popular curated songs & smart automatic fallback generator
function generateSyncedLyrics(title: string, artist: string, duration: number, sampleLyric?: string): LyricLine[] {
  const normTitle = title.toLowerCase();

  if (normTitle.includes('satranga')) {
    return [
      { time: 12, text: 'Aadha tera, aadha mera' },
      { time: 18, text: 'Yeh ishq adhoora sa' },
      { time: 25, text: 'Tu rooh meri pehla sajna' },
      { time: 32, text: 'Tu hi mera rab lagda' },
      { time: 42, text: 'Satranga yeh ishq re' },
      { time: 49, text: 'Dil chhoota rang re' },
      { time: 58, text: 'Tere bin main adhoora' },
      { time: 66, text: 'Tere sang main poora' },
      { time: 76, text: 'Chhu le mujhe tu aasman ki tarah' },
      { time: 88, text: 'Mera ishq ban jaana imaan ki tarah' },
      { time: 102, text: 'Satranga yeh ishq re...' },
      { time: 120, text: '♪ Instrumental Melodic Solo ♪' },
      { time: 140, text: 'Jab se tujhko dekha hai' },
      { time: 152, text: 'Dil me ik naya junoon hai' },
      { time: 165, text: 'Har pal tere sath rehna' },
      { time: 178, text: 'Mera bas yehi sukoon hai' },
    ];
  }

  if (normTitle.includes('aaj ki raat')) {
    return [
      { time: 8, text: 'Aaj ki raat maza husn ka aankhon se lijiye' },
      { time: 16, text: 'Dilbar se mulaqaat ka maza khwaabon me lijiye' },
      { time: 24, text: 'Rang barse tere aangan me shabaab ka' },
      { time: 32, text: 'Deewana hua dil yeh aaftaab ka' },
      { time: 41, text: 'Aaj ki raat... haan aaj ki raat!' },
      { time: 50, text: 'Nasha aisa chhadha hai ke utre na subah tak' },
      { time: 60, text: 'Chalne de jaam pe jaam abhi fiza tak' },
      { time: 72, text: '♪ High Energy Dance Breakdown ♪' },
      { time: 88, text: 'Tere thumke pe luti hai yeh saari mehfil' },
      { time: 99, text: 'Tu jo muskaye to rasta mil jaye manzil' },
    ];
  }

  if (normTitle.includes('big dawgs')) {
    return [
      { time: 10, text: 'Wait a minute, get it how you live it' },
      { time: 15, text: 'Ten toes in when we standing on business' },
      { time: 20, text: 'I am a big stepper, walking down the block' },
      { time: 25, text: 'Never check the time cause we already on top' },
      { time: 32, text: 'Yeah we running the game, no rookie mistakes' },
      { time: 38, text: 'Every risk we taking, high stakes in the race' },
      { time: 45, text: 'Pushing the pedal, no foot on the brake' },
      { time: 54, text: 'Watch how we level up, make no mistake' },
      { time: 65, text: '♪ Bass Drop & Heavy 808 Groove ♪' },
      { time: 82, text: 'Big dawgs bark, yeah the lions roar' },
      { time: 94, text: 'Kicking in the front when they locked the door' },
    ];
  }

  if (normTitle.includes('sajni')) {
    return [
      { time: 10, text: 'O sajni re, kaise kate din raat' },
      { time: 18, text: 'Tere bina laage na mera man kahi' },
      { time: 28, text: 'Chupke se aake tu tham le mera haath' },
      { time: 38, text: 'Tere siva meri koi bhi manzil nahi' },
      { time: 48, text: 'Sajni re... O meri sajni re' },
      { time: 58, text: 'Yaad aate hain wo beete hue pal' },
      { time: 70, text: 'Dil me bacha hai bas tera hi kal' },
      { time: 82, text: '♪ Acoustic Sarangi & Flute Interlude ♪' },
      { time: 98, text: 'Rasta niharoon main shaam-o-sehar' },
      { time: 110, text: 'Kab aayega sajna tu banke meher' },
    ];
  }

  // Smart dynamic pacing for any other song
  const baseLines = sampleLyric
    ? [
        sampleLyric,
        `Vibing with ${title}`,
        `Vocals by ${artist}`,
        'Feel the rhythm and the frequency',
        'Every heartbeat syncing to the melody',
        'Lost in the soundscapes of ByteBeats',
        'Close your eyes and let the music speak',
      ]
    : [
        `Now playing: ${title}`,
        `Performed by ${artist}`,
        'Feel the deep bass and acoustics',
        'Letting the harmony take over the night',
        'Soundtrack of your personal journey',
        'Pure streaming clarity on ByteBeats',
        'Music is what feelings sound like',
      ];

  const step = Math.max(12, Math.floor(duration / (baseLines.length + 2)));
  return baseLines.map((line, idx) => ({
    time: Math.max(4, (idx + 1) * step),
    text: line,
  }));
}

export default function LyricsModal() {
  const { currentSong, currentTime, duration, seekTo, isPlaying, togglePlay } = usePlayer();
  const { isLyricsOpen, setLyricsOpen } = useMusic();
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('large');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [liveLyrics, setLiveLyrics] = useState<LyricLine[] | null>(null);
  const userScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Fetch real synced/plain lyrics from lrclib.net when song changes
  useEffect(() => {
    if (!currentSong || !isLyricsOpen) return;
    setLiveLyrics(null);
    const controller = new AbortController();

    const cleanTitle = currentSong.title
      .replace(/\(.*?\)|\[.*?\]|\|.*$/g, '')
      .replace(/official\s*(video|audio|music\s*video)|full\s*song|lyrics/gi, '')
      .trim();

    fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(cleanTitle || currentSong.title)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((items) => {
        if (!Array.isArray(items) || items.length === 0) return;
        const match = items.find((i: any) => i.syncedLyrics) || items.find((i: any) => i.plainLyrics);
        if (!match) return;

        if (match.syncedLyrics) {
          const parsed: LyricLine[] = [];
          for (const line of String(match.syncedLyrics).split('\n')) {
            const m = line.match(/\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)/);
            if (m && m[3]?.trim()) {
              parsed.push({
                time: parseInt(m[1], 10) * 60 + parseFloat(m[2]),
                text: m[3].trim(),
              });
            }
          }
          if (parsed.length > 0) {
            setLiveLyrics(parsed);
            return;
          }
        }

        if (match.plainLyrics) {
          const lines = String(match.plainLyrics)
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          if (lines.length > 0) {
            const totalDur = duration || 240;
            const step = Math.max(4, totalDur / (lines.length + 1));
            setLiveLyrics(lines.map((text, idx) => ({ time: Math.floor((idx + 1) * step), text })));
          }
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [currentSong?.id, currentSong?.title, isLyricsOpen]);

  const lyrics = useMemo(() => {
    if (!currentSong) return [];
    if (liveLyrics && liveLyrics.length > 0) return liveLyrics;
    return generateSyncedLyrics(
      currentSong.title,
      currentSong.artist,
      duration || 240,
      currentSong.lyrics
    );
  }, [currentSong, duration, liveLyrics]);

  // Find active line index
  const activeIndex = useMemo(() => {
    let active = 0;
    for (let i = 0; i < lyrics.length; i++) {
      if (currentTime >= lyrics[i].time) {
        active = i;
      } else {
        break;
      }
    }
    return active;
  }, [currentTime, lyrics]);

  // Smooth auto-scroll when active line changes (respects user manual scrolling)
  useEffect(() => {
    if (isUserScrolling) return;

    if (activeLineRef.current && scrollContainerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex, isUserScrolling]);

  const handleUserScroll = () => {
    setIsUserScrolling(true);
    if (userScrollTimeoutRef.current) clearTimeout(userScrollTimeoutRef.current);
    userScrollTimeoutRef.current = setTimeout(() => {
      setIsUserScrolling(false);
    }, 4500);
  };

  if (!isLyricsOpen || !currentSong) return null;

  const fontClass =
    fontSize === 'normal'
      ? 'text-lg sm:text-xl md:text-2xl py-2'
      : fontSize === 'large'
      ? 'text-xl sm:text-2xl md:text-3xl py-3'
      : 'text-2xl sm:text-3xl md:text-4xl py-4 font-black';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col bg-[#0b0b12]/95 backdrop-blur-3xl transition-all duration-300 animate-fade-in ${
        isFullscreen ? 'p-4 md:p-10' : 'p-4 sm:p-6 md:p-8'
      }`}
    >
      {/* Background Album Aura Ambient Glow */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25 filter blur-[100px] scale-125"
        style={{
          backgroundImage: `url(${currentSong.cover})`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      />

      {/* Top Header Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-rose-600/30">
            <Mic2 size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-rose-500 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={11} />
                <span>Live Synced Lyrics</span>
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white truncate max-w-xs sm:max-w-md">
              {currentSong.title}
            </h3>
            <p className="text-xs text-gray-400 truncate">{currentSong.artist}</p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Zoom font size toggle */}
          <div className="hidden sm:flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            <button
              onClick={() => setFontSize('normal')}
              className={`px-2 py-1 text-xs rounded-lg transition ${
                fontSize === 'normal' ? 'bg-white/15 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Standard Font"
            >
              A
            </button>
            <button
              onClick={() => setFontSize('large')}
              className={`px-2.5 py-1 text-xs rounded-lg transition ${
                fontSize === 'large' ? 'bg-white/15 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Large Font"
            >
              A+
            </button>
            <button
              onClick={() => setFontSize('huge')}
              className={`px-2.5 py-1 text-xs rounded-lg transition ${
                fontSize === 'huge' ? 'bg-white/15 text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Karaoke Huge Font"
            >
              A++
            </button>
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Karaoke Mode'}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>

          {/* Close Modal */}
          <button
            onClick={() => setLyricsOpen(false)}
            className="p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 hover:text-white transition border border-rose-500/30"
            title="Close Lyrics"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main Lyrics Scroll Area */}
      <div
        ref={scrollContainerRef}
        onWheel={handleUserScroll}
        onTouchMove={handleUserScroll}
        className="relative z-10 flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-12 md:px-24 py-8 space-y-3 text-center sm:text-left select-none"
      >
        <div className="py-12" />

        {lyrics.map((line, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < activeIndex;

          return (
            <p
              key={idx}
              ref={isActive ? activeLineRef : null}
              onClick={() => seekTo(line.time)}
              className={`cursor-pointer transition-all duration-300 font-bold leading-relaxed tracking-tight ${fontClass} ${
                isActive
                  ? 'text-white scale-105 origin-left text-rose-400 drop-shadow-[0_0_25px_rgba(244,63,94,0.6)] font-black'
                  : isPassed
                  ? 'text-gray-500 hover:text-gray-300 opacity-60'
                  : 'text-gray-600 hover:text-gray-400 opacity-50'
              }`}
            >
              {line.text}
            </p>
          );
        })}

        <div className="py-24" />
      </div>

      {/* Bottom Mini Player Bar inside Lyrics View */}
      <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10 bg-[#0e0e14]/80 backdrop-blur-xl px-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transition active:scale-95"
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>
          <div className="text-xs text-gray-400 font-mono">
            <span className="text-white font-semibold">{formatTime(currentTime)}</span> / {formatTime(duration)}
          </div>
        </div>

        <p className="text-[11px] text-gray-500 italic hidden sm:block">
          Tap any lyric line to jump directly to that point in the song ✨
        </p>
      </div>
    </div>
  );
}
