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
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [bannerVisible, setBannerVisible] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<RoutineSchedule | null>(null);
  const lastTriggeredDateRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    setPermission(Notification.permission);

    // If permission is default and user hasn't explicitly dismissed the banner before
    const dismissed = localStorage.getItem('bytebeats_notif_dismissed');
    if (Notification.permission === 'default' && !dismissed) {
      const timer = setTimeout(() => {
        setBannerVisible(true);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    try {
      const res = await Notification.requestPermission();
      setPermission(res);
      setBannerVisible(false);

      if (res === 'granted') {
        // Send a celebratory welcome notification
        sendNativeNotification({
          id: 'welcome',
          hour: 0,
          minute: 0,
          title: '✨ Smart Music Alerts On!',
          body: 'Subah ki chai aur shaam ki chhutti par aapko perfect gaane milenge!',
          icon: '🎵',
          vibeTag: 'chai',
        });
      }
    } catch (e) {
      console.warn('Could not request notification permission', e);
    }
  };

  const dismissBanner = () => {
    setBannerVisible(false);
    localStorage.setItem('bytebeats_notif_dismissed', 'true');
  };

  const sendNativeNotification = useCallback((routine: RoutineSchedule) => {
    if (typeof window === 'undefined') return;

    // Show native system notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification(routine.title, {
          body: routine.body,
          icon: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=192&h=192&fit=crop&q=80',
          badge: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=96&h=96&fit=crop&q=80',
          tag: routine.id,
        });

        notif.onclick = () => {
          window.focus();
          handlePlayRoutine(routine);
          notif.close();
        };
      } catch (err) {
        console.warn('Error displaying system notification:', err);
      }
    }

    // Also display in-app interactive notification pill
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
      {/* 1. In-App Floating Notification Banner (Opt-In Permission) */}
      {bannerVisible && permission === 'default' && (
        <div className="fixed bottom-24 sm:bottom-28 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-50 bg-[#14141e]/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl animate-fade-in text-white select-none">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center flex-shrink-0 text-white shadow-lg shadow-amber-500/20">
              <Coffee size={20} />
            </div>
            <div className="flex-1 min-w-0 pr-4">
              <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>Chai & Office Music Alerts</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </h4>
              <p className="text-[11px] text-gray-300 mt-0.5 leading-snug">
                Subah ki chai aur shaam ko office se nikalte waqt perfect gaano ka notification chahiye?
              </p>
            </div>
            <button
              onClick={dismissBanner}
              className="p-1 text-gray-400 hover:text-white rounded-lg transition"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-white/5">
            <button
              onClick={dismissBanner}
              className="px-3 py-1.5 text-xs text-gray-400 hover:text-white transition"
            >
              Baad Mein
            </button>
            <button
              onClick={requestNotificationPermission}
              className="px-4 py-1.5 bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white text-xs font-bold rounded-xl shadow-md transition active:scale-95 flex items-center gap-1.5"
            >
              <Bell size={13} />
              <span>Haan, On Karo</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Real-Time Dynamic In-App Alert Pill When Chai / Office Time Hits */}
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
