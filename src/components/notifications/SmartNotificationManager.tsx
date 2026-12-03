'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { useMusic } from '@/context/MusicContext';
import { CURATED_SONGS } from '@/data/mockData';
import { Bell, Coffee, Car, Moon, Sparkles, Check, X, Clock } from 'lucide-react';

interface RoutineSchedule {
  id: string;
  hour: number;
  minute: number;
  title: string;
  body: string;
  icon: string;
  vibeTag: string;
}

const ROUTINE_SCHEDULES: RoutineSchedule[] = [
  {
    id: 'morning-chai',
    hour: 8,
    minute: 30,
    title: '☕ Subah ki Chai & Peaceful Vibes',
    body: 'Garam chai ke ghunt aur Arijit ke acoustic gaane... Din ki peaceful shuruwat karo!',
    icon: '☕',
    vibeTag: 'chai',
  },
  {
    id: 'lunch-chill',
    hour: 13,
    minute: 30,
    title: '🍽️ Lunch Break & Lo-Fi Chill',
    body: 'Kaam se thoda break lijiye... Relaxing beats suno aur mind fresh karo!',
    icon: '🎧',
    vibeTag: 'lofi',
  },
  {
    id: 'evening-drive',
    hour: 18,
    minute: 0,
    title: '🚗 Office Se Chhutti & Evening Drive',
    body: 'Ghar nikalne ka time ho gaya! Sidhu & AP Dhillon ke bangers ke sath traffic bhool jao!',
    icon: '🚗',
    vibeTag: 'drive',
  },
  {
    id: 'night-sukoon',
    hour: 22,
    minute: 30,
    title: '🌙 Late Night Sukoon & Sleep Beats',
    body: 'Din bhar ki thakan mitao... Halka rain sound aur soothing melodies ke sath so jao. Good Night!',
    icon: '🌧️',
    vibeTag: 'night',
  },
];

export default function SmartNotificationManager() {
  const { playSong } = usePlayer();
  const { isSongLiked } = useMusic();
  const [activeToast, setActiveToast] = useState<RoutineSchedule | null>(null);
  const lastTriggeredDateRef = useRef<Record<string, string>>({});
  const sendNativeNotification = useCallback((routine: RoutineSchedule) => {
    if (typeof window === 'undefined') return;

    // Display in-app interactive notification pill
    setActiveToast(routine);
    setTimeout(() => {
      setActiveToast((prev) => (prev?.id === routine.id ? null : prev));
    }, 9000);
  }, []);

  const handlePlayRoutine = (routine: RoutineSchedule) => {
    let target = CURATED_SONGS;
    if (routine.vibeTag === 'chai' || routine.vibeTag === 'lofi') {
      target = CURATED_SONGS.filter(
        (s) => s.mood?.includes('Chill') || s.genre === 'Lo-Fi' || s.title.toLowerCase().includes('satranga')
      );
    } else if (routine.vibeTag === 'drive') {
      target = CURATED_SONGS.filter((s) => s.genre === 'Punjabi' || s.mood?.includes('Party'));
    } else if (routine.vibeTag === 'night') {
      target = CURATED_SONGS.filter((s) => s.genre === 'Lo-Fi' || s.mood?.includes('Sad'));
    }

    if (target.length === 0) target = CURATED_SONGS;
    playSong(target[0], target);
    setActiveToast(null);
  };

  // Schedule Checker Interval (Runs every 30 seconds)
  useEffect(() => {
    const checkSchedule = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const todayStr = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

      for (const routine of ROUTINE_SCHEDULES) {
        const key = `${routine.id}-${todayStr}`;
        // Trigger if current time is within 10 minutes of schedule and not yet triggered today
        if (
          currentHour === routine.hour &&
          Math.abs(currentMinute - routine.minute) <= 10 &&
          !lastTriggeredDateRef.current[key]
        ) {
          lastTriggeredDateRef.current[key] = 'true';
          sendNativeNotification(routine);
          break;
        }
      }
    };

    checkSchedule();
    const interval = setInterval(checkSchedule, 30000);
    return () => clearInterval(interval);
  }, [sendNativeNotification]);

  return (
    <>
      {/* Real-Time Dynamic In-App Alert Pill When Chai / Office Time Hits */}
      {activeToast && (
        <div
          onClick={() => handlePlayRoutine(activeToast)}
          className="fixed top-20 right-4 sm:right-6 sm:w-96 z-50 bg-gradient-to-br from-[#1a1426]/95 via-[#161622]/95 to-[#12121a]/95 backdrop-blur-2xl border border-rose-500/40 rounded-2xl p-4 shadow-2xl cursor-pointer hover:border-rose-400 transition-all duration-300 animate-bounce-subtle group select-none"
        >
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-xl shadow-lg flex-shrink-0">
              {activeToast.icon}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400">
                  Daily Vibe Alert
                </span>
                <span className="text-[10px] text-gray-400 font-mono">Abhi bajao</span>
              </div>
              <h5 className="text-xs font-black text-white truncate mt-0.5 group-hover:text-rose-300">
                {activeToast.title}
              </h5>
              <p className="text-[11px] text-gray-300 line-clamp-2 mt-0.5 leading-snug">
                {activeToast.body}
              </p>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveToast(null);
              }}
              className="p-1 text-gray-400 hover:text-white rounded-lg transition"
            >
              <X size={14} />
            </button>
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
            <span className="text-gray-400">Tap to start instant stream</span>
            <span className="text-rose-400 font-bold group-hover:underline">Play Now ▶</span>
          </div>
        </div>
      )}
    </>
  );
}
