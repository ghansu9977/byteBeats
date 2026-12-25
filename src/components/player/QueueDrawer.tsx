'use client';

import React from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { X, Trash2, Music2, Play } from 'lucide-react';

export default function QueueDrawer() {
  const {
    queue,
    queueIndex,
    isQueueDrawerOpen,
    setQueueDrawerOpen,
    playSong,
    removeFromQueue,
    clearQueue,
    isPlaying,
  } = usePlayer();

  if (!isQueueDrawerOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-80 md:w-96 bg-[#16161d] border-l border-white/10 z-50 flex flex-col shadow-2xl pb-36 lg:pb-24">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Music2 size={18} className="text-rose-500" />
          <h3 className="font-semibold text-white">Playback Queue ({queue.length})</h3>
        </div>
        <div className="flex items-center gap-1">
          {queue.length > 1 && (
            <button
              onClick={clearQueue}
              aria-label="Clear playback queue"
              className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition text-xs flex items-center gap-1"
              title="Clear queue"
            >
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
          )}
          <button
            onClick={() => setQueueDrawerOpen(false)}
            aria-label="Close playback queue"
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Queue items */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1.5">
        {queue.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 p-6">
            <Music2 size={36} className="mb-2 opacity-40" />
            <p className="text-sm">Queue is empty</p>
          </div>
        ) : (
          queue.map((song, idx) => {
            const isCurrent = idx === queueIndex;
            return (
              <div
                key={`${song.id}-${idx}`}
                className={`group flex items-center gap-3 p-2 rounded-xl transition ${
                  isCurrent
                    ? 'bg-rose-500/10 border border-rose-500/30'
                    : 'hover:bg-white/5 border border-transparent'
                }`}
              >
                <div
                  onClick={() => playSong(song, undefined, true)}
                  className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={song.cover} alt={song.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Play size={14} fill="white" className="text-white ml-0.5" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => playSong(song, undefined, true)}>
                  <p className={`text-xs font-semibold truncate ${isCurrent ? 'text-rose-400' : 'text-white'}`}>
                    {song.title}
                  </p>
                  <p className="text-[11px] text-gray-400 truncate">{song.artist}</p>
                </div>

                {isCurrent && isPlaying && (
                  <div className="flex items-center gap-0.5 px-1.5">
                    <span className="w-1 bg-rose-500 rounded-full animate-eq-1" />
                    <span className="w-1 bg-rose-500 rounded-full animate-eq-2" />
                    <span className="w-1 bg-rose-500 rounded-full animate-eq-3" />
                  </div>
                )}

                <button
                  onClick={() => removeFromQueue(idx)}
                  aria-label={`Remove ${song.title} from queue`}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-gray-400 hover:text-red-400 transition"
                  title="Remove from queue"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
