import React from 'react';
// import Sidebar from './Sidebar'; // ← COMENTA ESTA LÍNEA TEMPORALMENTE

const DashboardLayout = ({ children }) => {
    return (
        <div style={{
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: '#f3f4f6'
        }}>
            {/* COMENTA EL SIDEBAR TEMPORALMENTE */}
            {/* <Sidebar /> */}
            
            {/* CONTENIDO PRINCIPAL */}
            <div style={{
                flex: 1,
                padding: '2rem'
            }}>
                {children}
            </div>
        </div>
    );
};

export default DashboardLayout;