const {
    getPlayerById,
    getTeamById,
    getCompetitions,
    getCompetitionById,
    getTopScorers,
    getStandings,
    getMatches,
    getTeamsByCompetition,
} = require('../utils/footballApi');

// @desc    Search players — get top scorers from a competition
// @route   GET /api/football/search?competition=PL  (PL = Premier League, PD = La Liga, etc.)
// football-data.org free tier doesn't have direct player search
// so we use top scorers as a way to browse players
const searchPlayer = async (req, res) => {
    try {
        const { competition } = req.query;

        if (!competition) {
            return res.status(400).json({
                message: 'Please provide a competition code (e.g., PL, PD, SA, BL1, FL1)',
                hint: 'PL=Premier League, PD=La Liga, SA=Serie A, BL1=Bundesliga, FL1=Ligue 1',
            });
        }

        const data = await getTopScorers(competition);
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching from football API' });
    }
};

// @desc    Get player details by id
// @route   GET /api/football/player/:id
const getPlayer = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await getPlayerById(id);
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching player details' });
    }
};

// @desc    Get team details by id (includes squad list)
// @route   GET /api/football/team/:id
const getTeam = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await getTeamById(id);
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching team details' });
    }
};

// @desc    Search teams by name within a competition
// @route   GET /api/football/teams/search?competition=PL&name=arsenal
const searchTeams = async (req, res) => {
    try {
        const { competition, name } = req.query;

        if (!competition) {
            return res.status(400).json({ message: 'Please provide a competition code' });
        }

        const data = await getTeamsByCompetition(competition, name);
        let teams = data.teams || [];

        res.json({ teams });
    } catch (error) {
        console.log(error.response?.data || error.message);
        if (error.response?.status === 429 || error.response?.data?.errorCode === 429) {
            return res.status(429).json({ message: 'Free API limit reached (10 req/min). Please wait a minute.' });
        }
        res.status(500).json({ message: 'Error searching teams' });
    }
};

// @desc    Get all available competitions
// @route   GET /api/football/competitions
const getAllCompetitions = async (req, res) => {
    try {
        const data = await getCompetitions();
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching competitions' });
    }
};

// @desc    Get competition details
// @route   GET /api/football/competition/:code
const getCompetition = async (req, res) => {
    try {
        const { code } = req.params;
        const data = await getCompetitionById(code);
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching competition details' });
    }
};

// @desc    Get standings for a competition
// @route   GET /api/football/competition/:code/standings
const standings = async (req, res) => {
    try {
        const { code } = req.params;
        const data = await getStandings(code);
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching standings' });
    }
};

// @desc    Get today's matches or matches by date range
// @route   GET /api/football/matches?dateFrom=2024-01-01&dateTo=2024-01-07
const matches = async (req, res) => {
    try {
        const { dateFrom, dateTo } = req.query;
        const data = await getMatches(dateFrom, dateTo);
        res.json(data);
    } catch (error) {
        console.log(error.response?.data || error.message);
        res.status(500).json({ message: 'Error fetching matches' });
    }
};

module.exports = { searchPlayer, getPlayer, getTeam, searchTeams, getAllCompetitions, getCompetition, standings, matches };

