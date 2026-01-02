// contexts/AuthContext.jsx (VERSIÓN CON MÚLTIPLES USUARIOS RECORDADOS)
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
        try {
            const saved = localStorage.getItem('sidebarCollapsed');
            return saved ? JSON.parse(saved) : false;
        } catch {
            return false;
        }
    });

    // ✅ Avatares por defecto por rol
    const defaultRoleAvatars = {
        'Desarrolladora': '🦝',
        'Jefe de Sistemas': '👨‍💼', 
        'Analista de Sistemas': '👩‍💻'
    };

    // ✅ Mapeo temporal de usuarios a roles
    const userRoleMapping = {
        'Raccoon': 'Desarrolladora',
        'Admin1': 'Jefe de Sistemas', 
        'Admin2': 'Analista de Sistemas'
    };

    // ✅ Definir permisos por rol
    const userPermissions = {
        'Desarrolladora': {
            canView: ['dashboard', 'equipos', 'ubicacion', 'agregar', 'baja', 'configuracion'],
            canEdit: ['equipos', 'agregar', 'baja'],
            canDelete: ['equipos', 'baja'],
            canExport: true,
            canManageUsers: true
        },
        'Jefe de Sistemas': {
            canView: ['dashboard', 'equipos', 'ubicacion', 'agregar', 'baja'],
            canEdit: ['equipos', 'agregar', 'baja'],
            canDelete: ['equipos', 'baja'],
            canExport: true,
            canManageUsers: false
        },
        'Analista de Sistemas': {
            canView: ['dashboard', 'equipos', 'ubicacion', 'baja'],
            canEdit: ['equipos'],
            canDelete: [],
            canExport: true,
            canManageUsers: false
        }
    };

    // ✅ NUEVO: Obtener storage según "recordar usuario"
    const getStorage = (rememberMe = false) => {
        return rememberMe ? localStorage : sessionStorage;
    };

    // ✅ NUEVO: Cargar lista de usuarios recordados (máximo 3)
    const loadRememberedUsers = () => {
        try {
            const remembered = localStorage.getItem('rememberedUsers');
            if (remembered) {
                const users = JSON.parse(remembered);
                console.log('✅ Usuarios recordados cargados:', users);
                return Array.isArray(users) ? users : [];
            }
        } catch (error) {
            console.error('Error cargando usuarios recordados:', error);
        }
        return [];
    };

    // ✅ NUEVO: Guardar usuario en la lista de recordados (máximo 3)
    const saveRememberedUser = (username) => {
        try {
            const currentUsers = loadRememberedUsers();
            
            // Filtrar si ya existe (para evitar duplicados)
            const filteredUsers = currentUsers.filter(user => user.username !== username);
            
            // Agregar el nuevo usuario al inicio
            const newUser = { 
                username, 
                timestamp: new Date().toISOString(),
                avatar: defaultRoleAvatars[userRoleMapping[username]] || '👤'
            };
            
            const updatedUsers = [newUser, ...filteredUsers].slice(0, 3); // Máximo 3 usuarios
            
            localStorage.setItem('rememberedUsers', JSON.stringify(updatedUsers));
            console.log('✅ Usuario guardado en recordados:', username, 'Total:', updatedUsers.length);
            
            return updatedUsers;
        } catch (error) {
            console.error('Error guardando usuario recordado:', error);
            return [];
        }
    };

    // ✅ NUEVO: Eliminar usuario de la lista de recordados
    const removeRememberedUser = (username) => {
        try {
            const currentUsers = loadRememberedUsers();
            const updatedUsers = currentUsers.filter(user => user.username !== username);
            localStorage.setItem('rememberedUsers', JSON.stringify(updatedUsers));
            console.log('✅ Usuario eliminado de recordados:', username);
            return updatedUsers;
        } catch (error) {
            console.error('Error eliminando usuario recordado:', error);
            return [];
        }
    };

    // ✅ FUNCIÓN PARA OBTENER PERMISOS
    const getUserPermissions = () => {
        if (!user?.rol) return userPermissions['Analista de Sistemas'];
        return userPermissions[user.rol] || userPermissions['Analista de Sistemas'];
    };

    // ✅ FUNCIÓN PARA VERIFICAR PERMISOS
    const hasPermission = (action, resource = null) => {
        const permissions = getUserPermissions();
        
        switch (action) {
            case 'view':
                return resource ? permissions.canView.includes(resource) : true;
            case 'edit':
                return resource ? permissions.canEdit.includes(resource) : true;
            case 'delete':
                return resource ? permissions.canDelete.includes(resource) : true;
            case 'export':
                return permissions.canExport;
            case 'manageUsers':
                return permissions.canManageUsers;
            default:
                return false;
        }
    };

    // ✅ FUNCIÓN PARA OBTENER AVATAR
    const getUserAvatar = () => {
        if (!user?.rol) {
            console.log('❌ No hay rol de usuario, usando avatar por defecto');
            return '👤';
        }
        
        const avatar = defaultRoleAvatars[user.rol] || '👤';
        //console.log(`✅ Avatar para rol "${user.rol}": ${avatar}`);
        return avatar;
    };

    // ✅ VERIFICAR AUTENTICACIÓN AL CARGAR LA APP - MEJORADO
    useEffect(() => {
        const checkAuth = () => {
            try {
                // ✅ PRIMERO: Verificar sessionStorage (sesión actual)
                let storedUser = sessionStorage.getItem('user');
                let storageType = 'sessionStorage';
                
                // ✅ SEGUNDO: Si no hay en sessionStorage, verificar localStorage (recordado)
                if (!storedUser) {
                    storedUser = localStorage.getItem('user');
                    storageType = 'localStorage';
                }
                
                if (storedUser) {
                    const userData = JSON.parse(storedUser);
                    
                    if (userData.token) {
                        // ✅ SOLUCIÓN TEMPORAL: Asignar rol si no viene del backend
                        const userWithRole = {
                            ...userData.user,
                            rol: userData.user?.rol || userRoleMapping[userData.user?.username] || 'Analista de Sistemas'
                        };
                        
                        setIsAuthenticated(true);
                        setUser(userWithRole);
                        console.log(`✅ Usuario cargado desde ${storageType} con rol:`, userWithRole.rol);
                    } else {
                        setIsAuthenticated(false);
                        setUser(null);
                        sessionStorage.removeItem('user');
                        localStorage.removeItem('user');
                    }
                } else {
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch (error) {
                console.error('❌ AuthContext - Error cargando autenticación:', error);
                sessionStorage.removeItem('user');
                localStorage.removeItem('user');
                setIsAuthenticated(false);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    // ✅ GUARDAR ESTADO DEL SIDEBAR
    useEffect(() => {
        localStorage.setItem('sidebarCollapsed', JSON.stringify(sidebarCollapsed));
    }, [sidebarCollapsed]);

    const toggleSidebar = () => {
        setSidebarCollapsed(prev => !prev);
    };

    const setSidebarState = (collapsed) => {
        setSidebarCollapsed(collapsed);
    };

    // ✅ LOGIN - MEJORADO CON MÚLTIPLES USUARIOS RECORDADOS
    const login = (userData, rememberMe = false) => {
        console.log('✅ AuthContext - Login llamado con:', userData, 'Recordar:', rememberMe);
        
        // ✅ SOLUCIÓN TEMPORAL: Asignar rol si no viene del backend
        const userWithRole = {
            ...userData.user,
            rol: userData.user?.rol || userRoleMapping[userData.user?.username] || 'Analista de Sistemas'
        };
        
        const updatedUserData = {
            ...userData,
            user: userWithRole
        };
        
        // ✅ USAR EL STORAGE CORRESPONDIENTE
        const storage = getStorage(rememberMe);
        storage.setItem('user', JSON.stringify(updatedUserData));
        
        // ✅ GUARDAR USUARIO EN LISTA DE RECORDADOS (si marcó recordar)
        if (rememberMe && userData.user?.username) {
            saveRememberedUser(userData.user.username);
        }
        
        setIsAuthenticated(true);
        setUser(userWithRole);
        
        console.log('✅ Usuario establecido después del login:', userWithRole);
        
        return Promise.resolve();
    };

    // ✅ LOGOUT - MEJORADO
    const logout = () => {
        sessionStorage.removeItem('user');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setUser(null);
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
        sidebarCollapsed,
        toggleSidebar,
        setSidebarCollapsed: setSidebarState,
        getUserPermissions,
        hasPermission,
        getUserAvatar,
        loadRememberedUsers, // ✅ NUEVO: Exportar función para cargar usuarios recordados
        removeRememberedUser // ✅ NUEVO: Para eliminar usuarios de la lista
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};