const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    searchPlayer,
    getPlayer,
    getTeam,
    searchTeams,
    getAllCompetitions,
    getCompetition,
    standings,
    matches,
} = require('../controllers/footballController');

// all routes are protected (need to be logged in)
router.get('/search', protect, searchPlayer);             // top scorers by competition
router.get('/teams/search', protect, searchTeams);         // search teams by name
router.get('/player/:id', protect, getPlayer);             // player details
router.get('/team/:id', protect, getTeam);                 // team details + squad
router.get('/competitions', protect, getAllCompetitions);   // list all competitions
router.get('/competition/:code', protect, getCompetition); // single competition
router.get('/competition/:code/standings', protect, standings); // standings
router.get('/matches', protect, matches);                  // today's matches

module.exports = router;
