const fs = require('fs');

const path = 'src/data/mockData.ts';
let content = fs.readFileSync(path, 'utf8');

// Find start and end of CURATED_SONGS
const startMarker = 'export const CURATED_SONGS: Song[] = [';
const endMarker = 'export const ALL_ARTISTS: Artist[] = [';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error('Markers not found!');
  process.exit(1);
}

const before = content.slice(0, startIndex + startMarker.length);
const curatedBlock = content.slice(startIndex + startMarker.length, endIndex);
const after = content.slice(endIndex);

// Parse objects in curatedBlock
// Match each object: {\s*id:\s*'song-...'[\s\S]*?},
const songRegex = /\{\s*id:\s*'([^']+)'[\s\S]*?\n\s*\},/g;
const matches = [...curatedBlock.matchAll(songRegex)];
console.log('Total song objects parsed in CURATED_SONGS:', matches.length);

const seenIds = new Set();
const uniqueSongs = [];
let dupeCount = 0;

for (const match of matches) {
  const songId = match[1];
  if (!seenIds.has(songId)) {
    seenIds.add(songId);
    uniqueSongs.push(match[0]);
  } else {
    dupeCount++;
    console.log('Removing duplicate:', songId);
  }
}

console.log('Unique songs to keep:', uniqueSongs.length, '| Duplicates removed:', dupeCount);

const newCuratedContent = '\n' + uniqueSongs.join('\n') + '\n];\n\n';
const newFullContent = before + newCuratedContent + after;

fs.writeFileSync(path, newFullContent, 'utf8');
console.log('Successfully wrote deduplicated mockData.ts');
