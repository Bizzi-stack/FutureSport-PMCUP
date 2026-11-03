const fs = require('fs');
const path = require('path');
const https = require('https');

const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

const fixture42 = {
  id: 'pmc-fixture-42',
  matchNumber: 42,
  date: '2026-11-09T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Round of 16',
  matchday: 'Round of 16',
  stage: 'knockout',
  venue: 'Speightstown, St. Peter',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-22',
  awayTeamId: 'pmc-club-13',
  homeTeam: 'WHITEHALL TITANS',
  awayTeam: 'KICKSTART RUSH',
  referee: 'Michael Beckles',
  commissioner: 'Karen Thorne',
  operator: 'Noah',
  status: 'upcoming',
  homeScore: 0,
  awayScore: 0,
  events: [],
  timeline: [],
  playerStats: {},
  teamSheetApproved: true,
  assignedReferees: [
    'ref_n_greaves',
    'ref_i_watkins',
    'ref_s_thorne'
  ],
  homePlayers: [
    'pmc-p-22-1', 'pmc-p-22-2', 'pmc-p-22-3', 'pmc-p-22-4', 'pmc-p-22-5',
    'pmc-p-22-6', 'pmc-p-22-7', 'pmc-p-22-8', 'pmc-p-22-9', 'pmc-p-22-10',
    'pmc-p-22-11', 'pmc-p-22-12', 'pmc-p-22-13', 'pmc-p-22-14', 'pmc-p-22-15',
    'pmc-p-22-16', 'pmc-p-22-17', 'pmc-p-22-18'
  ],
  awayPlayers: [
    'pmc-p-13-1', 'pmc-p-13-2', 'pmc-p-13-3', 'pmc-p-13-4', 'pmc-p-13-5',
    'pmc-p-13-6', 'pmc-p-13-7', 'pmc-p-13-8', 'pmc-p-13-9', 'pmc-p-13-10',
    'pmc-p-13-11', 'pmc-p-13-12', 'pmc-p-13-13', 'pmc-p-13-14', 'pmc-p-13-15',
    'pmc-p-13-16', 'pmc-p-13-17', 'pmc-p-13-18'
  ],
  homeSquadSelection: {
    captainId: 'pmc-p-22-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-22-1', 'pmc-p-22-2', 'pmc-p-22-3', 'pmc-p-22-4', 'pmc-p-22-5',
      'pmc-p-22-6', 'pmc-p-22-7', 'pmc-p-22-8', 'pmc-p-22-9', 'pmc-p-22-10',
      'pmc-p-22-11'
    ],
    benchPlayers: [
      'pmc-p-22-12', 'pmc-p-22-13', 'pmc-p-22-14', 'pmc-p-22-15', 'pmc-p-22-16',
      'pmc-p-22-17', 'pmc-p-22-18'
    ],
    validationStatus: 'approved'
  },
  awaySquadSelection: {
    captainId: 'pmc-p-13-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-13-1', 'pmc-p-13-2', 'pmc-p-13-3', 'pmc-p-13-4', 'pmc-p-13-5',
      'pmc-p-13-6', 'pmc-p-13-7', 'pmc-p-13-8', 'pmc-p-13-9', 'pmc-p-13-10',
      'pmc-p-13-11'
    ],
    benchPlayers: [
      'pmc-p-13-12', 'pmc-p-13-13', 'pmc-p-13-14', 'pmc-p-13-15', 'pmc-p-13-16',
      'pmc-p-13-17', 'pmc-p-13-18'
    ],
    validationStatus: 'approved'
  },
  liveState: {
    period: '1H',
    isRunning: false,
    elapsedOffset: 0,
    playerStats: {},
    timeline: [],
    tombstoneEventIds: []
  },
  tombstoneEventIds: []
};

