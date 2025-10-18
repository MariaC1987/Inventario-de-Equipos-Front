import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

const EquiposPage = () => {
    return (
        <DashboardLayout>
            <div style={styles.container}>
                <h1 style={styles.title}>Gestión de Equipos</h1>
                <p style={styles.subtitle}>
                    Administra y visualiza todos los equipos del inventario
                </p>
                
                <div style={styles.content}>
                    <p>Aquí irá la tabla completa de equipos con filtros y búsqueda.</p>
                </div>
            </div>
        </DashboardLayout>
    );
};

const styles = {
    container: {
        padding: '2rem',
        backgroundColor: '#f8fafc',
        minHeight: '100vh'
    },
    title: {
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#0D4014',
        marginBottom: '0.5rem'
    },
    subtitle: {
        fontSize: '1.1rem',
        color: '#728C14',
        marginBottom: '2rem'
    },
    content: {
        backgroundColor: '#ffffff',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        minHeight: '400px'
    }
};

export default EquiposPage;