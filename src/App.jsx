import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Componentes de Utilidad y Seguridad
import ProtectedRoute from './components/common/ProtectedRoute';

// Páginas Públicas (Autenticación y Recuperación)
import LoginPage from './pages/Login/LoginPage';
import ForgotPasswordPage from './pages/Login/ForgotPasswordPage';
import VerifyCodePage from './pages/Login/VerifyCodePage';
import ResetPasswordPage from './pages/Login/ResetPasswordPage';

// Imágenes
import backgroundImage from "./assets/images/FSeccionLogo.png";

// Componente Layout (Se usará en todas las páginas protegidas)
// Tendremos que crear este componente después, por ahora es un placeholder.
// Nota: Eliminé la dependencia 'children' para evitar advertencias de React.
const DashboardLayout = ({ children }) => (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-100 font-sans">
        {children}
    </div>
);

// Páginas Protegidas (PLACEHOLDERS para usar el layout)
// Usaremos el DashboardLayout para envolver el contenido de las páginas protegidas.
const DashboardPage = () => <DashboardLayout><h1 className="text-2xl font-bold p-8">Bienvenido al Dashboard</h1></DashboardLayout>;
const EquiposPage = () => <DashboardLayout><h1 className="text-2xl font-bold p-8">Gestión de Equipos (Tabla)</h1></DashboardLayout>;
const RegistroRapidoPage = () => <DashboardLayout><h1 className="text-2xl font-bold p-8">Registro Rápido de Equipo</h1></DashboardLayout>;
const RegistroCompletoPage = () => <DashboardLayout><h1 className="text-2xl font-bold p-8">Registro Completo de Equipo</h1></DashboardLayout>;
const ImprimirActaPage = () => <DashboardLayout><h1 className="text-2xl font-bold p-8">Módulo de Impresión de Actas</h1></DashboardLayout>;


/**
 * Componente principal que define todas las rutas de la aplicación.
 */
const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* =======================================================
                    RUTAS PÚBLICAS (Accesibles sin estar logueado)
                ======================================================= */}
                <Route path="/" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/verify-code" element={<VerifyCodePage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* =======================================================
                    RUTAS PROTEGIDAS (Requieren LOGIN)
                    Usamos <ProtectedRoute /> como guardia de seguridad
                ======================================================= */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/equipos" element={<EquiposPage />} />
                    <Route path="/registro-rapido" element={<RegistroRapidoPage />} />
                    <Route path="/registro-completo" element={<RegistroCompletoPage />} />
                    <Route path="/imprimir-acta" element={<ImprimirActaPage />} />
                </Route>
                
                {/* Ruta de Fallback (Error 404) */}
                <Route path="*" element={<h1 className="text-3xl text-center p-20">404 - Página No Encontrada</h1>} />

            </Routes>
        </BrowserRouter>
    );
};

export default App;