const fixture43 = {
  id: 'pmc-fixture-43',
  matchNumber: 43,
  date: '2026-11-11T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Round of 16',
  matchday: 'Round of 16',
  stage: 'knockout',
  venue: 'Orange Hill, St. James',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-1',
  awayTeamId: 'pmc-club-24',
  homeTeam: 'ST. ANDREW LIONS',
  awayTeam: 'PARISH LAND',
  referee: 'Michael Beckles',
  commissioner: 'Karen Thorne',
  operator: 'Noah',
  status: 'upcoming',
  homeScore: 0,
  awayScore: 0,
  events: [],
  timeline: [],
  playerStats: {},
  teamSheetApproved: true,
  assignedReferees: [
    'ref_n_greaves',
    'ref_i_watkins',
    'ref_s_thorne'
  ],
  homePlayers: [
    'pmc-p-1-1', 'pmc-p-1-2', 'pmc-p-1-3', 'pmc-p-1-4', 'pmc-p-1-5',
    'pmc-p-1-6', 'pmc-p-1-7', 'pmc-p-1-8', 'pmc-p-1-9', 'pmc-p-1-10',
    'pmc-p-1-11', 'pmc-p-1-12', 'pmc-p-1-13', 'pmc-p-1-14', 'pmc-p-1-15',
    'pmc-p-1-16', 'pmc-p-1-17', 'pmc-p-1-18', 'pmc-p-1-19', 'pmc-p-1-20'
  ],
  awayPlayers: [
    'pmc-p-24-1', 'pmc-p-24-2', 'pmc-p-24-3', 'pmc-p-24-4', 'pmc-p-24-5',
    'pmc-p-24-6', 'pmc-p-24-7', 'pmc-p-24-8', 'pmc-p-24-9', 'pmc-p-24-10',
    'pmc-p-24-11', 'pmc-p-24-12', 'pmc-p-24-13', 'pmc-p-24-14', 'pmc-p-24-15',
    'pmc-p-24-16', 'pmc-p-24-17', 'pmc-p-24-18'
  ],
  homeSquadSelection: {
    captainId: 'pmc-p-1-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-1-1', 'pmc-p-1-2', 'pmc-p-1-3', 'pmc-p-1-4', 'pmc-p-1-5',
      'pmc-p-1-6', 'pmc-p-1-7', 'pmc-p-1-8', 'pmc-p-1-9', 'pmc-p-1-10',
      'pmc-p-1-11'
    ],
    benchPlayers: [
      'pmc-p-1-12', 'pmc-p-1-13', 'pmc-p-1-14', 'pmc-p-1-15', 'pmc-p-1-16',
      'pmc-p-1-17', 'pmc-p-1-18', 'pmc-p-1-19', 'pmc-p-1-20'
    ],
    validationStatus: 'approved'
  },
  awaySquadSelection: {
    captainId: 'pmc-p-24-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-24-1', 'pmc-p-24-2', 'pmc-p-24-3', 'pmc-p-24-4', 'pmc-p-24-5',
      'pmc-p-24-6', 'pmc-p-24-7', 'pmc-p-24-8', 'pmc-p-24-9', 'pmc-p-24-10',
      'pmc-p-24-11'
    ],
    benchPlayers: [
      'pmc-p-24-12', 'pmc-p-24-13', 'pmc-p-24-14', 'pmc-p-24-15', 'pmc-p-24-16',
      'pmc-p-24-17', 'pmc-p-24-18'
    ],
    validationStatus: 'approved'
  },
  liveState: {
    period: '1H',
    isRunning: false,
    elapsedOffset: 0,
    playerStats: {},
    timeline: [],
    tombstoneEventIds: []
  },
  tombstoneEventIds: []
};

