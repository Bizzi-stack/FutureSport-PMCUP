const fs = require('fs');
const path = require('path');
const https = require('https');

const scrapedPath = path.join(__dirname, '../data/pmcScrapedData.json');
const dataLoaderPath = path.join(__dirname, '../utils/pmcDataLoader.js');
const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

// --- 1. Update pmcDataLoader.js ---
let dlContent = fs.readFileSync(dataLoaderPath, 'utf8');

// Replace FALLBACK_CLUB_ROSTERS with updated rosters for 8 and 21
const atlasRosterCode = `    8: [
        { name: 'Terrel Murphy', number: 13, position: 'Goalkeeper' },
        { name: 'Ajanie Payne', number: 5, position: 'Defender' },
        { name: 'Kimari Clarke', number: 29, position: 'Defender' },
        { name: 'Remario Steele', number: 4, position: 'Defender' },
        { name: 'Demarko Bynoe', number: 2, position: 'Defender' },
        { name: 'Shaka Bishop', number: 19, position: 'Midfielder' },
        { name: 'Thiago Harding', number: 17, position: 'Midfielder' },
        { name: 'Jevere Sampson-Brathwaite', number: 16, position: 'Midfielder' },
        { name: 'Rojae Collins', number: 7, position: 'Forward' },
        { name: 'Shane Alleyne', number: 14, position: 'Forward' },
        { name: 'Tyrell Walrond', number: 11, position: 'Forward' },
        { name: 'Kadeem Brewster', number: 10, position: 'Midfielder' },
        { name: 'Joshua Bayne', number: 18, position: 'Midfielder' },
        { name: 'Remy Samuel', number: 20, position: 'Midfielder' },
        { name: 'Shakeri Blades', number: 28, position: 'Midfielder' },
        { name: 'Bradley Alleyne', number: 8, position: 'Midfielder' },
        { name: 'Shamal Crick', number: 6, position: 'Forward' },
        { name: 'Zachari Inniss', number: 1, position: 'Goalkeeper' },
        { name: 'Tigue Blades', number: 3, position: 'Defender' },
        { name: 'Tyrell Bancroft', number: null, position: 'Forward' },
        { name: 'Kyle Goodman', number: null, position: 'Defender' }
    ],
    21: [
        { name: 'Kishmar Primus', number: 1, position: 'Goalkeeper' },
        { name: 'Ricardio Morris', number: 2, position: 'Defender' },
        { name: 'Hadan Holligan', number: 4, position: 'Midfielder' },
        { name: 'Jaheim Neblett', number: 5, position: 'Defender' },
        { name: 'Akeem Hill', number: 6, position: 'Defender' },
        { name: 'Ackeel Applewhaite', number: 7, position: 'Midfielder' },
        { name: 'Armando Lashley', number: 9, position: 'Forward' },
        { name: 'Mario Williams', number: 19, position: 'Defender' },
        { name: 'Darius Boyce', number: 22, position: 'Midfielder' },
        { name: 'Rashad Jules', number: 23, position: 'Forward' },
        { name: 'Ranaldo Trim', number: 27, position: 'Midfielder' },
        { name: 'Kemar Headley', number: 11, position: 'Forward' },
        { name: 'Lemar Catlyn', number: 12, position: 'Defender' },
        { name: 'Rashad Smith', number: 18, position: 'Midfielder' },
        { name: 'Nicoli Brathwaite', number: 26, position: 'Defender' },
        { name: 'Shaquon Phillips', number: 30, position: 'Forward' },
        { name: 'Ray Francis', number: 32, position: 'Midfielder' },
        { name: 'Romario Small', number: 33, position: 'Forward' },
        { name: 'Romario Harewood', number: 8, position: 'Midfielder' },
        { name: 'Issac Phillips', number: 14, position: 'Midfielder' },
        { name: 'Rommell Bynoe', number: 25, position: 'Midfielder' }
    ],`;

// Replace 8: [ ... ] in FALLBACK_CLUB_ROSTERS
dlContent = dlContent.replace(/8:\s*\[[\s\S]*?\](?=,\s*9:)/, atlasRosterCode);

// Ensure position is propagated in FALLBACK_CLUB_ROSTERS map
dlContent = dlContent.replace(
  /number:\s*isObj\s*\?\s*entry\.number\s*:\s*idx\s*\+\s*1/g,
  `number: isObj ? entry.number : idx + 1,\n                position: isObj ? entry.position : undefined`
);

fs.writeFileSync(dataLoaderPath, dlContent, 'utf8');
console.log('✓ Updated pmcDataLoader.js with Atlas & Wales complete rosters');

// --- 2. Update pmcScrapedData.json ---
const scrapedData = JSON.parse(fs.readFileSync(scrapedPath, 'utf8'));

// Check and append missing players to scrapedData.players if not already there
const newWalesPlayers = [
  { id: 21019, name: 'Romario Harewood', number: 8, position: 'Midfielder', teamId: 21, team: 'WEYMOUTH WALES', uid: 'player_21_romario-harewood' },
  { id: 21020, name: 'Issac Phillips', number: 14, position: 'Midfielder', teamId: 21, team: 'WEYMOUTH WALES', uid: 'player_21_issac-phillips' },
  { id: 21021, name: 'Rommell Bynoe', number: 25, position: 'Midfielder', teamId: 21, team: 'WEYMOUTH WALES', uid: 'player_21_rommell-bynoe' }
];

