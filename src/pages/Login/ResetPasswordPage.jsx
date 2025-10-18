import React, { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import apiService from '../../services/apiService';

const ResetPasswordPage = ({ navigateTo, email, code }) => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [username, setUsername] = useState('');
    const [loadingUsername, setLoadingUsername] = useState(true);
    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        
        // ✅ Obtener el nombre de usuario real desde el backend
        const fetchUsername = async () => {
            if (!email) {
                setLoadingUsername(false);
                return;
            }

            try {
                console.log('🔄 Obteniendo nombre de usuario para:', email);
                const userData = await apiService.obtenerUsuarioPorEmail(email);
                
                if (isMounted.current) {
                    if (userData.nombre_usuario) {
                        setUsername(userData.nombre_usuario);
                        console.log('✅ Nombre de usuario obtenido:', userData.nombre_usuario);
                    } else {
                        // Fallback: usar parte del email
                        setUsername(email.split('@')[0]);
                        console.log('⚠️ Usando fallback username');
                    }
                }
            } catch (err) {
                console.error('❌ Error obteniendo nombre de usuario:', err);
                if (isMounted.current) {
                    // Fallback: usar parte del email
                    setUsername(email.split('@')[0]);
                }
            } finally {
                if (isMounted.current) {
                    setLoadingUsername(false);
                }
            }
        };

        fetchUsername();

        return () => { isMounted.current = false; };
    }, [email]);

    const clubGreen = '#006633';

    const spinnerStyle = {
        marginRight: "0.5rem", 
        width: "20px", 
        height: "20px", 
        border: "2px solid transparent",
        borderTop: "2px solid currentColor",
        borderRadius: "50%",
        animation: "spin 1s linear infinite"
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        console.log('🔧 ResetPassword - Datos:', { email, newPassword, confirmPassword });

        // Validaciones
        if (!newPassword || !confirmPassword) {
            setError('Por favor completa todos los campos');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        if (newPassword.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        setIsLoading(true);

        try {
            console.log('🔄 ResetPassword - Llamando a API...');
            
            const response = await apiService.restablecerContrasena(email, newPassword);
            
            console.log('✅ ResetPassword - Respuesta API:', response);

            if (isMounted.current) {
                setSuccess(true);
                setMessage('¡Contraseña cambiada exitosamente! Redirigiendo al login...');
                
                setTimeout(() => {
                    if (isMounted.current && navigateTo) {
                        console.log('🔄 ResetPassword - Redirigiendo a login...');
                        navigateTo('login', { 
                            successMessage: 'Contraseña cambiada exitosamente. Inicia sesión con tu nueva contraseña.' 
                        });
                    }
                }, 3000);
            }
        } catch (err) {
            console.error('❌ ResetPassword - Error:', err);
            
            if (isMounted.current) {
                const errorMessage = err.response?.data?.message 
                    || err.message 
                    || 'Error al cambiar la contraseña. Inténtalo de nuevo.';
                
                setError(errorMessage);
            }
        } finally {
            if (isMounted.current) {
                setIsLoading(false);
            }
        }
    };

    // Si es éxito, mostrar mensaje de confirmación
    if (success) {
        return (
            <div style={{ width: "100%", marginTop: "1.5rem" }}>
                <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
                    <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                        ¡Contraseña Cambiada!
                    </h2>
                </div>
                
                <div style={{
                    padding: "1rem",
                    fontSize: "1rem",
                    color: "#166534",
                    background: "#dcfce7",
                    border: "1px solid #bbf7d0",
                    borderRadius: "8px",
                    marginBottom: "1.5rem",
                    textAlign: "center"
                }}>
                    ✅ {message}
                </div>

                <div style={{ textAlign: "center" }}>
                    <p style={{ color: "#333", fontSize: "0.9rem" }}>
                        Serás redirigido automáticamente al login...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} style={{ width: "100%", marginTop: "1.5rem" }}>
            <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                    Nueva Contraseña
                </h2>
            </div>
            
            {/* ✅ Mostrar nombre de usuario real */}
            <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ color: "#333", fontSize: "1rem", margin: 0 }}>
                    {loadingUsername ? (
                        'Cargando información del usuario...'
                    ) : (
                        <>Ingresa tu nueva contraseña para <strong>{username}</strong></>
                    )}
                </p>
            </div>

            {message && (
                <div style={{
                    padding: "0.75rem",
                    fontSize: "0.95rem",
                    color: "#166534",
                    background: "#dcfce7",
                    border: "1px solid #bbf7d0",
                    borderRadius: "8px",
                    marginBottom: "1rem"
                }}>
                    ✅ {message}
                </div>
            )}

            {error && (
                <div style={{
                    padding: "0.75rem",
                    fontSize: "0.95rem",
                    color: "#b91c1c",
                    background: "#fee2e2",
                    border: "1px solid #fecaca",
                    borderRadius: "8px",
                    marginBottom: "1rem"
                }}>
                    ❌ {error}
                </div>
            )}

            {/* Nueva Contraseña */}
            <div style={{ marginBottom: "1.2rem" }}>
                <label htmlFor="newPassword" style={{
                    display: "block",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: "#222",
                    marginBottom: "0.3rem"
                }}>
                    Nueva Contraseña
                </label>
                <div style={{ position: "relative" }}>
                    <input
                        type={showNewPassword ? 'text' : 'password'}
                        id="newPassword"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        required
                        disabled={isLoading}
                        minLength={6}
                        style={{
                            width: "100%",
                            padding: "0.7rem 2.5rem 0.7rem 1rem",
                            border: "1.5px solid #ccc",
                            borderRadius: "7px",
                            background: "#fff",
                            color: "#222",
                            fontSize: "1rem",
                            outline: "none",
                            transition: "border 0.2s",
                            boxSizing: "border-box"
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        style={{
                            position: "absolute",
                            right: "0.5rem",
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "none",
                            border: "none",
                            padding: 0,
                            margin: 0,
                            cursor: "pointer",
                            color: "#666",
                            width: "28px",
                            height: "28px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}
                        tabIndex={-1}
                        disabled={isLoading}
                    >
                        {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>
            </div>

            {/* Confirmar Contraseña */}
            <div style={{ marginBottom: "1.2rem" }}>
                <label htmlFor="confirmPassword" style={{
                    display: "block",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: "#222",
                    marginBottom: "0.3rem"
                }}>
                    Confirmar Contraseña
                </label>
                <div style={{ position: "relative" }}>
                    <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repite tu nueva contraseña"
                        required
                        disabled={isLoading}
                        minLength={6}
                        style={{
                            width: "100%",
                            padding: "0.7rem 2.5rem 0.7rem 1rem",
                            border: "1.5px solid #ccc",
                            borderRadius: "7px",
                            background: "#fff",
                            color: "#222",
                            fontSize: "1rem",
                            outline: "none",
                            transition: "border 0.2s",
                            boxSizing: "border-box"
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        style={{
                            position: "absolute",
                            right: "0.5rem",
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "none",
                            border: "none",
                            padding: 0,
                            margin: 0,
                            cursor: "pointer",
                            color: "#666",
                            width: "28px",
                            height: "28px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}
                        tabIndex={-1}
                        disabled={isLoading}
                    >
                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>
            </div>

            <button
                type="submit"
                style={{
                    width: "100%",
                    backgroundColor: clubGreen,
                    color: "#fff",
                    padding: "0.8rem",
                    borderRadius: "7px",
                    fontWeight: "bold",
                    fontSize: "1.1rem",
                    border: "none",
                    marginBottom: "0.7rem",
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    opacity: isLoading ? 0.7 : 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                }}
                disabled={isLoading || loadingUsername}
            >
                {isLoading ? (
                    <>
                        <div style={spinnerStyle}></div>
                        Cambiando Contraseña...
                    </>
                ) : (
                    'Cambiar Contraseña'
                )}
            </button>

            <div style={{ textAlign: "center" }}>
                <button
                    type="button"
                    onClick={() => navigateTo && navigateTo('login')}
                    style={{
                        background: "none",
                        border: "none",
                        color: "#fff",
                        fontWeight: 500,
                        fontSize: "1rem",
                        textDecoration: "underline",
                        cursor: "pointer",
                        padding: 0
                    }}
                    disabled={isLoading}
                >
                    Volver al Inicio de Sesión
                </button>
            </div>
        </form>
    );
};

export default ResetPasswordPage;