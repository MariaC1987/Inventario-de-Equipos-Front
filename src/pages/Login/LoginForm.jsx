import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, X, Clock } from 'lucide-react'; 
import apiService from '../../services/apiService';

const LoginForm = ({ navigateTo }) => { 
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showUserList, setShowUserList] = useState(false);

    const { login, loadRememberedUsers, removeRememberedUser } = useAuth();
    const navigate = useNavigate();

    // ✅ Cargar usuarios recordados
    const rememberedUsers = loadRememberedUsers();

    // ✅ NUEVO: Seleccionar usuario de la lista
    const handleUserSelect = (selectedUser) => {
        setUsername(selectedUser.username);
        setRememberMe(true);
        setShowUserList(false);
        console.log('✅ Usuario seleccionado:', selectedUser.username);
    };

    // ✅ NUEVO: Eliminar usuario de la lista
    const handleRemoveUser = (e, userToRemove) => {
        e.stopPropagation(); // Evitar que se active la selección
        removeRememberedUser(userToRemove.username);
        console.log('✅ Usuario eliminado de recordados:', userToRemove.username);
    };

    // ✅ MODIFICADO: handleSubmit
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (isLoading) return;
        
        setError('');
        setIsLoading(true);

        let response;
        
        try {
            console.log('🔐 Intentando login con:', { username, password, rememberMe });
            
            response = await apiService.login(username, password);
            
            console.log('✅ Respuesta del login:', response);
            
            if (response.access_token) {
                const userData = {
                    token: response.access_token,
                    user: response.user || { username: username }
                };
                
                console.log('✅ Login exitoso - Actualizando contexto...');
                
                // ✅ MODIFICADO: Pasar rememberMe al contexto
                if (login) {
                    await login(userData, rememberMe);
                }
                
                console.log('✅ Contexto actualizado - Redirigiendo...');
                
                // ✅ Redirigir con replace
                navigate('/dashboard', { replace: true });
                
            } else {
                setError('Error en la respuesta del servidor');
                setPassword('');
            }
            
        } catch (err) {
            console.error('❌ Error completo:', err);
            setError(err.response?.data?.error || err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
            setPassword('');
        } finally {
            if (!response?.access_token) {
                setIsLoading(false);
            }
        }
    };

    const clubGreen = '#006633';

    // ✅ Estilos CSS en variables para la animación
    const spinnerStyle = {
        marginRight: "0.5rem", 
        width: "20px", 
        height: "20px", 
        border: "2px solid transparent",
        borderTop: "2px solid currentColor",
        borderRadius: "50%",
        animation: "spin 1s linear infinite"
    };

    return (
        <form onSubmit={handleSubmit} style={{ width: "100%", marginTop: "1.5rem" }}>
            {/* Títulos centrados */}
            <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                    Bienvenido
                </h2>
            </div>
            
            {/* Descripción alineada a la izquierda */}
            <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ color: "#333", fontSize: "1rem", margin: 0 }}>
                    Ingresa tus credenciales para acceder al sistema.
                </p>
            </div>
            
            {/* Error */}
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
            
            {/* Usuario con selector */}
            <div style={{ marginBottom: "1.2rem", position: "relative" }}>
                <label htmlFor="username" style={{
                    display: "block",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: "#222",
                    marginBottom: "0.3rem"
                }}>
                    Usuario
                </label>
                
                <div style={{ position: "relative" }}>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        onFocus={() => rememberedUsers.length > 0 && setShowUserList(true)}
                        placeholder="Tu nombre de usuario"
                        required
                        style={{
                            width: "100%",
                            padding: "0.7rem 3rem 0.7rem 1rem",
                            border: "1.5px solid #ccc",
                            borderRadius: "7px",
                            background: "#fff",
                            color: "#222",
                            fontSize: "1rem",
                            outline: "none",
                            transition: "border 0.2s",
                            boxSizing: "border-box"
                        }}
                        disabled={isLoading}
                    />
                    
                    {/* Ícono de usuario */}
                    {rememberedUsers.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowUserList(!showUserList)}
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
                            disabled={isLoading}
                        >
                            <Clock size={18} />
                        </button>
                    )}
                </div>

                {/* ✅ NUEVO: Lista desplegable de usuarios recordados */}
                {showUserList && rememberedUsers.length > 0 && (
                    <div style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        background: "white",
                        border: "1px solid #ddd",
                        borderRadius: "7px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        zIndex: 1000,
                        marginTop: "0.25rem",
                        maxHeight: "200px",
                        overflowY: "auto"
                    }}>
                        <div style={{
                            padding: "0.5rem",
                            fontSize: "0.9rem",
                            color: "#666",
                            borderBottom: "1px solid #f0f0f0",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem"
                        }}>
                            <User size={14} />
                            Usuarios recientes
                        </div>
                        
                        {rememberedUsers.map((user, index) => (
                            <div
                                key={index}
                                onClick={() => handleUserSelect(user)}
                                style={{
                                    padding: "0.75rem 1rem",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    borderBottom: index < rememberedUsers.length - 1 ? "1px solid #f5f5f5" : "none",
                                    transition: "background 0.2s"
                                }}
                                onMouseEnter={(e) => e.target.style.background = "#f8f9fa"}
                                onMouseLeave={(e) => e.target.style.background = "transparent"}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                    <span style={{ fontSize: "1.1rem" }}>{user.avatar}</span>
                                    <div>
                                        <div style={{ fontWeight: "500", color: "#333" }}>
                                            {user.username}
                                        </div>
                                        <div style={{ fontSize: "0.8rem", color: "#666" }}>
                                            {new Date(user.timestamp).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                                
                                <button
                                    type="button"
                                    onClick={(e) => handleRemoveUser(e, user)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        padding: "0.25rem",
                                        cursor: "pointer",
                                        borderRadius: "50%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        color: "#999",
                                        transition: "all 0.2s"
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.background = "#fee2e2";
                                        e.target.style.color = "#dc2626";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.background = "none";
                                        e.target.style.color = "#999";
                                    }}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            {/* Contraseña */}
            <div style={{ marginBottom: "1.2rem" }}>
                <label style={{
                    display: "block",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: "#222",
                    marginBottom: "0.3rem"
                }}>
                    Contraseña
                </label>
                <div style={{ position: "relative" }}>
                    <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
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
                        disabled={isLoading}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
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
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>
            </div>

            {/* Checkbox para Recordar usuario */}
            <div style={{ marginBottom: "1.2rem" }}>
                <label style={{
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    fontSize: "0.95rem",
                    color: "#333"
                }}>
                    <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        style={{
                            marginRight: "0.5rem",
                            width: "16px",
                            height: "16px",
                            cursor: "pointer"
                        }}
                        disabled={isLoading}
                    />
                    Recordar este usuario
                </label>
            </div>

            {/* Botón de Iniciar sesión */}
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
                    cursor: "pointer",
                    transition: "background 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: isLoading ? 0.7 : 1
                }}
                disabled={isLoading}
            >
                {isLoading ? (
                    <>
                        <div style={spinnerStyle}></div>
                        Validando...
                    </>
                ) : (
                    'Iniciar sesión'
                )}
            </button>
            
            {/* Enlace de Olvidaste tu contraseña */}
            <div style={{ textAlign: "center" }}>
                <button
                    type="button"
                    onClick={() => navigateTo && navigateTo('forgot')}
                    style={{
                        background: "none",
                        border: "none",
                        color: "#fefffeff",
                        fontWeight: 500,
                        fontSize: "1rem",
                        textDecoration: "underline",
                        cursor: "pointer",
                        padding: 0
                    }}
                    disabled={isLoading}
                >
                    ¿Olvidaste tu contraseña?
                </button>
            </div>

            {/* ✅ Cerrar lista desplegable al hacer clic fuera */}
            {showUserList && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 999
                    }}
                    onClick={() => setShowUserList(false)}
                />
            )}
        </form>
    );
};

export default LoginForm;