import React, { createContext, useContext, useState, useEffect } from 'react';

// 1. Crear el contexto
const AuthContext = createContext();

// 2. Hook personalizado para usar el contexto
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};

// 3. Proveedor del Contexto
export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    // ✅ NUEVO: Verificar autenticación al cargar la app
    useEffect(() => {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (token && user) {
            try {
                setIsAuthenticated(true);
                setUserData(JSON.parse(user));
            } catch {
                setIsAuthenticated(false);
                setUserData(null);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        } else {
            setIsAuthenticated(false);
            setUserData(null);
        }
        setLoading(false); // SIEMPRE poner loading en false al terminar
    }, []);

    // ✅ NUEVA FUNCIÓN: Login real con backend
    const login = (user, token) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setIsAuthenticated(true);
        setUserData(user);
    };

    // ✅ NUEVA FUNCIÓN: Logout real
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setUserData(null);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, userData, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};