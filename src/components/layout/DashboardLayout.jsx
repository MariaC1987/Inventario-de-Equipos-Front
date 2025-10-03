import React from 'react';
import Sidebar from './Sidebar.jsx'; // Corregido para incluir la extensión .jsx

/**
 * Componente de Layout principal para todas las rutas protegidas.
 * Incluye la barra lateral de navegación y un área de contenido desplazable.
 *
 * @param {object} props - Propiedades del componente.
 * @param {React.ReactNode} props.children - Contenido de la página actual (e.g., DashboardPage, EquiposPage).
 */
const DashboardLayout = ({ children }) => {
    return (
        // Contenedor principal: pantalla completa, usa flexbox para Sidebar y Contenido
        <div className="flex h-screen bg-gray-100 font-sans antialiased">
            
            {/* 1. Barra Lateral */}
            {/* La Sidebar está en la izquierda, fija en ancho */}
            <Sidebar />

            {/* 2. Área de Contenido Principal */}
            <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-10">
                {/* El área de contenido es flexible (flex-1) y permite el desplazamiento (overflow-y-auto).
                  El padding es mayor en desktop (md:p-10) que en mobile (p-6).
                */}
                <div className="max-w-full mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;