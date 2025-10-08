import React, { useState, useRef, useEffect } from 'react'; // ✅ Agregar useRef y useEffect
import { Lock, Check, AlertTriangle } from 'lucide-react';
import apiService from "../../services/apiService";

const ResetPasswordPage = ({ navigateTo, email, code }) => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isMounted = useRef(true); // ✅ Agregar isMounted ref

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; }; // ✅ Cleanup
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setIsLoading(true);

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            setIsLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            setIsLoading(false);
            return;
        }

        try {
            // LLAMADA REAL AL BACKEND
            await apiService.restablecerContrasena(email, newPassword);
            
            if (isMounted.current) {
                setMessage('¡Contraseña cambiada con éxito!');
                
                // ✅ NAVEGACIÓN INMEDIATA - Sin setTimeout
                if (navigateTo) {
                    navigateTo('login');
                }
            }
        } catch (err) {
            if (isMounted.current) {
                setError(err.response?.data?.message || 'Error al restablecer la contraseña. Vuelve a intentar la verificación.');
            }
        } finally {
            if (isMounted.current) {
                setIsLoading(false);
            }
        }
    };

    const clubGreen = '#006633';

    return (
        <form onSubmit={handleSubmit} style={{ width: "100%", marginTop: "1.5rem" }}>
            <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                    Definir Nueva Contraseña
                </h2>
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ color: "#333", fontSize: "1rem", margin: 0 }}>
                    Estás a un paso de recuperar el acceso.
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
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center"
                }}>
                    <Check style={{ marginRight: "0.5rem" }} size={20} />
                    {message}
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
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center"
                }}>
                    <AlertTriangle style={{ marginRight: "0.5rem" }} size={20} />
                    {error}
                </div>
            )}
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
                <input
                    type="password"
                    id="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Ingresa tu nueva clave"
                    required
                    disabled={isLoading}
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
                />
            </div>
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
                <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite la nueva clave"
                    required
                    disabled={isLoading}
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
                />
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
                    cursor: "pointer",
                    transition: "background 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                }}
                disabled={isLoading}
            >
                {isLoading ? (
                    <>
                        <div style={{ 
                            marginRight: "0.5rem", 
                            width: "20px", 
                            height: "20px", 
                            border: "2px solid transparent",
                            borderTop: "2px solid currentColor",
                            borderRadius: "50%",
                            animation: "spin 1s linear infinite"
                        }}></div>
                        Guardando...
                    </>
                ) : (
                    <>
                        <Lock style={{ marginRight: "0.5rem", verticalAlign: "middle" }} size={20} />
                        Cambiar Contraseña
                    </>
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