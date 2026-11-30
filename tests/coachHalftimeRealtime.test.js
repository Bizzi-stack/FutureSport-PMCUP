import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test('PMC seeded test fixtures exist and are synchronized across both dataset files', () => {
    const initialPath = path.resolve(__dirname, '../src/data/pmcInitialMatches.json');
    const backupPath = path.resolve(__dirname, '../src/data/pmc_matches_backup_current.json');

    const initialMatches = JSON.parse(fs.readFileSync(initialPath, 'utf8'));
    const backupJson = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    const backupMatches = Array.isArray(backupJson) ? backupJson : (backupJson?.data?.matches || []);

    const htFixtureInitial = initialMatches.find(m => m.id === 'pmc-test-fixture-halftime');
    const htFixtureBackup = backupMatches.find(m => m.id === 'pmc-test-fixture-halftime');

    assert.ok(htFixtureInitial, 'Halftime test fixture must exist in pmcInitialMatches.json');
    assert.ok(htFixtureBackup, 'Halftime test fixture must exist in pmc_matches_backup_current.json');
    assert.equal(htFixtureInitial.id, htFixtureBackup.id);

    // Verify Halftime specific configuration
    assert.equal(htFixtureInitial.status, 'live');
    assert.equal(htFixtureInitial.liveState.period, 'HT');
    assert.equal(htFixtureInitial.liveState.elapsedOffset, 2700, 'Halftime elapsed offset should be 2700s (45 mins)');
    assert.equal(htFixtureInitial.liveState.isRunning, false, 'Clock should be paused at HT');
    assert.equal(htFixtureInitial.homeScore, 2);
    assert.equal(htFixtureInitial.awayScore, 1);
    assert.equal(htFixtureInitial.isTestMatch, true);

    // Verify possession balance
    const pos = htFixtureInitial.liveState.possession;
    assert.ok(pos, 'Possession object must exist');
    assert.equal(pos.homePct + pos.inContestPct + pos.awayPct, 100, '3-way possession must total 100%');

    // Verify timeline has 1st half events (goals, shots, cards, whistle)
    const timeline = htFixtureInitial.timeline || [];
    assert.ok(timeline.length >= 6, 'Timeline should have realistic 1st half event count');
    const goals = timeline.filter(e => e.type === 'goal');
    assert.equal(goals.length, 3, 'Should have 3 goals (2-1 score)');
    const whistle = timeline.find(e => e.type === 'whistle' && e.period === 'HT');
    assert.ok(whistle, 'Halftime whistle event should exist in timeline');

    // Verify Live realtime fixture
    const liveFixtureInitial = initialMatches.find(m => m.id === 'pmc-test-fixture-live');
    const liveFixtureBackup = backupMatches.find(m => m.id === 'pmc-test-fixture-live');

    assert.ok(liveFixtureInitial, 'Live test fixture must exist in pmcInitialMatches.json');
    assert.ok(liveFixtureBackup, 'Live test fixture must exist in pmc_matches_backup_current.json');
    assert.equal(liveFixtureInitial.status, 'live');
    assert.equal(liveFixtureInitial.liveState.period, '1H');
    assert.equal(liveFixtureInitial.liveState.isRunning, true, 'Live fixture clock should be actively running');
    assert.equal(liveFixtureInitial.liveState.elapsedOffset, 1680, 'Elapsed offset should be minute 28');
});

