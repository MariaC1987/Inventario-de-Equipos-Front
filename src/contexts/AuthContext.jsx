import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import app from '../firebase'; // <--- Importa la instancia de Firebase

// 1. Crear el contexto
const AuthContext = createContext();

// 2. Hook personalizado para usar el contexto
export const useAuth = () => {
    return useContext(AuthContext);
};

// 3. Proveedor del Contexto
export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userId, setUserId] = useState(null);
    const [db, setDb] = useState(null); // Instancia de Firestore
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Usa la instancia importada de Firebase
        if (!app) {
            console.error("Firebase App no está inicializado.");
            setLoading(false);
            return;
        }

        const auth = getAuth(app);
        setDb(getFirestore(app));

        // Suscribirse a los cambios de estado de autenticación
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                // Usuario logueado (anónimo o no)
                setCurrentUser(user);
                setUserId(user.uid);
            } else {
                // No hay usuario, intentar login anónimo
                handleAnonymousLogin(auth);
            }
            setLoading(false);
        });

        // Cleanup: desuscribirse del observador al desmontar el componente
        return () => unsubscribe();
    }, []);

    // Función de Login Anónimo
    const handleAnonymousLogin = async (auth) => {
        try {
            const userCredential = await signInAnonymously(auth);
            const user = userCredential.user;
            setCurrentUser(user);
            setUserId(user.uid);
            console.log("Login anónimo exitoso. UID:", user.uid);
            
            // NOTE: El error 'Missing or insufficient permissions' que te salía antes está aquí:
            // Intentaríamos escribir metadatos, pero lo ignoramos por ahora.
            // La nueva estructura ya maneja que si falla, no se bloquee.
        } catch (error) {
            console.error("Error en login anónimo:", error);
            // Si falla el login anónimo, se mantiene como null y loading = false.
            setLoading(false);
        }
    };

    // Función de Logout (para ejemplo)
    const logout = () => {
        const auth = getAuth(app);
        return auth.signOut();
    };


    const value = {
        currentUser,
        userId,
        db,
        loading,
        logout,
        // Aquí se agregarán funciones para el login por correo y contraseña (Fase 1)
        // login: (email, password) => {}, 
        // resetPassword: (email) => {},
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
            {/* Si aún está cargando, podemos mostrar un spinner global */}
            {loading && (
                <div className="flex items-center justify-center min-h-screen bg-gray-50">
                    {/* Placeholder para un Loader visual */}
                    <svg className="animate-spin h-8 w-8 text-green-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="ml-3 text-lg font-medium text-gray-700">Iniciando sesión...</span>
                </div>
            )}
        </AuthContext.Provider>
    );
};