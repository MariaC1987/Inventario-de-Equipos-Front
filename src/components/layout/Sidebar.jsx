import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, userData } = useAuth();

    const menuItems = [
        { path: '/dashboard', label: '🏠 Dashboard', icon: '🏠' },
        { path: '/equipos', label: '💻 Equipos', icon: '💻' },
        { path: '/equipos-pendientes', label: '📋 Pendientes', icon: '📋' },
        { path: '/registro-rapido', label: '⚡ Rápido', icon: '⚡' },
        { path: '/registro-completo', label: '📝 Completo', icon: '📝' },
        { path: '/imprimir-acta', label: '🖨️ Acta', icon: '🖨️' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    return (
        <div style={styles.sidebar}>
            {/* Logo */}
            <div style={styles.logoSection}>
                <div style={styles.logo}>
                    🏢
                </div>
                <h2 style={styles.logoText}>Inventario</h2>
                <p style={styles.subtitle}>Club Guaymaral</p>
            </div>

            {/* Menú de Navegación */}
            <nav style={styles.nav}>
                {menuItems.map((item) => (
                    <button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        style={{
                            ...styles.navItem,
                            ...(isActive(item.path) ? styles.navItemActive : {})
                        }}
                    >
                        <span style={styles.navIcon}>{item.icon}</span>
                        <span style={styles.navLabel}>{item.label}</span>
                    </button>
                ))}
            </nav>

            {/* Información del Usuario */}
            <div style={styles.userSection}>
                <div style={styles.userInfo}>
                    <div style={styles.userAvatar}>
                        👤
                    </div>
                    <div style={styles.userDetails}>
                        <p style={styles.userName}>
                            {userData?.user?.name || 'Usuario'}
                        </p>
                        <p style={styles.userRole}>
                            {userData?.user?.role || 'Administrador'}
                        </p>
                    </div>
                </div>
                
                {/* Botón de Cerrar Sesión */}
                <button
                    onClick={handleLogout}
                    style={styles.logoutButton}
                >
                    <span style={styles.logoutIcon}>🚪</span>
                    <span style={styles.logoutText}>Cerrar Sesión</span>
                </button>
            </div>
        </div>
    );
};

const styles = {
    sidebar: {
        width: '280px',
        backgroundColor: '#0D4014',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem 1rem',
        boxSizing: 'border-box'
    },
    logoSection: {
        textAlign: 'center',
        marginBottom: '2rem',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid #1a5c23'
    },
    logo: {
        fontSize: '2.5rem',
        marginBottom: '0.5rem'
    },
    logoText: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        margin: '0 0 0.25rem 0',
        color: '#FFFFFF'
    },
    subtitle: {
        fontSize: '0.9rem',
        color: '#CED9A7',
        margin: 0,
        opacity: 0.8
    },
    nav: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        backgroundColor: 'transparent',
        border: 'none',
        borderRadius: '8px',
        color: '#E5E7EB',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        textAlign: 'left',
        fontSize: '1rem'
    },
    navItemActive: {
        backgroundColor: '#728C14',
        color: '#FFFFFF',
        fontWeight: '600'
    },
    navIcon: {
        fontSize: '1.2rem',
        width: '24px',
        textAlign: 'center'
    },
    navLabel: {
        flex: 1
    },
    userSection: {
        marginTop: 'auto',
        paddingTop: '1.5rem',
        borderTop: '1px solid #1a5c23'
    },
    userInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        marginBottom: '1rem'
    },
    userAvatar: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        backgroundColor: '#728C14',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem'
    },
    userDetails: {
        flex: 1
    },
    userName: {
        margin: '0 0 0.1rem 0',
        fontWeight: '600',
        fontSize: '0.95rem'
    },
    userRole: {
        margin: 0,
        fontSize: '0.8rem',
        color: '#CED9A7',
        opacity: 0.8
    },
    logoutButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        width: '100%',
        padding: '0.75rem 1rem',
        backgroundColor: 'transparent',
        border: '1px solid #1a5c23',
        borderRadius: '8px',
        color: '#E5E7EB',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        fontSize: '0.95rem'
    },
    logoutIcon: {
        fontSize: '1.1rem'
    },
    logoutText: {
        flex: 1,
        textAlign: 'left'
    }
};

// Efectos hover
styles.navItem[':hover'] = {
    backgroundColor: '#1a5c23'
};

styles.logoutButton[':hover'] = {
    backgroundColor: '#1a5c23',
    borderColor: '#728C14'
};

export default Sidebar;