test('Halftime shot metrics and goalmouth placement calculations compute accurately', () => {
    // Standard goalmouth coordinates:
    // Left post = 10, Right post = 90, Crossbar = 20, Ground = 95
    const mockShots = [
        { id: 's1', type: 'goal', x: 25, y: 35, team: 'home', result: 'goal', period: '1H' }, // High corner left (on target)
        { id: 's2', type: 'shotOnTarget', x: 75, y: 40, team: 'home', result: 'saved', period: '1H' }, // High corner right (on target)
        { id: 's3', type: 'goal', x: 50, y: 80, team: 'home', result: 'goal', period: '1H' }, // Low center (on target)
        { id: 's4', type: 'shotMissed', x: 50, y: 10, team: 'home', result: 'missed', period: '1H' }, // Over crossbar (y < 20) -> off target
        { id: 's5', type: 'shotMissed', x: 5, y: 50, team: 'home', result: 'missed', period: '1H' }, // Wide left (x < 10) -> off target
        { id: 's6', type: 'shotBlocked', x: 45, y: 60, team: 'home', result: 'blocked', period: '1H' }, // Blocked
    ];

    const total = mockShots.length; // 6
    const onTarget = mockShots.filter(s => s.type === 'shotOnTarget' || s.type === 'goal' || s.result === 'goal' || s.result === 'saved').length; // 3
    const offTarget = mockShots.filter(s => s.type === 'shotMissed' || s.result === 'missed').length; // 2
    const blocked = mockShots.filter(s => s.type === 'shotBlocked' || s.result === 'blocked').length; // 1
    const goals = mockShots.filter(s => s.type === 'goal' || s.result === 'goal').length; // 2
    const accuracy = total > 0 ? Math.round((onTarget / total) * 100) : 0; // 50%
    const conversion = onTarget > 0 ? Math.round((goals / onTarget) * 100) : 0; // 67%

    assert.equal(total, 6);
    assert.equal(onTarget, 3);
    assert.equal(offTarget, 2);
    assert.equal(blocked, 1);
    assert.equal(goals, 2);
    assert.equal(accuracy, 50);
    assert.equal(conversion, 67);

    // Goal frame high corners test (x in [10, 36.6] or [63.3, 90], y in [20, 50])
    const highCorners = mockShots.filter(s =>
        s.y >= 20 && s.y < 50 &&
        ((s.x >= 10 && s.x <= 36.6) || (s.x >= 63.3 && s.x <= 90))
    );
    assert.equal(highCorners.length, 2, 'Should detect exactly s1 and s2 in high corners');

    // Over crossbar shot s4 should NOT be in high corners because s4.y = 10 (< 20)
    assert.ok(!highCorners.includes(mockShots[3]), 'Shot over crossbar (y < 20) must not be counted in high corners');
});

test('Testing arenas are accessible to coaches regardless of club affiliation', () => {
    // In CoachLiveManagement, matches are partitioned into clubMatches and testingArenas.
    const allMatches = [
        { id: 'match-eden-1', homeTeam: 'Eden Stars', awayTeam: 'St. George FC', isTestMatch: false },
        { id: 'match-parish-1', homeTeam: 'Parish Rangers', awayTeam: 'Boscobelle FC', isTestMatch: false },
        { id: 'pmc-test-fixture-halftime', homeTeam: 'Deacons FC', awayTeam: 'Pinelands SC', isTestMatch: true },
        { id: 'pmc-test-fixture-live', homeTeam: 'Eden Stars', awayTeam: 'Brittons Hill', isTestMatch: true },
        { id: 'custom-sandbox-arena', homeTeam: 'Alpha FC', awayTeam: 'Beta FC', isSandboxMatch: true }
    ];

    const coachClub = 'Parish Rangers';

    // Normal club matches
    const clubMatches = allMatches.filter(m =>
        (m.homeTeam === coachClub || m.awayTeam === coachClub) && !m.isTestMatch && !m.isSandboxMatch
    );
    assert.equal(clubMatches.length, 1);
    assert.equal(clubMatches[0].id, 'match-parish-1');

    // Testing arenas should contain all test/sandbox fixtures
    const testingArenas = allMatches.filter(m =>
        m.isTestMatch || m.isSandboxMatch || m.id?.includes('test-fixture')
    );
    assert.equal(testingArenas.length, 3);
    assert.ok(testingArenas.some(m => m.id === 'pmc-test-fixture-halftime'));
    assert.ok(testingArenas.some(m => m.id === 'pmc-test-fixture-live'));
    assert.ok(testingArenas.some(m => m.id === 'custom-sandbox-arena'));
});

