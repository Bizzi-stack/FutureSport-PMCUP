const fs = require('fs');
const path = require('path');
const https = require('https');

const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

const newFixture = {
  id: 'pmc-fixture-37',
  matchNumber: 37,
  date: '2026-10-30T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Round of 16',
  matchday: 'Round of 16',
  stage: 'knockout',
  venue: 'Friendship, St. Michael',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-15',
  awayTeamId: 'pmc-club-28',
  homeTeam: 'EMPIRE CLUB',
  awayTeam: 'IVY ROVERS',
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
    'pmc-p-15-1', 'pmc-p-15-2', 'pmc-p-15-3', 'pmc-p-15-4', 'pmc-p-15-5',
    'pmc-p-15-6', 'pmc-p-15-7', 'pmc-p-15-8', 'pmc-p-15-9', 'pmc-p-15-10',
    'pmc-p-15-11', 'pmc-p-15-12', 'pmc-p-15-13', 'pmc-p-15-14', 'pmc-p-15-15',
    'pmc-p-15-16', 'pmc-p-15-17', 'pmc-p-15-18', 'pmc-p-15-19', 'pmc-p-15-20',
    'pmc-p-15-21', 'pmc-p-15-22', 'pmc-p-15-23', 'pmc-p-15-24', 'pmc-p-15-25'
  ],
  awayPlayers: [
    'pmc-p-28-1', 'pmc-p-28-2', 'pmc-p-28-3', 'pmc-p-28-4', 'pmc-p-28-5',
    'pmc-p-28-6', 'pmc-p-28-7', 'pmc-p-28-8', 'pmc-p-28-9', 'pmc-p-28-10',
    'pmc-p-28-11', 'pmc-p-28-12', 'pmc-p-28-13', 'pmc-p-28-14', 'pmc-p-28-15',
    'pmc-p-28-16', 'pmc-p-28-17', 'pmc-p-28-18'
  ],
  homeSquadSelection: {
    captainId: 'pmc-p-15-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-15-1', 'pmc-p-15-2', 'pmc-p-15-3', 'pmc-p-15-4', 'pmc-p-15-5',
      'pmc-p-15-6', 'pmc-p-15-7', 'pmc-p-15-8', 'pmc-p-15-9', 'pmc-p-15-10',
      'pmc-p-15-11'
    ],
    benchPlayers: [
      'pmc-p-15-12', 'pmc-p-15-13', 'pmc-p-15-14', 'pmc-p-15-15', 'pmc-p-15-16',
      'pmc-p-15-17', 'pmc-p-15-18', 'pmc-p-15-19', 'pmc-p-15-20', 'pmc-p-15-21',
      'pmc-p-15-22', 'pmc-p-15-23', 'pmc-p-15-24', 'pmc-p-15-25'
    ],
    validationStatus: 'approved'
  },
  awaySquadSelection: {
    captainId: 'pmc-p-28-1',
    formation: '4-3-3',
    startingXI: [
      'pmc-p-28-1', 'pmc-p-28-2', 'pmc-p-28-3', 'pmc-p-28-4', 'pmc-p-28-5',
      'pmc-p-28-6', 'pmc-p-28-7', 'pmc-p-28-8', 'pmc-p-28-9', 'pmc-p-28-10',
      'pmc-p-28-11'
    ],
    benchPlayers: [
      'pmc-p-28-12', 'pmc-p-28-13', 'pmc-p-28-14', 'pmc-p-28-15', 'pmc-p-28-16',
      'pmc-p-28-17', 'pmc-p-28-18'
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

// 1. Update pmcInitialMatches.json
const initMatches = JSON.parse(fs.readFileSync(initialMatchesPath, 'utf8'));
const initFiltered = initMatches.filter(m => m.id !== 'pmc-fixture-37');
initFiltered.push(newFixture);
fs.writeFileSync(initialMatchesPath, JSON.stringify(initFiltered, null, 2), 'utf8');
console.log('Updated pmcInitialMatches.json, total fixtures:', initFiltered.length);

// 2. Update pmc_matches_backup_current.json
const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
const backupMatches = (backupData.data?.matches || []).filter(m => m.id !== 'pmc-fixture-37');
backupMatches.push(newFixture);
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
      const cloudFiltered = cloudMatches.filter(m => m.id !== 'pmc-fixture-37');
      cloudFiltered.push(newFixture);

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
