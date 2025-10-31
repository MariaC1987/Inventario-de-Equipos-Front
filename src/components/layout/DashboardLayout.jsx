import React from 'react';
import Sidebar from './Sidebar';
import './DashboardLayout.css'; // Vamos a crear este archivo

/**
 * Componente de Layout principal para todas las rutas protegidas.
 * Misma estructura que DashboardPage para consistencia en toda la app.
 */
const DashboardLayout = ({ children }) => {
    return (
        <div className="dashboard-layout-container">
            {/* Sidebar fijo */}
            <Sidebar />
            
            {/* Main Content - Área scrollable */}
            <div className="dashboard-main-content">
                <div className="dashboard-content-area">
                    <div className="dashboard-content-wrapper">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;