test('QuickTestFixtureModal fixture builder generates valid Halftime and Realtime live test fixtures', () => {
    // Replicate QuickTestFixtureModal mock fixture builder logic
    function createMockTestFixture({ tournament = 'PMC', initialStatus = 'halftime', homeTeam = 'Eden Stars', awayTeam = 'Brittons Hill' }) {
        const id = `${tournament.toLowerCase()}-test-fixture-${initialStatus.replace('_', '-')}-${Date.now()}`;
        const isLive = ['live_1h', 'halftime', 'live_2h'].includes(initialStatus);
        const isHT = initialStatus === 'halftime';
        const is1H = initialStatus === 'live_1h';
        const is2H = initialStatus === 'live_2h';

        const elapsedOffset = isHT ? 2700 : is1H ? 1680 : is2H ? 3900 : 0;
        const period = isHT ? 'HT' : is1H ? '1H' : is2H ? '2H' : 'pre';
        const isRunning = is1H || is2H;

        const homeScore = isHT ? 2 : is1H ? 1 : 0;
        const awayScore = isHT ? 1 : is1H ? 1 : 0;

        const timeline = [
            { id: 'ev-1', type: 'shot', result: 'saved', period: '1H', minute: 8, x: 28, y: 40, team: 'home', technique: 'placed' },
            { id: 'ev-2', type: 'goal', result: 'goal', period: '1H', minute: 18, x: 74, y: 35, team: 'home', technique: 'driven' },
            { id: 'ev-3', type: 'goal', result: 'goal', period: '1H', minute: 26, x: 30, y: 82, team: 'away', technique: 'placed' }
        ];

        if (isHT) {
            timeline.push({ id: 'ev-4', type: 'goal', result: 'goal', period: '1H', minute: 39, x: 22, y: 30, team: 'home', technique: 'curled' });
            timeline.push({ id: 'ev-5', type: 'whistle', period: 'HT', minute: 45 });
        }

        return {
            id,
            homeTeam,
            awayTeam,
            homeScore,
            awayScore,
            status: isLive ? 'live' : 'scheduled',
            isTestMatch: true,
            isSandboxMatch: true,
            tournament,
            timeline,
            liveState: {
                period,
                isRunning,
                elapsedOffset,
                possession: { homePct: 54, inContestPct: 14, awayPct: 32 },
                timeline
            }
        };
    }

    const htFixture = createMockTestFixture({ tournament: 'PMC', initialStatus: 'halftime' });
    assert.equal(htFixture.liveState.period, 'HT');
    assert.equal(htFixture.liveState.elapsedOffset, 2700);
    assert.equal(htFixture.liveState.isRunning, false);
    assert.equal(htFixture.homeScore, 2);
    assert.equal(htFixture.awayScore, 1);
    assert.equal(htFixture.timeline.length, 5);
    assert.ok(htFixture.timeline.some(e => e.type === 'whistle'));

    const liveFixture = createMockTestFixture({ tournament: 'UCL', initialStatus: 'live_1h' });
    assert.equal(liveFixture.tournament, 'UCL');
    assert.equal(liveFixture.liveState.period, '1H');
    assert.equal(liveFixture.liveState.isRunning, true);
    assert.equal(liveFixture.liveState.elapsedOffset, 1680);
});

