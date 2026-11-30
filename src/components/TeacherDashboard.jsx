import { useState, useEffect, useMemo } from 'react';
import { generateTeacherAlerts } from '../utils/interventionEngine';
import DataEntryPanel from './DataEntryPanel';
import RegisterPlayerModal from './RegisterPlayerModal';
import CreateSquadModal from './CreateSquadModal';
import MatchdaySquadSelection from './MatchdaySquadSelection';
import LeagueTable from './LeagueTable';
import CoachLiveManagement from './match/CoachLiveManagement';
import CoachPostGameStatsHub from './coach/CoachPostGameStatsHub';
import CoachDataHub from './coach/CoachDataHub';
import UploadPlayerRosterModal from './UploadPlayerRosterModal';
import { downloadPlayerCsvTemplate } from '../utils/playerCsvImport';
import { isMatchForTeam, isMatchFinished, getRelevantCoachMatch, getCoachSquadInfo } from '../utils/fixtureUtils';

export default function TeacherDashboard({ 
    students, year, term, subjects, settings,
    onStudentClick, onDataUpdate, onRemoveSubject, onRemoveStudent, onAddSubjectClick,
    onOpenLogShotModal,
    schoolId, schools, allTeams, onAddTeam, onAddPlayer, onImportPlayers,
    userRole, matches, allPlayers, onUpdateMatch, selectedClassroom, readOnly = false,
    onOpenQuickTest, onAddMatches
}) {
    const [alerts, setAlerts] = useState([]);
    const [dismissedIds, setDismissedIds] = useState(new Set());
    const [mainTab, setMainTab] = useState('stats_hub'); // 'stats_hub' | 'overview' | 'registration' | 'data' | 'matchday'
    const [hubMode, setHubMode] = useState('data_hub'); // 'data_hub' | 'post_game'
    const [selectedActiveMatchId, setSelectedActiveMatchId] = useState(null);

    const [showRegisterPlayer, setShowRegisterPlayer] = useState(false);
    const [showCreateSquad, setShowCreateSquad] = useState(false);
    const [showUploadCsvModal, setShowUploadCsvModal] = useState(false);

    // Generate alerts whenever the core data changes
    useEffect(() => {
        const generated = generateTeacherAlerts(students, year, term);
        setAlerts(generated);
    }, [students, year, term]);

    const activeAlerts = alerts.filter(a => !dismissedIds.has(a.id));

    // Resolve testing arenas (Halftime report & realtime analysis practice games)
    const testingArenas = useMemo(() => {
        return (matches || []).filter(m => 
            m.isTestMatch === true || 
            m.isSandboxMatch === true || 
            (m.id && String(m.id).includes('test-fixture'))
        );
    }, [matches]);

    // Resolve the relevant fixture for the coach based on live status or latest submitted Starting XI
    const relevantCoachMatch = useMemo(() => {
        if (userRole !== 'coach') return null;
        const schoolObj = (schools || []).find(s => s.id === schoolId || s.name === schoolId);
        const teamObj = (allTeams || []).find(t => t.id === selectedClassroom || t.name === selectedClassroom);

        return getRelevantCoachMatch(matches, schoolId, teamObj?.id || selectedClassroom, schoolObj?.name);
    }, [matches, schoolId, selectedClassroom, userRole, schools, allTeams]);

    // Active fixture can be explicitly chosen by the coach (e.g. testing arena) or defaulted to relevant match
    const activeMatch = useMemo(() => {
        if (selectedActiveMatchId) {
            const found = (matches || []).find(m => m.id === selectedActiveMatchId);
            if (found) return found;
        }
        return relevantCoachMatch;
    }, [selectedActiveMatchId, matches, relevantCoachMatch]);

    // Check if the currently active match is an active live match (e.g. Halftime or running clock)
    const liveMatch = useMemo(() => {
        if (!activeMatch) return null;
        if (activeMatch.status === 'live' && !isMatchFinished(activeMatch)) {
            return activeMatch;
        }
        return null;
    }, [activeMatch]);

    // Squad and submission details for the active match
    const relevantMatchSquadInfo = useMemo(() => {
        if (!activeMatch) return null;
        const schoolObj = (schools || []).find(s => s.id === schoolId || s.name === schoolId);
        const teamObj = (allTeams || []).find(t => t.id === selectedClassroom || t.name === selectedClassroom);
        return getCoachSquadInfo(activeMatch, schoolId, teamObj?.id || selectedClassroom, schoolObj?.name);
    }, [activeMatch, schoolId, selectedClassroom, schools, allTeams]);

    const isRelevantMatchFinished = useMemo(() => {
        return isMatchFinished(activeMatch);
    }, [activeMatch]);

    // Official fixtures for coach's club
    const coachOfficialMatches = useMemo(() => {
        const schoolObj = (schools || []).find(s => s.id === schoolId || s.name === schoolId);
        const teamObj = (allTeams || []).find(t => t.id === selectedClassroom || t.name === selectedClassroom);
        return (matches || []).filter(m => 
            isMatchForTeam(m, schoolId, teamObj?.id || selectedClassroom, schoolObj?.name) &&
            !m.isTestMatch && !m.isSandboxMatch && !String(m.id || '').includes('test-fixture')
        );
    }, [matches, schoolId, selectedClassroom, schools, allTeams]);


    // Auto-switch coach to 'live' tab when their match goes live
    useEffect(() => {
        if (liveMatch && userRole === 'coach') {
            setMainTab('live');
        }
    }, [liveMatch?.id, userRole]);

    const handleDismiss = (id) => {
        setDismissedIds(prev => {
            const next = new Set(prev);
            next.add(id);
            return next;
        });
    };

    // Calculate Z-Scores for simple display
    const zScores = useMemo(() => {
        const scores = {};
        students.forEach(s => {
            const g = s.performance?.[year]?.[term];
            if (!g) return;
            const v = Object.values(g).filter(x => x > 0);
            if (v.length) scores[s.id] = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
        });

        const validScores = Object.values(scores);
        if (validScores.length === 0) return {};

        const mean = validScores.reduce((a, b) => a + b, 0) / validScores.length;
        const variance = validScores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / validScores.length;
        const stdDev = Math.sqrt(variance) || 1;

        const result = {};
        for (const [id, score] of Object.entries(scores)) {
            const z = (score - mean) / stdDev;
            result[id] = { score, mean, stdDev, z };
        }
        return result;
    }, [students, year, term]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Top-level Tabs for Coach View */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={() => setMainTab('stats_hub')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '700',
                            background: mainTab === 'stats_hub' ? 'rgba(34, 197, 94, 0.18)' : 'transparent',
                            color: mainTab === 'stats_hub' ? '#4ade80' : 'var(--text-secondary)',
                            border: mainTab === 'stats_hub' ? '1px solid rgba(34, 197, 94, 0.4)' : 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                    >
                        <span>📊</span> Data Hub &amp; KPI Analytics
                    </button>
                    <button
                        onClick={() => setMainTab('registration')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '700',
                            background: mainTab === 'registration' ? 'rgba(255,255,255,0.08)' : 'transparent',
                            color: mainTab === 'registration' ? 'var(--text-primary)' : 'var(--text-secondary)',
                            border: mainTab === 'registration' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        Roster Registration & Status
                    </button>
                    {userRole !== 'coach' && (
                        <button
                            onClick={() => setMainTab('data')}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '20px',
                                fontSize: '13px',
                                fontWeight: '700',
                                background: mainTab === 'data' ? 'rgba(255,255,255,0.08)' : 'transparent',
                                color: mainTab === 'data' ? 'var(--text-primary)' : 'var(--text-secondary)',
                                border: mainTab === 'data' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Performance Log Entries
                        </button>
                    )}
                    {userRole === 'coach' && (
                        <button
                            onClick={() => setMainTab('matchday')}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '20px',
                                fontSize: '13px',
                                fontWeight: '700',
                                background: mainTab === 'matchday' ? 'rgba(255,255,255,0.08)' : 'transparent',
                                color: mainTab === 'matchday' ? 'var(--text-primary)' : 'var(--text-secondary)',
                                border: mainTab === 'matchday' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Matchday Squad
                        </button>
                    )}
                    {userRole === 'coach' && (
                        <button
                            onClick={() => setMainTab('live')}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '20px',
                                fontSize: '13px',
                                fontWeight: '800',
                                background: mainTab === 'live' ? 'rgba(34,197,94,0.18)' : (liveMatch ? 'rgba(244,63,94,0.12)' : 'rgba(255,255,255,0.04)'),
                                color: mainTab === 'live' ? '#4ade80' : (liveMatch ? 'var(--danger)' : 'var(--text-secondary)'),
                                border: mainTab === 'live' ? '1px solid rgba(34,197,94,0.4)' : (liveMatch ? '1px solid rgba(244,63,94,0.3)' : '1px solid rgba(255,255,255,0.08)'),
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                display: 'flex', alignItems: 'center', gap: '8px'
                            }}
                        >
                            {liveMatch ? (
                                liveMatch.liveState?.period === 'HT' ? (
                                    <>
                                        <span style={{ fontSize: '14px' }}>⏸️</span>
                                        <span>HALFTIME REPORT &amp; TACTICS ({liveMatch.homeScore ?? 0} - {liveMatch.awayScore ?? 0})</span>
                                    </>
                                ) : (
                                    <>
                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)', boxShadow: '0 0 8px var(--danger)' }}></span>
                                        <span>LIVE IN-GAME TACTICS &amp; ANALYSIS ({liveMatch.homeScore ?? 0} - {liveMatch.awayScore ?? 0})</span>
                                    </>
                                )
                            ) : isRelevantMatchFinished ? (
                                <>
                                    <span style={{ fontSize: '13px' }}>🔒</span>
                                    <span>Tactics &amp; Subs (FT • vs {relevantMatchSquadInfo?.opponentName || 'Opponent'})</span>
                                </>
                            ) : relevantMatchSquadInfo?.hasSubmittedXI ? (
                                <>
                                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 6px #22c55e' }}></span>
                                    <span>In-Game Tactics &amp; Analysis (Starting XI Ready • vs {relevantMatchSquadInfo?.opponentName || 'Opponent'})</span>
                                </>
                            ) : (
                                <>
                                    <span>📊 In-Game Tactics &amp; Realtime Analysis</span>
                                </>
                            )}
                        </button>
                    )}
                    <button
                        onClick={() => setMainTab('standings')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '700',
                            background: mainTab === 'standings' ? 'rgba(255,255,255,0.08)' : 'transparent',
                            color: mainTab === 'standings' ? 'var(--text-primary)' : 'var(--text-secondary)',
                            border: mainTab === 'standings' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        League Standings
                    </button>
                </div>

                {userRole !== 'coach' && (
                    <button
                        onClick={() => setShowCreateSquad(true)}
                        style={{
                            padding: '8px 18px', borderRadius: '20px', background: 'rgba(99,102,241,0.15)',
                            color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)', fontSize: '12px', fontWeight: '700', cursor: 'pointer'
                        }}
                    >
                        Initialize New Squad
                    </button>
                )}
                {userRole === 'coach' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        {/* Active Match & Testing Arena Dropdown */}
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            background: 'rgba(0,0,0,0.35)', padding: '5px 12px', borderRadius: '16px',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>
                                Fixture:
                            </span>
                            <select
                                value={activeMatch?.id || selectedActiveMatchId || ''}
                                onChange={(e) => {
                                    const nextId = e.target.value;
                                    setSelectedActiveMatchId(nextId);
                                    const targetMatch = (matches || []).find(m => m.id === nextId);
                                    if (targetMatch && targetMatch.status === 'live') {
                                        setMainTab('live');
                                    }
                                }}
                                style={{
                                    background: 'transparent',
                                    color: '#ffffff',
                                    border: 'none',
                                    fontSize: '12px',
                                    fontWeight: '800',
                                    cursor: 'pointer',
                                    outline: 'none',
                                    maxWidth: '340px'
                                }}
                            >
                                <optgroup label="🧪 Pre-Seeded Testing Arenas (Halftime & Realtime)">
                                    {testingArenas.map(m => (
                                        <option key={m.id} value={m.id}>
                                            {m.id === 'pmc-test-fixture-halftime' ? '⏸️ Halftime Test Arena (HT · 45:00 · 2-1)' :
                                             m.id === 'pmc-test-fixture-live' ? '🔴 Live In-Game Arena (Minute 28 · 1-0)' :
                                             `🧪 ${m.homeTeam} vs ${m.awayTeam} (${m.liveState?.period || m.status})`}
                                        </option>
                                    ))}
                                </optgroup>
                                {coachOfficialMatches.length > 0 && (
                                    <optgroup label="🏆 Official Team Fixtures">
                                        {coachOfficialMatches.map(m => (
                                            <option key={m.id} value={m.id}>
                                                {m.homeTeam} vs {m.awayTeam} · {m.status.toUpperCase()}
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                            </select>
                        </div>

                        {onOpenQuickTest && (
                            <button
                                onClick={onOpenQuickTest}
                                style={{
                                    padding: '8px 18px', borderRadius: '20px',
                                    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(16, 185, 129, 0.2))',
                                    color: '#38bdf8', border: '1.5px solid rgba(56, 189, 248, 0.45)', fontSize: '12.5px', fontWeight: '800',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                                    boxShadow: '0 2px 10px rgba(56, 189, 248, 0.25)'
                                }}
                                title="Create a test match fixture with Halftime report or in-game realtime analysis"
                            >
                                <span>🧪</span>
                                <span>+ Add Test Fixture</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            {mainTab === 'stats_hub' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* View Switcher: Modern KPI Data Hub vs Classic Post-Game Breakdown */}
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <div style={{
                            display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.3)',
                            padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)'
                        }}>
                            <button
                                onClick={() => setHubMode('data_hub')}
                                style={{
                                    padding: '7px 18px', borderRadius: '8px', fontSize: '12.5px', fontWeight: '700',
                                    background: hubMode === 'data_hub' ? 'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(99,102,241,0.15))' : 'transparent',
                                    color: hubMode === 'data_hub' ? '#e0e7ff' : 'var(--text-secondary)',
                                    border: hubMode === 'data_hub' ? '1px solid rgba(99,102,241,0.5)' : 'none',
                                    cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                <span>📊</span> KPI Data Hub &amp; Query Engine
                            </button>
                            <button
                                onClick={() => setHubMode('post_game')}
                                style={{
                                    padding: '7px 18px', borderRadius: '8px', fontSize: '12.5px', fontWeight: '700',
                                    background: hubMode === 'post_game' ? 'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(99,102,241,0.15))' : 'transparent',
                                    color: hubMode === 'post_game' ? '#e0e7ff' : 'var(--text-secondary)',
                                    border: hubMode === 'post_game' ? '1px solid rgba(99,102,241,0.5)' : 'none',
                                    cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                <span>📋</span> Matchday Box Scores &amp; Debrief
                            </button>
                        </div>
                    </div>

                    {hubMode === 'data_hub' ? (
                        <CoachDataHub
                            schoolId={schoolId}
                            selectedClassroom={selectedClassroom}
                            matches={matches}
                            students={students}
                            allTeams={allTeams}
                            schools={schools}
                            allPlayers={allPlayers}
                            year={year}
                            term={term}
                            onStudentClick={onStudentClick}
                            activeAlerts={activeAlerts}
                            handleDismiss={handleDismiss}
                        />
                    ) : (
                        <CoachPostGameStatsHub
                            schoolId={schoolId}
                            selectedClassroom={selectedClassroom}
                            matches={matches}
                            students={students}
                            allTeams={allTeams}
                            schools={schools}
                            allPlayers={allPlayers}
                            year={year}
                            term={term}
                            onStudentClick={onStudentClick}
                            activeAlerts={activeAlerts}
                            handleDismiss={handleDismiss}
                        />
                    )}
                </div>
            )}

            {mainTab === 'registration' && (
                <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 'var(--border)', paddingBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)' }}>Roster Registration Panel</h3>
                            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>Register squad players with permanent Player IDs, kit numbers, and league eligibility.</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => downloadPlayerCsvTemplate(selectedClassroom || schoolId || 'Squad')}
                                style={{
                                    padding: '8px 16px', borderRadius: '20px', background: 'rgba(255,255,255,0.06)',
                                    color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.12)', fontWeight: '700', fontSize: '12.5px', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                <span>📄</span> Download CSV Template
                            </button>
                            {!readOnly && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setShowUploadCsvModal(true)}
                                        style={{
                                            padding: '8px 18px', borderRadius: '20px', background: 'rgba(99, 102, 241, 0.15)',
                                            color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.35)', fontWeight: '700', fontSize: '12.5px', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', gap: '6px'
                                        }}
                                    >
                                        <span>📥</span> Upload CSV Roster
                                    </button>
                                    <button
                                        onClick={() => setShowRegisterPlayer(true)}
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px', background: 'var(--primary)',
                                            color: '#ffffff', border: 'none', fontWeight: '700', fontSize: '13px', cursor: 'pointer',
                                            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
                                        }}
                                    >
                                        + Register New Player
                                    </button>
                                </>
                            )}
                            {readOnly && (
                                <span style={{
                                    padding: '6px 14px', borderRadius: '20px', background: 'rgba(56, 189, 248, 0.1)',
                                    color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)', fontSize: '12px', fontWeight: '700',
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}>
                                    👁️ Read-Only Roster Mode
                                </span>
                            )}
                        </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: 'var(--border)', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '11px', textTransform: 'uppercase', background: 'rgba(255,255,255,0.02)' }}>
                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Kit # &amp; Player</th>
                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Unique Player ID</th>
                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Position</th>
                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Age / DOB</th>
                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Foot</th>
                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Emergency Contact</th>
                                <th style={{ padding: '12px 16px', fontWeight: '600', textAlign: 'center' }}>Approval Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(player => {
                                const status = player.status || 'approved';
                                const pid = player.playerId || `PID-PMC-${String(player.id).padStart(5, '0')}`;
                                return (
                                    <tr 
                                        key={player.id} 
                                        onClick={() => onStudentClick && onStudentClick(player)}
                                        style={{ borderBottom: 'var(--border)', cursor: 'pointer', transition: 'background 0.15s ease' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        title="Click to view full player stats, pizza radar chart, and shot logs"
                                    >
                                        <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div 
                                                    style={{
                                                        width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(37,99,235,0.2)',
                                                        border: '1px solid rgba(37,99,235,0.4)', color: '#93c5fd',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '900',
                                                        cursor: 'pointer'
                                                    }}
                                                    title="Click to edit jersey number"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const num = prompt(`Enter new jersey number for ${player.name}:`, player.jerseyNumber != null ? player.jerseyNumber : '');
                                                        if (num !== null) {
                                                            const newNum = parseInt(num, 10);
                                                            if (onDataUpdate) {
                                                                onDataUpdate([{ ...player, jerseyNumber: isNaN(newNum) ? null : newNum }]);
                                                            }
                                                        }
                                                    }}
                                                >
                                                    #{player.jerseyNumber != null ? player.jerseyNumber : '-'}
                                                </div>
                                                {player.name}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const num = prompt(`Enter new jersey number for ${player.name}:`, player.jerseyNumber != null ? player.jerseyNumber : '');
                                                        if (num !== null) {
                                                            const newNum = parseInt(num, 10);
                                                            if (onDataUpdate) {
                                                                onDataUpdate([{ ...player, jerseyNumber: isNaN(newNum) ? null : newNum }]);
                                                            }
                                                        }
                                                    }}
                                                    style={{
                                                        background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', 
                                                        cursor: 'pointer', padding: '0 4px', fontSize: '14px', display: 'flex', alignItems: 'center'
                                                    }}
                                                    title="Edit Jersey Number"
                                                    onMouseEnter={e => e.currentTarget.style.color = '#60a5fa'}
                                                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
                                                >
                                                    ✎
                                                </button>
                                            </div>
                                        </td>
                                        <td style={{ padding: '14px 16px', fontSize: '12px', fontFamily: 'monospace', fontWeight: '800', color: '#a5b4fc' }}>
                                            {pid}
                                        </td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-primary)' }}>{player.position || '—'}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-muted)' }}>{player.age ? `${player.age} yrs` : (player.dob || '—')}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-muted)' }}>{player.preferredFoot || '—'}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-primary)' }}>{player.emergencyContact || '—'}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                                <span style={{
                                                    fontSize: '9px', fontWeight: '800', textTransform: 'uppercase', padding: '3px 10px', borderRadius: '20px',
                                                    background: status === 'approved' ? 'var(--success-dim)' : status === 'rejected' ? 'var(--danger-dim)' : 'var(--warning-dim)',
                                                    color: status === 'approved' ? 'var(--success)' : status === 'rejected' ? 'var(--danger)' : 'var(--warning)',
                                                    border: status === 'approved' ? '1px solid rgba(16,185,129,0.2)' : status === 'rejected' ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(245,158,11,0.2)'
                                                }}>
                                                    {status === 'approved' ? '✓ CERTIFIED' : status}
                                                </span>
                                                {status === 'rejected' && player.rejectionReason && (
                                                    <span style={{ fontSize: '10px', color: 'var(--danger)', fontStyle: 'italic', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={player.rejectionReason}>
                                                        {player.rejectionReason}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {mainTab === 'data' && (
                <div style={{ width: '100%' }}>
                    <DataEntryPanel
                        students={students}
                        year={year}
                        term={term}
                        subjects={subjects}
                        settings={settings}
                        onDataUpdate={onDataUpdate}
                        onRemoveSubject={onRemoveSubject}
                        onRemoveStudent={onRemoveStudent}
                        onStudentClick={onStudentClick}
                        onAddSubjectClick={onAddSubjectClick}
                        onOpenLogShotModal={onOpenLogShotModal}
                    />
                </div>
            )}

            {mainTab === 'matchday' && userRole === 'coach' && (
                <MatchdaySquadSelection
                    matches={matches}
                    schoolId={schoolId}
                    allPlayers={allPlayers}
                    allTeams={allTeams}
                    schools={schools}
                    onUpdateMatch={onUpdateMatch}
                    onStudentClick={onStudentClick}
                    onImportPlayers={onImportPlayers}
                />
            )}

            {mainTab === 'live' && userRole === 'coach' && (
                <CoachLiveManagement
                    match={activeMatch}
                    matches={matches}
                    schoolId={schoolId}
                    schools={schools}
                    allTeams={allTeams}
                    teamId={selectedClassroom}
                    allPlayers={allPlayers || students}
                    year={year}
                    onUpdateMatch={onUpdateMatch}
                    onOpenQuickTest={onOpenQuickTest}
                />
            )}

            {mainTab === 'standings' && (
                <LeagueTable matches={matches} teams={allTeams} schools={schools} />
            )}

            {/* Modals */}
            {showRegisterPlayer && (
                <RegisterPlayerModal
                    onAdd={(newPlayer) => {
                        onAddPlayer(newPlayer);
                        setShowRegisterPlayer(false);
                    }}
                    onClose={() => setShowRegisterPlayer(false)}
                    existingNames={students.map(s => s.name)}
                />
            )}

            {showCreateSquad && (
                <CreateSquadModal
                    schoolId={schoolId}
                    schools={schools}
                    onAdd={(newSquad) => {
                        onAddTeam(newSquad);
                        setShowCreateSquad(false);
                    }}
                    onClose={() => setShowCreateSquad(false)}
                    existingSquads={allTeams}
                />
            )}

            {showUploadCsvModal && (
                <UploadPlayerRosterModal
                    isOpen={showUploadCsvModal}
                    onClose={() => setShowUploadCsvModal(false)}
                    onImportPlayers={(imported) => {
                        if (onImportPlayers) onImportPlayers(imported);
                        setShowUploadCsvModal(false);
                    }}
                    existingPlayers={allPlayers || students}
                    targetSchoolId={schoolId}
                    targetTeamId={selectedClassroom}
                    targetYear={year}
                    teamName={selectedClassroom || schoolId || 'Team'}
                    isPmc={true}
                />
            )}
        </div>
    );
}
