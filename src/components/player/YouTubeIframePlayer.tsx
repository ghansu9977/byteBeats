'use client';

import React from 'react';

export default function YouTubeIframePlayer() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: '-9999px',
        left: '-9999px',
        width: '320px',
        height: '240px',
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: -999,
      }}
      tabIndex={-1}
    >
      {/* Background Audio Engine - Offscreen Compliant Player */}
      <div id="bytebeats-yt-iframe" style={{ width: '320px', height: '240px' }} />
    </div>
  );
}