newWalesPlayers.forEach(p => {
  if (!scrapedData.players.some(x => x.teamId === 21 && x.name.toLowerCase() === p.name.toLowerCase())) {
    scrapedData.players.push({
      ...p,
      nationality: 'Barbados',
      age: '',
      image: '',
      bio: '',
      featured: false,
      visible: true,
      appearances: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      cleanSheets: 0,
      cloudCollection: 'players',
      cloudUpdatedAt: new Date().toISOString()
    });
  }
});

// Also add Atlas United players to scrapedData.players if missing
const atlasPlayersList = [
  { id: 8001, name: 'Terrel Murphy', number: 13, position: 'Goalkeeper' },
  { id: 8002, name: 'Ajanie Payne', number: 5, position: 'Defender' },
  { id: 8003, name: 'Kimari Clarke', number: 29, position: 'Defender' },
  { id: 8004, name: 'Remario Steele', number: 4, position: 'Defender' },
  { id: 8005, name: 'Demarko Bynoe', number: 2, position: 'Defender' },
  { id: 8006, name: 'Shaka Bishop', number: 19, position: 'Midfielder' },
  { id: 8007, name: 'Thiago Harding', number: 17, position: 'Midfielder' },
  { id: 8008, name: 'Jevere Sampson-Brathwaite', number: 16, position: 'Midfielder' },
  { id: 8009, name: 'Rojae Collins', number: 7, position: 'Forward' },
  { id: 8010, name: 'Shane Alleyne', number: 14, position: 'Forward' },
  { id: 8011, name: 'Tyrell Walrond', number: 11, position: 'Forward' },
  { id: 8012, name: 'Kadeem Brewster', number: 10, position: 'Midfielder' },
  { id: 8013, name: 'Joshua Bayne', number: 18, position: 'Midfielder' },
  { id: 8014, name: 'Remy Samuel', number: 20, position: 'Midfielder' },
  { id: 8015, name: 'Shakeri Blades', number: 28, position: 'Midfielder' },
  { id: 8016, name: 'Bradley Alleyne', number: 8, position: 'Midfielder' },
  { id: 8017, name: 'Shamal Crick', number: 6, position: 'Forward' },
  { id: 8018, name: 'Zachari Inniss', number: 1, position: 'Goalkeeper' },
  { id: 8019, name: 'Tigue Blades', number: 3, position: 'Defender' },
  { id: 8020, name: 'Tyrell Bancroft', number: null, position: 'Forward' },
  { id: 8021, name: 'Kyle Goodman', number: null, position: 'Defender' }
];

