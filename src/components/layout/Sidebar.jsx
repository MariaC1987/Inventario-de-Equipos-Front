import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Zap, ClipboardList, Printer, LogOut, Menu } from 'lucide-react';

// RUTA CORREGIDA: Asume que AuthContext está en src/contexts/
import { useAuth } from '../../contexts/AuthContext'; 

/**
 * Componente de la Barra Lateral (Sidebar) con navegación y tema verde.
 */
const Sidebar = () => {
    const { logout, user } = useAuth();
    
    // Iconos y rutas para la navegación
    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Gestión de Equipos', icon: Users, path: '/equipos' },
        { name: 'Registro Rápido', icon: Zap, path: '/registro-rapido' },
        { name: 'Registro Completo', icon: ClipboardList, path: '/registro-completo' },
        { name: 'Imprimir Actas', icon: Printer, path: '/imprimir-acta' },
    ];

    // Clases base para los elementos de navegación
    const baseLinkClasses = "flex items-center p-3 text-sm font-medium rounded-xl transition duration-150 ease-in-out";
    // Colores de la paleta verde
    const primaryGreen = '#38761D'; // Verde Oscuro
    const lightGreen = '#6AA84F'; // Verde Claro

    const activeStyle = {
        backgroundColor: lightGreen, // Fondo verde claro
        color: 'white',
        fontWeight: 'bold',
    };
    
    const inactiveStyle = {
        color: primaryGreen, // Texto verde oscuro
        backgroundColor: 'transparent',
    };

    return (
        // Barra lateral fija, fondo blanco, sombra ligera y altura completa
        <div className="flex flex-col w-64 bg-white shadow-xl h-full p-4">
            
            {/* 1. Encabezado y Logo */}
            <div className="flex items-center justify-between p-2 mb-8">
                <div className="flex items-center">
                    {/* Logo con color primario */}
                    <div style={{ backgroundColor: primaryGreen }} className="w-8 h-8 rounded-full flex items-center justify-center mr-2">
                        <Menu className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-extrabold" style={{ color: primaryGreen }}>
                        App Inventario
                    </span>
                </div>
            </div>

            {/* 2. Enlaces de Navegación (Secciones) */}
            <nav className="flex-grow space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => 
                            `${baseLinkClasses} ${isActive ? 'shadow-md' : 'hover:bg-gray-100'}`
                        }
                        style={({ isActive }) => (isActive ? activeStyle : inactiveStyle)}
                    >
                        <item.icon className="w-5 h-5 mr-3" />
                        {item.name}
                    </NavLink>
                ))}
            </nav>

            {/* 3. Footer (Usuario y Logout) */}
            <div className="pt-4 border-t border-gray-200">
                {/* Información del Usuario */}
                <div className="p-3 mb-2 bg-gray-50 rounded-lg text-sm">
                    <p className="font-semibold text-gray-800">Hola, {user?.name || 'Usuario'}</p>
                    <p className="text-gray-500 truncate">{user?.username || 'Cargando...'}</p>
                </div>
                
                {/* Botón de Logout */}
                <button
                    onClick={logout}
                    className={`${baseLinkClasses} w-full text-red-600 hover:bg-red-50 hover:text-red-700`}
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Cerrar Sesión
                </button>
            </div>
        </div>
    );
};

export default Sidebar;