const fixture44 = {
  id: 'pmc-fixture-44',
  matchNumber: 44,
  date: '2026-11-13T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Round of 16',
  matchday: 'Round of 16',
  stage: 'knockout',
  venue: 'Speightstown, St. Peter',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-2',
  awayTeamId: 'pmc-club-11',
  homeTeam: 'ELLERTON',
  awayTeam: 'NOTRE DAME',
  referee: 'Michael Beckles',
  commissioner: 'Karen Thorne',
  operator: 'Noah',
  status: 'upcoming',
  homeScore: 0,
  awayScore: 0,
  events: [],
  timeline: [],
  playerStats: {},
  teamSheetApproved: true,
  assignedReferees: [
    'ref_n_greaves',
    'ref_i_watkins',
    'ref_s_thorne'
  ],
  homePlayers: [
    'pmc-p-2-1', 'pmc-p-2-2', 'pmc-p-2-3', 'pmc-p-2-4', 'pmc-p-2-5',
    'pmc-p-2-6', 'pmc-p-2-7', 'pmc-p-2-8', 'pmc-p-2-9', 'pmc-p-2-10',
    'pmc-p-2-11', 'pmc-p-2-12', 'pmc-p-2-13', 'pmc-p-2-14', 'pmc-p-2-15',
    'pmc-p-2-16', 'pmc-p-2-17', 'pmc-p-2-18', 'pmc-p-2-19', 'pmc-p-2-20',
    'pmc-p-2-21', 'pmc-p-2-22', 'pmc-p-2-23', 'pmc-p-2-24', 'pmc-p-2-25'
  ],
  awayPlayers: [
    'pmc-p-11-1', 'pmc-p-11-2', 'pmc-p-11-3', 'pmc-p-11-4', 'pmc-p-11-5',
    'pmc-p-11-6', 'pmc-p-11-7', 'pmc-p-11-8', 'pmc-p-11-9', 'pmc-p-11-10',
    'pmc-p-11-11', 'pmc-p-11-12', 'pmc-p-11-13', 'pmc-p-11-14', 'pmc-p-11-15',
    'pmc-p-11-16', 'pmc-p-11-17', 'pmc-p-11-18'
  ],
  homeSquadSelection: {
    captainId: 'pmc-p-2-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-2-1', 'pmc-p-2-2', 'pmc-p-2-3', 'pmc-p-2-4', 'pmc-p-2-5',
      'pmc-p-2-6', 'pmc-p-2-7', 'pmc-p-2-8', 'pmc-p-2-9', 'pmc-p-2-10',
      'pmc-p-2-11'
    ],
    benchPlayers: [
      'pmc-p-2-12', 'pmc-p-2-13', 'pmc-p-2-14', 'pmc-p-2-15', 'pmc-p-2-16',
      'pmc-p-2-17', 'pmc-p-2-18', 'pmc-p-2-19', 'pmc-p-2-20', 'pmc-p-2-21',
      'pmc-p-2-22', 'pmc-p-2-23', 'pmc-p-2-24', 'pmc-p-2-25'
    ],
    validationStatus: 'approved'
  },
  awaySquadSelection: {
    captainId: 'pmc-p-11-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-11-1', 'pmc-p-11-2', 'pmc-p-11-3', 'pmc-p-11-4', 'pmc-p-11-5',
      'pmc-p-11-6', 'pmc-p-11-7', 'pmc-p-11-8', 'pmc-p-11-9', 'pmc-p-11-10',
      'pmc-p-11-11'
    ],
    benchPlayers: [
      'pmc-p-11-12', 'pmc-p-11-13', 'pmc-p-11-14', 'pmc-p-11-15', 'pmc-p-11-16',
      'pmc-p-11-17', 'pmc-p-11-18'
    ],
    validationStatus: 'approved'
  },
  liveState: {
    period: '1H',
    isRunning: false,
    elapsedOffset: 0,
    playerStats: {},
    timeline: [],
    tombstoneEventIds: []
  },
  tombstoneEventIds: []
};

const newFixtures = [fixture42, fixture43, fixture44];
const targetIds = newFixtures.map(f => f.id);

// 1. Update pmcInitialMatches.json
const initMatches = JSON.parse(fs.readFileSync(initialMatchesPath, 'utf8'));
const initFiltered = initMatches.filter(m => !targetIds.includes(m.id));
initFiltered.push(...newFixtures);
fs.writeFileSync(initialMatchesPath, JSON.stringify(initFiltered, null, 2), 'utf8');
console.log('Updated pmcInitialMatches.json, total fixtures:', initFiltered.length);

// 2. Update pmc_matches_backup_current.json
const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
const backupMatches = (backupData.data?.matches || []).filter(m => !targetIds.includes(m.id));
backupMatches.push(...newFixtures);
backupData.data.matches = backupMatches;
backupData.data.updatedAt = Date.now();
fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
console.log('Updated pmc_matches_backup_current.json, total fixtures:', backupMatches.length);

// 3. Sync to Supabase Cloud
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4bGlwcGp4amVjc2xka3ZncWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3NDg1NDQsImV4cCI6MjEwNzMyNDU0NH0.uXkdQwDypSTQ9p8HRZhlyzRTZRXMdK5qc2mtPY5xtAk';
const getUrl = 'https://ixlippjxjecsldkvgqco.supabase.co/rest/v1/pmc_matches_state?id=eq.global_matches&select=*';

const req = https.get(getUrl, { headers: { apikey: key, Authorization: 'Bearer ' + key } }, (res) => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    try {
      const rows = JSON.parse(d);
      const cloudMatches = rows[0]?.data?.matches || [];
      const cloudFiltered = cloudMatches.filter(m => !targetIds.includes(m.id));
      cloudFiltered.push(...newFixtures);

      console.log('Pushing to Supabase Cloud... total fixtures:', cloudFiltered.length);

      const postData = JSON.stringify({
        id: 'global_matches',
        data: { matches: cloudFiltered, updatedAt: Date.now() },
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
        console.log('Supabase Cloud update response code:', postRes.statusCode);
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
