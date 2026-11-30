/**
 * The Prime Minister's Cup 2026 — Women's Tournament Data
 *
 * Replaces the UEFA Champions League testing sandbox with the official
 * Women's Prime Minister's Cup side of the platform, featuring the
 * 2026 Women's Tournament Final between Paradise Football Club and RF PRIME WOMEN.
 */

export const WOMENS_PMC_YEARS = ['2026-2027'];

export const WOMENS_PMC_ROUNDS = [
  'Final'
];

export const WOMENS_PMC_STADIUMS = [
  'Kensington Oval'
];

export const WOMENS_PMC_CLUBS = [
  {
    id: 'womens-pmc-club-76',
    name: 'Paradise Football Club',
    shortName: 'PFC',
    stadium: 'Kensington Oval',
    country: 'Barbados',
    primaryColor: '#00267F',
    secondaryColor: '#FFC726',
    accentColor: '#FFFFFF',
    division: "Women's Final",
    logo: null
  },
  {
    id: 'womens-pmc-club-77',
    name: 'RF PRIME WOMEN',
    shortName: 'PRIME',
    stadium: 'Kensington Oval',
    country: 'Barbados',
    primaryColor: '#0F172A',
    secondaryColor: '#F59E0B',
    accentColor: '#38BDF8',
    division: "Women's Final",
    logo: null
  }
];

export const WOMENS_PMC_TEAMS = WOMENS_PMC_CLUBS.map(club => ({
  id: `${club.id}-team-WOMENS_PMC`,
  schoolId: club.id,
  name: `${club.name} (Women's Tournament)`,
  ageGroup: 'WOMENS_PMC',
  division: club.division,
  groupNum: 1
}));

const RAW_ROSTERS = {
  'womens-pmc-club-76': [
    { name: 'MANDISA CLARKE', number: 1, position: 'Goalkeeper' },
    { name: 'ACACIA SMALL', number: 19, position: 'Forward' },
    { name: 'KEINELLE JOHNSON', number: 14, position: 'Defender' },
    { name: 'ADRIENNE FORDE', number: 4, position: 'Defender' },
    { name: 'SHANICE STEVENSON', number: 7, position: 'Midfielder' },
    { name: 'ASHANEE THOMPSON', number: 11, position: 'Midfielder' },
    { name: 'TEKOA HOPE-DOWNES', number: 6, position: 'Midfielder' },
    { name: 'RIANNA CYRUS', number: 23, position: 'Forward' },
    { name: 'SOLANGE HOLFORD', number: 5, position: 'Forward' },
    { name: 'SORAYA TOPPIN-HERBERT', number: 34, position: 'Forward' },
    { name: 'NANDI YARD', number: 9, position: 'Defender' },
    { name: 'NADIA MAYNARD', number: 8, position: 'Defender' },
    { name: 'DENEA PAYNE', number: 10, position: 'Forward' },
    { name: 'ALYSSA YARD', number: 17, position: 'Defender' },
    { name: 'CHIOMA HENRY', number: 3, position: 'Forward' },
    { name: 'UNIQUE COX', number: 18, position: 'Forward' },
    { name: 'KEANNA BARROW', number: 15, position: 'Defender' },
    { name: 'SHONNELLE TROTMAN', number: 12, position: 'Defender' },
    { name: 'CHAMONE HOOPER-PINDER', number: 22, position: 'Midfielder' },
    { name: 'KAMILLAH BURKE', number: 21, position: 'Goalkeeper' },
    { name: 'REEANN BROWNE-HINKSON', number: 24, position: 'Midfielder' },
    { name: 'JAKRISTIA WIGGINS', number: 25, position: 'Defender' },
    { name: 'SHALISHA HERBERT-SMITH', number: 2, position: 'Defender' },
    { name: 'BRITTANY BRANKER-WHITE', number: 16, position: 'Midfielder' }
  ],
  'womens-pmc-club-77': [
    { name: 'CHRISTINA WHARTON', number: 39, position: 'Midfielder' },
    { name: 'JAMILIAH NEBLETT-PHILLIPS', number: 28, position: 'Midfielder' },
    { name: 'DERICA BRADSHAW', number: 27, position: 'Defender' },
    { name: 'ELLAH WATSON-JAMES', number: 12, position: 'Defender' },
    { name: 'JAYSHA JORDAN', number: 3, position: 'Defender' },
    { name: 'KEIDASHA THOMAS', number: 10, position: 'Forward' },
    { name: 'CRYSTAL FAITH FARMER', number: 24, position: 'Midfielder' },
    { name: 'ROSHAUNA MASSIAH', number: 2, position: 'Goalkeeper' },
    { name: 'JESSIE ROBINSON', number: 16, position: 'Midfielder' },
    { name: 'DANIKA KIARA ANTOINE', number: 22, position: 'Forward' },
    { name: 'SHILOH HOWELL', number: 29, position: 'Midfielder' },
    { name: 'KAITLYN SMITH-O’NEIL', number: 11, position: 'Defender' },
    { name: 'TARYN SUTHERLAND', number: 21, position: 'Forward' },
    { name: 'AMBER SOUDATT-SEALY', number: 9, position: 'Midfielder' },
    { name: 'DAPHNE WATSON-JAMES', number: 6, position: 'Midfielder' },
    { name: 'OMAEIRA BOYCE', number: null, position: 'Midfielder' },
    { name: 'ANJALI WARDROPE-HAYNES', number: 18, position: 'Defender' },
    { name: 'ZHOE CROWL', number: 5, position: 'Defender' },
    { name: 'KERISHA CATLYN', number: 7, position: 'Forward' },
    { name: 'RASHOUNA EDWARDS', number: 14, position: 'Midfielder' },
    { name: 'ARIA HILL', number: null, position: 'Midfielder' },
    { name: 'NAUTICA WORRELL', number: 17, position: 'Midfielder' },
    { name: 'MICHRON ROBINSON', number: null, position: 'Midfielder' },
    { name: 'JALISA HAYNES', number: 8, position: 'Forward' }
  ]
};

