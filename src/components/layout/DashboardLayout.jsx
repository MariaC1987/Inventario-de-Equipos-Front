import React from 'react';
import Sidebar from './Sidebar';

/**
 * Componente de Layout principal para todas las rutas protegidas.
 */
const DashboardLayout = ({ children }) => {
    return (
        <div style={{
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: '#f8fafc',
            fontFamily: 'Arial, sans-serif'
        }}>
            
            {/* SIDEBAR ACTIVADO */}
            <Sidebar />

            {/* CONTENIDO PRINCIPAL */}
            <main style={{
                flex: 1,
                padding: '2rem',
                overflowY: 'auto',
                backgroundColor: '#f8fafc'
            }}>
                <div style={{ 
                    maxWidth: '1200px', 
                    margin: '0 auto',
                    width: '100%'
                }}>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;