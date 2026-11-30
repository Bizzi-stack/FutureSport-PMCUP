const fs = require('fs');
const path = require('path');
const https = require('https');

const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

const fixture40 = {
  id: 'pmc-fixture-40',
  matchNumber: 40,
  date: '2026-11-03T23:00:00.000Z',
  time: '19:00',
  year: '2026-2027',
  round: 'Round of 16',
  matchday: 'Round of 16',
  stage: 'knockout',
  venue: 'Orange Hill, St. James',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-21',
  awayTeamId: 'pmc-club-8',
  homeTeam: 'WEYMOUTH WALES',
  awayTeam: 'ATLAS UNITED',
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
    'pmc-p-21-1', 'pmc-p-21-2', 'pmc-p-21-3', 'pmc-p-21-4', 'pmc-p-21-5',
    'pmc-p-21-6', 'pmc-p-21-7', 'pmc-p-21-8', 'pmc-p-21-9', 'pmc-p-21-10',
    'pmc-p-21-11', 'pmc-p-21-12', 'pmc-p-21-13', 'pmc-p-21-14', 'pmc-p-21-15',
    'pmc-p-21-16', 'pmc-p-21-17', 'pmc-p-21-18'
  ],
  awayPlayers: [
    'pmc-p-8-1', 'pmc-p-8-2', 'pmc-p-8-3', 'pmc-p-8-4', 'pmc-p-8-5',
    'pmc-p-8-6', 'pmc-p-8-7', 'pmc-p-8-8', 'pmc-p-8-9', 'pmc-p-8-10',
    'pmc-p-8-11', 'pmc-p-8-12', 'pmc-p-8-13', 'pmc-p-8-14', 'pmc-p-8-15',
    'pmc-p-8-16', 'pmc-p-8-17', 'pmc-p-8-18'
  ],
  homeSquadSelection: {
    captainId: 'pmc-p-21-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-21-1', 'pmc-p-21-2', 'pmc-p-21-3', 'pmc-p-21-4', 'pmc-p-21-5',
      'pmc-p-21-6', 'pmc-p-21-7', 'pmc-p-21-8', 'pmc-p-21-9', 'pmc-p-21-10',
      'pmc-p-21-11'
    ],
    benchPlayers: [
      'pmc-p-21-12', 'pmc-p-21-13', 'pmc-p-21-14', 'pmc-p-21-15', 'pmc-p-21-16',
      'pmc-p-21-17', 'pmc-p-21-18'
    ],
    validationStatus: 'approved'
  },
  awaySquadSelection: {
    captainId: 'pmc-p-8-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-8-1', 'pmc-p-8-2', 'pmc-p-8-3', 'pmc-p-8-4', 'pmc-p-8-5',
      'pmc-p-8-6', 'pmc-p-8-7', 'pmc-p-8-8', 'pmc-p-8-9', 'pmc-p-8-10',
      'pmc-p-8-11'
    ],
    benchPlayers: [
      'pmc-p-8-12', 'pmc-p-8-13', 'pmc-p-8-14', 'pmc-p-8-15', 'pmc-p-8-16',
      'pmc-p-8-17', 'pmc-p-8-18'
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

const fixture41 = {
  id: 'pmc-fixture-41',
  matchNumber: 41,
  date: '2026-11-04T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Round of 16',
  matchday: 'Round of 16',
  stage: 'knockout',
  venue: 'Orange Hill, St. James',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-10',
  awayTeamId: 'pmc-club-9',
  homeTeam: 'WOTTON',
  awayTeam: 'PRIDE OF GALL HILL',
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
    'pmc-p-10-1', 'pmc-p-10-2', 'pmc-p-10-3', 'pmc-p-10-4', 'pmc-p-10-5',
    'pmc-p-10-6', 'pmc-p-10-7', 'pmc-p-10-8', 'pmc-p-10-9', 'pmc-p-10-10',
    'pmc-p-10-11', 'pmc-p-10-12', 'pmc-p-10-13', 'pmc-p-10-14', 'pmc-p-10-15',
    'pmc-p-10-16', 'pmc-p-10-17', 'pmc-p-10-18', 'pmc-p-10-19', 'pmc-p-10-20',
    'pmc-p-10-21', 'pmc-p-10-22', 'pmc-p-10-23', 'pmc-p-10-24', 'pmc-p-10-25'
  ],
  awayPlayers: [
    'pmc-p-9-1', 'pmc-p-9-2', 'pmc-p-9-3', 'pmc-p-9-4', 'pmc-p-9-5',
    'pmc-p-9-6', 'pmc-p-9-7', 'pmc-p-9-8', 'pmc-p-9-9', 'pmc-p-9-10',
    'pmc-p-9-11', 'pmc-p-9-12', 'pmc-p-9-13', 'pmc-p-9-14', 'pmc-p-9-15',
    'pmc-p-9-16', 'pmc-p-9-17', 'pmc-p-9-18'
  ],
  homeSquadSelection: {
    captainId: 'pmc-p-10-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-10-1', 'pmc-p-10-2', 'pmc-p-10-3', 'pmc-p-10-4', 'pmc-p-10-5',
      'pmc-p-10-6', 'pmc-p-10-7', 'pmc-p-10-8', 'pmc-p-10-9', 'pmc-p-10-10',
      'pmc-p-10-11'
    ],
    benchPlayers: [
      'pmc-p-10-12', 'pmc-p-10-13', 'pmc-p-10-14', 'pmc-p-10-15', 'pmc-p-10-16',
      'pmc-p-10-17', 'pmc-p-10-18', 'pmc-p-10-19', 'pmc-p-10-20', 'pmc-p-10-21',
      'pmc-p-10-22', 'pmc-p-10-23', 'pmc-p-10-24', 'pmc-p-10-25'
    ],
    validationStatus: 'approved'
  },
  awaySquadSelection: {
    captainId: 'pmc-p-9-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-9-1', 'pmc-p-9-2', 'pmc-p-9-3', 'pmc-p-9-4', 'pmc-p-9-5',
      'pmc-p-9-6', 'pmc-p-9-7', 'pmc-p-9-8', 'pmc-p-9-9', 'pmc-p-9-10',
      'pmc-p-9-11'
    ],
    benchPlayers: [
      'pmc-p-9-12', 'pmc-p-9-13', 'pmc-p-9-14', 'pmc-p-9-15', 'pmc-p-9-16',
      'pmc-p-9-17', 'pmc-p-9-18'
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

const newFixtures = [fixture40, fixture41];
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

https.get(getUrl, { headers: { apikey: key, Authorization: 'Bearer ' + key } }, (res) => {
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

      const req = https.request('https://ixlippjxjecsldkvgqco.supabase.co/rest/v1/pmc_matches_state', {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + key,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        }
      }, (postRes) => {
        console.log('Supabase Cloud update response code:', postRes.statusCode);
      });

      req.on('error', e => console.error('Cloud error:', e));
      req.write(postData);
      req.end();
    } catch (err) {
      console.error('Error parsing cloud response:', err);
    }
  });
});
