const https = require('https');

function fetchPlaylist(playlistId) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'www.youtube.com',
      path: '/playlist?list=' + playlistId,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    };
    https.get(options, (res) => {
      let html = '';
      res.on('data', chunk => html += chunk);
      res.on('end', () => {
        try {
          const match = html.match(/var ytInitialData = ({.*?});<\/script>/);
          if (!match) {
            return resolve({ error: 'Could not find ytInitialData' });
          }
          const data = JSON.parse(match[1]);
          
          let title = 'YouTube Playlist';
          const metaTitle = html.match(/<meta property="og:title" content="(.*?)">/);
          if (metaTitle) title = metaTitle[1];

          let cover = '';
          const metaImage = html.match(/<meta property="og:image" content="(.*?)">/);
          if (metaImage) cover = metaImage[1];

          const songs = [];
          
          // Traverse contents to find playlistVideoRenderer
          const jsonStr = JSON.stringify(data);
          const regex = /"playlistVideoRenderer":\{"videoId":"([^"]+)","thumbnail":\{"thumbnails":\[.*?"url":"([^"]+)".*?\].*?"title":\{.*?"text":"([^"]+)".*?"shortBylineText":\{"runs":\[\{"text":"([^"]+)"/g;
          
          let m;
          while ((m = regex.exec(jsonStr)) !== null && songs.length < 50) {
            songs.push({
              youtubeId: m[1],
              cover: m[2].replace(/&amp;/g, '&'),
              title: m[3],
              artist: m[4]
            });
          }

          resolve({ title, cover, count: songs.length, sample: songs.slice(0, 3) });
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

// Test with a popular Bollywood music playlist:
// e.g. Bollywood Romance / T-Series
fetchPlaylist('RDCLAK5uy_kfd5R6kQWjCg1XoK6H9v3rN4Jk-qQ8-8w')
  .then(res => console.log('Result:', JSON.stringify(res, null, 2)))
  .catch(err => console.error('Error:', err));
