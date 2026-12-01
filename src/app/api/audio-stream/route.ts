import { NextRequest, NextResponse } from 'next/server';

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.tokhmi.xyz',
  'https://pipedapi.moomoo.me',
];

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ url: null }, { status: 400 });
  }

  for (const base of PIPED_INSTANCES) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);

      const res = await fetch(`${base}/streams/${encodeURIComponent(id)}`, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' },
      });
      clearTimeout(timeout);

      if (!res.ok) continue;
      const data = await res.json();
      const audioStreams = Array.isArray(data?.audioStreams) ? data.audioStreams : [];

      // Prefer m4a/mp4a or highest bitrate audio-only stream
      const best =
        audioStreams.find((s: any) => s?.mimeType?.includes('audio/mp4') && s?.url) ||
        audioStreams.find((s: any) => s?.url);

      if (best?.url) {
        return NextResponse.json({ url: best.url });
      }
    } catch {
      // Try next instance
    }
  }

  return NextResponse.json({ url: null });
}
