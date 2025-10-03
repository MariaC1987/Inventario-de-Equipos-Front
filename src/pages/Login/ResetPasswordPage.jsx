import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import apiService from "../../services/apiService.js"; 
import { Lock, Check, AlertTriangle, Loader2 } from 'lucide-react';

const ResetPasswordPage = ({ navigateTo, location }) => {
    // Si usas react-router v6, location vendrá por props o usa useLocation()
    const email = location?.state?.email; 
    const code = location?.state?.code; 

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!email || !code) {
        return <Navigate to="/forgot-password" replace />;
    }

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
            await apiService.restablecerContrasena(email, newPassword);
            setMessage('¡Contraseña cambiada con éxito! Redirigiendo...');
            setTimeout(() => {
                navigateTo && navigateTo('login');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al restablecer la contraseña. Vuelve a intentar la verificación.');
        } finally {
            setIsLoading(false);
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
                        <Loader2 style={{ marginRight: "0.5rem", verticalAlign: "middle" }} className="animate-spin" size={20} />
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
                        color: clubGreen,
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
