const fs = require('fs');
const path = require('path');

const initialMatchesPath = path.join(__dirname, '../data/pmcInitialMatches.json');
const backupPath = path.join(__dirname, '../data/pmc_matches_backup_current.json');

const initialMatches = JSON.parse(fs.readFileSync(initialMatchesPath, 'utf8'));
const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
const backupMatches = backupData.data?.matches || [];

const m47 = backupMatches.find(x => x.id === 'pmc-fixture-47') || initialMatches.find(x => x.id === 'pmc-fixture-47');
const m48 = backupMatches.find(x => x.id === 'pmc-fixture-48') || initialMatches.find(x => x.id === 'pmc-fixture-48');

if (!m47 || !m48) {
  console.error('Missing Quarterfinal fixtures 47/48 for Weymouth Wales FC and Ellerton FC');
  process.exit(1);
}

// Men's Tournament Final: WEYMOUTH WALES FC vs ELLERTON FC
// Mon 30 Nov · 9:00 PM AST -> 2026-12-01T01:00:00.000Z
const finalFixture = {
  id: 'pmc-fixture-49',
  matchNumber: 49,
  externalId: 173,
  date: '2026-12-01T01:00:00.000Z',
  time: '21:00',
  year: '2026-2027',
  round: 'Final',
  matchday: 'Final',
  stage: 'knockout',
  venue: 'Kensington Oval',
  ageGroup: 'PMC',
  tournament: "The Prime Minister's Cup 2026 — Men's Tournament",
  homeTeamId: 'pmc-club-21',
  homeSchoolId: 'pmc-club-21',
  awayTeamId: 'pmc-club-2',
  awaySchoolId: 'pmc-club-2',
  homeTeam: 'WEYMOUTH WALES FC',
  awayTeam: 'ELLERTON FC',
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
  homePlayers: [...(m47.homePlayers || [])],
  awayPlayers: [...(m48.awayPlayers || [])],
  homeSquadSelection: m47.homeSquadSelection ? JSON.parse(JSON.stringify(m47.homeSquadSelection)) : null,
  awaySquadSelection: m48.awaySquadSelection ? JSON.parse(JSON.stringify(m48.awaySquadSelection)) : null,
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
const initFiltered = initialMatches.filter(m => m.id !== finalFixture.id);
initFiltered.push(finalFixture);
fs.writeFileSync(initialMatchesPath, JSON.stringify(initFiltered, null, 2), 'utf8');
console.log('Updated pmcInitialMatches.json, total fixtures:', initFiltered.length);

// 2. Update pmc_matches_backup_current.json
const backupFiltered = backupMatches.filter(m => m.id !== finalFixture.id);
backupFiltered.push(finalFixture);
backupData.data.matches = backupFiltered;
backupData.data.updatedAt = Date.now();
fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
console.log('Updated pmc_matches_backup_current.json, total fixtures:', backupFiltered.length);
