import { NextResponse } from 'next/server';
import { CURATED_SONGS } from '@/data/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  if (!q || q.trim() === '') {
    return NextResponse.json({ results: [] });
  }

  const query = q.toLowerCase().trim();

  // 1. Search local curated catalog
  const localResults = CURATED_SONGS.filter(
    (song) =>
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query) ||
      song.album.toLowerCase().includes(query) ||
      song.genre.toLowerCase().includes(query)
  );

  try {
    // 2. Fetch live YouTube search results
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' song')}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(ytUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const html = await res.text();
      // Extract ytInitialData json
      const match = html.match(/var ytInitialData\s*=\s*({.+?});<\/script>/);
      if (match && match[1]) {
        const data = JSON.parse(match[1]);
        const contents =
          data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]
            ?.itemSectionRenderer?.contents || [];

        const ytSongs: any[] = [];
        for (const item of contents) {
          const video = item.videoRenderer;
          if (video && video.videoId && video.title?.runs?.[0]?.text) {
            const title = video.title.runs[0].text;
            const artist = video.ownerText?.runs?.[0]?.text || 'YouTube Artist';
            const durationText = video.lengthText?.simpleText || '3:30';
            const thumbnail =
              video.thumbnail?.thumbnails?.[video.thumbnail.thumbnails.length - 1]?.url ||
              `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`;

            // Convert durationText to seconds
            const parts = durationText.split(':').map(Number);
            let durationSec = 210;
            if (parts.length === 2) {
              durationSec = parts[0] * 60 + parts[1];
            } else if (parts.length === 3) {
              durationSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
            }

            // Exclude already existing in localResults
            if (!localResults.some((l) => l.youtubeId === video.videoId)) {
              ytSongs.push({
                id: `yt-live-${video.videoId}`,
                title: title.slice(0, 70),
                artist: artist.replace(/ - Topic$/, ''),
                album: 'YouTube Music',
                duration: durationSec,
                durationFormatted: durationText,
                cover: thumbnail,
                youtubeId: video.videoId,
                genre: 'Streaming',
                releaseYear: 2024,
              });
            }
          }
          if (ytSongs.length >= 10) break;
        }

        return NextResponse.json({
          results: [...localResults, ...ytSongs],
        });
      }
    }
  } catch (error) {
    // If live fetch times out or is blocked by network, fallback safely to localResults
  }

  return NextResponse.json({ results: localResults });
}
