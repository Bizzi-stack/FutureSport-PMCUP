import { useState, useMemo } from 'react';
import { getOfficialsByRole } from '../../data/matchOfficialAccounts';

export default function QuickTestFixtureModal({
    isOpen,
    onClose,
    schools = [],
    teams = [],
    allStudents = [],
    tournament: initialTournament,
    onAddMatch
}) {
    if (!isOpen) return null;

    const detectedTournament = useMemo(() => {
        if (initialTournament) return initialTournament;
        if (teams.some(t => t.ageGroup === 'PMC' || (t.id && t.id.includes('pmc')))) return 'PMC';
        if (teams.some(t => t.ageGroup === 'UCL' || (t.id && t.id.includes('ucl')))) return 'UCL';
        return 'NSSL';
    }, [initialTournament, teams]);

    const [tournamentType, setTournamentType] = useState(detectedTournament);

    const isUcl = tournamentType === 'UCL';
    const isPmc = tournamentType === 'PMC';

    const defaultDiv = isUcl ? 'League Phase' : isPmc ? 'Knockout Stage' : 'U14';
    const [division, setDivision] = useState(defaultDiv);
    const [matchday, setMatchday] = useState(isPmc ? 'Quarterfinals' : 'Matchday 1');
    const [status, setStatus] = useState('halftime'); // 'scheduled' | 'live_1h' | 'halftime' | 'live_2h' | 'completed'
    const [venue, setVenue] = useState(
        isUcl ? 'Santiago Bernabéu, Madrid' : isPmc ? 'Wildey Turf Stadium' : 'Harrison College Field'
    );
    const [autoPopulateLineups, setAutoPopulateLineups] = useState(true);

    // Available officials
    const referees = useMemo(() => getOfficialsByRole('referee'), []);
    const commissioners = useMemo(() => getOfficialsByRole('commissioner'), []);

    const [referee, setReferee] = useState(referees[0]?.name || 'Michael Beckles');
    const [commissioner, setCommissioner] = useState(commissioners[0]?.name || 'Karen Thorne');

    // Filter teams matching the selected tournament / ageGroup
    const divisionTeams = useMemo(() => {
        if (isUcl) {
            return teams.filter(t => t.ageGroup === 'UCL' || (t.id && t.id.includes('ucl')));
        }
        if (isPmc) {
            const pmcTeams = teams.filter(t => t.ageGroup === 'PMC' || (t.id && t.id.includes('pmc')));
            return pmcTeams.length > 0 ? pmcTeams : teams;
        }
        return teams.filter(t => t.ageGroup === division || (typeof t.name === 'string' && t.name.includes(division)));
    }, [teams, division, isUcl, isPmc]);

    const [homeTeamId, setHomeTeamId] = useState(divisionTeams[0]?.id || '');
    const [awayTeamId, setAwayTeamId] = useState(divisionTeams[1]?.id || divisionTeams[0]?.id || '');

    // Synchronize teams when tournament or division changes
    const handleDivisionChange = (newDiv) => {
        setDivision(newDiv);
        const filtered = isUcl ? teams : isPmc ? divisionTeams : teams.filter(t => t.ageGroup === newDiv || (typeof t.name === 'string' && t.name.includes(newDiv)));
        if (filtered.length >= 2) {
            setHomeTeamId(filtered[0].id);
            setAwayTeamId(filtered[1].id);
        } else if (filtered.length === 1) {
            setHomeTeamId(filtered[0].id);
            setAwayTeamId(filtered[0].id);
        }
    };

    const getSchoolName = (teamId) => {
        const team = teams.find(t => t.id === teamId);
        if (!team) return teamId;
        const school = schools.find(s => s.id === team.schoolId || s.id === team.id || s.name === team.name);
        if (isPmc) {
            return school?.name || team.name || teamId;
        }
        return school ? `${school.name} (${team.ageGroup || division})` : (team.name || teamId);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!homeTeamId || !awayTeamId || homeTeamId === awayTeamId) {
            alert('Please select two different teams for the test match.');
            return;
        }

        const matchId = `test-match-${Date.now()}`;
        const now = Date.now();

        // Extract home & away school IDs and team objects
        const homeTeamObj = teams.find(t => t.id === homeTeamId);
        const awayTeamObj = teams.find(t => t.id === awayTeamId);
        const homeSchoolId = homeTeamObj?.schoolId || homeTeamObj?.id || '';
        const awaySchoolId = awayTeamObj?.schoolId || awayTeamObj?.id || '';
        const homeTeamName = getSchoolName(homeTeamId);
        const awayTeamName = getSchoolName(awayTeamId);

        // Auto populate lineups if checked
        let homeSquadSelection = null;
        let awaySquadSelection = null;
        let homePids = [];
        let awayPids = [];
        let homePlayers = [];
        let awayPlayers = [];

        if (autoPopulateLineups) {
            homePlayers = allStudents.filter(s => s.schoolId === homeSchoolId || s.teamId === homeTeamId);
            awayPlayers = allStudents.filter(s => s.schoolId === awaySchoolId || s.teamId === awayTeamId);

            if (homePlayers.length === 0) {
                homePlayers = allStudents.slice(0, 18);
            }
            if (awayPlayers.length === 0) {
                awayPlayers = allStudents.slice(18, 36);
            }

            homePids = homePlayers.map(p => String(p.id));
            awayPids = awayPlayers.map(p => String(p.id));

            homeSquadSelection = {
                startingXI: homePids.slice(0, 11),
                benchPlayers: homePids.slice(11, 18),
                formation: '4-3-3',
                submittedAt: new Date(now - 3600000).toISOString(),
                validationStatus: 'approved',
                captainId: homePids[0] || null
            };

            awaySquadSelection = {
                startingXI: awayPids.slice(0, 11),
                benchPlayers: awayPids.slice(11, 18),
                formation: '4-3-3',
                submittedAt: new Date(now - 3600000).toISOString(),
                validationStatus: 'approved',
                captainId: awayPids[0] || null
            };
        }

        // Determine match status and period
        let finalStatus = 'scheduled';
        let period = '1H';
        let isRunning = false;
        let elapsedOffset = 0;
        let homeScore = 0;
        let awayScore = 0;
        let generatedTimeline = [];
        let playerStats = {};

        const homeShooter1 = homePlayers[0] || { id: homePids[0] || 'hp-1', name: `${homeTeamName} Striker`, jerseyNumber: 9 };
        const homeShooter2 = homePlayers[1] || { id: homePids[1] || 'hp-2', name: `${homeTeamName} Playmaker`, jerseyNumber: 10 };
        const homeShooter3 = homePlayers[4] || { id: homePids[4] || 'hp-5', name: `${homeTeamName} Forward`, jerseyNumber: 11 };
        const awayShooter1 = awayPlayers[0] || { id: awayPids[0] || 'ap-1', name: `${awayTeamName} Striker`, jerseyNumber: 9 };
        const awayShooter2 = awayPlayers[1] || { id: awayPids[1] || 'ap-2', name: `${awayTeamName} Winger`, jerseyNumber: 7 };

        if (status === 'live_1h' || status === 'halftime' || status === 'live_2h' || status === 'completed') {
            finalStatus = (status === 'completed') ? 'completed' : 'live';

            // Generate realistic 1st half events & shots
            generatedTimeline = [
                {
                    id: `sim-${matchId}-s1`,
                    minute: 14,
                    period: '1H',
                    type: 'goal',
                    result: 'goal',
                    team: 'home',
                    teamId: homeTeamId,
                    playerId: homeShooter1.id,
                    playerName: homeShooter1.name,
                    jerseyNumber: homeShooter1.jerseyNumber || 9,
                    x: 24,
                    y: 32, // Top Left Corner
                    goalType: 'foot',
                    assistingPlayerId: homeShooter2.id,
                    assistingPlayerName: homeShooter2.name,
                    timestamp: now - 2200000
                },
                {
                    id: `sim-${matchId}-s2`,
                    minute: 22,
                    period: '1H',
                    type: 'shotOnTarget',
                    result: 'saved',
                    team: 'away',
                    teamId: awayTeamId,
                    playerId: awayShooter1.id,
                    playerName: awayShooter1.name,
                    jerseyNumber: awayShooter1.jerseyNumber || 9,
                    x: 50,
                    y: 45, // Central Saved
                    goalType: 'foot',
                    timestamp: now - 1800000
                },
                {
                    id: `sim-${matchId}-c1`,
                    minute: 27,
                    period: '1H',
                    type: 'yellowCard',
                    team: 'away',
                    teamId: awayTeamId,
                    playerId: awayShooter2.id,
                    playerName: awayShooter2.name,
                    jerseyNumber: awayShooter2.jerseyNumber || 7,
                    detail: 'Tactical foul preventing counter-attack',
                    timestamp: now - 1500000
                },
                {
                    id: `sim-${matchId}-s3`,
                    minute: 33,
                    period: '1H',
                    type: 'goal',
                    result: 'goal',
                    team: 'away',
                    teamId: awayTeamId,
                    playerId: awayShooter2.id,
                    playerName: awayShooter2.name,
                    jerseyNumber: awayShooter2.jerseyNumber || 7,
                    x: 76,
                    y: 84, // Bottom Right Corner
                    goalType: 'foot',
                    timestamp: now - 1200000
                },
                {
                    id: `sim-${matchId}-s4`,
                    minute: 38,
                    period: '1H',
                    type: 'shotBlocked',
                    result: 'blocked',
                    team: 'home',
                    teamId: homeTeamId,
                    playerId: homeShooter3.id,
                    playerName: homeShooter3.name,
                    jerseyNumber: homeShooter3.jerseyNumber || 11,
                    x: 62,
                    y: 55,
                    goalType: 'foot',
                    timestamp: now - 900000
                },
                {
                    id: `sim-${matchId}-s5`,
                    minute: 42,
                    period: '1H',
                    type: 'goal',
                    result: 'goal',
                    team: 'home',
                    teamId: homeTeamId,
                    playerId: homeShooter2.id,
                    playerName: homeShooter2.name,
                    jerseyNumber: homeShooter2.jerseyNumber || 10,
                    x: 30,
                    y: 35, // Top Corner Header
                    goalType: 'header',
                    assistingPlayerId: homeShooter1.id,
                    assistingPlayerName: homeShooter1.name,
                    timestamp: now - 600000
                },
                {
                    id: `sim-${matchId}-s6`,
                    minute: 44,
                    period: '1H',
                    type: 'shotMissed',
                    result: 'missed',
                    team: 'away',
                    teamId: awayTeamId,
                    playerId: awayShooter1.id,
                    playerName: awayShooter1.name,
                    jerseyNumber: awayShooter1.jerseyNumber || 9,
                    x: 6,
                    y: 50, // Wide Left Off-Target
                    goalType: 'foot',
                    timestamp: now - 400000
                }
            ];

            homeScore = 2;
            awayScore = 1;

            if (status === 'live_1h') {
                period = '1H';
                isRunning = true;
                elapsedOffset = 1680; // 28th minute
                // Truncate events past minute 28
                generatedTimeline = generatedTimeline.filter(e => e.minute <= 28);
                homeScore = 1;
                awayScore = 1;
            } else if (status === 'halftime') {
                period = 'HT';
                isRunning = false;
                elapsedOffset = 2700; // 45:00
                generatedTimeline.push({
                    id: `sim-${matchId}-whistle`,
                    minute: 45,
                    period: 'HT',
                    type: 'whistle',
                    label: 'Half Time Whistle',
                    timestamp: now - 300000
                });
            } else if (status === 'live_2h') {
                period = '2H';
                isRunning = true;
                elapsedOffset = 3900; // 65th minute
                generatedTimeline.push(
                    {
                        id: `sim-${matchId}-whistle`,
                        minute: 45,
                        period: 'HT',
                        type: 'whistle',
                        label: 'Half Time Whistle',
                        timestamp: now - 1800000
                    },
                    {
                        id: `sim-${matchId}-s7`,
                        minute: 58,
                        period: '2H',
                        type: 'goal',
                        result: 'goal',
                        team: 'home',
                        teamId: homeTeamId,
                        playerId: homeShooter1.id,
                        playerName: homeShooter1.name,
                        jerseyNumber: homeShooter1.jerseyNumber || 9,
                        x: 80,
                        y: 82,
                        goalType: 'foot',
                        timestamp: now - 600000
                    }
                );
                homeScore = 3;
                awayScore = 1;
            } else if (status === 'completed') {
                period = 'FT';
                isRunning = false;
                elapsedOffset = 5400; // 90 mins
                homeScore = 3;
                awayScore = 1;
            }
        }

        const newMatch = {
            id: matchId,
            tournament: isUcl ? "The Prime Minister's Cup 2026 — Women's Tournament" : isPmc ? "The Prime Minister's Cup" : 'Schools League',
            tournamentId: isUcl ? 'UCL' : isPmc ? 'PMC' : 'NSSL',
            homeTeamId,
            awayTeamId,
            homeSchoolId,
            awaySchoolId,
            homeTeam: homeTeamName,
            awayTeam: awayTeamName,
            ageGroup: isUcl ? 'UCL' : isPmc ? 'PMC' : division,
            division: isPmc ? 'PMC' : division,
            round: isPmc ? `PMC Practice Match · ${status === 'halftime' ? 'Halftime Report Arena' : 'In-Game Arena'}` : division,
            matchday: isPmc ? (status === 'halftime' ? 'Halftime Test Arena' : 'In-Game Realtime Test') : matchday,
            stage: isPmc ? 'knockout' : 'group',
            venue,
            referee,
            commissioner,
            operator: 'Coach/Tester',
            status: finalStatus,
            homeScore,
            awayScore,
            homeSquadSelection,
            awaySquadSelection,
            playerStats,
            events: generatedTimeline,
            timeline: generatedTimeline,
            tombstoneEventIds: [],
            date: new Date().toISOString(),
            isSandboxMatch: !isPmc && !isUcl,
            isUclMatch: isUcl,
            isPmc: isPmc,
            isTestMatch: true,
            createdAt: now,
            updatedAt: now,
            version: 1,
            homePlayers: homePids,
            awayPlayers: awayPids,
            teamSheetApproved: true
        };

        if (finalStatus === 'live') {
            newMatch.currentHalf = period;
            newMatch.matchTime = period === 'HT' ? '45:00' : '28:00';
            newMatch.liveState = {
                period,
                isRunning,
                elapsedOffset,
                possession: {
                    homePct: 54,
                    inContestPct: 14,
                    awayPct: 32,
                    homeSecs: Math.round(elapsedOffset * 0.54),
                    inContestSecs: Math.round(elapsedOffset * 0.14),
                    awaySecs: Math.round(elapsedOffset * 0.32),
                    activeSide: 'home'
                },
                playerStats,
                timeline: generatedTimeline,
                tombstoneEventIds: [],
                version: 1,
                updatedAt: now
            };
        } else if (finalStatus === 'completed') {
            newMatch.completedAt = now;
            newMatch.isFinished = true;
            newMatch.liveState = {
                period: 'FT',
                isRunning: false,
                elapsedOffset: 5400,
                possession: { homePct: 54, inContestPct: 14, awayPct: 32 },
                timeline: generatedTimeline,
                playerStats
            };
        }

        if (onAddMatch) {
            onAddMatch(newMatch);
        }

        onClose();
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.78)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px'
        }}>
            <div className="glass-panel" style={{
                width: '100%', maxWidth: '580px', background: '#090d16', border: '1.5px solid rgba(56, 189, 248, 0.35)',
                borderRadius: '16px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.85)',
                display: 'flex', flexDirection: 'column'
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(16, 185, 129, 0.08))'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '24px' }}>🧪</span>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#38bdf8' }}>
                                Add Testing Fixture &amp; Arena
                            </h3>
                            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                                Instant test fixture for Coaches, Halftime Reports &amp; Realtime In-Game Analysis
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent', border: 'none', color: 'var(--text-muted)',
                            fontSize: '20px', cursor: 'pointer', padding: '4px'
                        }}
                    >
                        ✕
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '80vh', overflowY: 'auto' }}>
                    
                    {/* Tournament Selection */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                            Competition / League
                        </label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {[
                                { key: 'PMC', label: "🏆 Men's PM Cup" },
                                { key: 'NSSL', label: "🏫 Schools League" },
                                { key: 'UCL', label: "👑 Women's PM Cup" }
                            ].map(t => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => {
                                        setTournamentType(t.key);
                                        if (t.key === 'PMC') {
                                            setDivision('Knockout Stage');
                                            setMatchday('Quarterfinals');
                                            setVenue('Wildey Turf Stadium');
                                        } else if (t.key === 'UCL') {
                                            setDivision('League Phase');
                                            setMatchday('Matchday 1');
                                            setVenue('Santiago Bernabéu, Madrid');
                                        } else {
                                            setDivision('U14');
                                            setMatchday('Matchday 1');
                                            setVenue('Harrison College Field');
                                        }
                                    }}
                                    style={{
                                        flex: 1, padding: '8px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: '800',
                                        background: tournamentType === t.key ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.3), rgba(16, 185, 129, 0.2))' : 'rgba(255, 255, 255, 0.05)',
                                        color: tournamentType === t.key ? '#38bdf8' : 'var(--text-secondary)',
                                        border: tournamentType === t.key ? '1.5px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                                        cursor: 'pointer', transition: 'all 0.15s'
                                    }}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Initial Status / Test Mode */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '11px', fontWeight: '800', color: '#fbbf24', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>⚡ Match Starting State (Select for Halftime / Realtime Testing):</span>
                        </label>
                        <select
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                            style={{
                                padding: '10px 14px', borderRadius: '8px', border: '1.5px solid rgba(251, 191, 36, 0.4)',
                                background: 'rgba(245, 158, 11, 0.08)', color: '#ffffff', fontSize: '13px', fontWeight: '700', outline: 'none'
                            }}
                        >
                            <option value="halftime" style={{ background: '#0f172a' }}>
                                ⏸️ Halftime (HT · 45:00 · 2-1 with 1st Half Shot Placements &amp; Stats) [Recommended]
                            </option>
                            <option value="live_1h" style={{ background: '#0f172a' }}>
                                🔴 Live 1st Half (Minute 28 · 1-1 with Live Realtime Ticker &amp; Possession)
                            </option>
                            <option value="live_2h" style={{ background: '#0f172a' }}>
                                🔴 Live 2nd Half (Minute 65 · 3-1 with Realtime Updates)
                            </option>
                            <option value="scheduled" style={{ background: '#0f172a' }}>
                                ⏳ Scheduled (Pre-Match Squad Builder Testing)
                            </option>
                            <option value="completed" style={{ background: '#0f172a' }}>
                                🔒 Completed / Full Time (FT · Post-Game Box Score Testing)
                            </option>
                        </select>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                            {status === 'halftime' && "✓ Pre-populates 6 realistic 1st-half shots with goalmouth coordinates, goals, saves, blocks, yellow cards, and 54%-14%-32% possession."}
                            {status === 'live_1h' && "✓ Starts match at minute 28 with running clock, active live shots, and real-time possession sync."}
                            {status === 'scheduled' && "✓ Starts fixture in scheduled pre-match state ready for lineup submission."}
                        </span>
                    </div>

                    {/* Team Selections */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '11px', fontWeight: '700', color: '#60a5fa', textTransform: 'uppercase' }}>
                                Home Team
                            </label>
                            <select
                                value={homeTeamId}
                                onChange={e => setHomeTeamId(e.target.value)}
                                style={{
                                    padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)',
                                    background: 'rgba(0,0,0,0.35)', color: 'var(--text-primary)', fontSize: '12.5px', outline: 'none'
                                }}
                            >
                                {divisionTeams.map(t => (
                                    <option key={t.id} value={t.id} style={{ background: '#0f172a' }}>
                                        {getSchoolName(t.id)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '11px', fontWeight: '700', color: '#f472b6', textTransform: 'uppercase' }}>
                                Away Team
                            </label>
                            <select
                                value={awayTeamId}
                                onChange={e => setAwayTeamId(e.target.value)}
                                style={{
                                    padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)',
                                    background: 'rgba(0,0,0,0.35)', color: 'var(--text-primary)', fontSize: '12.5px', outline: 'none'
                                }}
                            >
                                {divisionTeams.map(t => (
                                    <option key={t.id} value={t.id} style={{ background: '#0f172a' }}>
                                        {getSchoolName(t.id)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Venue & Referee */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                Venue
                            </label>
                            <input
                                type="text"
                                value={venue}
                                onChange={e => setVenue(e.target.value)}
                                style={{
                                    padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)',
                                    background: 'rgba(0,0,0,0.35)', color: 'var(--text-primary)', fontSize: '12.5px', outline: 'none'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                Assigned Referee
                            </label>
                            <select
                                value={referee}
                                onChange={e => setReferee(e.target.value)}
                                style={{
                                    padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)',
                                    background: 'rgba(0,0,0,0.35)', color: 'var(--text-primary)', fontSize: '12.5px', outline: 'none'
                                }}
                            >
                                {referees.map(r => (
                                    <option key={r.id || r.name} value={r.name} style={{ background: '#0f172a' }}>{r.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Prepopulate Lineup Checkbox */}
                    <label style={{
                        display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer',
                        padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)'
                    }}>
                        <input
                            type="checkbox"
                            checked={autoPopulateLineups}
                            onChange={e => setAutoPopulateLineups(e.target.checked)}
                            style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '12.5px', color: 'var(--text-primary)', fontWeight: '700' }}>
                                Pre-populate official starting XI &amp; bench rosters
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                Fills rosters and generates player-attributed shots ready for live analysis.
                            </span>
                        </div>
                    </label>

                    {/* Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '10px 16px', borderRadius: '8px', background: 'transparent',
                                color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.15)',
                                fontSize: '13px', fontWeight: '600', cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            style={{
                                padding: '10px 22px', borderRadius: '8px',
                                background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                                color: '#ffffff', border: 'none', fontSize: '13px', fontWeight: '800',
                                cursor: 'pointer', boxShadow: '0 4px 14px rgba(56, 189, 248, 0.4)',
                                display: 'flex', alignItems: 'center', gap: '6px'
                            }}
                        >
                            <span>+</span> Create Test Fixture
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
