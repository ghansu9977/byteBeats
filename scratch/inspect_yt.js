const https = require('https');
const fs = require('fs');

const options = {
  hostname: 'www.youtube.com',
  path: '/playlist?list=PLrAl6P-F4sX8jUjLY2_Jp2V_K7d_T9nB9', // or another playlist
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9'
  }
};

https.get(options, (res) => {
  let html = '';
  res.on('data', c => html += c);
  res.on('end', () => {
    fs.writeFileSync('scratch/yt_sample.html', html.substring(0, 500000));
    console.log('Saved 500kb html');
    const ytMatch = html.match(/var ytInitialData = ({.*?});<\/script>/);
    if (ytMatch) {
      console.log('Found ytInitialData! Length:', ytMatch[1].length);
      fs.writeFileSync('scratch/yt_data.json', ytMatch[1]);
      try {
        const d = JSON.parse(ytMatch[1]);
        console.log('Top keys:', Object.keys(d));
        if (d.metadata) {
          console.log('Metadata:', JSON.stringify(d.metadata));
        }
        if (d.header) {
          console.log('Header:', JSON.stringify(d.header).slice(0, 300));
        }
        if (d.contents) {
          console.log('Contents keys:', Object.keys(d.contents));
        }
      } catch (e) {
        console.error('Parse error', e);
      }
    }
  });
}).on('error', console.error);
