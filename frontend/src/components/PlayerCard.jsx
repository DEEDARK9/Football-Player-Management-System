import { FaStar, FaHeart, FaRegHeart, FaTrash } from 'react-icons/fa';
import './PlayerCard.css';

const PlayerCard = ({ player, onFavorite, onDelete, onClick, isSaved = false }) => {
    return (
        <div className="player-card" onClick={() => onClick && onClick(player)}>
            <div className="player-card-img">
                {player.image ? (
                    <img src={player.image} alt={player.playerName} />
                ) : (
                    <div className="player-placeholder">⚽</div>
                )}
            </div>

            <div className="player-card-info">
                <h3 className="player-name">{player.playerName}</h3>
                <p className="player-team">{player.team || 'Unknown Team'}</p>
                <p className="player-position">{player.position || 'N/A'}</p>

                <div className="player-meta">
                    {player.nationality && <span className="meta-tag">{player.nationality}</span>}
                    {player.age && <span className="meta-tag">Age: {player.age}</span>}
                </div>

                {isSaved && (
                    <div className="player-rating">
                        {[...Array(5)].map((_, i) => (
                            <FaStar
                                key={i}
                                className={i < Math.round(player.rating / 2) ? 'star-filled' : 'star-empty'}
                            />
                        ))}
                        <span className="rating-num">{player.rating}/10</span>
                    </div>
                )}

                {player.notes && <p className="player-notes">"{player.notes}"</p>}
            </div>

            {isSaved && (
                <div className="player-card-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                        className={`fav-btn ${player.favorite ? 'fav-active' : ''}`}
                        onClick={() => onFavorite && onFavorite(player)}
                    >
                        {player.favorite ? <FaHeart /> : <FaRegHeart />}
                    </button>
                    <button className="delete-btn" onClick={() => onDelete && onDelete(player)}>
                        <FaTrash />
                    </button>
                </div>
            )}
        </div>
    );
};

export default PlayerCard;
