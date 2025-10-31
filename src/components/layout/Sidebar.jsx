import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleChangeUser = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    return (
        <div className="sidebar">
            {/* Sidebar Header con Logo - EXACTAMENTE COMO LO TENÍAS */}
            <div className="sidebar-header">
                <img src="/src/assets/images/logoBH.png" alt="Logo" className="sidebar-logo" />
                <h2>Inventario de Equipos</h2>
            </div>
            
            {/* Navigation Menu - EXACTAMENTE COMO LO TENÍAS */}
            <nav className="sidebar-nav">
                <ul>
                    <li className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
                        <button onClick={() => navigate('/dashboard')}>
                            ⚠️ Equipos Pendientes  
                        </button>
                    </li>
                    <li className={`nav-item ${isActive('/equipos') ? 'active' : ''}`}>
                        <button onClick={() => navigate('/equipos')}>
                            💻 Buscar Equipos
                        </button>
                    </li>
                    <li className={`nav-item ${isActive('/registro-rapido') ? 'active' : ''}`}>
                        <button onClick={() => navigate('/registro-rapido')}>
                            📍 Buscar por Ubicacion 🧭
                        </button>
                    </li>
                    <li className={`nav-item ${isActive('/registro-completo') ? 'active' : ''}`}>
                        <button onClick={() => navigate('/registro-completo')}>
                            📝 Agregar Equipo
                        </button>
                    </li>
                    <li className={`nav-item ${isActive('/equipos-baja') ? 'active' : ''}`}>
                        <button onClick={() => navigate('/equipos-baja')}>
                            📉 Equipos de Baja
                        </button>
                    </li>
                </ul>
            </nav>

            {/* Sidebar Footer - EXACTAMENTE COMO LO TENÍAS */}
            <div className="sidebar-footer">
                <div className="user-info-sidebar">
                    <strong>{user?.username || 'Usuario'}</strong>
                </div>
                <button className="btn-change-user" onClick={handleChangeUser}>
                    🔄 Cambiar Usuario
                </button>
                <button className="btn-logout" onClick={handleLogout}>
                    🚪 Cerrar Sesión
                </button>
            </div>
        </div>
    );
};

export default Sidebar;