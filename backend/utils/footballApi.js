const axios = require('axios');

// api-sports.io (API-Football v3)
// docs: https://www.api-football.com/documentation-v3
const API_BASE_URL = 'https://v3.football.api-sports.io';

const footballApi = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'x-rapidapi-host': 'v3.football.api-sports.io',
        'x-rapidapi-key': process.env.FOOTBALL_API_KEY,
    },
});

// Map our frontend competition codes to API-Football league IDs
// 2023 is generally the current active season for these endpoints on the free tier depending on the date
const LEAGUE_MAP = {
    'PL': 39,  // Premier League
    'PD': 140, // La Liga
    'SA': 135, // Serie A
    'BL1': 78, // Bundesliga
    'FL1': 61  // Ligue 1
};
const CURRENT_SEASON = 2023;

// get top scorers of a competition
const getTopScorers = async (competitionCode) => {
    const leagueId = LEAGUE_MAP[competitionCode] || 39;
    const response = await footballApi.get(`/players/topscorers?league=${leagueId}&season=${CURRENT_SEASON}`);
    
    // map to our frontend structure
    const scorers = response.data.response.map(item => ({
        player: {
            id: item.player.id,
            name: item.player.name,
            nationality: item.player.nationality,
            age: item.player.age,
        },
        team: {
            name: item.statistics[0].team.name,
        },
        goals: item.statistics[0].goals.total,
        assists: item.statistics[0].goals.assists || 0,
    }));

    return { scorers };
};

// get all teams matching a search query
const getTeamsByCompetition = async (competitionCode, searchQuery = '') => {
    // API-Football allows direct team search globally
    const response = await footballApi.get(`/teams?search=${searchQuery}`);
    
    const teams = response.data.response.map(item => ({
        id: item.team.id,
        name: item.team.name,
        shortName: item.team.code || item.team.name,
        tla: item.team.code || '',
        crest: item.team.logo || '',
    }));

    return { teams };
};

// get team details by id (includes squad list via a separate endpoint)
const getTeamById = async (teamId) => {
    // Fetch team info
    const teamRes = await footballApi.get(`/teams?id=${teamId}`);
    const teamData = teamRes.data.response[0];

    // Fetch squad
    const squadRes = await footballApi.get(`/players/squads?team=${teamId}`);
    const squadData = squadRes.data.response[0]?.players || [];

    const mappedSquad = squadData.map(p => ({
        id: p.id,
        name: p.name,
        position: p.position,
        age: p.age,
        nationality: p.nationality
    }));

    if (!teamData) throw new Error("Team not found");

    return {
        id: teamData.team.id,
        name: teamData.team.name,
        shortName: teamData.team.code,
        tla: teamData.team.code,
        crest: teamData.team.logo,
        founded: teamData.team.founded,
        venue: teamData.venue.name,
        area: { name: teamData.team.country },
        squad: mappedSquad
    };
};

// placeholder mappings for endpoints we don't strictly need for the dashboard features
const getPlayerById = async (playerId) => ({});
const getCompetitions = async () => ({});
const getCompetitionById = async (competitionId) => ({});
const getStandings = async (competitionCode) => ({});
const getMatches = async (dateFrom, dateTo) => ({});

module.exports = {
    getPlayerById,
    getTeamById,
    getCompetitions,
    getCompetitionById,
    getTopScorers,
    getStandings,
    getMatches,
    getTeamsByCompetition,
};
