import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { FaSearch, FaPlus, FaFutbol, FaUsers } from 'react-icons/fa';
import './Dashboard.css';

// some popular competition codes for quick access
const COMPETITIONS = [
    { code: 'PL', name: 'Premier League', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    { code: 'PD', name: 'La Liga', flag: '🇪🇸' },
    { code: 'SA', name: 'Serie A', flag: '🇮🇹' },
    { code: 'BL1', name: 'Bundesliga', flag: '🇩🇪' },
    { code: 'FL1', name: 'Ligue 1', flag: '🇫🇷' },
];

const Dashboard = () => {
    const [scorers, setScorers] = useState([]);
    const [selectedComp, setSelectedComp] = useState('PL');
    const [loading, setLoading] = useState(false);
    const [teamSearch, setTeamSearch] = useState('');
    const [teamResults, setTeamResults] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [teamLoading, setTeamLoading] = useState(false);

    // fetch top scorers when competition changes
    useEffect(() => {
        fetchScorers(selectedComp);
    }, [selectedComp]);

    const fetchScorers = async (code) => {
        setLoading(true);
        try {
            const res = await api.get(`/football/search?competition=${code}`);
            setScorers(res.data.scorers || []);
        } catch (err) {
            toast.error('Failed to fetch scorers');
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    // search teams by name within the selected competition
    const searchTeam = async (e) => {
        e.preventDefault();
        if (!teamSearch.trim()) return;

        setTeamLoading(true);
        setSelectedTeam(null);
        try {
            const res = await api.get(`/football/teams/search?competition=${selectedComp}&name=${teamSearch}`);
            setTeamResults(res.data.teams || []);
            if (res.data.teams?.length === 0) {
                toast.error(`No teams found for "${teamSearch}" in this league`);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to search teams');
            console.error('Search error:', err);
        } finally {
            setTeamLoading(false);
        }
    };

    // when user clicks a team, fetch full details with squad
    const viewTeamSquad = async (team) => {
        setTeamLoading(true);
        try {
            const res = await api.get(`/football/team/${team.id}`);
            setSelectedTeam(res.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to load team details');
            console.error('Squad error:', err);
        } finally {
            setTeamLoading(false);
        }
    };

    // save a player from the API to our database
    const savePlayer = async (player, teamName) => {
        try {
            const playerData = {
                playerId: player.id,
                playerName: player.name,
                age: player.age || null,
                nationality: player.nationality,
                team: teamName || '',
                position: player.section || player.position || '',
                image: '',
                notes: '',
                rating: 5,
                favorite: false,
            };

            await api.post('/players', playerData);
            toast.success(`${player.name} saved!`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save player');
        }
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1><FaFutbol /> Explore Football</h1>
                <p>Browse top scorers and teams from Europe's top leagues</p>
            </div>

            {/* Competition Tabs */}
            <div className="comp-tabs">
                {COMPETITIONS.map((comp) => (
                    <button
                        key={comp.code}
                        className={`comp-tab ${selectedComp === comp.code ? 'active' : ''}`}
                        onClick={() => setSelectedComp(comp.code)}
                    >
                        <span className="comp-flag">{comp.flag}</span>
                        {comp.name}
                    </button>
                ))}
            </div>

            {/* Top Scorers */}
            <div className="section">
                <h2>Top Scorers</h2>
                {loading ? (
                    <div className="loading">Loading...</div>
                ) : (
                    <div className="scorers-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Player</th>
                                    <th>Team</th>
                                    <th>Nationality</th>
                                    <th>Goals</th>
                                    <th>Assists</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {scorers.map((item, index) => (
                                    <tr key={item.player?.id || index}>
                                        <td>{index + 1}</td>
                                        <td className="player-cell">
                                            <span>{item.player?.name}</span>
                                        </td>
                                        <td>{item.team?.name}</td>
                                        <td>{item.player?.nationality}</td>
                                        <td className="goals">{item.goals || 0}</td>
                                        <td>{item.assists || 0}</td>
                                        <td>
                                            <button
                                                className="save-btn"
                                                onClick={() => savePlayer(item.player, item.team?.name)}
                                            >
                                                <FaPlus /> Save
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Team Search by Name */}
            <div className="section">
                <h2><FaUsers /> Search Team by Name</h2>
                <form onSubmit={searchTeam} className="team-search">
                    <input
                        type="text"
                        placeholder="Type team name (e.g., Arsenal, Barcelona, Milan...)"
                        value={teamSearch}
                        onChange={(e) => setTeamSearch(e.target.value)}
                    />
                    <button type="submit" disabled={teamLoading}>
                        <FaSearch /> {teamLoading ? 'Searching...' : 'Search'}
                    </button>
                </form>
                <p className="search-hint">Searching in: {COMPETITIONS.find(c => c.code === selectedComp)?.name}</p>

                {/* Team Search Results */}
                {teamResults.length > 0 && !selectedTeam && (
                    <div className="team-results-grid">
                        {teamResults.map((team) => (
                            <div
                                key={team.id}
                                className="team-card"
                                onClick={() => viewTeamSquad(team)}
                            >
                                {team.crest && <img src={team.crest} alt={team.name} className="team-card-crest" />}
                                <div>
                                    <h4>{team.name}</h4>
                                    <p>{team.shortName} · {team.tla}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Selected Team with Squad */}
                {selectedTeam && (
                    <div className="team-result">
                        <button className="back-btn" onClick={() => setSelectedTeam(null)}>← Back to results</button>
                        <div className="team-header-card">
                            {selectedTeam.crest && <img src={selectedTeam.crest} alt={selectedTeam.name} className="team-crest" />}
                            <div>
                                <h3>{selectedTeam.name}</h3>
                                <p>{selectedTeam.shortName || selectedTeam.name} · {selectedTeam.tla || 'N/A'}</p>
                            </div>
                        </div>

                        {selectedTeam.squad && selectedTeam.squad.length > 0 && (
                            <div className="squad-list">
                                <h4>Squad ({selectedTeam.squad.length} players)</h4>
                                <div className="squad-grid">
                                    {selectedTeam.squad.map((p) => (
                                        <div key={p.id} className="squad-player">
                                            <div className="squad-info">
                                                <span className="squad-name">{p.name}</span>
                                                <span className="squad-pos">{p.position}</span>
                                            </div>
                                            <button
                                                className="save-btn-sm"
                                                onClick={() => savePlayer(p, selectedTeam.name)}
                                            >
                                                <FaPlus />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;

