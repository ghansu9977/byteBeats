import { NextResponse } from 'next/server';
import { CURATED_SONGS } from '@/data/mockData';
import { Song } from '@/types/music';

// Cache for 12 hours server-side to keep performance snappy while ensuring daily fresh tracks
export const revalidate = 43200;

export async function GET() {
  const songs: Song[] = [];
  const seenIds = new Set<string>();

  try {
    // Search queries designed to fetch India's current daily chart-toppers & viral releases
    const queries = [
      'Top 50 Hindi Trending Songs 2024 official music video',
      'Viral Hindi Punjabi trending song',
      'Latest Bollywood songs hits',
    ];

    for (const q of queries) {
      if (songs.length >= 25) break;

      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(ytUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const html = await res.text();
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

        if (jsonStr) {
          try {
            const data = JSON.parse(jsonStr);
            const contents =
              data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]
                ?.itemSectionRenderer?.contents || [];

            for (const item of contents) {
              if (songs.length >= 25) break;

              const video = item.videoRenderer;
              if (video && video.videoId && video.title?.runs?.[0]?.text) {
                const vid = video.videoId;
                if (seenIds.has(vid)) continue;
                seenIds.add(vid);

                const rawTitle = video.title.runs[0].text;
                // Filter out irrelevant long playlists or 1 hour non-stop mixes (>12 mins)
                const durationText = video.lengthText?.simpleText || '3:30';
                const parts = durationText.split(':').map(Number);
                let durationSec = 210;
                if (parts.length === 2) {
                  durationSec = parts[0] * 60 + parts[1];
                } else if (parts.length === 3) {
                  durationSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
                }

                // Keep individual songs between 1.5 mins and 9 mins
                if (durationSec < 90 || durationSec > 540) continue;

                // Clean video title to look sleek and professional
                let cleanTitle = rawTitle
                  .replace(/\(.*?\)/g, '')
                  .replace(/\[.*?\]/g, '')
                  .replace(/(official video|lyric video|lyrics|audio|video|4k|hd|remix|full song|teaser|trailer|song)/gi, '')
                  .replace(/[-|•:]/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim();

                if (!cleanTitle || cleanTitle.length < 2) cleanTitle = rawTitle;

                const rawArtist = video.ownerText?.runs?.[0]?.text || 'Trending Artist';
                const cleanArtist = rawArtist.replace(/ - Topic|VEVO|Official/gi, '').trim();

                const thumbnail =
                  video.thumbnail?.thumbnails?.[video.thumbnail.thumbnails.length - 1]?.url ||
                  `https://img.youtube.com/vi/${vid}/hqdefault.jpg`;

                songs.push({
                  id: `trending-daily-${vid}`,
                  title: cleanTitle,
                  artist: cleanArtist,
                  album: 'Daily Top 25 Trending',
                  duration: durationSec,
                  durationFormatted: durationText,
                  cover: thumbnail,
                  youtubeId: vid,
                  genre: 'Trending',
                  releaseYear: 2024,
                  mood: ['Trending', 'Hot', 'Daily Top 25'],
                });
              }
            }
          } catch (e) {
            console.warn('Error parsing YouTube trending data:', e);
          }
        }
      }
    }
  } catch (error) {
    console.warn('Failed to fetch daily trending songs:', error);
  }

  // Fallback to top curated trending songs if network is unavailable or blocked
  if (songs.length < 25) {
    for (const curated of CURATED_SONGS) {
      if (!seenIds.has(curated.youtubeId)) {
        seenIds.add(curated.youtubeId);
        songs.push(curated);
        if (songs.length >= 25) break;
      }
    }
  }

  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    total: songs.length,
    results: songs.slice(0, 25),
  });
}
