import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import app from '../firebase';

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
    const [currentUser, setCurrentUser] = useState(null);
    const [userId, setUserId] = useState(null);
    const [db, setDb] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!app) {
            console.error("Firebase App no está inicializado.");
            setLoading(false);
            return;
        }

        const auth = getAuth(app);
        setDb(getFirestore(app));

        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setCurrentUser(user);
                setUserId(user.uid);
            } else {
                handleAnonymousLogin(auth);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleAnonymousLogin = async (auth) => {
        try {
            const userCredential = await signInAnonymously(auth);
            const user = userCredential.user;
            setCurrentUser(user);
            setUserId(user.uid);
            console.log("Login anónimo exitoso. UID:", user.uid);
        } catch (error) {
            console.error("Error en login anónimo:", error);
            setLoading(false);
        }
    };

    const logout = () => {
        const auth = getAuth(app);
        return auth.signOut();
    };

    const value = {
        currentUser,
        userId,
        db,
        loading, // ← CONSISTENTE: 'loading' no 'isLoading'
        logout,
    };

    // ESTILOS EN LÍNEA - SIN TAILWIND
    const spinnerContainerStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
    };

    const svgStyle = {
        animation: 'spin 1s linear infinite',
        height: '32px',
        width: '32px',
        color: '#15803d'
    };

    const textStyle = {
        marginLeft: '12px',
        fontSize: '18px',
        fontWeight: '500',
        color: '#374151'
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
            {loading && (
                <div style={spinnerContainerStyle}>
                    <svg 
                        style={svgStyle}
                        xmlns="http://www.w3.org/2000/svg" 
                        fill="none" 
                        viewBox="0 0 24 24"
                    >
                        <circle 
                            style={{ opacity: 0.25 }}
                            cx="12" 
                            cy="12" 
                            r="10" 
                            stroke="currentColor" 
                            strokeWidth="4"
                        ></circle>
                        <path 
                            style={{ opacity: 0.75 }}
                            fill="currentColor" 
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>
                    <span style={textStyle}>Iniciando sesión...</span>
                </div>
            )}
        </AuthContext.Provider>
    );
};