function generateCleanPerformance(isGk) {
  const perf = { '2026-2027': { 'Final': {} } };
  if (isGk) {
    perf['2026-2027']['Final'] = {
      'Saves': 0,
      'Clean Sheets': 0,
      'Goals Conceded': 0,
      'Penalties Saved': 0,
      'Pass Completed': 0,
      'Punches': 0,
      'High Claims': 0
    };
  } else {
    perf['2026-2027']['Final'] = {
      'Goals': 0,
      'Assists': 0,
      'Shots on Target': 0,
      'Shots': 0,
      'Shots Per Game': 0,
      'Shot Accuracy': 0,
      'Pass Completed': 0,
      'Successful Dribbles': 0,
      'Tackles Per Game': 0,
      'Interceptions Per Game': 0,
      'Successful Clearances': 0,
      'Successful Blocks': 0,
      'Corners Taken': 0,
      'Freekicks Taken': 0,
      'Penalties Taken': 0,
      'Successful Tackles': 0
    };
  }
  return perf;
}

const buildWomensPlayers = () => {
  const players = [];
  let globalIdx = 1;

  WOMENS_PMC_CLUBS.forEach(club => {
    const teamId = `${club.id}-team-WOMENS_PMC`;
    const roster = RAW_ROSTERS[club.id] || [];
    roster.forEach((p, idx) => {
      const isGk = p.position === 'Goalkeeper';
      const id = `${club.id}-p${idx + 1}`;
      const pid = `PID-WPMC-${String(globalIdx).padStart(5, '0')}`;
      globalIdx++;

      players.push({
        id,
        playerId: pid,
        aliasIds: [id, pid, `${club.id}-player-${idx + 1}`],
        name: p.name,
        schoolId: club.id,
        teamAssignments: { '2026-2027': teamId },
        position: p.position,
        jerseyNumber: p.number,
        gender: 'Girl',
        dob: '2004-05-15',
        preferredFoot: 'Right',
        medicalInfo: 'None',
        emergencyContact: 'Team Official',
        status: 'approved',
        isMockPlayer: false,
        isWomensPmcPlayer: true,
        performance: generateCleanPerformance(isGk),
        matchStats: {
          yellowCards: 0,
          redCards: 0,
          fouls: 0,
          minutesPlayed: 0
        },
        ...(isGk ? { saveLogs: [] } : { shotLogs: [] })
      });
    });
  });

  return players;
};

export const WOMENS_PMC_PLAYERS = buildWomensPlayers();

