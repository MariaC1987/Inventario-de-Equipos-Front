import React from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import './DashboardLayout.css';

const DashboardLayout = ({ children }) => {
    const { sidebarCollapsed } = useAuth();

    return (
        <div className="dashboard-layout-container">
            {/* Sidebar fijo - ahora usa el estado del contexto */}
            <Sidebar />
            
            {/* Main Content - Área scrollable */}
            <div className={`dashboard-main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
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