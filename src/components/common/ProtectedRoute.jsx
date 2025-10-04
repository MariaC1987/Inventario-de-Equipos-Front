import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from "../../contexts/AuthContext.jsx";

const ProtectedRoute = () => {
    // CORREGIDO: Usa 'loading' (no 'isLoading')
    const { currentUser, loading } = useAuth();
    
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                backgroundColor: '#f3f4f6'
            }}>
                <p style={{
                    fontSize: '1.25rem',
                    color: '#15803d'
                }}>Cargando sesión...</p>
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/" replace />; 
    }

    return <Outlet />;
};

export default ProtectedRoute;