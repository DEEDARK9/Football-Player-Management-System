import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import PlayerCard from '../components/PlayerCard';
import { FaHeart, FaList, FaSearch } from 'react-icons/fa';
import './MyPlayers.css';

const MyPlayers = () => {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, favorites
    const [search, setSearch] = useState('');
    const [editingPlayer, setEditingPlayer] = useState(null);
    const [editForm, setEditForm] = useState({ notes: '', rating: 5 });

    useEffect(() => {
        fetchPlayers();
    }, []);

    const fetchPlayers = async () => {
        try {
            const res = await api.get('/players');
            setPlayers(res.data);
        } catch (err) {
            toast.error('Failed to fetch players');
        } finally {
            setLoading(false);
        }
    };

    const toggleFavorite = async (player) => {
        try {
            await api.put(`/players/${player._id}`, { favorite: !player.favorite });
            setPlayers(players.map(p =>
                p._id === player._id ? { ...p, favorite: !p.favorite } : p
            ));
            toast.success(player.favorite ? 'Removed from favorites' : 'Added to favorites');
        } catch (err) {
            toast.error('Failed to update');
        }
    };

    const deletePlayer = async (player) => {
        if (!window.confirm(`Delete ${player.playerName}?`)) return;

        try {
            await api.delete(`/players/${player._id}`);
            setPlayers(players.filter(p => p._id !== player._id));
            toast.success('Player deleted');
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    const openEdit = (player) => {
        setEditingPlayer(player);
        setEditForm({ notes: player.notes || '', rating: player.rating || 5 });
    };

    const saveEdit = async () => {
        try {
            const res = await api.put(`/players/${editingPlayer._id}`, editForm);
            setPlayers(players.map(p =>
                p._id === editingPlayer._id ? res.data : p
            ));
            setEditingPlayer(null);
            toast.success('Player updated');
        } catch (err) {
            toast.error('Failed to update');
        }
    };

    // filter and search
    let filtered = players;
    if (filter === 'favorites') {
        filtered = filtered.filter(p => p.favorite);
    }
    if (search.trim()) {
        filtered = filtered.filter(p =>
            p.playerName.toLowerCase().includes(search.toLowerCase()) ||
            p.team?.toLowerCase().includes(search.toLowerCase())
        );
    }

    if (loading) return <div className="loading-page">Loading your players...</div>;

    return (
        <div className="my-players">
            <div className="my-players-header">
                <h1>My Players</h1>
                <p>{players.length} players saved</p>
            </div>

            {/* Filters */}
            <div className="filters">
                <div className="filter-tabs">
                    <button
                        className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        <FaList /> All ({players.length})
                    </button>
                    <button
                        className={`filter-tab ${filter === 'favorites' ? 'active' : ''}`}
                        onClick={() => setFilter('favorites')}
                    >
                        <FaHeart /> Favorites ({players.filter(p => p.favorite).length})
                    </button>
                </div>

                <div className="search-box">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search players..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Player Grid */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <p>No players found. Go to <strong>Explore</strong> to save some! ⚽</p>
                </div>
            ) : (
                <div className="players-grid">
                    {filtered.map((player) => (
                        <PlayerCard
                            key={player._id}
                            player={player}
                            isSaved={true}
                            onFavorite={toggleFavorite}
                            onDelete={deletePlayer}
                            onClick={openEdit}
                        />
                    ))}
                </div>
            )}

            {/* Edit Modal */}
            {editingPlayer && (
                <div className="modal-overlay" onClick={() => setEditingPlayer(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Edit {editingPlayer.playerName}</h2>

                        <div className="form-group">
                            <label>Notes</label>
                            <textarea
                                value={editForm.notes}
                                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                placeholder="Add your notes about this player..."
                                rows={3}
                            />
                        </div>

                        <div className="form-group">
                            <label>Rating: {editForm.rating}/10</label>
                            <input
                                type="range"
                                min="1"
                                max="10"
                                value={editForm.rating}
                                onChange={(e) => setEditForm({ ...editForm, rating: parseInt(e.target.value) })}
                            />
                        </div>

                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setEditingPlayer(null)}>Cancel</button>
                            <button className="save-edit-btn" onClick={saveEdit}>Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyPlayers;
