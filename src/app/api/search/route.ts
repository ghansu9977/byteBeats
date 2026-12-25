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
          const sections =
            data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];

          const contents: any[] = [];
          for (const sec of sections) {
            if (sec?.itemSectionRenderer?.contents) {
              contents.push(...sec.itemSectionRenderer.contents);
            }
          }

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
            if (ytSongs.length >= 30) break;
          }
        } catch {}
      }
    }
  } catch {}

  // 3. Resilient Invidious / Piped Fallback if direct YouTube scrape yielded no items
  if (ytSongs.length === 0) {
    const fallbackEndpoints = [
      `https://inv.tux.pizza/api/v1/search?q=${encodeURIComponent(q + ' song')}&type=video`,
      `https://vid.priv.au/api/v1/search?q=${encodeURIComponent(q + ' song')}&type=video`,
    ];

    for (const endpoint of fallbackEndpoints) {
      if (ytSongs.length > 0) break;
      try {
        const pController = new AbortController();
        const pTimeout = setTimeout(() => pController.abort(), 2800);

        const pRes = await fetch(endpoint, { signal: pController.signal });
        clearTimeout(pTimeout);

        if (pRes.ok) {
          const items = await pRes.json();
          if (Array.isArray(items)) {
            for (const item of items) {
              const videoId = item.videoId;
              if (videoId && item.title) {
                const durationSec = item.lengthSeconds || 210;
                const mins = Math.floor(durationSec / 60);
                const secs = durationSec % 60;
                const durationFormatted = `${mins}:${secs.toString().padStart(2, '0')}`;

                if (
                  !localResults.some((l) => l.youtubeId === videoId) &&
                  !ytSongs.some((y) => y.youtubeId === videoId)
                ) {
                  ytSongs.push({
                    id: `yt-live-${videoId}`,
                    title: item.title.slice(0, 75),
                    artist: (item.author || 'Featured Artist').replace(/ - Topic$/, ''),
                    album: 'Streaming Live',
                    duration: durationSec,
                    durationFormatted,
                    cover: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                    youtubeId: videoId,
                    genre: 'Streaming',
                    releaseYear: 2024,
                  });
                }
              }
              if (ytSongs.length >= 30) break;
            }
          }
        }
      } catch {}
    }
  }

  // 4. Filter out copyright/embed-restricted YouTube videos via oEmbed so they are not shown
  const checkEmbeddable = async (song: any): Promise<boolean> => {
    if (!song.youtubeId) return false;
    try {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 1500);
      const r = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(song.youtubeId)}&format=json`,
        { signal: c.signal }
      );
      clearTimeout(t);
      return r.ok;
    } catch {
      return true; // Keep if network check times out
    }
  };

  const ytChecks = await Promise.all(ytSongs.slice(0, 20).map(checkEmbeddable));
  const playableYtSongs = ytSongs.slice(0, 20).filter((_, idx) => ytChecks[idx]);

  // 5. Relevance threshold: filter out unrelated provider results when query tokens do not match
  const normalizeStr = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const normalizedQuery = normalizeStr(q);
  const meaningfulTokens = normalizedQuery.split(' ').filter((t) => t.length >= 2);

  const isRelevantSong = (song: any): boolean => {
    if (meaningfulTokens.length === 0) return true;
    const haystack = normalizeStr(`${song.title || ''} ${song.artist || ''} ${song.album || ''} ${song.genre || ''}`);
    if (haystack.includes(normalizedQuery)) return true;

    const matchedCount = meaningfulTokens.filter((tok) => {
      if (haystack.includes(tok)) return true;
      // Allow prefix match for longer tokens (>= 4 chars) to support mild typos/transliteration
      if (tok.length >= 4 && haystack.includes(tok.slice(0, 4))) return true;
      return false;
    }).length;

    // Require at least 1 meaningful token match, and if query has multiple specific tokens (e.g. hyphenated/QA strings), require >= 50%
    if (meaningfulTokens.length >= 3) {
      return matchedCount >= Math.ceil(meaningfulTokens.length * 0.5);
    }
    return matchedCount >= 1;
  };

  const relevantYtSongs = playableYtSongs.filter(isRelevantSong);

  // Combine local matches + verified relevant playable YouTube results
  const combined = [...localResults, ...relevantYtSongs];
  return NextResponse.json({
    results: combined,
    matchQuality: combined.length > 0 ? 'exact' : 'none',
  });
}
