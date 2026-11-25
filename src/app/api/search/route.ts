import { NextResponse } from 'next/server';
import { CURATED_SONGS } from '@/data/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  if (!q || q.trim() === '') {
    return NextResponse.json({ results: [] });
  }

  const query = q.toLowerCase().trim();
  const queryTokens = query.split(/\s+/).filter((t) => t.length > 0);

  // 1. Smart Tokenized Fuzzy Search in local curated catalog
  const localResults = CURATED_SONGS.filter((song) => {
    const target = `${song.title} ${song.artist} ${song.album} ${song.genre} ${(song.mood || []).join(' ')} ${song.lyrics || ''}`.toLowerCase();
    // Direct substring or all tokens present
    if (target.includes(query)) return true;
    return queryTokens.every((token) => target.includes(token));
  });

  const ytSongs: any[] = [];

  // 2. Fetch live YouTube results via web scraping with robust extraction
  try {
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' song')}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(ytUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const html = await res.text();

      // Find ytInitialData JSON
      let jsonStr: string | null = null;
      const patterns = [
        /(?:var\s+ytInitialData|window\["ytInitialData"\]|ytInitialData)\s*=\s*({[\s\S]+?});\s*<\/script>/,
        /ytInitialData\s*=\s*({[\s\S]+?});/,
      ];

      for (const p of patterns) {
        const m = html.match(p);
        if (m && m[1]) {
          try {
            JSON.parse(m[1]);
            jsonStr = m[1];
            break;
          } catch {}
        }
      }

      // If regex failed, slice between "ytInitialData = " and ";</script>"
      if (!jsonStr) {
        const marker = 'ytInitialData = ';
        const start = html.indexOf(marker);
        if (start !== -1) {
          const afterMarker = html.slice(start + marker.length);
          const end = afterMarker.indexOf(';</script>');
          if (end !== -1) {
            jsonStr = afterMarker.slice(0, end);
          }
        }
      }

      if (jsonStr) {
        try {
          const data = JSON.parse(jsonStr);
          const contents =
            data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]
              ?.itemSectionRenderer?.contents || [];

          for (const item of contents) {
            const video = item.videoRenderer;
            if (video && video.videoId && video.title?.runs?.[0]?.text) {
              const title = video.title.runs[0].text;
              const artist = video.ownerText?.runs?.[0]?.text || 'YouTube Music';
              const durationText = video.lengthText?.simpleText || '3:30';
              const thumbnail =
                video.thumbnail?.thumbnails?.[video.thumbnail.thumbnails.length - 1]?.url ||
                `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`;

              const parts = durationText.split(':').map(Number);
              let durationSec = 210;
              if (parts.length === 2) {
                durationSec = parts[0] * 60 + parts[1];
              } else if (parts.length === 3) {
                durationSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
              }

              if (
                !localResults.some((l) => l.youtubeId === video.videoId) &&
                !ytSongs.some((y) => y.youtubeId === video.videoId)
              ) {
                ytSongs.push({
                  id: `yt-live-${video.videoId}`,
                  title: title.slice(0, 75),
                  artist: artist.replace(/ - Topic$/, '').replace(/VEVO$/, ''),
                  album: 'Live Streaming',
                  duration: durationSec,
                  durationFormatted: durationText,
                  cover: thumbnail,
                  youtubeId: video.videoId,
                  genre: 'Live Streaming',
                  releaseYear: 2024,
                });
              }
            }
            if (ytSongs.length >= 12) break;
          }
        } catch {}
      }
    }
  } catch {}

  // 3. Piped Public API Fallback if YouTube web scrape yielded no items
  if (ytSongs.length === 0) {
    try {
      const pipedUrl = `https://pipedapi.kavin.rocks/search?q=${encodeURIComponent(q + ' song')}&filter=videos`;
      const pController = new AbortController();
      const pTimeout = setTimeout(() => pController.abort(), 2500);

      const pRes = await fetch(pipedUrl, { signal: pController.signal });
      clearTimeout(pTimeout);

      if (pRes.ok) {
        const pData = await pRes.json();
        const items = pData?.items || [];
        for (const item of items) {
          const videoId = item.url ? item.url.replace('/watch?v=', '') : null;
          if (videoId && item.title) {
            const durationSec = item.duration || 210;
            const mins = Math.floor(durationSec / 60);
            const secs = durationSec % 60;
            const durationFormatted = `${mins}:${secs.toString().padStart(2, '0')}`;

            if (
              !localResults.some((l) => l.youtubeId === videoId) &&
              !ytSongs.some((y) => y.youtubeId === videoId)
            ) {
              ytSongs.push({
                id: `yt-piped-${videoId}`,
                title: item.title,
                artist: item.uploaderName || 'Trending Artist',
                album: 'YouTube Stream',
                duration: durationSec,
                durationFormatted,
                cover: item.thumbnail || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                youtubeId: videoId,
                genre: 'Streaming',
                releaseYear: 2024,
              });
            }
          }
          if (ytSongs.length >= 10) break;
        }
      }
    } catch {}
  }

  // Combine local matches + live YouTube results
  const combined = [...localResults, ...ytSongs];
  return NextResponse.json({ results: combined });
}
