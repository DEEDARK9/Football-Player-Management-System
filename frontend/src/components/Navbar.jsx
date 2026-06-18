import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaFutbol, FaUser, FaSignOutAlt, FaSearch, FaHeart } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                <FaFutbol className="brand-icon" />
                <span>FootballManager</span>
            </Link>

            {user && (
                <div className="navbar-links">
                    <Link to="/dashboard" className="nav-link">
                        <FaSearch /> Explore
                    </Link>
                    <Link to="/players" className="nav-link">
                        <FaHeart /> My Players
                    </Link>
                    <div className="nav-user">
                        <FaUser />
                        <span>{user.name}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn">
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
