import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react'; 
import apiService from '../../services/apiService';

const LoginForm = ({ navigateTo }) => { 
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

//-------------------------------------------------------------------------------

// En LoginForm.jsx - CORRIGE el handleSubmit
const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLoading) return;
    
    setError('');
    setIsLoading(true);

    // ✅ DECLARAR response fuera del try para que esté disponible en finally
    let response;
    
    try {
        console.log('🔐 Intentando login con:', { username, password });
        
        response = await apiService.login(username, password); // ✅ Ahora está declarado
        
        console.log('✅ Respuesta del login:', response);
        
        if (response.access_token) {
            const userData = {
                token: response.access_token,
                user: response.user || { username: username }
            };
            
            localStorage.setItem('user', JSON.stringify(userData));
            
            console.log('✅ Login exitoso - Actualizando contexto...');
            
            // ✅ Actualizar el contexto de autenticación
            if (login) {
                await login(userData);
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
        setError(err.response?.data?.error || 'Error al iniciar sesión. Verifica tus credenciales.');
        setPassword('');
    } finally {
        // ✅ CORREGIDO: Solo establecer loading=false si NO hubo login exitoso
        if (!response?.access_token) {
            setIsLoading(false);
        }
    }
};

//-------------------------------------------------------------------------------


    const clubGreen = '#006633';

    // ✅ CORRECCIÓN: Estilos CSS en variables para la animación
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
            {/* Usuario */}
            <div style={{ marginBottom: "1.2rem" }}>
                <label htmlFor="username" style={{
                    display: "block",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: "#222",
                    marginBottom: "0.3rem"
                }}>
                    Usuario
                </label>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Tu nombre de usuario o correo"
                    required
                    style={{
                        width: "100%",
                        padding: "0.7rem 1rem",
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
        </form>
    );
};

export default LoginForm;