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
import BuscarPorUbicacionPage from './pages/Equipos/BuscarPorUbicacionPage';
import RegistroRapidoPage from './pages/Registro/RegistroRapidoPage';
import RegistroCompletoPage from './pages/Registro/RegistroCompletoPage';
import ImprimirActaPage from './pages/Impresion/ImprimirActaPage';
import AgregarEquipoPage from './pages/Equipos/AgregarEquipoPage';
import EquiposBajaPage from './pages/Equipos/EquiposBajaPage';

// ✅ COMPONENTE DE LOADING CENTRALIZADO
const GlobalLoading = () => {
    return (
        <div style={{ 
            padding: "2rem", 
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            backgroundColor: "#f5f5f5"
        }}>
            <div style={{
                width: "50px", 
                height: "50px", 
                border: "4px solid #f3f3f3",
                borderTop: "4px solid #006633",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                marginBottom: "1rem"
            }}></div>
            <h3 style={{ color: "#006633", marginBottom: "0.5rem" }}>Cargando Sistema</h3>
            <p style={{ color: "#666" }}>Verificando autenticación...</p>
        </div>
    );
};

// ✅ APP CONTENT MEJORADO
const AppContent = () => {
    const { isAuthenticated, loading } = useAuth();

    // ✅ MOSTRAR LOADING GLOBAL MIENTRAS VERIFICA AUTH
    if (loading) {
        return <GlobalLoading />;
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
                <Route path="/buscar-ubicacion" element={<BuscarPorUbicacionPage />} />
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
                
                /* Estilos globales para loading */
                .global-loading {
                    padding: 2rem;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                    background-color: #f5f5f5;
                }
                
                .global-spinner {
                    width: 50px;
                    height: 50px;
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid #006633;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin-bottom: 1rem;
                }
                `}
            </style>
            
            <ErrorBoundary>
                <AuthProvider>
                    <BrowserRouter>
                        <AppContent />
                    </BrowserRouter>
                </AuthProvider>
            </ErrorBoundary>
        </>
    );
};

export default App;