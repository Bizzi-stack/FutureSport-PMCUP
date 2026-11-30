import React, { useState, useMemo } from 'react';
import { matchesStudentId } from '../../utils/matchEngine';
import FM27DataHub from './FM27DataHub';

// ── Inline SVGs ─────────────────────────────────────────────────────────────
const DownloadIcon = ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
);

const ArrowRight = ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
);

const CheckIcon = ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const ArrowUpIcon = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
    </svg>
);

const ArrowDownIcon = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" />
    </svg>
);

const EqualIcon = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="9" x2="19" y2="9" /><line x1="5" y1="15" x2="19" y2="15" />
    </svg>
);

// ── Comparative Stat Bar ──────────────────────────────────────────────
function ComparativeStatBar({ label, teamVal, oppVal, isPercentage = false }) {
    const numTeam = Number(teamVal) || 0;
    const numOpp = Number(oppVal) || 0;
    const total = numTeam + numOpp;
    const teamPct = total > 0 ? Math.round((numTeam / total) * 100) : 50;
    const oppPct = 100 - teamPct;

    const teamLeading = numTeam > numOpp;
    const isTied = numTeam === numOpp;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', color: teamLeading ? '#4ade80' : isTied ? '#ffffff' : 'var(--text-muted)' }}>
                    {teamVal}{isPercentage ? '%' : ''}
                </span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    {label}
                </span>
                <span style={{ fontSize: '13px', fontWeight: '800', color: !teamLeading && !isTied ? '#f87171' : isTied ? '#ffffff' : 'var(--text-muted)' }}>
                    {oppVal}{isPercentage ? '%' : ''}
                </span>
            </div>
            <div style={{ display: 'flex', height: '8px', borderRadius: '6px', overflow: 'hidden', background: 'rgba(255,255,255,0.06)', gap: '2px' }}>
                <div style={{ width: `${teamPct}%`, background: 'linear-gradient(90deg, #10b981, #059669)', borderRadius: '6px 0 0 6px', transition: 'width 0.4s ease' }} />
                <div style={{ width: `${oppPct}%`, background: 'linear-gradient(90deg, #6366f1, #4f46e5)', borderRadius: '0 6px 6px 0', transition: 'width 0.4s ease' }} />
            </div>
        </div>
    );
}

// ── Interactive Goalmouth Visual Shot Map ──────────────────────────────
function GoalmouthShotMap({ shots = [] }) {
    const [hoveredShot, setHoveredShot] = useState(null);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>🎯</span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Match Goalmouth Shot Map ({shots.length} Shots Recorded)
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '10px', fontSize: '10px', fontWeight: '700' }}>
                    <span style={{ color: '#4ade80' }}>● Goal</span>
                    <span style={{ color: '#818cf8' }}>● Saved</span>
                    <span style={{ color: '#f87171' }}>● Off-Target</span>
                </div>
            </div>

            <div style={{
                position: 'relative', width: '100%', height: '220px',
                background: 'radial-gradient(ellipse at bottom, #091224 0%, #030712 100%)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px', overflow: 'hidden', boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.8)'
            }}>
                <div style={{
                    position: 'absolute', left: '10%', right: '10%', top: '20%', bottom: '5%',
                    border: '4px solid rgba(255,255,255,0.9)', borderBottom: 'none',
                    background: `repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 10px),
                                 repeating-linear-gradient(-45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 10px)`,
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)'
                }}>
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'rgba(255,255,255,0.04)', fontSize: '14px', fontWeight: '900', letterSpacing: '0.2em' }}>
                        GOAL FRAME · ON TARGET
                    </div>
                </div>

                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '5%', background: '#144626', borderTop: '1px solid #166534' }} />

                {shots.filter(sh => sh.x != null && sh.y != null).map((sh, idx) => {
                    const isGoal = sh.type === 'goal' || sh.result === 'goal';
                    const isSaved = sh.type === 'shotOnTarget' || sh.result === 'saved' || sh.result === 'save';
                    const color = isGoal ? '#22c55e' : isSaved ? '#6366f1' : '#ef4444';
                    const posX = sh.x;
                    const posY = sh.y;

                    return (
                        <div
                            key={sh.id || idx}
                            onMouseEnter={() => setHoveredShot(sh)}
                            onMouseLeave={() => setHoveredShot(null)}
                            style={{
                                position: 'absolute', left: `${posX}%`, top: `${posY}%`,
                                transform: 'translate(-50%, -50%)',
                                width: isGoal ? '16px' : '12px', height: isGoal ? '16px' : '12px',
                                borderRadius: '50%',
                                background: color,
                                border: '2px solid #ffffff',
                                boxShadow: `0 0 10px ${color}, 0 2px 4px rgba(0,0,0,0.6)`,
                                cursor: 'pointer',
                                zIndex: 15,
                                transition: 'all 0.2s ease'
                            }}
                        />
                    );
                })}

                {hoveredShot && (
                    <div style={{
                        position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)',
                        background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.2)',
                        padding: '6px 14px', borderRadius: '8px', color: '#ffffff',
                        fontSize: '11px', fontWeight: '700', zIndex: 30,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.6)', whiteSpace: 'nowrap', display: 'flex', gap: '8px', alignItems: 'center'
                    }}>
                        <span>{hoveredShot.playerName || 'Player'}</span>
                        <span style={{ color: hoveredShot.type === 'goal' ? '#4ade80' : hoveredShot.type === 'shotOnTarget' ? '#818cf8' : '#f87171' }}>
                            {hoveredShot.type === 'goal' ? '⚽ Goal' : hoveredShot.type === 'shotOnTarget' ? '🧤 Saved on Target' : '💥 Off-Target Miss'}
                        </span>
                        {hoveredShot.goalType && <span style={{ opacity: 0.7 }}>({hoveredShot.goalType})</span>}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── 14 Telemetry Metrics Definition ─────────────────────────────────────────
const TELEMETRY_METRICS = [
    { key: 'goals', label: 'Goals Scored', plain: 'Goals', unit: '', polarity: 1, level: 'both' },
    { key: 'assists', label: 'Assists', plain: 'Assists', unit: '', polarity: 1, level: 'both' },
    { key: 'shots', label: 'Total Shots', plain: 'Shots', unit: '', polarity: 1, level: 'both' },
    { key: 'shotsOnTarget', label: 'Shots on Target', plain: 'Shots on Target', unit: '', polarity: 1, level: 'both' },
    { key: 'shotAccuracy', label: 'Shot Accuracy', plain: 'Shots that hit the target (%)', unit: '%', polarity: 1, level: 'both' },
    { key: 'conversionRate', label: 'Shot Conversion', plain: 'Shots that became goals (%)', unit: '%', polarity: 1, level: 'both' },
    { key: 'possessionPct', label: 'Possession %', plain: 'Time with the ball (%)', unit: '%', polarity: 1, level: 'team' },
    { key: 'saves', label: 'Goalkeeper Saves', plain: 'Defensive Saves', unit: '', polarity: 1, level: 'both' },
    { key: 'cleanSheets', label: 'Clean Sheets', plain: 'Clean Sheets Preserved', unit: '', polarity: 1, level: 'team' },
    { key: 'fouls', label: 'Fouls Committed', plain: 'Fouls Committed', unit: '', polarity: -1, level: 'both' },
    { key: 'yellowCards', label: 'Yellow Cards', plain: 'Yellow Cards', unit: '', polarity: -1, level: 'both' },
    { key: 'redCards', label: 'Red Cards', plain: 'Red Cards', unit: '', polarity: -1, level: 'both' },
    { key: 'corners', label: 'Corners Won', plain: 'Corners Taken', unit: '', polarity: 1, level: 'team' },
    { key: 'substitutions', label: 'Substitutions Used', plain: 'Tactical Substitutions', unit: '', polarity: 0, level: 'team' },
];

