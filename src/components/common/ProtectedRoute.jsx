import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from "../../contexts/AuthContext.jsx";

const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useAuth();
    
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                backgroundColor: '#f3f4f6'
            }}>
                <div style={{
                    width: '24px',
                    height: '24px',
                    border: '2px solid transparent',
                    borderTop: '2px solid #15803d',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginRight: '12px'
                }}></div>
                <p style={{
                    fontSize: '1.25rem',
                    color: '#15803d'
                }}>Cargando sesión...</p>
            </div>
        );
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;