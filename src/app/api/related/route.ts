import { NextResponse } from 'next/server';
import { CURATED_SONGS } from '@/data/mockData';
import { Song } from '@/types/music';

const PUBLISHER_KEYWORDS = [
  'dance',
  'classes',
  'studio',
  'records',
  'music',
  'series',
  'films',
  'official',
  'edits',
  'creations',
  'media',
  'company',
  'channel',
  'entertainment',
  'production',
  'tunes',
  'cassettes',
  'beats',
  'mp3',
  'vibe',
  'vibes',
  'hall',
  'topic',
  'status',
  'lyrics',
  'club',
];

// Helper to clean search strings
function cleanQueryTerm(str: string): string {
  return str
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/(official video|lyric video|lyrics|audio|video|4k|hd|remix|full song|instagram trending|trending song|shorts|viral)/gi, '')
    .replace(/[-|•:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  const title = searchParams.get('title') || '';
  const artist = searchParams.get('artist') || '';
  const genre = searchParams.get('genre') || '';

  const cleanArtist = cleanQueryTerm(artist);
  const cleanTitle = cleanQueryTerm(title);

  // Extract core title and significant title words for strict duplicate detection
  const coreTitle = cleanTitle.split(/\s+/).slice(0, 3).join(' ').trim();
  const titleStopWords = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  // Determine if artist is a channel/publisher or real singer
  const isPublisher = PUBLISHER_KEYWORDS.some((kw) =>
    cleanArtist.toLowerCase().includes(kw)
  );

  let searchArtist = cleanArtist;
  if (isPublisher || !cleanArtist) {
    // Try to extract potential real artist from original title segments
    const parts = title.split(/[-|•:]/).map((p) => p.trim());
    for (const part of parts.slice(1)) {
      const isPub = PUBLISHER_KEYWORDS.some((kw) => part.toLowerCase().includes(kw));
      const cleanPart = cleanQueryTerm(part);
      if (
        !isPub &&
        cleanPart.length > 2 &&
        cleanPart.length < 25 &&
        !cleanPart.toLowerCase().includes('song') &&
        !cleanPart.toLowerCase().includes('trending')
      ) {
        searchArtist = cleanPart;
        break;
      }
    }
  }

  // Build targeted search queries to get genuine RELATED songs
  const queries: string[] = [];
  if (searchArtist && !PUBLISHER_KEYWORDS.some((kw) => searchArtist.toLowerCase().includes(kw))) {
    queries.push(`${searchArtist} songs`);
  }
  if (coreTitle) {
    queries.push(`${coreTitle} similar songs mix`);
    queries.push(`${coreTitle} radio mix`);
  }
  queries.push('trending viral songs 2024');

  const distinctSongs: Song[] = [];
  const seenVideoIds = new Set<string>();
  if (id) seenVideoIds.add(id);

  for (const q of queries) {
    if (distinctSongs.length >= 15) break;

    try {
      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const res = await fetch(ytUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const html = await res.text();
        const match = html.match(/var ytInitialData\s*=\s*({.+?});<\/script>/);

        if (match && match[1]) {
          const data = JSON.parse(match[1]);
          const contents =
            data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]
              ?.itemSectionRenderer?.contents || [];

          for (const item of contents) {
            const video = item.videoRenderer;
            if (!video || !video.videoId || !video.title?.runs?.[0]?.text) continue;

            const videoId = video.videoId;
            if (seenVideoIds.has(videoId)) continue;

            const rawVideoTitle = video.title.runs[0].text;
            const normVideoTitle = rawVideoTitle.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');

            // STRICT DEDUPLICATION:
            // Discard videos that have the same song title as the currently playing song!
            // If the playing song is "Chalre Chalre Waal", any video containing "chalre" or "chalray" is discarded!
            const isSameSong = titleStopWords.length > 0 && titleStopWords.slice(0, 2).every((w) =>
              normVideoTitle.includes(w)
            );

            if (isSameSong) {
              continue; // Skip duplicate versions of the current song!
            }

            // Exclude non-music spam/comedy/tiktok/prank/satisfying/gaming/toy videos
            if (
              /\b(try not to laugh|funniest|tiktoks?|satisfying|prank|comedy|roast|reaction|gaming|minecraft|roblox|fortnite|unboxing|diy|slime|math|bottle|toys?)\b/i.test(
                rawVideoTitle
              )
            ) {
              continue;
            }

            const videoArtist =
              video.ownerText?.runs?.[0]?.text || searchArtist || 'Recommended Artist';
            const durationText = video.lengthText?.simpleText || '3:30';
            const thumbnail =
              video.thumbnail?.thumbnails?.[video.thumbnail.thumbnails.length - 1]?.url ||
              `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

            const parts = durationText.split(':').map(Number);
            let durationSec = 210;
            if (parts.length === 2) {
              durationSec = parts[0] * 60 + parts[1];
            } else if (parts.length === 3) {
              durationSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
            }

            seenVideoIds.add(videoId);
            distinctSongs.push({
              id: `yt-rel-${videoId}`,
              title: rawVideoTitle.slice(0, 65),
              artist: videoArtist.replace(/ - Topic$/, ''),
              album: 'Recommended Stream',
              duration: durationSec,
              durationFormatted: durationText,
              cover: thumbnail,
              youtubeId: videoId,
              genre: genre || 'Recommended',
              releaseYear: 2024,
            });

            if (distinctSongs.length >= 15) break;
          }
        }
      }
    } catch (e) {
      // Continue to next query if one times out
    }
  }

  // If fewer than 8 distinct live songs found, supplement smartly from matching curated catalog
  if (distinctSongs.length < 12) {
    const primaryArtistLower = searchArtist.toLowerCase();
    const curatedMatches = CURATED_SONGS.filter(
      (s) =>
        s.youtubeId !== id &&
        !seenVideoIds.has(s.youtubeId) &&
        !titleStopWords.some((w) => s.title.toLowerCase().includes(w)) &&
        (s.artist.toLowerCase().includes(primaryArtistLower) ||
          (genre && s.genre.toLowerCase() === genre.toLowerCase()) ||
          s.mood?.includes('Chill') ||
          s.mood?.includes('Romantic'))
    );

    for (const song of curatedMatches) {
      if (distinctSongs.length >= 15) break;
      seenVideoIds.add(song.youtubeId);
      distinctSongs.push(song);
    }
  }

  const checkEmbeddable = async (song: Song): Promise<boolean> => {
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
      return true;
    }
  };

  const checks = await Promise.all(distinctSongs.map(checkEmbeddable));
  const playableSongs = distinctSongs.filter((_, idx) => checks[idx]);

  return NextResponse.json({ results: playableSongs });
}
