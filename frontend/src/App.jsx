import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyPlayers from './pages/MyPlayers';
import './index.css';

// simple protected route wrapper
const ProtectedRoute = ({ children }) => {
    const { token, loading } = useContext(AuthContext);
    if (loading) return <div className="loading-page">Loading...</div>;
    return token ? children : <Navigate to="/login" />;
};

// redirect logged in users away from auth pages
const PublicRoute = ({ children }) => {
    const { token, loading } = useContext(AuthContext);
    if (loading) return <div className="loading-page">Loading...</div>;
    return token ? <Navigate to="/dashboard" /> : children;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        style: {
                            background: '#1e293b',
                            color: '#e2e8f0',
                            border: '1px solid rgba(99, 102, 241, 0.2)',
                        },
                    }}
                />
                <Navbar />
                <Routes>
                    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/players" element={<ProtectedRoute><MyPlayers /></ProtectedRoute>} />
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
