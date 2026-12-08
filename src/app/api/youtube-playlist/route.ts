import { NextResponse } from 'next/server';
import { Song } from '@/types/music';

function extractPlaylistId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    if (trimmed.includes('list=')) {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      return url.searchParams.get('list');
    }
  } catch {}
  if (/^[A-Za-z0-9_-]{10,}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get('list') || '';
  const listId = extractPlaylistId(raw);

  if (!listId) {
    return NextResponse.json({ error: 'Invalid YouTube playlist URL or ID.' }, { status: 400 });
  }

  let playlistTitle = 'YouTube Playlist';
  const songs: Song[] = [];
  const seenIds = new Set<string>();

  try {
    const ytUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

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
      let jsonStr: string | null = null;
      const marker = 'ytInitialData = ';
      const start = html.indexOf(marker);
      if (start !== -1) {
        const afterMarker = html.slice(start + marker.length);
        const end = afterMarker.indexOf(';</script>');
        if (end !== -1) {
          jsonStr = afterMarker.slice(0, end);
        }
      }

      if (jsonStr) {
        const data = JSON.parse(jsonStr);
        const metaTitle = data?.metadata?.playlistMetadataRenderer?.title;
        if (metaTitle) playlistTitle = metaTitle;

        const contents =
          data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer
            ?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents || [];

        for (const item of contents) {
          const video = item?.playlistVideoRenderer;
          const videoId = video?.videoId;
          const title = video?.title?.runs?.[0]?.text;
          if (!videoId || !title || seenIds.has(videoId)) continue;
          seenIds.add(videoId);

          const artist = video?.shortBylineText?.runs?.[0]?.text || 'YouTube Music';
          const durationText = video?.lengthText?.simpleText || '3:30';
          const parts = durationText.split(':').map(Number);
          let durationSec = 210;
          if (parts.length === 2) durationSec = parts[0] * 60 + parts[1];
          else if (parts.length === 3) durationSec = parts[0] * 3600 + parts[1] * 60 + parts[2];

          const thumbnail =
            video?.thumbnail?.thumbnails?.[video.thumbnail.thumbnails.length - 1]?.url ||
            `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

          songs.push({
            id: `yt-pl-${videoId}`,
            title: title.slice(0, 75),
            artist: artist.replace(/ - Topic$/, '').replace(/VEVO$/, ''),
            album: playlistTitle,
            duration: durationSec,
            durationFormatted: durationText,
            cover: thumbnail,
            youtubeId: videoId,
            genre: 'YouTube Playlist',
            releaseYear: 2024,
          });

          if (songs.length >= 30) break;
        }
      }
    }
  } catch {}

  // Filter out copyright/embed-restricted videos via oEmbed
  const checkEmbeddable = async (song: Song): Promise<boolean> => {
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

  const checks = await Promise.all(songs.map(checkEmbeddable));
  const playableSongs = songs.filter((_, idx) => checks[idx]);

  return NextResponse.json({
    listId,
    title: playlistTitle,
    songs: playableSongs,
  });
}
