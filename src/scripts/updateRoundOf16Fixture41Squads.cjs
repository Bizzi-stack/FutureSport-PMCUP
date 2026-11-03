const fs = require('fs');
const path = require('path');
const https = require('https');

const scrapedPath = path.join(__dirname, '../data/pmcScrapedData.json');
const dataLoaderPath = path.join(__dirname, '../utils/pmcDataLoader.js');
const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

// --- 1. Update pmcDataLoader.js ---
let dlContent = fs.readFileSync(dataLoaderPath, 'utf8');

const wottonAndGallHillRosters = `    9: [
        { name: 'Justin Neil', number: 1, position: 'Goalkeeper' },
        { name: 'Javon Alleyne', number: 23, position: 'Defender' },
        { name: 'Savio Blackman', number: 16, position: 'Defender' },
        { name: 'Shamari Best', number: 3, position: 'Defender' },
        { name: 'Shaquon Waldrond', number: 14, position: 'Midfielder' },
        { name: 'Devon Wiltshire', number: 15, position: 'Midfielder' },
        { name: 'Reuben Jacobs', number: 8, position: 'Midfielder' },
        { name: 'Zion Gollop', number: 12, position: 'Midfielder' },
        { name: 'Radarico Marques', number: 13, position: 'Midfielder' },
        { name: 'Richem Atherley', number: 11, position: 'Forward' },
        { name: 'Shakarie Mottley', number: 9, position: 'Forward' },
        { name: 'Shakori Scott', number: 21, position: 'Forward' },
        { name: 'Karim Wade', number: 6, position: 'Defender' },
        { name: 'Tyrico Bellamy', number: 10, position: 'Forward' },
        { name: 'Shakielle Beckles', number: 2, position: 'Defender' },
        { name: 'Ramon Rollins', number: 5, position: 'Defender' },
        { name: 'Shavon Jones', number: 7, position: 'Forward' },
        { name: 'Rajari Rollins', number: 25, position: 'Defender' },
        { name: 'Klyde Atherley', number: 4, position: 'Midfielder' },
        { name: 'Shaquann Jones', number: 17, position: 'Forward' },
        { name: 'Christian Brewster', number: null, position: 'Midfielder' },
        { name: 'D\\'Andre Mitchell', number: null, position: 'Defender' }
    ],
    10: [
        { name: 'Shabari Lynch', number: 17, position: 'Forward' },
        { name: 'Ashaun Grecia', number: 13, position: 'Midfielder' },
        { name: 'Kovanni Elibox', number: 11, position: 'Forward' },
        { name: 'Rovaldo Massiah', number: null, position: 'Midfielder' },
        { name: 'Travon Wickham', number: 16, position: 'Midfielder' },
        { name: 'Rashawn Ifill', number: 3, position: 'Defender' },
        { name: 'Raheem Agard', number: 1, position: 'Goalkeeper' },
        { name: 'Zico Phillips', number: 14, position: 'Defender' },
        { name: 'Keon Harding', number: 5, position: 'Defender' },
        { name: 'Terry Rollock', number: 8, position: 'Midfielder' },
        { name: 'Kemar Holligan', number: null, position: 'Midfielder' },
        { name: 'Jabarri Cumberbatch', number: 19, position: 'Forward' },
        { name: 'Zidkigah Samuel', number: 22, position: 'Midfielder' },
        { name: 'Brandon Colquhoun', number: null, position: 'Defender' },
        { name: 'Amari Small', number: 7, position: 'Forward' },
        { name: 'Hashim Brewster', number: 15, position: 'Defender' },
        { name: 'Tre Byer', number: 2, position: 'Forward' },
        { name: 'Rico Baptiste', number: null, position: 'Forward' },
        { name: 'Shakobi Brathwaite', number: 6, position: 'Midfielder' },
        { name: 'Shaquan Goring', number: null, position: 'Defender' },
        { name: 'Demar Linton', number: 19, position: 'Forward' },
        { name: 'Logan Carrington', number: 18, position: 'Midfielder' },
        { name: 'Nathan Sealy', number: null, position: 'Midfielder' },
        { name: 'Geremi Hurdle', number: 20, position: 'Midfielder' },
        { name: 'Zakarie Gruden', number: null, position: 'Defender' },
        { name: 'Kobe Hutson', number: 23, position: 'Defender' }
    ],`;

dlContent = dlContent.replace(/9:\s*\[[\s\S]*?\](?=,\s*17:)/, wottonAndGallHillRosters);
fs.writeFileSync(dataLoaderPath, dlContent, 'utf8');
console.log('✓ Updated pmcDataLoader.js with Wotton & Gall Hill rosters');

// --- 2. Update pmcScrapedData.json ---
const scrapedData = JSON.parse(fs.readFileSync(scrapedPath, 'utf8'));

