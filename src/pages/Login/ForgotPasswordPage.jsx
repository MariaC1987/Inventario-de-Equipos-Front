import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Mail, AlertTriangle, Check } from 'lucide-react';

const ForgotPasswordPage = ({ navigateTo }) => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    const clubGreen = '#006633';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setIsLoading(true);

        try {
            // Simulación de envío
            await new Promise(resolve => setTimeout(resolve, 1000));
            if (isMounted.current) {
                setMessage('Código enviado. Revisa tu correo electrónico.');
                // Aquí puedes navegar a la siguiente vista si es necesario
            }
        } catch (err) {
            if (isMounted.current) {
                setError('Error al enviar la solicitud. El correo no existe.');
            }
        } finally {
            if (isMounted.current) {
                setIsLoading(false);
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ width: "100%", marginTop: "1.5rem" }}>
            {/* Título centrado */}
            <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                    Recuperar Contraseña
                </h2>
            </div>
            {/* Descripción alineada a la izquierda */}
            <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ color: "#333", fontSize: "1rem", margin: 0 }}>
                    Ingresa el correo registrado. Te enviaremos un código de verificación.
                </p>
            </div>
            {/* Mensajes */}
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
            {/* Correo electrónico */}
            <div style={{ marginBottom: "1.2rem" }}>
                <label htmlFor="email" style={{
                    display: "block",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: "#222",
                    marginBottom: "0.3rem"
                }}>
                    Correo Electrónico
                </label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ejemplo@institucion.com"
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
            {/* Botón */}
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
                        Enviando...
                    </>
                ) : (
                    <>
                        <Mail style={{ marginRight: "0.5rem", verticalAlign: "middle" }} size={20} />
                        Enviar Código
                    </>
                )}
            </button>
            {/* Enlace de volver */}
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

export default ForgotPasswordPage;
