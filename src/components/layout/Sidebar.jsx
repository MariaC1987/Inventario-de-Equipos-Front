// components/layout/Sidebar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Sidebar.css';

// ✅ IMPORTAR LOS LOGOS DIRECTAMENTE
import logoNormal from '../../assets/images/logoBH.png';
import logoBlanco from '../../assets/images/LogoBlanco.png';

const Sidebar = () => {
    const [isHovered, setIsHovered] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { 
        logout, 
        user, 
        sidebarCollapsed: isCollapsed, 
        toggleSidebar,
        setSidebarCollapsed,
        getUserAvatar, // ✅ Función para obtener avatar
        hasPermission 
    } = useAuth();
    const sidebarRef = useRef(null);

    // Auto-colapsar en móvil y cerrar al hacer click fuera
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setSidebarCollapsed(true);
            }
        };

        const handleClickOutside = (event) => {
            if (isCollapsed && isHovered && window.innerWidth < 1024) {
                if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
                    setIsHovered(false);
                }
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isCollapsed, isHovered, setSidebarCollapsed]);

    // Cerrar sidebar en móvil después de navegar
    useEffect(() => {
        if (window.innerWidth < 1024 && isHovered) {
            setIsHovered(false);
        }
    }, [location.pathname, isHovered]);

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

    const handleNavigation = (path) => {
        navigate(path);
        if (window.innerWidth < 1024 && isCollapsed) {
            setIsHovered(false);
        }
    };

    const getNavItemContent = (emoji, text) => {
        if (isCollapsed && !isHovered) {
            return <span className="nav-icon">{emoji}</span>;
        }
        return (
            <>
                <span className="nav-icon">{emoji}</span>
                <span className="nav-text">{text}</span>
            </>
        );
    };

    // ✅ DEBUG: Verificar qué datos tenemos del usuario
    console.log('🔍 Sidebar - User data:', user);
    console.log('🔍 Sidebar - User rol:', user?.rol);
    console.log('🔍 Sidebar - Avatar:', getUserAvatar());

    // ✅ Obtener avatar del usuario según su rol
    const userAvatar = getUserAvatar();

    const sidebarClass = `sidebar ${isCollapsed ? 'collapsed' : ''} ${isHovered ? 'hovered' : ''}`;

    return (
        <>
            {/* Overlay para móvil */}
            {isCollapsed && isHovered && window.innerWidth < 1024 && (
                <div 
                    className="sidebar-overlay"
                    onClick={() => setIsHovered(false)}
                />
            )}
            
            <div 
                ref={sidebarRef}
                className={sidebarClass}
                onMouseEnter={() => window.innerWidth >= 1024 && setIsHovered(true)}
                onMouseLeave={() => window.innerWidth >= 1024 && setIsHovered(false)}
            >

                {/* Sidebar Header con Logo */}
                <div className="sidebar-header">
                    <img 
                        src={logoNormal} 
                        alt="Logo" 
                        className="sidebar-logo"
                    />
                    
                    <img 
                        src={logoBlanco} 
                        alt="Logo" 
                        className="sidebar-logo-collapsed"
                    />
                    
                    {(isHovered || !isCollapsed) && (
                        <h2>Inventario de Equipos</h2>
                    )}
                </div>
                
                {/* Navigation Menu */}
                <nav className="sidebar-nav">
                    <ul>
                        {/* ✅ Solo mostrar items según permisos */}
                        {hasPermission('view', 'dashboard') && (
                            <li className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
                                <button onClick={() => handleNavigation('/dashboard')}>
                                    {getNavItemContent('⚠️', 'Equipos Pendientes ⚠️')}
                                </button>
                            </li>
                        )}
                        
                        {hasPermission('view', 'equipos') && (
                            <li className={`nav-item ${isActive('/equipos') ? 'active' : ''}`}>
                                <button onClick={() => handleNavigation('/equipos')}>
                                    {getNavItemContent('💻', 'Buscar Equipos 🔍')}
                                </button>
                            </li>
                        )}
                        
                        {hasPermission('view', 'ubicacion') && (
                            <li className={`nav-item ${isActive('/buscar-ubicacion') ? 'active' : ''}`}>
                                <button onClick={() => handleNavigation('/buscar-ubicacion')}>
                                    {getNavItemContent('📍', 'Buscar por Ubicación 🧭')}
                                </button>
                            </li>
                        )}
                        
                        {hasPermission('view', 'agregar') && (
                            <li className={`nav-item ${isActive('/agregar-equipo') ? 'active' : ''}`}>
                                <button onClick={() => handleNavigation('/agregar-equipo')}>
                                    {getNavItemContent('📝', 'Agregar Equipo 📌')}
                                </button>
                            </li>
                        )}
                        
                        {/* ✅ EQUIPOS DE BAJA - SIEMPRE VISIBLE PARA TODOS */}
                        <li className={`nav-item ${isActive('/equipos-baja') ? 'active' : ''}`}>
                            <button onClick={() => handleNavigation('/equipos-baja')}>
                                {getNavItemContent('📉', 'Equipos de Baja 🔴')}
                            </button>
                        </li>
                    </ul>
                </nav>



                {/* Sidebar Footer */}
                <div className="sidebar-footer">
                    <div className="user-section">
                        <div className="user-avatar"
                                onClick={() => setShowUserMenu(!showUserMenu)} // ✅ VOLVER A AGREGAR ESTO
                        >
                            <span className="avatar-icon" style={{fontSize: '2rem'}}>
                                {userAvatar}
                            </span>
                            {(isHovered || !isCollapsed) && (
                                <div className="user-info">
                                    <strong>{user?.username || 'Usuario'}</strong>
                                    <span className="user-role">{user?.rol || 'Usuario'}</span>
                                </div>
                            )}
                        </div>

        {/* Menú de usuario desplegable */}
        {showUserMenu && (isHovered || !isCollapsed) && (
            <div className="user-menu">
                <button 
                    className="user-menu-item change-user"
                    onClick={handleChangeUser}
                >
                    <span>🔄</span>
                    <span>Cambiar Usuario</span>
                </button>
                <button 
                    className="user-menu-item logout"
                    onClick={handleLogout}
                >
                    <span>🚪</span>
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        )}
    </div>
</div>


            </div>
        </>
    );
};

export default Sidebar;