// Update / add Wotton players
const wottonList = [
  { id: 10001, name: 'Shabari Lynch', number: 17, position: 'Forward' },
  { id: 10002, name: 'Ashaun Grecia', number: 13, position: 'Midfielder' },
  { id: 10003, name: 'Kovanni Elibox', number: 11, position: 'Forward' },
  { id: 10004, name: 'Rovaldo Massiah', number: null, position: 'Midfielder' },
  { id: 10005, name: 'Travon Wickham', number: 16, position: 'Midfielder' },
  { id: 10006, name: 'Rashawn Ifill', number: 3, position: 'Defender' },
  { id: 10007, name: 'Raheem Agard', number: 1, position: 'Goalkeeper' },
  { id: 10008, name: 'Zico Phillips', number: 14, position: 'Defender' },
  { id: 10009, name: 'Keon Harding', number: 5, position: 'Defender' },
  { id: 10010, name: 'Terry Rollock', number: 8, position: 'Midfielder' },
  { id: 10011, name: 'Kemar Holligan', number: null, position: 'Midfielder' },
  { id: 10012, name: 'Jabarri Cumberbatch', number: 19, position: 'Forward' },
  { id: 10013, name: 'Zidkigah Samuel', number: 22, position: 'Midfielder' },
  { id: 10014, name: 'Brandon Colquhoun', number: null, position: 'Defender' },
  { id: 10015, name: 'Amari Small', number: 7, position: 'Forward' },
  { id: 10016, name: 'Hashim Brewster', number: 15, position: 'Defender' },
  { id: 10017, name: 'Tre Byer', number: 2, position: 'Forward' },
  { id: 10018, name: 'Rico Baptiste', number: null, position: 'Forward' },
  { id: 10019, name: 'Shakobi Brathwaite', number: 6, position: 'Midfielder' },
  { id: 10020, name: 'Shaquan Goring', number: null, position: 'Defender' },
  { id: 10021, name: 'Demar Linton', number: 19, position: 'Forward' },
  { id: 10022, name: 'Logan Carrington', number: 18, position: 'Midfielder' },
  { id: 10023, name: 'Nathan Sealy', number: null, position: 'Midfielder' },
  { id: 10024, name: 'Geremi Hurdle', number: 20, position: 'Midfielder' },
  { id: 10025, name: 'Zakarie Gruden', number: null, position: 'Defender' },
  { id: 10026, name: 'Kobe Hutson', number: 23, position: 'Defender' }
];