export function ensureWomensPmcPlayerIdentities(playersList) {
  if (!Array.isArray(playersList) || playersList.length === 0) {
    return WOMENS_PMC_PLAYERS;
  }
  const canonicalById = new Map(WOMENS_PMC_PLAYERS.map(p => [p.id, p]));
  const merged = playersList.map(p => {
    const canon = canonicalById.get(p.id);
    if (!canon) return p;
    return {
      ...canon,
      ...p,
      playerId: p.playerId || canon.playerId,
      jerseyNumber: p.jerseyNumber !== undefined ? p.jerseyNumber : canon.jerseyNumber,
      aliasIds: Array.from(new Set([...(p.aliasIds || []), ...canon.aliasIds]))
    };
  });
  const seenIds = new Set(merged.map(p => p.id));
  WOMENS_PMC_PLAYERS.forEach(p => {
    if (!seenIds.has(p.id)) merged.push(p);
  });
  return merged;
}

export function getWomensPmcClubSquad(clubId) {
  const clubPlayers = WOMENS_PMC_PLAYERS.filter(p => p.schoolId === clubId);
  const gks = clubPlayers.filter(p => p.position === 'Goalkeeper');
  const defs = clubPlayers.filter(p => p.position === 'Defender');
  const mids = clubPlayers.filter(p => p.position === 'Midfielder');
  const fwds = clubPlayers.filter(p => p.position === 'Forward');

  const startingXI = [
    gks[0]?.id,
    defs[0]?.id, defs[1]?.id, defs[2]?.id, defs[3]?.id,
    mids[0]?.id, mids[1]?.id, mids[2]?.id,
    fwds[0]?.id, fwds[1]?.id, fwds[2]?.id
  ].filter(Boolean);

  // Fill to 11 if any position has fewer players
  for (const p of clubPlayers) {
    if (startingXI.length >= 11) break;
    if (!startingXI.includes(p.id)) startingXI.push(p.id);
  }

  const benchPlayers = clubPlayers
    .filter(p => !startingXI.includes(p.id))
    .map(p => p.id);

  return {
    startingXI: startingXI.slice(0, 11),
    benchPlayers,
    allIds: clubPlayers.map(p => p.id)
  };
}

const pfcSquad = getWomensPmcClubSquad('womens-pmc-club-76');
const primeSquad = getWomensPmcClubSquad('womens-pmc-club-77');

// Exact Matchday Team Sheet for Fixture #197 (Final)
const pfcFinalXI = [
  'womens-pmc-club-76-p20', // 21 KAMILLAH BURKE (GK)
  'womens-pmc-club-76-p17', // 15 KEANNA BARROW (DF1)
  'womens-pmc-club-76-p3',  // 14 KEINELLE JOHNSON (DF2)
  'womens-pmc-club-76-p4',  // 4 ADRIENNE FORDE (DF3)
  'womens-pmc-club-76-p11', // 9 NANDI YARD (DF4)
  'womens-pmc-club-76-p5',  // 7 SHANICE STEVENSON (MF1)
  'womens-pmc-club-76-p6',  // 11 ASHANEE THOMPSON (MF2)
  'womens-pmc-club-76-p7',  // 6 TEKOA HOPE-DOWNES (MF3)
  'womens-pmc-club-76-p2',  // 19 ACACIA SMALL (C) (FW1)
  'womens-pmc-club-76-p8',  // 23 RIANNA CYRUS (FW2)
  'womens-pmc-club-76-p10'  // 34 SORAYA TOPPIN-HERBERT (FW3)
];
const pfcFinalBench = [
  'womens-pmc-club-76-p1',  // 1 MANDISA CLARKE (GK)
  'womens-pmc-club-76-p9',  // 5 SOLANGE HOLFORD (FW)
  'womens-pmc-club-76-p12', // 8 NADIA MAYNARD (DF)
  'womens-pmc-club-76-p14', // 17 ALYSSA YARD (DF)
  'womens-pmc-club-76-p18', // 12 SHONNELLE TROTMAN (DF)
  'womens-pmc-club-76-p16', // 18 UNIQUE COX (FW)
  'womens-pmc-club-76-p15'  // 3 CHIOMA HENRY (FW)
];