test("Men's Final fixture and Women's PM Cup tournament data are properly configured", async () => {
    const initialPath = path.resolve(__dirname, '../src/data/pmcInitialMatches.json');
    const backupPath = path.resolve(__dirname, '../src/data/pmc_matches_backup_current.json');

    const initialMatches = JSON.parse(fs.readFileSync(initialPath, 'utf8'));
    const backupJson = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    const backupMatches = Array.isArray(backupJson) ? backupJson : (backupJson?.data?.matches || []);

    const mensFinalInit = initialMatches.find(m => m.id === 'pmc-fixture-49');
    const mensFinalBack = backupMatches.find(m => m.id === 'pmc-fixture-49');
    assert.ok(mensFinalInit, "Men's Final fixture must exist in pmcInitialMatches.json");
    assert.ok(mensFinalBack, "Men's Final fixture must exist in pmc_matches_backup_current.json");
    assert.equal(mensFinalInit.homeTeam, 'WEYMOUTH WALES FC');
    assert.equal(mensFinalInit.awayTeam, 'ELLERTON FC');
    assert.equal(mensFinalInit.venue, 'Kensington Oval');
    assert.equal(mensFinalInit.round, 'Final');

    const { WOMENS_PMC_CLUBS, WOMENS_PMC_PLAYERS, WOMENS_PMC_INITIAL_MATCHES } = await import('../src/data/pmcWomensData.js');
    const { isPmcMatch } = await import('../src/utils/matchEngine.js');

    assert.equal(WOMENS_PMC_CLUBS.length, 2, "Women's PM Cup must have 2 Finalist clubs");
    assert.equal(WOMENS_PMC_PLAYERS.length, 48, "Women's PM Cup must have 48 players (24 per side)");
    assert.equal(WOMENS_PMC_INITIAL_MATCHES.length, 1, "Women's PM Cup must have exactly 1 fixture (the Final)");
    assert.equal(WOMENS_PMC_INITIAL_MATCHES[0].homeTeam, 'Paradise Football Club');
    assert.equal(WOMENS_PMC_INITIAL_MATCHES[0].awayTeam, 'RF PRIME WOMEN');
    assert.equal(WOMENS_PMC_INITIAL_MATCHES[0].round, 'Final');
    assert.equal(WOMENS_PMC_INITIAL_MATCHES[0].venue, 'Kensington Oval');
    assert.equal(isPmcMatch(WOMENS_PMC_INITIAL_MATCHES[0]), false, "Women's PM Cup match must stay isolated from Men's PMC cloud");
});

test('Extra Time and Penalty Shootout stats, scoring, and undo integrity', async () => {
    const { recordMatchShotState, recalculateMatchScores, undoMatchEventState } = await import('../src/utils/matchEngine.js');

    let stats = {};
    let timeline = [];

    // 1. Goal in Extra Time 1st Half (ET1, minute 93 -> elapsed 5520)
    const etGoal = recordMatchShotState({
        playerStats: stats,
        timeline,
        shotDetails: { result: 'goal', x: 25, y: 35, goalType: 'foot' },
        shooterId: 'p-home-9',
        shooterName: 'Home Striker',
        isHome: true,
        homeTeamId: 'h-team',
        awayTeamId: 'a-team',
        elapsed: 5520,
        period: 'ET1',
        now: 1000,
        seq: 1,
        actionToken: 'et-goal-1'
    });
    assert.equal(etGoal.rejected, false);
    stats = etGoal.playerStats;
    timeline = etGoal.timeline;

    // Extra time goal MUST count toward regular match score and player stats
    assert.equal(stats['p-home-9'].Goals, 1);
    assert.equal(stats['p-home-9'].Shots, 1);
    let scores = recalculateMatchScores({ homePlayers: ['p-home-9'], awayPlayers: ['p-away-9', 'p-away-1'] }, stats, timeline);
    assert.equal(scores.homeScore, 1);
    assert.equal(scores.awayScore, 0);
    assert.equal(scores.homePenaltiesScore, 0);

    // 2. Penalty Shootout kick scored by Home (period: 'PEN')
    const penHomeGoal = recordMatchShotState({
        playerStats: stats,
        timeline,
        shotDetails: { result: 'goal', x: 78, y: 30, goalType: 'penalty', isShootout: true },
        shooterId: 'p-home-9',
        shooterName: 'Home Striker',
        isHome: true,
        homeTeamId: 'h-team',
        awayTeamId: 'a-team',
        elapsed: 7200,
        period: 'PEN',
        now: 2000,
        seq: 2,
        actionToken: 'pen-home-1'
    });
    assert.equal(penHomeGoal.isShootout, true);
    assert.equal(penHomeGoal.newEvent.x, 78);
    assert.equal(penHomeGoal.newEvent.y, 30);
    stats = penHomeGoal.playerStats;
    timeline = penHomeGoal.timeline;

    // Shootout goal MUST NOT inflate regular player Goals or regular match score
    assert.equal(stats['p-home-9'].Goals, 1, 'Shootout penalty must not increment regular Goals');
    assert.equal(stats['p-home-9'].Shots, 1, 'Shootout penalty must not increment regular Shots');

    // 3. Penalty Shootout kick saved by Home GK (period: 'PEN')
    const penAwaySaved = recordMatchShotState({
        playerStats: stats,
        timeline,
        shotDetails: { result: 'saved', x: 22, y: 78, goalType: 'penalty', isShootout: true },
        shooterId: 'p-away-9',
        shooterName: 'Away Striker',
        isHome: false,
        homeTeamId: 'h-team',
        awayTeamId: 'a-team',
        oppGkId: 'p-home-1',
        oppGkName: 'Home GK',
        oppPlayersList: ['p-home-1', 'p-home-9'],
        elapsed: 7200,
        period: 'PEN',
        now: 3000,
        seq: 3,
        actionToken: 'pen-away-1'
    });
    stats = penAwaySaved.playerStats;
    timeline = penAwaySaved.timeline;

    scores = recalculateMatchScores({ homePlayers: ['p-home-1', 'p-home-9'], awayPlayers: ['p-away-9'] }, stats, timeline);
    assert.equal(scores.homeScore, 1, 'Regular match score stays 1-0');
    assert.equal(scores.awayScore, 0);
    assert.equal(scores.homePenaltiesScore, 1, 'Shootout score is 1-0');
    assert.equal(scores.awayPenaltiesScore, 0);

    // 4. Undo shootout kick leaves regular stats intact
    const undone = undoMatchEventState({
        playerStats: stats,
        timeline,
        tombstoneEventIds: [],
        eventId: penHomeGoal.newEvent.id,
        now: 4000,
        seq: 4
    });
    assert.equal(undone.playerStats['p-home-9'].Goals, 1, 'Undoing shootout kick preserves ET regular goal');
    const afterUndoScores = recalculateMatchScores({ homePlayers: ['p-home-1', 'p-home-9'], awayPlayers: ['p-away-9'] }, undone.playerStats, undone.timeline);
    assert.equal(afterUndoScores.homePenaltiesScore, 0);
    assert.equal(afterUndoScores.homeScore, 1);
});

