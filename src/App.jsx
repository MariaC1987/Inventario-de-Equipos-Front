import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Componentes de seguridad
import ProtectedRoute from './components/common/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

// Páginas públicas
import LoginPage from './pages/Login/LoginPage';

// Páginas protegidas
import DashboardPage from './pages/Dashboard/DashboardPage';
import EquiposPage from './pages/Equipos/EquiposPage';
import EquiposPendientesPage from './pages/Equipos/EquiposPendientesPage';
import RegistroRapidoPage from './pages/Registro/RegistroRapidoPage';
import RegistroCompletoPage from './pages/Registro/RegistroCompletoPage';
import ImprimirActaPage from './pages/Impresion/ImprimirActaPage';

const AppRoutes = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return <div style={{ padding: "2rem" }}>Iniciando sesión...</div>;

    return (
        <Routes>
            {/* Ruta pública para login */}
            <Route path="/login" element={<LoginPage />} />

            {/* Rutas protegidas */}
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/equipos" element={<EquiposPage />} />
                <Route path="/equipos-pendientes" element={<EquiposPendientesPage />} />
                <Route path="/registro-rapido" element={<RegistroRapidoPage />} />
                <Route path="/registro-completo" element={<RegistroCompletoPage />} />
                <Route path="/imprimir-acta" element={<ImprimirActaPage />} />
            </Route>

            {/* Redirección por defecto */}
            <Route path="*" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            } />
        </Routes>
    );
};

const App = () => {
    return (
        <>
            {/* ✅ CSS Global inline para la animación */}
            <style>
                {`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}
            </style>
            

        <ErrorBoundary>
            <AuthProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </AuthProvider>
        </ErrorBoundary>


            <AuthProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </AuthProvider>
        </>
    );
};

export default App;