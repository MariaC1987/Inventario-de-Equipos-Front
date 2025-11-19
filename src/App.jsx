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
import BuscarPorUbicacionPage from './pages/Equipos/BuscarPorUbicacionPage'; // ✅ NUEVA PÁGINA
import RegistroRapidoPage from './pages/Registro/RegistroRapidoPage';
import RegistroCompletoPage from './pages/Registro/RegistroCompletoPage';
import ImprimirActaPage from './pages/Impresion/ImprimirActaPage';
import AgregarEquipoPage from './pages/Equipos/AgregarEquipoPage';
import EquiposBajaPage from './pages/Equipos/EquiposBajaPage';


// ✅ MOVER AppRoutes DENTRO del componente para que useAuth funcione
const AppContent = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div style={{ 
                padding: "2rem", 
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100vh"
            }}>
                <div style={{
                    width: "40px", 
                    height: "40px", 
                    border: "4px solid #f3f3f3",
                    borderTop: "4px solid #006633",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    marginBottom: "1rem"
                }}></div>
                <p>Iniciando sesión...</p>
            </div>
        );
    }

    return (
        <Routes>
            {/* Ruta pública para login */}
            <Route path="/login" element={<LoginPage />} />

            {/* Rutas protegidas */}
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/equipos" element={<EquiposPage />} />
                <Route path="/equipos-pendientes" element={<EquiposPendientesPage />} />
                <Route path="/buscar-ubicacion" element={<BuscarPorUbicacionPage />} /> {/* ✅ NUEVA RUTA */}
                <Route path="/registro-rapido" element={<RegistroRapidoPage />} />
                <Route path="/registro-completo" element={<RegistroCompletoPage />} />
                <Route path="/imprimir-acta" element={<ImprimirActaPage />} />
                <Route path="/agregar-equipo" element={<AgregarEquipoPage />} />
                <Route path="/equipos-baja" element={<EquiposBajaPage />} />
            </Route>

            {/* Redirección por defecto */}
            <Route path="*" element={
                isAuthenticated ? 
                <Navigate to="/dashboard" replace /> : 
                <Navigate to="/login" replace />
            } />
        </Routes>
    );
};

const App = () => {
    return (
        <>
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
                        {/* ✅ Ahora AppContent está DENTRO de AuthProvider */}
                        <AppContent />
                    </BrowserRouter>
                </AuthProvider>
            </ErrorBoundary>
        </>
    );
};

export default App;