// Replace or update Wotton in scrapedData.players
scrapedData.players = scrapedData.players.filter(p => p.teamId !== 10 && p.team !== 'WOTTON');
wottonList.forEach(p => {
  scrapedData.players.push({
    ...p,
    teamId: 10,
    team: 'WOTTON',
    uid: `player_10_${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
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
});

// Add Pride of Gall Hill to scrapedData.players
const gallHillList = [
  { id: 9001, name: 'Justin Neil', number: 1, position: 'Goalkeeper' },
  { id: 9002, name: 'Javon Alleyne', number: 23, position: 'Defender' },
  { id: 9003, name: 'Savio Blackman', number: 16, position: 'Defender' },
  { id: 9004, name: 'Shamari Best', number: 3, position: 'Defender' },
  { id: 9005, name: 'Shaquon Waldrond', number: 14, position: 'Midfielder' },
  { id: 9006, name: 'Devon Wiltshire', number: 15, position: 'Midfielder' },
  { id: 9007, name: 'Reuben Jacobs', number: 8, position: 'Midfielder' },
  { id: 9008, name: 'Zion Gollop', number: 12, position: 'Midfielder' },
  { id: 9009, name: 'Radarico Marques', number: 13, position: 'Midfielder' },
  { id: 9010, name: 'Richem Atherley', number: 11, position: 'Forward' },
  { id: 9011, name: 'Shakarie Mottley', number: 9, position: 'Forward' },
  { id: 9012, name: 'Shakori Scott', number: 21, position: 'Forward' },
  { id: 9013, name: 'Karim Wade', number: 6, position: 'Defender' },
  { id: 9014, name: 'Tyrico Bellamy', number: 10, position: 'Forward' },
  { id: 9015, name: 'Shakielle Beckles', number: 2, position: 'Defender' },
  { id: 9016, name: 'Ramon Rollins', number: 5, position: 'Defender' },
  { id: 9017, name: 'Shavon Jones', number: 7, position: 'Forward' },
  { id: 9018, name: 'Rajari Rollins', number: 25, position: 'Defender' },
  { id: 9019, name: 'Klyde Atherley', number: 4, position: 'Midfielder' },
  { id: 9020, name: 'Shaquann Jones', number: 17, position: 'Forward' },
  { id: 9021, name: 'Christian Brewster', number: null, position: 'Midfielder' },
  { id: 9022, name: 'D\'Andre Mitchell', number: null, position: 'Defender' }
];

scrapedData.players = scrapedData.players.filter(p => p.teamId !== 9 && p.team !== 'PRIDE OF GALL HILL');
gallHillList.forEach(p => {
  scrapedData.players.push({
    ...p,
    teamId: 9,
    team: 'PRIDE OF GALL HILL',
    uid: `player_9_${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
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
});

fs.writeFileSync(scrapedPath, JSON.stringify(scrapedData, null, 2), 'utf8');
console.log('✓ Updated pmcScrapedData.json with Wotton & Gall Hill');

// --- 3. Configure pmc-fixture-41 with official lineups ---
const homePlayers = Array.from({ length: 26 }, (_, i) => `pmc-p-10-${i + 1}`);
const awayPlayers = Array.from({ length: 22 }, (_, i) => `pmc-p-9-${i + 1}`);

const homeStartingXI = [
  'pmc-p-10-7',  // Raheem Agard (GK)
  'pmc-p-10-16', // Hashim Brewster (DF1)
  'pmc-p-10-9',  // Keon Harding (C) (DF2)
  'pmc-p-10-8',  // Zico Phillips (DF3)
  'pmc-p-10-5',  // Travon Wickham (MF1)
  'pmc-p-10-24', // Geremi Hurdle (MF2)
  'pmc-p-10-19', // Shakobi Brathwaite (MF3)
  'pmc-p-10-2',  // Ashaun Grecia (MF4)
  'pmc-p-10-17', // Tre Byer (FW1)
  'pmc-p-10-1',  // Shabari Lynch (FW2)
  'pmc-p-10-21'  // Demar Linton (FW3)
];

const homeBenchPlayers = [
  'pmc-p-10-6',  // Rashawn Ifill (—)
  'pmc-p-10-15', // Amari Small (FW)
  'pmc-p-10-10', // Terry Rollock (MF)
  'pmc-p-10-3',  // Kovanni Elibox (FW)
  'pmc-p-10-22', // Logan Carrington (—)
  'pmc-p-10-12', // Jabarri Cumberbatch (FW)
  'pmc-p-10-13', // Zidkigah Samuel (MF)
  'pmc-p-10-26'  // Kobe Hutson (DF)
];

const awayStartingXI = [
  'pmc-p-9-1',  // Justin Neil (GK)
  'pmc-p-9-13', // Karim Wade (DF1)
  'pmc-p-9-16', // Ramon Rollins (DF2)
  'pmc-p-9-4',  // Shamari Best (DF3)
  'pmc-p-9-15', // Shakielle Beckles (DF4)
  'pmc-p-9-19', // Klyde Atherley (MF1)
  'pmc-p-9-5',  // Shaquon Waldrond (MF2)
  'pmc-p-9-8',  // Zion Gollop (C) (MF3)
  'pmc-p-9-20', // Shaquann Jones (FW1)
  'pmc-p-9-11', // Shakarie Mottley (FW2)
  'pmc-p-9-14'  // Tyrico Bellamy (FW3)
];

const awayBenchPlayers = [
  'pmc-p-9-9',  // Radarico Marques (MF)
  'pmc-p-9-6',  // Devon Wiltshire (MF)
  'pmc-p-9-3',  // Savio Blackman (DF)
  'pmc-p-9-2',  // Javon Alleyne (DF)
  'pmc-p-9-18', // Rajari Rollins (—)
  'pmc-p-9-21', // Christian Brewster (—)
  'pmc-p-9-22'  // D'Andre Mitchell (—)
];

const homeOfficials = {
  coach: 'FABIAN MASSIAH',
  manager: 'GLENN GIBBONS',
  assistantManager: 'Rasheed Belgrave',
  assistantCoach: 'TROY WICKHAM',
  medic: 'Mikah Cumberbatch'
};

const awayOfficials = {
  coach: 'BARRY TAYLOR',
  manager: 'TERRY BENSKIN',
  assistantManager: 'MICHELLE BOURNE',
  assistantCoach: 'RANALDO MARQUES',
  medic: 'JALICIA NEIL',
  doctor: 'WENDEL DICK ( EQUIPMENT MANAGER)'
};

function updateMatchObj(match) {
  if (match.id !== 'pmc-fixture-41') return match;
  return {
    ...match,
    homePlayers,
    awayPlayers,
    homeSquadSelection: {
      captainId: 'pmc-p-10-9',
      formation: '3-4-3',
      startingXI: homeStartingXI,
      benchPlayers: homeBenchPlayers,
      validationStatus: 'approved',
      submittedBy: 'WOTTON FC',
      submittedAt: '2026-11-03T20:00:00.000Z'
    },
    awaySquadSelection: {
      captainId: 'pmc-p-9-8',
      formation: '4-3-3',
      startingXI: awayStartingXI,
      benchPlayers: awayBenchPlayers,
      validationStatus: 'approved',
      submittedBy: 'PRIDE OF GALL HILL',
      submittedAt: '2026-11-03T20:00:00.000Z'
    },
    homeOfficials,
    awayOfficials
  };
}

// Update pmcInitialMatches.json
const initMatches = JSON.parse(fs.readFileSync(initialMatchesPath, 'utf8'));
const updatedInitMatches = initMatches.map(updateMatchObj);
fs.writeFileSync(initialMatchesPath, JSON.stringify(updatedInitMatches, null, 2), 'utf8');
console.log('✓ Updated pmcInitialMatches.json fixture 41');

// Update pmc_matches_backup_current.json
const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
backupData.data.matches = (backupData.data?.matches || []).map(updateMatchObj);
backupData.data.updatedAt = Date.now();
fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
console.log('✓ Updated pmc_matches_backup_current.json fixture 41');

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
