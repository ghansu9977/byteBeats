'use client';

import React from 'react';
import { RADIO_STATIONS } from '@/data/mockData';
import { usePlayer } from '@/context/PlayerContext';
import { Radio, Play, Sparkles, Waves } from 'lucide-react';

export default function RadioView() {
  const { playSong } = usePlayer();

  const handleStartStation = (station: any) => {
    if (station.songs.length > 0) {
      playSong(station.songs[0], station.songs);
    }
  };

  const topPillStations = [
    { name: 'Hits Radio', color: 'from-rose-600 to-pink-600', station: RADIO_STATIONS[0] },
    { name: 'Love Radio', color: 'from-pink-600 to-rose-700', station: RADIO_STATIONS[2] },
    { name: 'Indie Radio', color: 'from-purple-600 to-indigo-700', station: RADIO_STATIONS[3] },
    { name: 'Chill Radio', color: 'from-teal-600 to-emerald-700', station: RADIO_STATIONS[3] },
  ];

  return (
    <div className="p-6 md:p-8 space-y-8 pb-56">
      {/* 08 Radio Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-semibold mb-2">
          <Waves size={14} className="animate-pulse" />
          <span>Live Music Streams</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Radio Stations</h2>
        <p className="text-xs text-gray-400 mt-1">Sit back, relax and enjoy non-stop automated music</p>
      </div>

      {/* Top 4 Radio Mood Pills (Matching 08 Radio screenshot) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {topPillStations.map((item, idx) => (
          <div
            key={idx}
            role="button"
            tabIndex={0}
            onClick={() => handleStartStation(item.station)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleStartStation(item.station);
              }
            }}
            className={`group relative p-5 rounded-2xl bg-gradient-to-br ${item.color} cursor-pointer shadow-lg hover:shadow-2xl transition duration-300 hover:scale-[1.02] flex items-center justify-between overflow-hidden focus:outline-none focus:ring-2 focus:ring-white`}
          >
            <div className="relative z-10">
              <h4 className="text-sm font-bold text-white tracking-tight">{item.name}</h4>
              <p className="text-[10px] text-white/80 font-medium mt-0.5">Endless Stream</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-white/20 group-hover:bg-white text-white group-hover:text-black flex items-center justify-center transition-all shadow-md">
              <Play size={15} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        ))}
      </div>

      {/* Popular Radio Stations Cards (Matching 08 Radio screenshot) */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Popular Radio Stations</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {RADIO_STATIONS.map((station) => (
            <div
              key={station.id}
              role="button"
              tabIndex={0}
              onClick={() => handleStartStation(station)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleStartStation(station);
                }
              }}
              className="group bg-[#16161d] hover:bg-[#1e1e27] border border-white/5 hover:border-white/10 p-4 rounded-2xl cursor-pointer transition shadow-md flex flex-col focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-[#242430]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={station.cover}
                  alt={station.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <div className="w-11 h-11 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
                    <Play size={18} fill="currentColor" className="ml-0.5" />
                  </div>
                </div>

                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-[9px] font-bold text-rose-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  LIVE
                </div>
              </div>

              <h4 className="text-xs font-semibold text-white truncate group-hover:text-rose-400 transition">
                {station.name}
              </h4>
              <p className="text-[11px] text-gray-400 truncate mt-0.5">{station.tagline}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
