'use client';

import React from 'react';

export default function YouTubeIframePlayer() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        bottom: '-10px',
        right: '-10px',
        width: '1px',
        height: '1px',
        opacity: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: -999,
      }}
      tabIndex={-1}
    >
      {/* Background Audio Engine - 100% Invisible, Pure Audio Streaming */}
      <div id="bytebeats-yt-iframe" style={{ width: '1px', height: '1px' }} />
    </div>
  );
}