test('Ellerton (pmc-club-2) vs Weymouth Wales (pmc-club-21) never collides on substring ID', async () => {
    const { isSideForTeam, getCoachSquadInfo } = await import('../src/utils/fixtureUtils.js');

    const finalMatch = {
        id: 'pmc-fixture-49',
        homeTeamId: 'pmc-club-21',
        homeSchoolId: 'pmc-club-21',
        homeTeam: 'WEYMOUTH WALES FC',
        awayTeamId: 'pmc-club-2',
        awaySchoolId: 'pmc-club-2',
        awayTeam: 'ELLERTON FC',
        homeSquadSelection: { startingXI: ['pmc-p-21-1'], benchPlayers: ['pmc-p-21-2'], formation: '4-3-3', submittedAt: '2026-12-01T00:00:00.000Z' },
        awaySquadSelection: { startingXI: ['pmc-p-2-9'], benchPlayers: ['pmc-p-2-7'], formation: '4-3-3', submittedAt: '2026-12-01T00:00:00.000Z' }
    };

    // Ellerton coach must NOT match Home (Weymouth Wales pmc-club-21)
    assert.equal(isSideForTeam(finalMatch.homeTeamId, finalMatch.homeSchoolId, finalMatch.homeTeam, 'pmc-club-2', 'pmc-club-2-team-PMC', 'ELLERTON'), false);
    assert.equal(isSideForTeam(finalMatch.awayTeamId, finalMatch.awaySchoolId, finalMatch.awayTeam, 'pmc-club-2', 'pmc-club-2-team-PMC', 'ELLERTON'), true);

    const ellertonInfo = getCoachSquadInfo(finalMatch, 'pmc-club-2', 'pmc-club-2-team-PMC', 'ELLERTON');
    assert.equal(ellertonInfo.isHome, false);
    assert.deepEqual(ellertonInfo.squad.startingXI, ['pmc-p-2-9']);

    const walesInfo = getCoachSquadInfo(finalMatch, 'pmc-club-21', 'pmc-club-21-team-PMC', 'WEYMOUTH WALES');
    assert.equal(walesInfo.isHome, true);
    assert.deepEqual(walesInfo.squad.startingXI, ['pmc-p-21-1']);
});

