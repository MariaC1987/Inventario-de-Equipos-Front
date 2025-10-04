import React from 'react';
// import Sidebar from './Sidebar.jsx'; // ← COMENTA ESTA LÍNEA TEMPORALMENTE

/**
 * Componente de Layout principal para todas las rutas protegidas.
 */
const DashboardLayout = ({ children }) => {
    return (
        // CONTENEDOR SIMPLIFICADO - SIN TAILWIND
        <div style={{
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: '#f3f4f6',
            fontFamily: 'sans-serif'
        }}>
            
            {/* COMENTA EL SIDEBAR TEMPORALMENTE */}
            {/* <Sidebar /> */}

            {/* CONTENIDO PRINCIPAL */}
            <main style={{
                flex: 1,
                padding: '1.5rem',
                overflowY: 'auto'
            }}>
                <div style={{ maxWidth: '100%', margin: '0 auto' }}>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;