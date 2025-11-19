import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        // ✅ Cargar estado del sidebar desde localStorage
        try {
            const saved = localStorage.getItem('sidebarCollapsed');
            return saved ? JSON.parse(saved) : false;
        } catch {
            return false;
        }
    });

    // ✅ FUNCIÓN PARA OBTENER ALMACENAMIENTO (sessionStorage)
    const getStorage = () => {
        return sessionStorage; // Cambiar a sessionStorage
    };

    // ✅ VERIFICAR AUTENTICACIÓN AL CARGAR LA APP
    useEffect(() => {
        const checkAuth = () => {
            try {
                const storage = getStorage();
                const storedUser = storage.getItem('user');
                console.log('🔐 AuthContext - Verificando autenticación...');
                console.log('📦 Datos en sessionStorage (user):', storedUser);
                
                if (storedUser) {
                    const userData = JSON.parse(storedUser);
                    console.log('👤 Datos de usuario parseados:', userData);
                    
                    if (userData.token) {
                        setIsAuthenticated(true);
                        setUser({
                            ...userData.user,
                            token: userData.token
                        });
                        console.log('✅ AuthContext - Usuario autenticado correctamente');
                    } else {
                        console.log('❌ AuthContext - No hay token en user data');
                        setIsAuthenticated(false);
                        setUser(null);
                        storage.removeItem('user');
                    }
                } else {
                    console.log('❌ AuthContext - No hay datos de usuario en sessionStorage');
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch (error) {
                console.error('❌ AuthContext - Error cargando autenticación:', error);
                const storage = getStorage();
                storage.removeItem('user');
                setIsAuthenticated(false);
                setUser(null);
            } finally {
                setLoading(false);
                console.log('🏁 AuthContext - Carga completada, loading:', false);
            }
        };

        checkAuth();
    }, []);

    // ✅ GUARDAR ESTADO DEL SIDEBAR EN LOCALSTORAGE CUANDO CAMBIE
    useEffect(() => {
        localStorage.setItem('sidebarCollapsed', JSON.stringify(sidebarCollapsed));
    }, [sidebarCollapsed]);

    // ✅ TOGGLE SIDEBAR
    const toggleSidebar = () => {
        setSidebarCollapsed(prev => !prev);
    };

    // ✅ SET SIDEBAR STATE
    const setSidebarState = (collapsed) => {
        setSidebarCollapsed(collapsed);
    };

    // ✅ LOGIN
    const login = (userData) => {
        console.log('✅ AuthContext - Login llamado con:', userData);
        
        const storage = getStorage();
        
        // ✅ Guardar en sessionStorage
        storage.setItem('user', JSON.stringify(userData));
        
        // ✅ Actualizar estado
        setIsAuthenticated(true);
        setUser({
            ...userData.user,
            token: userData.token
        });
        
        console.log('✅ AuthContext - Login exitoso, usuario establecido:', userData.user);
        
        return Promise.resolve();
    };

    // ✅ LOGOUT
    const logout = () => {
        console.log('🚪 AuthContext - Cerrando sesión...');
        
        const storage = getStorage();
        storage.removeItem('user');
        setIsAuthenticated(false);
        setUser(null);
        
        console.log('✅ AuthContext - Sesión cerrada correctamente');
        
        // Redirigir al login
        window.location.href = '/login';
    };

    // ✅ OBTENER TOKEN
    const getToken = () => {
        return user?.token || null;
    };

    const value = {
        isAuthenticated,
        user,
        loading,
        login,
        logout,
        getToken,
        // ✅ Nuevas funciones para el sidebar
        sidebarCollapsed,
        toggleSidebar,
        setSidebarCollapsed: setSidebarState
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};