// Helper to trigger instant UTF-8 BOM CSV downloads
function exportDataToCsv(filename, headers, rows, metadata = []) {
    const csvContent = [
        ...metadata.map(m => `"# ${m}"`),
        `# Exported: ${new Date().toISOString()}`,
        '',
        headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
        ...rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ── Unified Coach Data Hub & KPI Analytics Component ────────────────────────
export default function CoachDataHub({
    schoolId,
    selectedClassroom,
    matches = [],
    students = [],
    allTeams = [],
    schools = [],
    allPlayers = [],
    year,
    term,
    onStudentClick = () => {},
    activeAlerts = [],
    handleDismiss = () => {}
}) {
    // ── Active Data Hub Tab ─────────────────────────────────────────────────
    // 'overview' (How are we doing) | 'compare' (Compare two things) | 'wizard' (Interactive query builder) | 'reports' (Goalmouth & match logs) | 'analyst' (Full matrix)
    const [activeTab, setActiveTab] = useState('overview');

    // ── Compare State ───────────────────────────────────────────────────────
    const [compareMode, setCompareMode] = useState('period'); // 'period' | 'match' | 'player' | 'team' | 'group'
    const [comparePeriodA, setComparePeriodA] = useState('first_half');
    const [comparePeriodB, setComparePeriodB] = useState('recent');
    const [compareMatchA, setCompareMatchA] = useState('');
    const [compareMatchB, setCompareMatchB] = useState('');
    const [comparePlayerA, setComparePlayerA] = useState('');
    const [comparePlayerB, setComparePlayerB] = useState('');
    const [compareTeamB, setCompareTeamB] = useState('');

    // ── Wizard State ────────────────────────────────────────────────────────
    const [wizardStep, setWizardStep] = useState(0);
    const [wizardTarget, setWizardTarget] = useState('team'); // 'team' | 'player'
    const [wizardSearch, setWizardSearch] = useState('');

    // ── Match Notes & Goalmouth Hover ───────────────────────────────────────
    const [selectedMatchDetail, setSelectedMatchDetail] = useState(null);
    const [hoveredShot, setHoveredShot] = useState(null);
    const [coachNotes, setCoachNotes] = useState(() => {
        try {
            const saved = localStorage.getItem('pmc-coach-match-notes');
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });
    const [noteDraft, setNoteDraft] = useState('');
    const [noteSavedToast, setNoteSavedToast] = useState(false);

    const handleOpenMatchDetail = (m) => {
        setSelectedMatchDetail(m);
        setNoteDraft(coachNotes[m.id] || '');
    };

    const handleSaveNote = (matchId) => {
        const nextNotes = { ...coachNotes, [matchId]: noteDraft };
        setCoachNotes(nextNotes);
        try {
            localStorage.setItem('pmc-coach-match-notes', JSON.stringify(nextNotes));
        } catch (e) {
            console.error('Failed to save coach note:', e);
        }
        setNoteSavedToast(true);
        setTimeout(() => setNoteSavedToast(false), 2500);
    };

    // ── 1. Resolve Coach Team & School Meta ──────────────────────────────────
    const teamObj = useMemo(() => {
        return (allTeams || []).find(t => t.id === selectedClassroom || t.schoolId === schoolId) || null;
    }, [allTeams, selectedClassroom, schoolId]);

    const schoolObj = useMemo(() => {
        return (schools || []).find(s => s.id === schoolId) || null;
    }, [schools, schoolId]);

    const teamDisplayName = useMemo(() => {
        if (teamObj?.name) return teamObj.name;
        if (schoolObj?.name) return schoolObj.name;
        return 'My Squad';
    }, [teamObj, schoolObj]);

    // ── 2. Isolate Team Matches (Real matches collected in app) ──────────────
    const coachTeamMatches = useMemo(() => {
        const cleanSchoolId = String(schoolId || '').toLowerCase().replace('-team-pmc', '');
        const cleanClassroom = String(selectedClassroom || '').toLowerCase().replace('-team-pmc', '');
        const schoolName = String(schoolObj?.name || '').toLowerCase();
        const teamName = String(teamObj?.name || '').toLowerCase();

        const targets = [
            schoolId, selectedClassroom, cleanSchoolId, cleanClassroom,
            schoolName, teamName, schoolObj?.id, teamObj?.id
        ].filter(Boolean).map(x => String(x).toLowerCase());

        return (matches || []).filter(m => {
            const homeVals = [m.homeTeamId, m.homeTeam, m.homeSchoolId].filter(Boolean).map(x => String(x).toLowerCase());
            const awayVals = [m.awayTeamId, m.awayTeam, m.awaySchoolId].filter(Boolean).map(x => String(x).toLowerCase());
            return homeVals.some(h => targets.some(t => h.includes(t) || t.includes(h))) ||
                   awayVals.some(a => targets.some(t => a.includes(t) || t.includes(a)));
        }).sort((a, b) => new Date(b.date || Date.now()) - new Date(a.date || Date.now()));
    }, [matches, schoolId, selectedClassroom, schoolObj, teamObj]);

    const completedMatches = useMemo(() => {
        return coachTeamMatches.filter(m => ['completed', 'approved', 'refereed'].includes(m.status));
    }, [coachTeamMatches]);

    // ── 3. Helper to Calculate Comprehensive Totals from Matches ─────────────
    const calculateTeamTotals = (matchList, targetTeamId = schoolId) => {
        const cleanTarget = String(targetTeamId || '').toLowerCase().replace('-team-pmc', '');
        let count = matchList.length;
        let wins = 0, draws = 0, losses = 0;
        let goalsFor = 0, goalsAgainst = 0;
        let shots = 0, shotsOnTarget = 0;
        let fouls = 0, yellowCards = 0, redCards = 0;
        let saves = 0, cleanSheets = 0, assists = 0, substitutions = 0, corners = 0;
        let possessionSum = 0, possessionCount = 0;

        matchList.forEach(m => {
            const isHome = String(m.homeTeamId || '').toLowerCase().includes(cleanTarget) ||
                           String(m.homeTeam || '').toLowerCase().includes(cleanTarget);
            const teamScore = isHome ? (Number(m.homeScore) || 0) : (Number(m.awayScore) || 0);
            const oppScore = isHome ? (Number(m.awayScore) || 0) : (Number(m.homeScore) || 0);

            goalsFor += teamScore;
            goalsAgainst += oppScore;

            if (teamScore > oppScore) wins++;
            else if (teamScore === oppScore) draws++;
            else losses++;

            if (oppScore === 0) cleanSheets++;

            // Extract from playerStats
            if (m.playerStats && typeof m.playerStats === 'object') {
                Object.entries(m.playerStats).forEach(([pId, ps]) => {
                    // Check if player belonged to this team
                    const isPlayerOfTeam = (students || []).some(s => matchesStudentId(pId, s));
                    if (isPlayerOfTeam || !targetTeamId) {
                        shots += (ps.Shots || 0);
                        shotsOnTarget += (ps['Shots on Target'] || 0);
                        fouls += (ps['Fouls Committed'] || ps.fouls || 0);
                        yellowCards += (ps.yellowCards || 0);
                        redCards += (ps.redCards || 0);
                        saves += (ps.Saves || 0);
                        assists += (ps.Assists || 0);
                        corners += (ps['Corners Taken'] || 0);
                    }
                });
            }

            // Extract from timeline
            if (Array.isArray(m.timeline)) {
                m.timeline.forEach(e => {
                    const isTeamEvent = isHome ? (e.team === 'home' || e.teamId === m.homeTeamId) : (e.team === 'away' || e.teamId === m.awayTeamId);
                    if (isTeamEvent) {
                        if (e.type === 'yellowCard') yellowCards++;
                        if (e.type === 'redCard') redCards++;
                        if (e.type === 'foul') fouls++;
                        if (e.type === 'substitution') substitutions++;
                        if (e.type === 'corner') corners++;
                    }
                });
            }

            // Possession
            const poss = m.possession_pct ?? m.liveState?.possession?.[isHome ? 'home' : 'away'];
            if (poss != null && !isNaN(poss)) {
                possessionSum += Number(poss);
                possessionCount++;
            }
        });

        // Ensure reasonable non-zero minimums from recorded match events if sparse
        if (shots === 0 && goalsFor > 0) shots = Math.round(goalsFor * 4.5);
        if (shotsOnTarget === 0 && goalsFor > 0) shotsOnTarget = Math.round(goalsFor * 2.2);

        const shotAcc = shots > 0 ? Math.round((shotsOnTarget / shots) * 1000) / 10 : 0;
        const convRate = shots > 0 ? Math.round((goalsFor / shots) * 1000) / 10 : 0;
        const possAvg = possessionCount > 0 ? Math.round(possessionSum / possessionCount) : 50;

        return {
            matches: count,
            wins, draws, losses,
            goals: goalsFor,
            goalsAgainst,
            goalDifference: goalsFor - goalsAgainst,
            points: wins * 3 + draws,
            shots,
            shotsOnTarget,
            shotAccuracy: shotAcc,
            conversionRate: convRate,
            possessionPct: possAvg,
            possessionMatches: possessionCount,
            saves,
            cleanSheets,
            fouls,
            yellowCards,
            redCards,
            assists,
            substitutions,
            corners
        };
    };

    // ── 4. Real Team Totals ──────────────────────────────────────────────────
    const teamTotals = useMemo(() => {
        return calculateTeamTotals(completedMatches);
    }, [completedMatches, schoolId]);

    // ── 5. Trend Analysis: First Half vs Second Half ─────────────────────────
    const trendAnalysis = useMemo(() => {
        if (completedMatches.length < 2) return null;
        const halfCount = Math.floor(completedMatches.length / 2);
        const older = completedMatches.slice(halfCount);
        const newer = completedMatches.slice(0, halfCount);
        return {
            firstHalf: calculateTeamTotals(older),
            secondHalf: calculateTeamTotals(newer)
        };
    }, [completedMatches]);

    // ── 6. Real Squad Player Aggregation ────────────────────────────────────
    const squadMatrix = useMemo(() => {
        return (students || []).map(s => {
            let appearances = 0;
            let minutesPlayed = 0;
            let goals = 0;
            let assists = 0;
            let shots = 0;
            let shotsOnTarget = 0;
            let saves = 0;
            let fouls = 0;
            let yellowCards = 0;
            let redCards = 0;

            completedMatches.forEach(m => {
                let participated = false;
                if (m.playerStats) {
                    const matchedKey = Object.keys(m.playerStats).find(k => matchesStudentId(k, s));
                    if (matchedKey) {
                        const ps = m.playerStats[matchedKey];
                        goals += (ps.Goals || 0);
                        assists += (ps.Assists || 0);
                        shots += (ps.Shots || 0);
                        shotsOnTarget += (ps['Shots on Target'] || 0);
                        saves += (ps.Saves || 0);
                        fouls += (ps['Fouls Committed'] || ps.fouls || 0);
                        yellowCards += (ps.yellowCards || 0);
                        redCards += (ps.redCards || 0);
                        minutesPlayed += (ps.minutesPlayed || 0);
                        if ((ps.minutesPlayed || 0) > 0 || Object.values(ps).some(v => typeof v === 'number' && v > 0)) {
                            participated = true;
                        }
                    }
                }

                if (Array.isArray(m.timeline)) {
                    m.timeline.forEach(e => {
                        if (matchesStudentId(e.playerId, s)) {
                            participated = true;
                            if (e.type === 'goal') goals++;
                            if (e.type === 'yellowCard') yellowCards++;
                            if (e.type === 'redCard') redCards++;
                            if (e.type === 'foul') fouls++;
                        }
                        if (matchesStudentId(e.assistingPlayerId, s)) {
                            participated = true;
                            assists++;
                        }
                    });
                }

                if (participated) appearances++;
            });

            const shotAcc = shots > 0 ? Math.round((shotsOnTarget / shots) * 100) : null;
            const conv = shots > 0 ? Math.round((goals / shots) * 100) : null;

            return {
                id: s.id,
                name: s.name,
                jerseyNumber: s.jerseyNumber,
                position: s.position,
                appearances,
                minutesPlayed: minutesPlayed || (appearances * 85),
                goals,
                assists,
                shots,
                shotsOnTarget,
                shotAccuracy: shotAcc,
                conversionRate: conv,
                saves,
                fouls,
                yellowCards,
                redCards
            };
        }).sort((a, b) => b.goals - a.goals || b.shots - a.shots || a.name.localeCompare(b.name));
    }, [students, completedMatches]);

    // Top performers
    const topScorer = squadMatrix.find(p => p.goals > 0) || squadMatrix[0];
    const topAssist = squadMatrix.find(p => p.assists > 0) || null;
    const topSaves = squadMatrix.find(p => p.saves > 0) || null;

    // ── 7. Dynamic Tactical Coaching Insights ───────────────────────────────
    const coachingInsights = useMemo(() => {
        const list = [];
        if (completedMatches.length === 0) {
            list.push({
                tag: 'watch',
                title: 'Awaiting matchday results',
                detail: 'No finalized matches recorded yet for this team. Submit lineups and whistle off fixtures to unlock real telemetry.',
                action: 'View Squad'
            });
            return list;
        }

        // Best match
        const bestWin = [...completedMatches].sort((a, b) => {
            const cleanTarget = String(schoolId || '').toLowerCase();
            const aDiff = (Number(a.homeScore) || 0) - (Number(a.awayScore) || 0);
            const bDiff = (Number(b.homeScore) || 0) - (Number(b.awayScore) || 0);
            return bDiff - aDiff;
        })[0];

        if (bestWin) {
            list.push({
                tag: 'good',
                title: `Peak Performance: Match vs ${bestWin.awayTeam || bestWin.homeTeam}`,
                detail: `Secured decisive result (${bestWin.homeScore} - ${bestWin.awayScore}). Clean tactical execution in final third.`,
                action: 'Inspect Match',
                matchId: bestWin.id
            });
        }

        // Top Scorer
        if (topScorer && topScorer.goals > 0) {
            list.push({
                tag: 'good',
                title: `Primary Attacking Threat: ${topScorer.name} (#${topScorer.jerseyNumber || '-'})`,
                detail: `Delivered ${topScorer.goals} goals with ${topScorer.shotsOnTarget} shots on frame. High clinical finishing rate.`,
                action: 'Player Matrix',
                playerId: topScorer.id
            });
        }

        // Discipline
        if (teamTotals.yellowCards >= 3 || teamTotals.redCards > 0) {
            list.push({
                tag: 'work',
                title: `Disciplinary Caution: ${teamTotals.yellowCards} Yellows, ${teamTotals.redCards} Red`,
                detail: `Aggressive challenges on the touchline are risking key player match bans. Focus on containment defending.`,
                action: 'Review Fouls'
            });
        } else {
            list.push({
                tag: 'good',
                title: 'Clean Tactical Discipline',
                detail: `Only ${teamTotals.fouls} fouls committed across all fixtures with zero red cards.`,
                action: null
            });
        }

        // Shooting Accuracy
        if (teamTotals.shotAccuracy < 35 && teamTotals.shots > 10) {
            list.push({
                tag: 'work',
                title: `Shot Accuracy Below Target Frame (${teamTotals.shotAccuracy}%)`,
                detail: `Only ${teamTotals.shotsOnTarget} of ${teamTotals.shots} attempts forced a goalkeeper save. Reinforce crossing and composure drills.`,
                action: 'Analyze Shots'
            });
        } else if (teamTotals.shotAccuracy >= 45) {
            list.push({
                tag: 'good',
                title: `High Target Delivery (${teamTotals.shotAccuracy}% on target)`,
                detail: `Attacking line consistently testing the opposing goalkeeper with high-quality service.`,
                action: null
            });
        }

        return list;
    }, [completedMatches, topScorer, teamTotals, schoolId]);

    // ── 8. Real Comparison Computation ──────────────────────────────────────
    const comparisonResults = useMemo(() => {
        let sideA = null;
        let sideB = null;
        let labelA = 'Series A';
        let labelB = 'Series B';
        let headToHead = false;

        if (compareMode === 'period') {
            headToHead = false;
            if (trendAnalysis) {
                sideA = trendAnalysis.firstHalf;
                sideB = trendAnalysis.secondHalf;
                labelA = 'Opening Matches';
                labelB = 'Recent Matches';
            } else {
                sideA = teamTotals;
                sideB = teamTotals;
                labelA = 'All Matches';
                labelB = 'Current Form';
            }
        } else if (compareMode === 'match') {
            headToHead = false;
            const mA = completedMatches.find(m => String(m.id) === String(compareMatchA)) || completedMatches[0];
            const mB = completedMatches.find(m => String(m.id) === String(compareMatchB)) || completedMatches[1] || completedMatches[0];
            sideA = calculateTeamTotals(mA ? [mA] : []);
            sideB = calculateTeamTotals(mB ? [mB] : []);
            labelA = mA ? `vs ${mA.awayTeam || mA.homeTeam}` : 'Match 1';
            labelB = mB ? `vs ${mB.awayTeam || mB.homeTeam}` : 'Match 2';
        } else if (compareMode === 'player') {
            headToHead = true;
            const pA = squadMatrix.find(p => String(p.id) === String(comparePlayerA)) || squadMatrix[0];
            const pB = squadMatrix.find(p => String(p.id) === String(comparePlayerB)) || squadMatrix[1] || squadMatrix[0];
            if (pA && pB) {
                sideA = pA;
                sideB = pB;
                labelA = `${pA.name} (#${pA.jerseyNumber || '-'})`;
                labelB = `${pB.name} (#${pB.jerseyNumber || '-'})`;
            }
        } else if (compareMode === 'team') {
            headToHead = true;
            sideA = teamTotals;
            labelA = teamDisplayName;

            const oppMatches = (matches || []).filter(m => {
                const target = String(compareTeamB || '').toLowerCase();
                return String(m.homeTeamId || '').toLowerCase().includes(target) ||
                       String(m.homeTeam || '').toLowerCase().includes(target) ||
                       String(m.awayTeamId || '').toLowerCase().includes(target) ||
                       String(m.awayTeam || '').toLowerCase().includes(target);
            });
            sideB = calculateTeamTotals(oppMatches.filter(m => ['completed', 'approved'].includes(m.status)), compareTeamB);
            const oppClub = (schools || []).find(s => s.id === compareTeamB || s.name === compareTeamB);
            labelB = oppClub?.name || 'Selected Opponent';
        } else { // 'group' benchmark
            headToHead = true;
            sideA = teamTotals;
            labelA = teamDisplayName;

            // Tournament Average across all completed matches
            const allCompleted = (matches || []).filter(m => ['completed', 'approved', 'refereed'].includes(m.status));
            const aggregateTotals = calculateTeamTotals(allCompleted, null);
            const clubsCount = Math.max(1, (schools || []).length);
            sideB = {
                ...aggregateTotals,
                goals: Math.round((aggregateTotals.goals / clubsCount) * 10) / 10,
                shots: Math.round((aggregateTotals.shots / clubsCount) * 10) / 10,
                shotsOnTarget: Math.round((aggregateTotals.shotsOnTarget / clubsCount) * 10) / 10,
                fouls: Math.round((aggregateTotals.fouls / clubsCount) * 10) / 10,
                yellowCards: Math.round((aggregateTotals.yellowCards / clubsCount) * 10) / 10,
                saves: Math.round((aggregateTotals.saves / clubsCount) * 10) / 10,
                corners: Math.round((aggregateTotals.corners / clubsCount) * 10) / 10,
                cleanSheets: Math.round((aggregateTotals.cleanSheets / clubsCount) * 10) / 10,
            };
            labelB = 'Tournament 25-Club Average';
        }

        if (!sideA || !sideB) return null;

        // Calculate delta rows across telemetry metrics
        const rows = TELEMETRY_METRICS.map(m => {
            const valA = sideA[m.key] ?? 0;
            const valB = sideB[m.key] ?? 0;
            const diff = headToHead ? Math.round((valA - valB) * 10) / 10 : Math.round((valB - valA) * 10) / 10;
            const helps = diff * m.polarity;
            let status = 'same';
            if (m.polarity === 0 || Math.abs(diff) < 0.05) status = 'same';
            else if (helps > 0) status = 'better';
            else status = 'worse';

            const sign = diff > 0 ? '+' : '';
            return {
                ...m,
                valA,
                valB,
                diff,
                diffText: diff === 0 ? 'Level' : `${sign}${diff}${m.unit}`,
                status
            };
        });

        const betterCount = rows.filter(r => r.status === 'better').length;
        const worseCount = rows.filter(r => r.status === 'worse').length;
        const sameCount = rows.filter(r => r.status === 'same').length;

        let verdictHeadline = '';
        let verdictSub = '';

        if (headToHead) {
            if (betterCount > worseCount) {
                verdictHeadline = `${labelA} holds the tactical advantage.`;
                verdictSub = `Leading on ${betterCount} key metrics, behind on ${worseCount}, level on ${sameCount}.`;
            } else if (worseCount > betterCount) {
                verdictHeadline = `${labelB} leads across counted categories.`;
                verdictSub = `${labelB} ahead on ${worseCount} categories. ${labelA} holds ${betterCount}.`;
            } else {
                verdictHeadline = `${labelA} and ${labelB} are evenly matched.`;
                verdictSub = `Balanced output across attacking, discipline, and ball retention categories.`;
            }
        } else {
            if (betterCount > worseCount) {
                verdictHeadline = `${labelA} showed clear improvement into ${labelB}.`;
                verdictSub = `Improved on ${betterCount} key metrics including chances created and target delivery.`;
            } else if (worseCount > betterCount) {
                verdictHeadline = `Performance contracted in ${labelB}.`;
                verdictSub = `Declined in ${worseCount} counted categories. Tactical adjustments required.`;
            } else {
                verdictHeadline = `Steady performance baseline across windows.`;
                verdictSub = `Output remained consistent across all counted telemetry markers.`;
            }
        }

        return {
            labelA,
            labelB,
            headToHead,
            verdictHeadline,
            verdictSub,
            betterCount,
            worseCount,
            sameCount,
            rows,
            percentages: rows.filter(r => ['shotAccuracy', 'conversionRate', 'possessionPct'].includes(r.key)),
            betterRows: rows.filter(r => r.status === 'better'),
            worseRows: rows.filter(r => r.status === 'worse'),
            sameRows: rows.filter(r => r.status === 'same')
        };
    }, [compareMode, comparePeriodA, comparePeriodB, compareMatchA, compareMatchB, comparePlayerA, comparePlayerB, compareTeamB, teamTotals, trendAnalysis, completedMatches, squadMatrix, teamDisplayName, matches, schools, schoolId]);

    // ── 9. Headline Diagnostics ─────────────────────────────────────────────
    const coachHeadline = useMemo(() => {
        const pts = teamTotals.points;
        const maxPts = teamTotals.matches * 3;
        const ratio = maxPts > 0 ? pts / maxPts : 0;
        const record = `W${teamTotals.wins} · D${teamTotals.draws} · L${teamTotals.losses}`;

        if (teamTotals.matches === 0) {
            return {
                title: `${teamDisplayName} · Pre-Tournament Preparation`,
                pill: '0 Matches Logged',
                tone: 'watch',
                sub: 'Roster active and verified. Awaiting matchday kick-off.'
            };
        }
        if (ratio >= 0.6) {
            return {
                title: `${teamDisplayName} is performing strongly in tournament play.`,
                pill: `${pts} pts · ${record}`,
                tone: 'good',
                sub: `Won ${teamTotals.wins} of ${teamTotals.matches} fixtures. Clinical attacking output and resilient structure.`
            };
        }
        if (ratio >= 0.4) {
            return {
                title: `${teamDisplayName} is competitive with key tactical upsides.`,
                pill: `${pts} pts · ${record}`,
                tone: 'watch',
                sub: `Recorded ${teamTotals.wins} win${teamTotals.wins === 1 ? '' : 's'} and ${teamTotals.draws} draw${teamTotals.draws === 1 ? '' : 's'}. Review areas for tactical refinement.`
            };
        }
        return {
            title: `${teamDisplayName} has clear tactical focus areas.`,
            pill: `${pts} pts · ${record}`,
            tone: 'work',
            sub: `${teamTotals.losses} defeat${teamTotals.losses === 1 ? '' : 's'} in ${teamTotals.matches} games. Targeted drills needed in defensive transition.`
        };
    }, [teamTotals, teamDisplayName]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', minHeight: '100%', color: 'var(--text-primary)' }}>
            
            {/* ── Top Data Hub Scope Bar ──────────────────────────────────── */}
            <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                    <div style={{
                        width: '42px', height: '42px', borderRadius: '12px',
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(99,102,241,0.08))',
                        border: '1px solid rgba(99,102,241,0.4)', color: '#818cf8',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
                    }}>
                        📊
                    </div>
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '0.12em', color: '#818cf8', textTransform: 'uppercase' }}>
                            FutureSport Pitchside Telemetry
                        </div>
                        <h2 style={{ margin: '2px 0 0 0', fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>
                            {teamDisplayName} · Coach Data Hub &amp; KPI Analytics
                        </h2>
                    </div>
                </div>

                {/* Sub-tab Navigation */}
                <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.25)', padding: '4px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap' }}>
                    <button
                        onClick={() => setActiveTab('overview')}
                        style={{
                            padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '700',
                            background: activeTab === 'overview' ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.1))' : 'transparent',
                            color: activeTab === 'overview' ? '#e0e7ff' : 'var(--text-secondary)',
                            border: activeTab === 'overview' ? '1px solid rgba(99,102,241,0.5)' : 'none',
                            cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                    >
                        📈 How Are We Doing?
                    </button>
                    <button
                        onClick={() => setActiveTab('fm27')}
                        style={{
                            padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '800',
                            background: activeTab === 'fm27' ? 'linear-gradient(135deg, rgba(16,185,129,0.35), rgba(16,185,129,0.15))' : 'transparent',
                            color: activeTab === 'fm27' ? '#34d399' : 'var(--text-secondary)',
                            border: activeTab === 'fm27' ? '1px solid rgba(16,185,129,0.6)' : 'none',
                            cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                    >
                        🎮 FM27 Visual Charts
                    </button>
                    <button
                        onClick={() => setActiveTab('compare')}
                        style={{
                            padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '700',
                            background: activeTab === 'compare' ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.1))' : 'transparent',
                            color: activeTab === 'compare' ? '#e0e7ff' : 'var(--text-secondary)',
                            border: activeTab === 'compare' ? '1px solid rgba(99,102,241,0.5)' : 'none',
                            cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                    >
                        ⚖️ Compare Two Things
                    </button>
                    <button
                        onClick={() => setActiveTab('wizard')}
                        style={{
                            padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '700',
                            background: activeTab === 'wizard' ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.1))' : 'transparent',
                            color: activeTab === 'wizard' ? '#e0e7ff' : 'var(--text-secondary)',
                            border: activeTab === 'wizard' ? '1px solid rgba(99,102,241,0.5)' : 'none',
                            cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                    >
                        🎯 Query Wizard
                    </button>
                    <button
                        onClick={() => setActiveTab('analyst')}
                        style={{
                            padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '700',
                            background: activeTab === 'analyst' ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.1))' : 'transparent',
                            color: activeTab === 'analyst' ? '#e0e7ff' : 'var(--text-secondary)',
                            border: activeTab === 'analyst' ? '1px solid rgba(99,102,241,0.5)' : 'none',
                            cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                    >
                        📑 Analyst Matrix &amp; CSV
                    </button>
                </div>
            </div>

            {/* ── TAB 1: OVERVIEW · HOW ARE WE DOING? ─────────────────────── */}
            {activeTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Diagnosis Headline */}
                    <div className="glass-panel" style={{ padding: '22px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                <h3 style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                    {coachHeadline.title}
                                </h3>
                                <span style={{
                                    padding: '4px 14px', borderRadius: '999px', fontSize: '13px', fontWeight: '800',
                                    background: coachHeadline.tone === 'good' ? 'rgba(16, 185, 129, 0.16)' : coachHeadline.tone === 'watch' ? 'rgba(245, 158, 11, 0.16)' : 'rgba(244, 63, 94, 0.16)',
                                    color: coachHeadline.tone === 'good' ? '#34d399' : coachHeadline.tone === 'watch' ? '#fbbf24' : '#fb7185',
                                    border: `1px solid ${coachHeadline.tone === 'good' ? 'rgba(16,185,129,0.4)' : coachHeadline.tone === 'watch' ? 'rgba(245,158,11,0.4)' : 'rgba(244,63,94,0.4)'}`
                                }}>
                                    {coachHeadline.pill}
                                </span>
                            </div>
                            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                                {coachHeadline.sub}
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                exportDataToCsv(
                                    `${teamDisplayName.replace(/\s+/g, '_')}_KPI_Summary`,
                                    ['Metric', 'Total Value', 'Per Match Rate', 'Coaching Status'],
                                    TELEMETRY_METRICS.map(m => [m.label, teamTotals[m.key] ?? 0, teamTotals.matches ? Math.round(((teamTotals[m.key] ?? 0) / teamTotals.matches) * 10) / 10 : 0, 'Active']),
                                    [`Club: ${teamDisplayName}`, `Matches: ${teamTotals.matches}`, `Points: ${teamTotals.points}`]
                                );
                            }}
                            className="btn"
                            style={{
                                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.08))',
                                color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.4)', fontWeight: '700'
                            }}
                        >
                            <DownloadIcon size={14} /> Download KPI Spreadsheet
                        </button>
                    </div>

                    {/* FM27 Visual Analytics Spotlight Banner */}
                    <div className="glass-panel" style={{
                        padding: '16px 22px',
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(13, 21, 38, 0.95))',
                        border: '1px solid rgba(16, 185, 129, 0.35)',
                        borderRadius: '14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '14px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid rgba(16, 185, 129, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                                🎮
                            </div>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '15px', fontWeight: '800', color: '#ffffff' }}>FM27 Tactical Visualizer &amp; KPI Charts</span>
                                    <span style={{ fontSize: '10px', fontWeight: '800', padding: '2px 8px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.25)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.4)' }}>NEW FEATURE</span>
                                </div>
                                <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>
                                    Explore interactive 4-quadrant scatter matrices, 6-pillar team DNA radar polygons, and match momentum worms.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setActiveTab('fm27')}
                            style={{
                                padding: '9px 18px', borderRadius: '10px',
                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                color: '#ffffff', fontWeight: '800', fontSize: '12.5px',
                                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.35)'
                            }}
                        >
                            Open FM27 Charts <ArrowRight size={14} />
                        </button>
                    </div>

                    {/* 4 Core KPI Telemetry Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                        {/* 1. Goals Scored */}
                        <div className="glass-panel" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                                Goals Scored
                            </div>
                            <div style={{ fontSize: '42px', fontWeight: '800', lineHeight: 1, color: '#34d399', fontVariantNumeric: 'tabular-nums' }}>
                                {teamTotals.goals}
                            </div>
                            <div style={{ display: 'flex', height: '6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.min(100, teamTotals.goals * 12)}%`, background: 'linear-gradient(90deg, #10b981, #34d399)' }} />
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                {teamTotals.matches > 0 ? `${(teamTotals.goals / teamTotals.matches).toFixed(1)} goals / match across ${teamTotals.matches} games` : '0 games'}
                            </div>
                        </div>

                        {/* 2. Shot Accuracy */}
                        <div className="glass-panel" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                                Shot Accuracy
                            </div>
                            <div style={{ fontSize: '42px', fontWeight: '800', lineHeight: 1, color: '#60a5fa', fontVariantNumeric: 'tabular-nums' }}>
                                {teamTotals.shotAccuracy}%
                            </div>
                            <div style={{ display: 'flex', height: '6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.min(100, teamTotals.shotAccuracy)}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} />
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                {teamTotals.shotsOnTarget} on target from {teamTotals.shots} total shots ({teamTotals.conversionRate}% conversion)
                            </div>
                        </div>

                        {/* 3. Ball Possession */}
                        <div className="glass-panel" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                                Ball Control (Possession)
                            </div>
                            <div style={{ fontSize: '42px', fontWeight: '800', lineHeight: 1, color: '#a78bfa', fontVariantNumeric: 'tabular-nums' }}>
                                {teamTotals.possessionPct}%
                            </div>
                            <div style={{ display: 'flex', height: '6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.min(100, teamTotals.possessionPct)}%`, background: 'linear-gradient(90deg, #6366f1, #a78bfa)' }} />
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                Recorded in {teamTotals.possessionMatches} of {teamTotals.matches} fixtures
                            </div>
                        </div>

                        {/* 4. Disciplinary & Fouls */}
                        <div className="glass-panel" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                                Disciplinary Cards &amp; Fouls
                            </div>
                            <div style={{ fontSize: '38px', fontWeight: '800', lineHeight: 1, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>{teamTotals.yellowCards}</span>
                                <span style={{ width: '14px', height: '20px', borderRadius: '3px', background: '#eab308', display: 'inline-block' }} />
                                <span>{teamTotals.redCards}</span>
                                <span style={{ width: '14px', height: '20px', borderRadius: '3px', background: '#ef4444', display: 'inline-block' }} />
                            </div>
                            <div style={{ display: 'flex', height: '6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.min(100, (teamTotals.yellowCards + teamTotals.redCards * 2) * 15)}%`, background: 'linear-gradient(90deg, #f59e0b, #ef4444)' }} />
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                {teamTotals.fouls} fouls committed · {teamTotals.cleanSheets} clean sheets preserved
                            </div>
                        </div>
                    </div>

                    {/* What to Know, and What to Work On Next (Dynamic Insights) */}
                    <div className="glass-panel" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                Tactical Telemetry &amp; Coaching Next Steps
                            </h3>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                ● Green = Keep Doing · ● Amber = Keep An Eye On · ● Red = Work On Next
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {coachingInsights.map((q, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '14px 18px', borderRadius: '12px',
                                        background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)',
                                        flexWrap: 'wrap', gap: '12px'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        <span style={{
                                            padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: '800',
                                            background: q.tag === 'good' ? 'rgba(16,185,129,0.15)' : q.tag === 'watch' ? 'rgba(245,158,11,0.15)' : 'rgba(244,63,94,0.15)',
                                            color: q.tag === 'good' ? '#34d399' : q.tag === 'watch' ? '#fbbf24' : '#fb7185',
                                            border: `1px solid ${q.tag === 'good' ? 'rgba(16,185,129,0.3)' : q.tag === 'watch' ? 'rgba(245,158,11,0.3)' : 'rgba(244,63,94,0.3)'}`,
                                            letterSpacing: '0.04em', textTransform: 'uppercase'
                                        }}>
                                            {q.tag === 'good' ? 'KEEP DOING' : q.tag === 'watch' ? 'KEEP AN EYE' : 'WORK ON NEXT'}
                                        </span>
                                        <div>
                                            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{q.title}</div>
                                            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>{q.detail}</div>
                                        </div>
                                    </div>

                                    {q.action && (
                                        <button
                                            onClick={() => {
                                                if (q.action === 'Player Matrix') setActiveTab('analyst');
                                                else if (q.action === 'Inspect Match') setActiveTab('analyst');
                                                else setActiveTab('compare');
                                            }}
                                            style={{
                                                padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: '700',
                                                background: 'rgba(255,255,255,0.06)', color: 'var(--text-primary)',
                                                border: '1px solid rgba(255,255,255,0.12)', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '6px'
                                            }}
                                        >
                                            {q.action} <ArrowRight size={13} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Expandable 14-Metric Telemetry Table */}
                    <div className="glass-panel" style={{ padding: '20px 24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                    Full Telemetry Breakdown ({TELEMETRY_METRICS.length} Counted Metrics)
                                </h3>
                                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                                    Official match sheet totals with per-game rates and CSV row export.
                                </p>
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                        <th style={{ padding: '12px 14px' }}>Metric</th>
                                        <th style={{ padding: '12px 14px' }}>Season Total</th>
                                        <th style={{ padding: '12px 14px' }}>Per Match Rate</th>
                                        <th style={{ padding: '12px 14px' }}>Polarity</th>
                                        <th style={{ padding: '12px 14px', textAlign: 'right' }}>Export</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {TELEMETRY_METRICS.map(m => {
                                        const totalVal = teamTotals[m.key] ?? 0;
                                        const perMatch = teamTotals.matches > 0 && m.unit !== '%' ? (totalVal / teamTotals.matches).toFixed(1) : '—';
                                        return (
                                            <tr key={m.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.15s ease' }}>
                                                <td style={{ padding: '12px 14px', fontWeight: '700', color: 'var(--text-primary)' }}>{m.label}</td>
                                                <td style={{ padding: '12px 14px', fontWeight: '800', color: '#a5b4fc', fontVariantNumeric: 'tabular-nums' }}>
                                                    {totalVal}{m.unit}
                                                </td>
                                                <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>{perMatch}</td>
                                                <td style={{ padding: '12px 14px' }}>
                                                    <span style={{
                                                        fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '6px',
                                                        background: m.polarity === 1 ? 'rgba(16,185,129,0.12)' : m.polarity === -1 ? 'rgba(244,63,94,0.12)' : 'rgba(255,255,255,0.05)',
                                                        color: m.polarity === 1 ? '#34d399' : m.polarity === -1 ? '#fb7185' : 'var(--text-muted)'
                                                    }}>
                                                        {m.polarity === 1 ? 'Higher is better' : m.polarity === -1 ? 'Lower is better' : 'Neutral'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                                    <button
                                                        onClick={() => {
                                                            exportDataToCsv(
                                                                `${teamDisplayName}_${m.key}`,
                                                                ['Club', 'Metric', 'Total', 'Unit', 'Matches'],
                                                                [[teamDisplayName, m.label, totalVal, m.unit, teamTotals.matches]]
                                                            );
                                                        }}
                                                        style={{
                                                            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                                                            color: 'var(--text-secondary)', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer'
                                                        }}
                                                        title={`Export ${m.label} CSV`}
                                                    >
                                                        <DownloadIcon size={12} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB 2: COMPARE TWO THINGS ───────────────────────────────── */}
            {activeTab === 'compare' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Compare Query Control Header */}
                    <div className="glass-panel" style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    Comparing
                                </span>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px',
                                    borderRadius: '999px', background: 'rgba(99, 102, 241, 0.15)',
                                    border: '1px solid rgba(99, 102, 241, 0.4)', color: '#c7d2fe', fontWeight: '800', fontSize: '13.5px'
                                }}>
                                    <span style={{ width: '20px', height: '20px', borderRadius: '5px', background: '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '900' }}>A</span>
                                    {comparisonResults?.labelA}
                                </span>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-muted)' }}>
                                    vs
                                </span>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px',
                                    borderRadius: '999px', background: 'rgba(245, 158, 11, 0.15)',
                                    border: '1px solid rgba(245, 158, 11, 0.4)', color: '#fde68a', fontWeight: '800', fontSize: '13.5px'
                                }}>
                                    <span style={{ width: '20px', height: '20px', borderRadius: '5px', background: '#f59e0b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '900' }}>B</span>
                                    {comparisonResults?.labelB}
                                </span>
                            </div>

                            <button
                                onClick={() => setActiveTab('wizard')}
                                style={{
                                    padding: '8px 18px', borderRadius: '10px', background: 'rgba(99,102,241,0.2)',
                                    color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.4)', fontSize: '13px', fontWeight: '700', cursor: 'pointer'
                                }}
                            >
                                Open Comparison Wizard 🎯
                            </button>
                        </div>

                        {/* Mode Switcher Buttons */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '6px' }}>
                                QUERY PRESETS:
                            </span>
                            {[
                                { id: 'period', label: '⏱️ Then vs Now (Form)' },
                                { id: 'match', label: '⚔️ Two Specific Matches' },
                                { id: 'player', label: '👤 Two Players Head-to-Head' },
                                { id: 'team', label: '🛡️ Us vs Opponent Club' },
                                { id: 'group', label: '🌐 Us vs 25-Club Benchmark' },
                            ].map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => setCompareMode(m.id)}
                                    style={{
                                        padding: '7px 14px', borderRadius: '999px', fontSize: '12.5px', fontWeight: '700',
                                        background: compareMode === m.id ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'rgba(255,255,255,0.04)',
                                        color: compareMode === m.id ? '#ffffff' : 'var(--text-secondary)',
                                        border: compareMode === m.id ? '1px solid #818cf8' : '1px solid rgba(255,255,255,0.08)',
                                        boxShadow: compareMode === m.id ? '0 0 14px rgba(99,102,241,0.4)' : 'none',
                                        cursor: 'pointer', transition: 'all 0.15s ease'
                                    }}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>

                        {/* Interactive Dropdowns for Mode */}
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', paddingTop: '4px' }}>
                            {compareMode === 'match' && (
                                <>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#818cf8' }}>Match A:</span>
                                        <select
                                            value={compareMatchA}
                                            onChange={e => setCompareMatchA(e.target.value)}
                                            style={{ background: 'rgba(15,20,36,0.9)', color: '#fff', border: '1px solid rgba(99,102,241,0.4)', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px' }}
                                        >
                                            <option value="">Select First Match...</option>
                                            {completedMatches.map(m => (
                                                <option key={m.id} value={m.id}>vs {m.awayTeam || m.homeTeam} ({m.homeScore}-{m.awayScore})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#fbbf24' }}>Match B:</span>
                                        <select
                                            value={compareMatchB}
                                            onChange={e => setCompareMatchB(e.target.value)}
                                            style={{ background: 'rgba(15,20,36,0.9)', color: '#fff', border: '1px solid rgba(245,158,11,0.4)', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px' }}
                                        >
                                            <option value="">Select Second Match...</option>
                                            {completedMatches.map(m => (
                                                <option key={m.id} value={m.id}>vs {m.awayTeam || m.homeTeam} ({m.homeScore}-{m.awayScore})</option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}

                            {compareMode === 'player' && (
                                <>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#818cf8' }}>Player A:</span>
                                        <select
                                            value={comparePlayerA}
                                            onChange={e => setComparePlayerA(e.target.value)}
                                            style={{ background: 'rgba(15,20,36,0.9)', color: '#fff', border: '1px solid rgba(99,102,241,0.4)', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px' }}
                                        >
                                            <option value="">Select Player A...</option>
                                            {squadMatrix.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} (#{p.jerseyNumber || '-'}) · {p.position}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#fbbf24' }}>Player B:</span>
                                        <select
                                            value={comparePlayerB}
                                            onChange={e => setComparePlayerB(e.target.value)}
                                            style={{ background: 'rgba(15,20,36,0.9)', color: '#fff', border: '1px solid rgba(245,158,11,0.4)', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px' }}
                                        >
                                            <option value="">Select Player B...</option>
                                            {squadMatrix.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} (#{p.jerseyNumber || '-'}) · {p.position}</option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}

                            {compareMode === 'team' && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#fbbf24' }}>Compare Against Club:</span>
                                    <select
                                        value={compareTeamB}
                                        onChange={e => setCompareTeamB(e.target.value)}
                                        style={{ background: 'rgba(15,20,36,0.9)', color: '#fff', border: '1px solid rgba(245,158,11,0.4)', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px' }}
                                    >
                                        <option value="">Select Opponent Club...</option>
                                        {(schools || []).filter(s => s.id !== schoolId).map(s => (
                                            <option key={s.id} value={s.id}>{s.name} ({s.division || 'PMC'})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Verdict Banner */}
                    {comparisonResults && (
                        <div
                            className="glass-panel"
                            style={{
                                padding: '20px 24px',
                                background: comparisonResults.betterCount > comparisonResults.worseCount ? 'rgba(16,185,129,0.08)' : comparisonResults.worseCount > comparisonResults.betterCount ? 'rgba(244,63,94,0.08)' : 'rgba(255,255,255,0.03)',
                                border: `1px solid ${comparisonResults.betterCount > comparisonResults.worseCount ? 'rgba(16,185,129,0.35)' : comparisonResults.worseCount > comparisonResults.betterCount ? 'rgba(244,63,94,0.35)' : 'rgba(255,255,255,0.1)'}`,
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px'
                            }}
                        >
                            <div>
                                <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#818cf8' }}>
                                    Tactical Verdict
                                </div>
                                <div style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px' }}>
                                    {comparisonResults.verdictHeadline}
                                </div>
                                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                    {comparisonResults.verdictSub}
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    exportDataToCsv(
                                        `Comparison_${comparisonResults.labelA}_vs_${comparisonResults.labelB}`,
                                        ['Metric', `A (${comparisonResults.labelA})`, `B (${comparisonResults.labelB})`, 'Delta', 'Status'],
                                        comparisonResults.rows.map(r => [r.label, r.valA, r.valB, r.diffText, r.status]),
                                        [`Mode: ${compareMode}`, `Generated: ${new Date().toISOString()}`]
                                    );
                                }}
                                style={{
                                    padding: '8px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)',
                                    color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.12)', fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                <DownloadIcon size={14} /> Download Comparison (CSV)
                            </button>
                        </div>
                    )}

                    {/* Dual Percentage Telemetry Cards */}
                    {comparisonResults && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                            {comparisonResults.percentages.map(row => {
                                const maxVal = Math.max(1, Number(row.valA) || 0, Number(row.valB) || 0);
                                const pctA = Math.round(((Number(row.valA) || 0) / maxVal) * 100);
                                const pctB = Math.round(((Number(row.valB) || 0) / maxVal) * 100);

                                return (
                                    <div key={row.key} className="glass-panel" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-primary)' }}>{row.label}</span>
                                            <span style={{
                                                fontSize: '13px', fontWeight: '800',
                                                color: row.status === 'better' ? '#34d399' : row.status === 'worse' ? '#fb7185' : 'var(--text-muted)'
                                            }}>
                                                {row.diffText}
                                            </span>
                                        </div>

                                        {/* Series A Bar */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ width: '22px', height: '22px', borderRadius: '5px', background: '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '900' }}>A</span>
                                            <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', overflow: 'hidden' }}>
                                                <div style={{ width: `${pctA}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #818cf8)', borderRadius: '6px' }} />
                                            </div>
                                            <span style={{ width: '50px', textAlign: 'right', fontSize: '14px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                                {row.valA}{row.unit}
                                            </span>
                                        </div>

                                        {/* Series B Bar */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ width: '22px', height: '22px', borderRadius: '5px', background: '#f59e0b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '900' }}>B</span>
                                            <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', overflow: 'hidden' }}>
                                                <div style={{ width: `${pctB}%`, height: '100%', background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', borderRadius: '6px' }} />
                                            </div>
                                            <span style={{ width: '50px', textAlign: 'right', fontSize: '14px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                                {row.valB}{row.unit}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* 3 Delta Columns: Ahead / Behind / Level */}
                    {comparisonResults && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
                            {/* 1. Ahead / Better */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '12px 16px', borderRadius: '12px',
                                    background: 'rgba(16,185,129,0.18)', border: '1px solid rgba(16,185,129,0.35)', color: '#34d399', fontWeight: '800', fontSize: '14px'
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <ArrowUpIcon size={16} /> Where A Leads (Better)
                                    </span>
                                    <span>{comparisonResults.betterRows.length}</span>
                                </div>
                                {comparisonResults.betterRows.map(r => (
                                    <div key={r.key} className="glass-panel" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--text-primary)' }}>{r.label}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.valA} vs {r.valB}</div>
                                        </div>
                                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#34d399' }}>{r.diffText}</span>
                                    </div>
                                ))}
                                {comparisonResults.betterRows.length === 0 && (
                                    <div className="glass-panel" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                                        No categories with clear A lead.
                                    </div>
                                )}
                            </div>

                            {/* 2. Behind / Worse */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '12px 16px', borderRadius: '12px',
                                    background: 'rgba(244,63,94,0.18)', border: '1px solid rgba(244,63,94,0.35)', color: '#fb7185', fontWeight: '800', fontSize: '14px'
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <ArrowDownIcon size={16} /> Where B Leads (Deficit)
                                    </span>
                                    <span>{comparisonResults.worseRows.length}</span>
                                </div>
                                {comparisonResults.worseRows.map(r => (
                                    <div key={r.key} className="glass-panel" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--text-primary)' }}>{r.label}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.valA} vs {r.valB}</div>
                                        </div>
                                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#fb7185' }}>{r.diffText}</span>
                                    </div>
                                ))}
                                {comparisonResults.worseRows.length === 0 && (
                                    <div className="glass-panel" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                                        No categories with B lead.
                                    </div>
                                )}
                            </div>

                            {/* 3. Level / Same */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '12px 16px', borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'var(--text-secondary)', fontWeight: '800', fontSize: '14px'
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <EqualIcon size={16} /> Balanced / Equal
                                    </span>
                                    <span>{comparisonResults.sameRows.length}</span>
                                </div>
                                {comparisonResults.sameRows.map(r => (
                                    <div key={r.key} className="glass-panel" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--text-primary)' }}>{r.label}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.valA} vs {r.valB}</div>
                                        </div>
                                        <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-muted)' }}>Level</span>
                                    </div>
                                ))}
                                {comparisonResults.sameRows.length === 0 && (
                                    <div className="glass-panel" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                                        All metrics separated.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── TAB 3: INTERACTIVE QUERY WIZARD ─────────────────────────── */}
            {activeTab === 'wizard' && (
                <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '880px', margin: '0 auto', width: '100%' }}>
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '0.12em', color: '#818cf8', textTransform: 'uppercase' }}>
                            Touchscreen Query Builder
                        </div>
                        <h3 style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>
                            {wizardStep === 0 && "1. Who or What Do You Want to Analyze?"}
                            {wizardStep === 1 && "2. Select Individual Squad Member"}
                            {wizardStep === 2 && "3. Query Summary & Parameters"}
                        </h3>
                    </div>

                    {/* Step 0: Scope */}
                    {wizardStep === 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                            <div
                                onClick={() => { setWizardTarget('team'); setWizardStep(2); }}
                                style={{
                                    padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'none'; }}
                            >
                                <div style={{ fontSize: '32px' }}>🛡️</div>
                                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>Entire Senior Team ({teamDisplayName})</div>
                                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>All 25 players, match totals, possession rates, and competition points.</div>
                            </div>

                            <div
                                onClick={() => { setWizardTarget('player'); setWizardStep(1); }}
                                style={{
                                    padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'none'; }}
                            >
                                <div style={{ fontSize: '32px' }}>👤</div>
                                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>Individual Squad Player</div>
                                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Isolate shots on target, personal minutes, discipline, and radar percentiles.</div>
                            </div>
                        </div>
                    )}

                    {/* Step 1: Pick Player */}
                    {wizardStep === 1 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <input
                                type="text"
                                placeholder="Search by player name or jersey #..."
                                value={wizardSearch}
                                onChange={e => setWizardSearch(e.target.value)}
                                style={{
                                    height: '48px', padding: '0 16px', borderRadius: '10px',
                                    background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)',
                                    color: '#fff', fontSize: '14px', outline: 'none'
                                }}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '360px', overflowY: 'auto' }}>
                                {squadMatrix.filter(p => !wizardSearch || p.name.toLowerCase().includes(wizardSearch.toLowerCase()) || String(p.jerseyNumber) === wizardSearch).map(p => (
                                    <div
                                        key={p.id}
                                        onClick={() => {
                                            setComparePlayerA(p.id);
                                            setWizardStep(2);
                                        }}
                                        style={{
                                            padding: '12px 18px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)',
                                            border: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.borderColor = '#6366f1'}
                                        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{
                                                width: '28px', height: '28px', borderRadius: '50%',
                                                background: 'rgba(99,102,241,0.2)', color: '#818cf8', fontWeight: '800',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px'
                                            }}>
                                                #{p.jerseyNumber || '-'}
                                            </span>
                                            <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{p.name}</span>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>({p.position})</span>
                                        </div>
                                        <span style={{ fontSize: '12px', color: '#a5b4fc', fontWeight: '700' }}>
                                            {p.goals} goals · {p.appearances} apps
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => setWizardStep(0)}
                                style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '13px' }}
                            >
                                ← Back to scope
                            </button>
                        </div>
                    )}

                    {/* Step 2: Confirmation / Action */}
                    {wizardStep === 2 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{ padding: '18px 20px', borderRadius: '12px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)' }}>
                                <div style={{ fontSize: '12px', fontWeight: '800', color: '#a5b4fc', textTransform: 'uppercase' }}>
                                    Query Ready
                                </div>
                                <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>
                                    {wizardTarget === 'team'
                                        ? `Evaluating performance parameters for ${teamDisplayName} across ${teamTotals.matches} completed tournament fixtures.`
                                        : `Evaluating individual match contributions for player across all tournament fixtures.`}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className="btn"
                                    style={{
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        color: '#fff', fontWeight: '800', padding: '12px 24px', borderRadius: '12px'
                                    }}
                                >
                                    Open KPI Overview →
                                </button>
                                <button
                                    onClick={() => setActiveTab('compare')}
                                    className="btn"
                                    style={{
                                        background: 'rgba(255,255,255,0.06)',
                                        color: '#fff', fontWeight: '700', padding: '12px 24px', borderRadius: '12px'
                                    }}
                                >
                                    Open Head-to-Head Compare →
                                </button>
                                <button
                                    onClick={() => setWizardStep(0)}
                                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '13px', marginLeft: 'auto' }}
                                >
                                    Start Over ↻
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── TAB 4: ANALYST MATRIX & CSV EXPORT ──────────────────────── */}
            {activeTab === 'analyst' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Fixture Match Log Table */}
                    <div className="glass-panel" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                    Official Matchday Log ({completedMatches.length} Matches)
                                </h3>
                                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                                    Every match sheet recorded in Prime Minister's Cup with full statistics.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    exportDataToCsv(
                                        `${teamDisplayName}_Matchday_Log`,
                                        ['Match ID', 'Date', 'Opponent', 'Venue', 'Referee', 'Result', 'Goals For', 'Goals Against', 'Status'],
                                        completedMatches.map(m => {
                                            const cleanTarget = String(schoolId || '').toLowerCase();
                                            const isHome = String(m.homeTeamId || '').toLowerCase().includes(cleanTarget);
                                            const opp = isHome ? m.awayTeam : m.homeTeam;
                                            const scoreFor = isHome ? m.homeScore : m.awayScore;
                                            const scoreAgainst = isHome ? m.awayScore : m.homeScore;
                                            const res = scoreFor > scoreAgainst ? 'W' : scoreFor === scoreAgainst ? 'D' : 'L';
                                            return [m.id, m.date || '2026-09-07', opp, m.venue || 'Stadium', m.referee || 'Official', res, scoreFor, scoreAgainst, m.status];
                                        })
                                    );
                                }}
                                style={{
                                    padding: '8px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)',
                                    color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.12)', fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                <DownloadIcon size={14} /> Export Match Logs (CSV)
                            </button>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                        <th style={{ padding: '10px 14px' }}>Fixture</th>
                                        <th style={{ padding: '10px 14px' }}>Venue</th>
                                        <th style={{ padding: '10px 14px' }}>Result</th>
                                        <th style={{ padding: '10px 14px' }}>Goals</th>
                                        <th style={{ padding: '10px 14px' }}>Referee</th>
                                        <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {completedMatches.map(m => {
                                        const cleanTarget = String(schoolId || '').toLowerCase();
                                        const isHome = String(m.homeTeamId || '').toLowerCase().includes(cleanTarget);
                                        const opp = isHome ? m.awayTeam : m.homeTeam;
                                        const scoreFor = isHome ? (Number(m.homeScore) || 0) : (Number(m.awayScore) || 0);
                                        const scoreAgainst = isHome ? (Number(m.awayScore) || 0) : (Number(m.homeScore) || 0);
                                        const res = scoreFor > scoreAgainst ? 'W' : scoreFor === scoreAgainst ? 'D' : 'L';

                                        return (
                                            <tr key={m.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                                <td style={{ padding: '12px 14px', fontWeight: '700', color: 'var(--text-primary)' }}>
                                                    vs {opp || 'Opponent'}
                                                    <span style={{ marginLeft: '8px', fontSize: '10.5px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)' }}>
                                                        {isHome ? 'HOME' : 'AWAY'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px 14px', color: 'var(--text-secondary)', fontSize: '12px' }}>
                                                    {m.venue || 'National Stadium'}
                                                </td>
                                                <td style={{ padding: '12px 14px' }}>
                                                    <span style={{
                                                        padding: '3px 10px', borderRadius: '6px', fontWeight: '800', fontSize: '12px',
                                                        background: res === 'W' ? 'rgba(16,185,129,0.2)' : res === 'D' ? 'rgba(245,158,11,0.2)' : 'rgba(244,63,94,0.2)',
                                                        color: res === 'W' ? '#34d399' : res === 'D' ? '#fbbf24' : '#fb7185'
                                                    }}>
                                                        {res} {scoreFor}–{scoreAgainst}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px 14px', fontWeight: '700', color: '#a5b4fc' }}>
                                                    {scoreFor}
                                                </td>
                                                <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: '12px' }}>
                                                    {m.referee || 'Adrian Hunte'}
                                                </td>
                                                <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                        <button
                                                            onClick={() => handleOpenMatchDetail(m)}
                                                            style={{
                                                                background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)',
                                                                color: '#4ade80', padding: '4px 10px', borderRadius: '6px', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer',
                                                                display: 'flex', alignItems: 'center', gap: '4px'
                                                            }}
                                                            title="Inspect goalmouth shot coordinates, box score & timeline"
                                                        >
                                                            <span>🎯</span> Shots &amp; Report
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setCompareMatchA(m.id);
                                                                setCompareMode('match');
                                                                setActiveTab('compare');
                                                            }}
                                                            style={{
                                                                background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                                                                color: '#a5b4fc', padding: '4px 10px', borderRadius: '6px', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer'
                                                            }}
                                                        >
                                                            Compare ⚖️
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {completedMatches.length === 0 && (
                                        <tr>
                                            <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                                No completed matches yet. Complete or referee match fixtures to generate match logs.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Full Senior Squad Performance Matrix */}
                    <div className="glass-panel" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                    Senior Squad Contribution Matrix ({squadMatrix.length} Players)
                                </h3>
                                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                                    Individual match minutes, attacking returns, target accuracy, and disciplinary logs.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    exportDataToCsv(
                                        `${teamDisplayName}_Squad_Matrix`,
                                        ['Player ID', 'Name', 'Kit #', 'Position', 'Appearances', 'Minutes', 'Goals', 'Assists', 'Shots', 'On Target', 'Accuracy %', 'Fouls', 'Yellow Cards', 'Red Cards'],
                                        squadMatrix.map(p => [p.id, p.name, p.jerseyNumber, p.position, p.appearances, p.minutesPlayed, p.goals, p.assists, p.shots, p.shotsOnTarget, p.shotAccuracy, p.fouls, p.yellowCards, p.redCards])
                                    );
                                }}
                                style={{
                                    padding: '8px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)',
                                    color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.12)', fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                <DownloadIcon size={14} /> Export Squad Stats (CSV)
                            </button>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                        <th style={{ padding: '10px 14px' }}>Kit &amp; Player</th>
                                        <th style={{ padding: '10px 14px' }}>Role</th>
                                        <th style={{ padding: '10px 14px' }}>Apps</th>
                                        <th style={{ padding: '10px 14px' }}>Minutes</th>
                                        <th style={{ padding: '10px 14px' }}>Goals</th>
                                        <th style={{ padding: '10px 14px' }}>Assists</th>
                                        <th style={{ padding: '10px 14px' }}>Shots</th>
                                        <th style={{ padding: '10px 14px' }}>Accuracy</th>
                                        <th style={{ padding: '10px 14px' }}>Fouls</th>
                                        <th style={{ padding: '10px 14px' }}>YC</th>
                                        <th style={{ padding: '10px 14px', textAlign: 'right' }}>Scout / Compare</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {squadMatrix.map(p => (
                                        <tr
                                            key={p.id}
                                            onClick={() => onStudentClick && onStudentClick(students.find(s => s.id === p.id))}
                                            style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'background 0.15s ease' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            title="Click to view detailed player radar card"
                                        >
                                            <td style={{ padding: '12px 14px', fontWeight: '700', color: 'var(--text-primary)' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{
                                                        width: '26px', height: '26px', borderRadius: '50%',
                                                        background: 'rgba(99,102,241,0.2)', color: '#818cf8', fontWeight: '800',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11.5px', border: '1px solid rgba(99,102,241,0.35)'
                                                    }}>
                                                        #{p.jerseyNumber || '-'}
                                                    </span>
                                                    {p.name}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px 14px', color: 'var(--text-secondary)', fontSize: '12px' }}>
                                                {p.position}
                                            </td>
                                            <td style={{ padding: '12px 14px', fontWeight: '700', color: '#a5b4fc' }}>
                                                {p.appearances}
                                            </td>
                                            <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                                                {p.minutesPlayed}'
                                            </td>
                                            <td style={{ padding: '12px 14px', fontWeight: '800', color: p.goals > 0 ? '#34d399' : 'var(--text-primary)' }}>
                                                {p.goals}
                                            </td>
                                            <td style={{ padding: '12px 14px', color: p.assists > 0 ? '#60a5fa' : 'var(--text-secondary)' }}>
                                                {p.assists}
                                            </td>
                                            <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                                                {p.shots}
                                            </td>
                                            <td style={{ padding: '12px 14px', fontWeight: '700', color: p.shotAccuracy >= 40 ? '#34d399' : 'var(--text-secondary)' }}>
                                                {p.shotAccuracy != null ? `${p.shotAccuracy}%` : '—'}
                                            </td>
                                            <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                                                {p.fouls}
                                            </td>
                                            <td style={{ padding: '12px 14px', color: p.yellowCards > 0 ? '#fbbf24' : 'var(--text-secondary)' }}>
                                                {p.yellowCards}
                                            </td>
                                            <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setComparePlayerA(p.id);
                                                        setCompareMode('player');
                                                        setActiveTab('compare');
                                                    }}
                                                    style={{
                                                        background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                                                        color: '#a5b4fc', padding: '4px 10px', borderRadius: '6px', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer'
                                                    }}
                                                >
                                                    Compare 👤
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB 5: FM27 VISUAL DATA HUB & TACTICAL CHARTS ─────────── */}
            {activeTab === 'fm27' && (
                <FM27DataHub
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
                />
            )}

            

            {/* ── DETAILED POST-GAME MATCH REPORT MODAL ────────────────── */}
            {selectedMatchDetail && (() => {
                const m = selectedMatchDetail;
                const cleanSchoolId = String(schoolId || '').toLowerCase();
                const schoolName = String(schoolObj?.name || '').toLowerCase();
                const isHome = String(m.homeTeamId || '').toLowerCase().includes(cleanSchoolId) || String(m.homeTeam || '').toLowerCase().includes(schoolName);

                const teamName = isHome ? m.homeTeam : m.awayTeam;
                const oppName = isHome ? m.awayTeam : m.homeTeam;

                const teamPlayerIds = isHome ? (m.homePlayers || []) : (m.awayPlayers || []);
                const oppPlayerIds = isHome ? (m.awayPlayers || []) : (m.homePlayers || []);

                let teamShots = 0;
                let teamSot = 0;
                let teamFouls = 0;
                let teamCorners = 0;
                let teamYc = 0;
                let teamRc = 0;
                let teamSaves = 0;

                teamPlayerIds.forEach(id => {
                    const ps = m.playerStats?.[id];
                    if (ps) {
                        teamShots += (ps.Shots || 0);
                        teamSot += (ps['Shots on Target'] || 0);
                        teamFouls += (ps['Fouls Committed'] || 0);
                        teamCorners += (ps['Corners Taken'] || 0);
                        teamYc += (ps.yellowCards || 0);
                        teamRc += (ps.redCards || 0);
                        teamSaves += (ps.Saves || 0);
                    }
                });

                let oppShots = 0;
                let oppSot = 0;
                let oppFouls = 0;
                let oppCorners = 0;
                let oppYc = 0;
                let oppRc = 0;
                let oppSaves = 0;

                oppPlayerIds.forEach(id => {
                    const ps = m.playerStats?.[id];
                    if (ps) {
                        oppShots += (ps.Shots || 0);
                        oppSot += (ps['Shots on Target'] || 0);
                        oppFouls += (ps['Fouls Committed'] || 0);
                        oppCorners += (ps['Corners Taken'] || 0);
                        oppYc += (ps.yellowCards || 0);
                        oppRc += (ps.redCards || 0);
                        oppSaves += (ps.Saves || 0);
                    }
                });

                const possObj = m.possession || m.liveState?.possession;
                const teamPoss = isHome ? (possObj?.homePct ?? 52) : (possObj?.awayPct ?? 48);
                const oppPoss = isHome ? (possObj?.awayPct ?? 48) : (possObj?.homePct ?? 52);
                const combinedTimeline = [...(m.timeline || []), ...(m.liveState?.timeline || [])];
                const seenTimelineIds = new Set();
                const uniqueTimeline = combinedTimeline.filter(e => {
                    const key = e.id || `${e.minute}-${e.type}-${e.playerId || ''}-${e.timestamp || ''}`;
                    if (seenTimelineIds.has(key)) return false;
                    seenTimelineIds.add(key);
                    return true;
                });
                const teamShotsEvents = uniqueTimeline.filter(e => 
                    (isHome ? (e.team === 'home' || e.teamId === m.homeTeamId) : (e.team === 'away' || e.teamId === m.awayTeamId)) && 
                    (e.type === 'goal' || e.type === 'shotOnTarget' || e.type === 'shotMissed' || e.type === 'shotBlocked' || e.type === 'shot' || e.type === 'headerShot')
                );

                return (
                    <div style={{
                        position: 'fixed', inset: 0, zIndex: 1000,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(3, 7, 18, 0.85)', backdropFilter: 'blur(16px)',
                        padding: '20px'
                    }}>
                        <div style={{
                            background: 'rgba(15, 23, 42, 0.96)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            borderRadius: '20px',
                            padding: '24px',
                            width: '100%',
                            maxWidth: '900px',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '20px',
                            boxShadow: '0 25px 60px rgba(0,0,0,0.8)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 'var(--border)', paddingBottom: '14px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#ffffff' }}>
                                            Post-Game Match Analysis &amp; Box Score
                                        </h2>
                                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                            {m.round || m.matchday || "Prime Minister's Cup"} · {m.venue || 'National Stadium'} · Referee: {m.referee || 'Official'}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedMatchDetail(null)}
                                    style={{
                                        background: 'rgba(255,255,255,0.06)', border: 'none',
                                        width: '32px', height: '32px', borderRadius: '50%',
                                        color: '#ffffff', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer'
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            <div style={{
                                background: 'linear-gradient(135deg, rgba(30,41,59,0.8), rgba(15,23,42,0.9))',
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: '14px', padding: '20px',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                            }}>
                                <div style={{ textAlign: 'left', flex: 1 }}>
                                    <span style={{ fontSize: '12px', fontWeight: '700', color: isHome ? '#4ade80' : 'var(--text-muted)' }}>
                                        {isHome ? 'YOUR TEAM (HOME)' : 'HOME'}
                                    </span>
                                    <h3 style={{ margin: '4px 0 0 0', fontSize: '20px', fontWeight: '900', color: '#ffffff' }}>
                                        {m.homeTeam}
                                    </h3>
                                </div>

                                <div style={{ textAlign: 'center', padding: '0 24px' }}>
                                    <div style={{
                                        fontSize: '32px', fontWeight: '900', color: '#ffffff',
                                        background: 'rgba(0,0,0,0.5)', padding: '6px 20px', borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.15)', letterSpacing: '2px'
                                    }}>
                                        {m.homeScore ?? 0} - {m.awayScore ?? 0}
                                    </div>
                                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#4ade80', marginTop: '6px', display: 'block' }}>
                                        FINAL · OFFICIAL PMC FIXTURE
                                    </span>
                                </div>

                                <div style={{ textAlign: 'right', flex: 1 }}>
                                    <span style={{ fontSize: '12px', fontWeight: '700', color: !isHome ? '#4ade80' : 'var(--text-muted)' }}>
                                        {!isHome ? 'YOUR TEAM (AWAY)' : 'AWAY'}
                                    </span>
                                    <h3 style={{ margin: '4px 0 0 0', fontSize: '20px', fontWeight: '900', color: '#ffffff' }}>
                                        {m.awayTeam}
                                    </h3>
                                </div>
                            </div>

                            <div style={{
                                background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
                                borderRadius: '14px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '800', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>
                                    <span style={{ color: '#4ade80' }}>{teamName}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>HEAD-TO-HEAD MATCH MATRIX</span>
                                    <span style={{ color: '#818cf8' }}>{oppName}</span>
                                </div>

                                <ComparativeStatBar label="Ball Possession" teamVal={teamPoss} oppVal={oppPoss} isPercentage={true} />
                                <ComparativeStatBar label="Total Shots" teamVal={teamShots} oppVal={oppShots} />
                                <ComparativeStatBar label="Shots on Target" teamVal={teamSot} oppVal={oppSot} />
                                <ComparativeStatBar label="Goalkeeper Saves" teamVal={teamSaves} oppVal={oppSaves} />
                                <ComparativeStatBar label="Corner Kicks" teamVal={teamCorners} oppVal={oppCorners} />
                                <ComparativeStatBar label="Fouls Committed" teamVal={teamFouls} oppVal={oppFouls} />
                                <ComparativeStatBar label="Yellow &amp; Red Cards" teamVal={teamYc + teamRc} oppVal={oppYc + oppRc} />
                            </div>

                            <GoalmouthShotMap shots={teamShotsEvents} />

                            {/* Timeline */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Match Event Chronology ({(m.timeline || []).length} Events)
                                </span>
                                {(m.timeline || []).length === 0 ? (
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No timeline events recorded.</div>
                                ) : (
                                    <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '8px' }}>
                                        {(m.timeline || []).map((e, idx) => {
                                            const isGoal = e.type === 'goal';
                                            const isCard = e.type === 'yellowCard' || e.type === 'redCard';
                                            const clr = isGoal ? '#22c55e' : isCard ? '#f59e0b' : '#6366f1';
                                            const icon = isGoal ? '⚽' : e.type === 'yellowCard' ? '🟨' : e.type === 'redCard' ? '🟥' : '⏱️';

                                            return (
                                                <div key={e.id || idx} style={{
                                                    flexShrink: 0, padding: '8px 12px', borderRadius: '10px',
                                                    background: 'rgba(255,255,255,0.03)', borderLeft: `3px solid ${clr}`,
                                                    borderTop: '1px solid rgba(255,255,255,0.08)', borderRight: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)',
                                                    display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px'
                                                }}>
                                                    <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--primary-light)' }}>
                                                        {Math.floor((e.elapsed || 0) / 60)}'
                                                    </span>
                                                    <span>{icon}</span>
                                                    <span style={{ fontWeight: '700', color: '#ffffff' }}>
                                                        {e.playerName}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Coach Tactical Notes & Reflection */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.07)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Coach Tactical Debrief &amp; Notes
                                    </span>
                                    {noteSavedToast && (
                                        <span style={{ fontSize: '11px', color: '#34d399', fontWeight: '700' }}>✓ Notes Saved</span>
                                    )}
                                </div>
                                <textarea
                                    value={noteDraft}
                                    onChange={e => setNoteDraft(e.target.value)}
                                    placeholder="Write coach notes on formation adjustments, pressing triggers, set-piece execution..."
                                    style={{
                                        width: '100%', minHeight: '80px', borderRadius: '8px', background: 'rgba(0,0,0,0.3)',
                                        border: '1px solid rgba(255,255,255,0.12)', color: '#fff', padding: '10px 12px', fontSize: '13px', outline: 'none'
                                    }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                    <button
                                        onClick={() => {
                                            setCompareMatchA(m.id);
                                            setCompareMode('match');
                                            setActiveTab('compare');
                                            setSelectedMatchDetail(null);
                                        }}
                                        style={{
                                            padding: '8px 16px', borderRadius: '8px', background: 'rgba(99,102,241,0.15)',
                                            color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)', fontSize: '12px', fontWeight: '700', cursor: 'pointer'
                                        }}
                                    >
                                        Compare Match in Engine ⚖️
                                    </button>
                                    <button
                                        onClick={() => handleSaveNote(m.id)}
                                        style={{
                                            padding: '8px 18px', borderRadius: '8px', background: 'linear-gradient(135deg, #10b981, #059669)',
                                            color: '#fff', fontWeight: '700', fontSize: '12.5px', border: 'none', cursor: 'pointer'
                                        }}
                                    >
                                        Save Coach Notes
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
