import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
// Se ajusta la ruta a tres niveles de subida para llegar de 'src/components/common/' a 'src/contexts/'
import { useAuth } from "../../contexts/AuthContext.jsx"; // Sube 2 niveles

/**
 * Componente que envuelve las rutas que requieren que el usuario esté autenticado.
 *
 * Si el usuario no está logueado (isAuthenticated es false),
 * es redirigido a la página de inicio de sesión ('/').
 * Si está autenticado, renderiza el componente anidado (<Outlet />).
 */
const ProtectedRoute = () => {
    // 1. Obtiene el estado de autenticación del contexto
    const { isAuthenticated, isLoading } = useAuth();
    
    // 2. Si el contexto está cargando (ej. revisando localStorage), mostramos un estado de carga.
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <p className="text-xl text-green-700">Cargando sesión...</p>
            </div>
        );
    }

    // 3. Regla principal: Si no está autenticado, navega al Login.
    if (!isAuthenticated) {
        // 'replace' evita que el usuario pueda volver atrás en el historial a una página protegida
        return <Navigate to="/" replace />; 
    }

    // 4. Si está autenticado, permite que se muestre el contenido de la ruta anidada
    return <Outlet />;
};

export default ProtectedRoute;