atlasPlayersList.forEach(p => {
  if (!scrapedData.players.some(x => x.teamId === 8 && x.name.toLowerCase() === p.name.toLowerCase())) {
    scrapedData.players.push({
      ...p,
      teamId: 8,
      team: 'ATLAS UNITED',
      uid: `player_8_${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      nationality: 'Barbados',
      age: '',
      image: '',
      bio: '',
      featured: false,
      visible: true,
      appearances: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      cleanSheets: 0,
      cloudCollection: 'players',
      cloudUpdatedAt: new Date().toISOString()
    });
  }
});

fs.writeFileSync(scrapedPath, JSON.stringify(scrapedData, null, 2), 'utf8');
console.log('✓ Updated pmcScrapedData.json with Atlas & Wales players');

// --- 3. Configure pmc-fixture-40 with official lineups ---
const homePlayers = Array.from({ length: 21 }, (_, i) => `pmc-p-21-${i + 1}`);
const awayPlayers = Array.from({ length: 21 }, (_, i) => `pmc-p-8-${i + 1}`);

const homeStartingXI = [
  'pmc-p-21-1',  // Kishmar Primus (GK)
  'pmc-p-21-9',  // Darius Boyce (DF1)
  'pmc-p-21-5',  // Akeem Hill (DF2)
  'pmc-p-21-8',  // Mario Williams (DF3)
  'pmc-p-21-2',  // Ricardio Morris (DF4)
  'pmc-p-21-3',  // Hadan Holligan (C) (MF1)
  'pmc-p-21-11', // Ranaldo Trim (MF2)
  'pmc-p-21-4',  // Jaheim Neblett (MF3)
  'pmc-p-21-10', // Rashad Jules (FW1)
  'pmc-p-21-7',  // Armando Lashley (FW2)
  'pmc-p-21-6'   // Ackeel Applewhaite (FW3)
];

const homeBenchPlayers = [
  'pmc-p-21-19', // Romario Harewood (MF)
  'pmc-p-21-12', // Kemar Headley (11)
  'pmc-p-21-13', // Lemar Catlyn (12)
  'pmc-p-21-20', // Issac Phillips (MF)
  'pmc-p-21-21', // Rommell Bynoe (MF)
  'pmc-p-21-15', // Nicoli Brathwaite (DF)
  'pmc-p-21-16'  // Shaquon Phillips (30)
];

const awayStartingXI = [
  'pmc-p-8-1',  // Terrel Murphy (GK)
  'pmc-p-8-2',  // Ajanie Payne (DF1)
  'pmc-p-8-3',  // Kimari Clarke (DF2)
  'pmc-p-8-4',  // Remario Steele (DF3)
  'pmc-p-8-19', // Tigue Blades (DF4)
  'pmc-p-8-8',  // Jevere Sampson-Brathwaite (MF1)
  'pmc-p-8-13', // Joshua Bayne (C) (MF2)
  'pmc-p-8-14', // Remy Samuel (MF3)
  'pmc-p-8-17', // Shamal Crick (FW1)
  'pmc-p-8-10', // Shane Alleyne (FW2)
  'pmc-p-8-9'   // Rojae Collins (FW3)
];

const awayBenchPlayers = [
  'pmc-p-8-18', // Zachari Inniss (—)
  'pmc-p-8-20', // Tyrell Bancroft (—)
  'pmc-p-8-21', // Kyle Goodman (—)
  'pmc-p-8-15', // Shakeri Blades (MF)
  'pmc-p-8-6',  // Shaka Bishop (MF)
  'pmc-p-8-7',  // Thiago Harding (MF)
  'pmc-p-8-5'   // Demarko Bynoe (DF)
];

const homeOfficials = {
  coach: 'ASQUITH HOWELL',
  manager: 'ALPHONSO LEWIS',
  assistantCoach: 'ANDREW JEAN',
  medic: 'JEVAUN MASON'
};

const awayOfficials = {
  coach: 'KREG STUART',
  manager: 'DELANO BROWNE',
  assistantCoach: 'RENALDO LOWE',
  medic: 'SHANIQUA BECKLES'
};

function updateMatchObj(match) {
  if (match.id !== 'pmc-fixture-40') return match;
  return {
    ...match,
    homePlayers,
    awayPlayers,
    homeSquadSelection: {
      captainId: 'pmc-p-21-3',
      formation: '4-3-3',
      startingXI: homeStartingXI,
      benchPlayers: homeBenchPlayers,
      validationStatus: 'approved',
      submittedBy: 'WEYMOUTH WALES',
      submittedAt: '2026-11-03T18:00:00.000Z'
    },
    awaySquadSelection: {
      captainId: 'pmc-p-8-13',
      formation: '4-3-3',
      startingXI: awayStartingXI,
      benchPlayers: awayBenchPlayers,
      validationStatus: 'approved',
      submittedBy: 'ATLAS UNITED',
      submittedAt: '2026-11-03T18:00:00.000Z'
    },
    homeOfficials,
    awayOfficials
  };
}

// Update pmcInitialMatches.json
const initMatches = JSON.parse(fs.readFileSync(initialMatchesPath, 'utf8'));
const updatedInitMatches = initMatches.map(updateMatchObj);
fs.writeFileSync(initialMatchesPath, JSON.stringify(updatedInitMatches, null, 2), 'utf8');
console.log('✓ Updated pmcInitialMatches.json fixture 40');

// Update pmc_matches_backup_current.json
const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
backupData.data.matches = (backupData.data?.matches || []).map(updateMatchObj);
backupData.data.updatedAt = Date.now();
fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
console.log('✓ Updated pmc_matches_backup_current.json fixture 40');

// --- 4. Sync to Supabase Cloud ---
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4bGlwcGp4amVjc2xka3ZncWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3NDg1NDQsImV4cCI6MjEwNzMyNDU0NH0.uXkdQwDypSTQ9p8HRZhlyzRTZRXMdK5qc2mtPY5xtAk';
const getUrl = 'https://ixlippjxjecsldkvgqco.supabase.co/rest/v1/pmc_matches_state?select=*';

const req = https.get(getUrl, { headers: { apikey: key, Authorization: 'Bearer ' + key } }, (res) => {
  let chunks = [];
  res.on('data', c => chunks.push(c));
  res.on('end', () => {
    try {
      const raw = Buffer.concat(chunks).toString('utf8');
      const rows = JSON.parse(raw);
      const cloudMatches = rows[0]?.data?.matches || [];
      const updatedCloud = cloudMatches.map(updateMatchObj);

      const postData = JSON.stringify({
        id: 'global_matches',
        data: { matches: updatedCloud, updatedAt: Date.now() },
        updated_at: new Date().toISOString()
      });

      const postReq = https.request('https://ixlippjxjecsldkvgqco.supabase.co/rest/v1/pmc_matches_state', {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + key,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        }
      }, (postRes) => {
        console.log('✓ Supabase Cloud sync response code:', postRes.statusCode);
        process.exit(0);
      });

      postReq.on('error', e => {
        console.error('Cloud error:', e);
        process.exit(1);
      });
      postReq.write(postData);
      postReq.end();
    } catch (err) {
      console.error('Error parsing cloud response:', err);
      process.exit(1);
    }
  });
});

req.on('error', e => {
  console.error('Fetch error:', e);
  process.exit(1);
});