const primeFinalXI = [
  'womens-pmc-club-77-p8',  // 2 ROSHAUNA MASSIAH (GK)
  'womens-pmc-club-77-p3',  // 27 DERICA BRADSHAW (DF1)
  'womens-pmc-club-77-p12', // 11 KAITLYN SMITH-O’NEIL (DF2)
  'womens-pmc-club-77-p4',  // 12 ELLAH WATSON-JAMES (DF3)
  'womens-pmc-club-77-p5',  // 3 JAYSHA JORDAN (DF4)
  'womens-pmc-club-77-p13', // 21 TARYN SUTHERLAND (MF1)
  'womens-pmc-club-77-p15', // 6 DAPHNE WATSON-JAMES (C) (MF2)
  'womens-pmc-club-77-p20', // 14 RASHOUNA EDWARDS (MF3)
  'womens-pmc-club-77-p19', // 7 KERISHA CATLYN (FW1)
  'womens-pmc-club-77-p6',  // 10 KEIDASHA THOMAS (FW2)
  'womens-pmc-club-77-p10'  // 22 DANIKA KIARA ANTOINE (FW3)
];
const primeFinalBench = [
  'womens-pmc-club-77-p1',  // 39 CHRISTINA WHARTON
  'womens-pmc-club-77-p9',  // 16 JESSIE ROBINSON (MF)
  'womens-pmc-club-77-p17', // 18 ANJALI WARDROPE-HAYNES (DF)
  'womens-pmc-club-77-p2',  // 28 JAMILIAH NEBLETT-PHILLIPS
  'womens-pmc-club-77-p11', // 29 SHILOH HOWELL
  'womens-pmc-club-77-p18', // 5 ZHOE CROWL
  'womens-pmc-club-77-p22'  // 17 NAUTICA WORRELL (MF)
];

// Only ONE fixture: The Prime Minister's Cup 2026 — Women's Tournament Final
export const WOMENS_PMC_INITIAL_MATCHES = [
  {
    id: 'womens-pmc-final-1',
    matchNumber: 1,
    externalId: 197,
    tournament: "The Prime Minister's Cup 2026 — Women's Tournament",
    tournamentId: 'WOMENS_PMC',
    homeTeamId: 'womens-pmc-club-76-team-WOMENS_PMC',
    awayTeamId: 'womens-pmc-club-77-team-WOMENS_PMC',
    homeSchoolId: 'womens-pmc-club-76',
    awaySchoolId: 'womens-pmc-club-77',
    homeTeam: 'Paradise Football Club',
    awayTeam: 'RF PRIME WOMEN',
    ageGroup: 'WOMENS_PMC',
    division: "Women's Final",
    round: 'Final',
    matchday: 'Final',
    stage: 'knockout',
    venue: 'Kensington Oval',
    referee: 'Michael Beckles',
    commissioner: 'Karen Thorne',
    operator: 'Noah',
    status: 'upcoming',
    currentHalf: '1H',
    matchTime: '00:00',
    homeScore: 0,
    awayScore: 0,
    teamSheetApproved: true,
    isSandboxMatch: false,
    isWomensPmcMatch: true,
    date: '2026-11-30T22:00:00.000Z', // Mon 30 Nov · 6:00 PM AST
    time: '18:00',
    year: '2026-2027',
    homePlayers: pfcSquad.allIds,
    awayPlayers: primeSquad.allIds,
    homeSquadSelection: {
      startingXI: pfcFinalXI,
      benchPlayers: pfcFinalBench,
      substitutes: pfcFinalBench,
      captainId: 'womens-pmc-club-76-p2',
      formation: '4-3-3',
      submittedAt: '2026-11-30T21:00:00.000Z',
      validationStatus: 'approved'
    },
    awaySquadSelection: {
      startingXI: primeFinalXI,
      benchPlayers: primeFinalBench,
      substitutes: primeFinalBench,
      captainId: 'womens-pmc-club-77-p15',
      formation: '4-3-3',
      submittedAt: '2026-11-30T21:00:00.000Z',
      validationStatus: 'approved'
    },
    teamOfficials: {
      home: {
        coach: 'Akelia Flemming',
        manager: 'Sheena Baker',
        assistantManager: 'Equipment Manager - Ronnie Maynard',
        assistantCoach: 'Goal Keeping Coach - Shaun Stoute',
        medic: 'Huldah Browne-Hinkson',
        doctor: 'Medic - Michael Bobb'
      },
      away: {
        coach: 'KIRK CORBIN',
        manager: 'AMANDA JAMES',
        assistantManager: 'RICHARD FORDE',
        assistantCoach: 'BRUNELLDA SOUDATT',
        medic: 'ROSIE JAMES'
      }
    },
    liveState: {
      period: '1H',
      isRunning: false,
      elapsedOffset: 0,
      playerStats: {},
      timeline: [],
      tombstoneEventIds: []
    },
    events: [],
    playerStats: {},
    timeline: [],
    tombstoneEventIds: []
  }
];
