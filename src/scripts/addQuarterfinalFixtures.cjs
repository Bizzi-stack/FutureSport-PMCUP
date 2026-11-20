const fs = require('fs');
const path = require('path');
const https = require('https');

const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
const backupMatches = backupData.data?.matches || [];

const m37 = backupMatches.find(x => x.matchNumber === 37);
const m38 = backupMatches.find(x => x.matchNumber === 38);
const m39 = backupMatches.find(x => x.matchNumber === 39);
const m40 = backupMatches.find(x => x.matchNumber === 40);
const m41 = backupMatches.find(x => x.matchNumber === 41);
const m42 = backupMatches.find(x => x.matchNumber === 42);
const m43 = backupMatches.find(x => x.matchNumber === 43);
const m44 = backupMatches.find(x => x.matchNumber === 44);

if (!m37 || !m38 || !m39 || !m40 || !m41 || !m42 || !m43 || !m44) {
  console.error('Missing one or more Round of 16 matches (37-44)');
  process.exit(1);
}

// QF 1: Empire Club (Winner R16 #1) vs Britton's Hill United (Winner R16 #2)
// Thu 19 Nov · 7:00 PM AST -> 2026-11-19T23:00:00.000Z
const fixture45 = {
  id: 'pmc-fixture-45',
  matchNumber: 45,
  qfNumber: 1,
  date: '2026-11-19T23:00:00.000Z',
  time: '19:00',
  year: '2026-2027',
  round: 'Quarterfinals',
  matchday: 'Quarterfinals',
  stage: 'knockout',
  venue: 'Friendship, St. Michael',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-15',
  awayTeamId: 'pmc-club-5',
  homeTeam: 'EMPIRE CLUB',
  awayTeam: "BRITTON'S HILL UNITED",
  homeSeed: 'Winner of Round of 16 #1',
  awaySeed: 'Winner of Round of 16 #2',
  bracketNote: 'Winner of Round of 16 #1 · Winner of Round of 16 #2',
  nextStage: 'Winner -> Semifinals · 1',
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
  homePlayers: [...m37.homePlayers],
  awayPlayers: [...m38.homePlayers],
  homeSquadSelection: JSON.parse(JSON.stringify(m37.homeSquadSelection)),
  awaySquadSelection: JSON.parse(JSON.stringify(m38.homeSquadSelection)),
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

// QF 2: Paradise FC (Winner R16 #3) vs Pride of Gall Hill (Winner R16 #4)
// Thu 19 Nov · 9:00 PM AST -> 2026-11-20T01:00:00.000Z
const fixture46 = {
  id: 'pmc-fixture-46',
  matchNumber: 46,
  qfNumber: 2,
  date: '2026-11-20T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Quarterfinals',
  matchday: 'Quarterfinals',
  stage: 'knockout',
  venue: 'Friendship, St. Michael',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-14',
  awayTeamId: 'pmc-club-9',
  homeTeam: 'PARADISE FC',
  awayTeam: 'PRIDE OF GALL HILL',
  homeSeed: 'Winner of Round of 16 #3',
  awaySeed: 'Winner of Round of 16 #4',
  bracketNote: 'Winner of Round of 16 #3 · Winner of Round of 16 #4',
  nextStage: 'Winner -> Semifinals · 2',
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
  homePlayers: [...m39.homePlayers],
  awayPlayers: [...m41.awayPlayers],
  homeSquadSelection: JSON.parse(JSON.stringify(m39.homeSquadSelection)),
  awaySquadSelection: JSON.parse(JSON.stringify(m41.awaySquadSelection)),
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

// QF 3: Weymouth Wales FC (Winner R16 #5) vs Kickstart Rush (Winner R16 #6)
// Fri 20 Nov · 7:00 PM AST -> 2026-11-20T23:00:00.000Z
const fixture47 = {
  id: 'pmc-fixture-47',
  matchNumber: 47,
  qfNumber: 3,
  date: '2026-11-20T23:00:00.000Z',
  time: '19:00',
  year: '2026-2027',
  round: 'Quarterfinals',
  matchday: 'Quarterfinals',
  stage: 'knockout',
  venue: 'Friendship, St. Michael',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-21',
  awayTeamId: 'pmc-club-13',
  homeTeam: 'WEYMOUTH WALES FC',
  awayTeam: 'KICKSTART RUSH',
  homeSeed: 'Winner of Round of 16 #5',
  awaySeed: 'Winner of Round of 16 #6',
  bracketNote: 'Winner of Round of 16 #5 · Winner of Round of 16 #6',
  nextStage: 'Winner -> Semifinals · 1',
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
  homePlayers: [...m40.homePlayers],
  awayPlayers: [...m42.awayPlayers],
  homeSquadSelection: JSON.parse(JSON.stringify(m40.homeSquadSelection)),
  awaySquadSelection: JSON.parse(JSON.stringify(m42.awaySquadSelection)),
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

// QF 4: St. Andrew Lions (Winner R16 #7) vs Ellerton FC (Winner R16 #8)
// Fri 20 Nov · 9:00 PM AST -> 2026-11-21T01:00:00.000Z
const fixture48 = {
  id: 'pmc-fixture-48',
  matchNumber: 48,
  qfNumber: 4,
  date: '2026-11-21T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Quarterfinals',
  matchday: 'Quarterfinals',
  stage: 'knockout',
  venue: 'Friendship, St. Michael',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup",
  homeTeamId: 'pmc-club-1',
  awayTeamId: 'pmc-club-2',
  homeTeam: 'ST. ANDREW LIONS',
  awayTeam: 'ELLERTON FC',
  homeSeed: 'Winner of Round of 16 #7',
  awaySeed: 'Winner of Round of 16 #8',
  bracketNote: 'Winner of Round of 16 #7 · Winner of Round of 16 #8',
  nextStage: 'Winner -> Semifinals · 2',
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
  homePlayers: [...m43.homePlayers],
  awayPlayers: [...m44.homePlayers],
  homeSquadSelection: JSON.parse(JSON.stringify(m43.homeSquadSelection)),
  awaySquadSelection: JSON.parse(JSON.stringify(m44.homeSquadSelection)),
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

const newFixtures = [fixture45, fixture46, fixture47, fixture48];
const targetIds = newFixtures.map(f => f.id);

console.log('Quarterfinal fixtures prepared:');
newFixtures.forEach(f => {
  console.log(`- [${f.id}] Match ${f.matchNumber} (QF ${f.qfNumber}): ${f.homeTeam} vs ${f.awayTeam} | ${f.time} | ${f.venue}`);
});

// 1. Update pmcInitialMatches.json
const initMatches = JSON.parse(fs.readFileSync(initialMatchesPath, 'utf8'));
const initFiltered = initMatches.filter(m => !targetIds.includes(m.id));
initFiltered.push(...newFixtures);
fs.writeFileSync(initialMatchesPath, JSON.stringify(initFiltered, null, 2), 'utf8');
console.log('Updated pmcInitialMatches.json, total fixtures:', initFiltered.length);

// 2. Update pmc_matches_backup_current.json
const updatedBackupMatches = backupMatches.filter(m => !targetIds.includes(m.id));
updatedBackupMatches.push(...newFixtures);
backupData.data.matches = updatedBackupMatches;
backupData.data.updatedAt = Date.now();
fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
console.log('Updated pmc_matches_backup_current.json, total fixtures:', updatedBackupMatches.length);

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
        console.error('Cloud post error:', e);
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
  console.error('Cloud get error:', e);
  process.exit(1);
});
