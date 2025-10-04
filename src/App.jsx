import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Componentes de Utilidad y Seguridad
// import ProtectedRoute from './components/common/ProtectedRoute'; // ← COMENTA

// Páginas Públicas (Autenticación y Recuperación)
import LoginPage from './pages/Login/LoginPage';

// Imágenes
import backgroundImage from "./assets/images/FSeccionLogo.png";

// Componente Layout
const DashboardLayout = ({ children }) => (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-100 font-sans">
        {children}
    </div>
);

// Páginas (simplificadas)
const DashboardPage = () => <DashboardLayout><h1>Bienvenido al Dashboard</h1></DashboardLayout>;

/**
 * Componente principal que define todas las rutas de la aplicación.
 */
const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* SOLO RUTAS PÚBLICAS TEMPORALMENTE */}
                <Route path="/" element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                
                {/* COMENTA TODAS LAS RUTAS PROTEGIDAS TEMPORALMENTE */}
                {/*
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/equipos" element={<EquiposPage />} />
                    <Route path="/registro-rapido" element={<RegistroRapidoPage />} />
                    <Route path="/registro-completo" element={<RegistroCompletoPage />} />
                    <Route path="/imprimir-acta" element={<ImprimirActaPage />} />
                </Route>
                */}
                
                {/* Ruta simple de prueba */}
                <Route path="/dashboard" element={<DashboardPage />} />
                
                {/* Ruta de Fallback */}
                <Route path="*" element={<h1>404 - Página No Encontrada</h1>} />

            </Routes>
        </BrowserRouter>
    );
};

export default App;