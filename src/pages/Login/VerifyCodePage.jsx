import React, { useRef, useState } from 'react';
// Asegúrate de importar tus íconos de Lucide
import { Loader2, AlertTriangle, Check } from 'lucide-react'; 

const VerifyCodePage = ({ navigateTo, location }) => {
    const initialEmail = location?.state?.email || ''; 
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const inputsRef = useRef([]);

    const handleChange = (e, idx) => {
        // Asegura que solo se ingresen números y solo un dígito
        const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 1);
        const newCode = [...code];
        newCode[idx] = value;
        setCode(newCode);

        // Mover el foco al siguiente input si se digitó un número
        if (value && idx < 5) {
            inputsRef.current[idx + 1].focus();
        }
    };

    const handleKeyDown = (e, idx) => {
        // Mover el foco al input anterior con Backspace si el campo está vacío
        if (e.key === 'Backspace' && !code[idx] && idx > 0) {
            inputsRef.current[idx - 1].focus();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setIsLoading(true);

        const codeValue = code.join('');
        if (codeValue.length !== 6) {
            setError('Debes ingresar los 6 dígitos del código.');
            setIsLoading(false);
            return;
        }

        try {
            // Simulación de verificación 
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // 1. Quitar el estado de carga primero (ESTO ES VITAL para el error de DOM)
            setIsLoading(false); 

            // 2. Mostrar el mensaje de éxito.
            setMessage('¡Código verificado correctamente! Redireccionando...');
            
            // 3. Después de un retraso, navegamos. El componente estará estable.
            setTimeout(() => {
                navigateTo && navigateTo('reset', { email: initialEmail, code: codeValue });
            }, 1000);
            
        } catch (err) {
            // En caso de error, mostramos el error y quitamos la carga.
            setError(err.message || 'Código inválido o expirado. Intenta de nuevo.');
            setIsLoading(false); 
        }
    };

    const handleResend = async () => {
        if (isLoading || isResending) return;
        
        setError('');
        setMessage(''); 
        setIsResending(true);
        
        try {
            // Simulación de reenvío
            await new Promise(resolve => setTimeout(resolve, 1500));
            setMessage('¡Nuevo código reenviado al correo!');
        } catch (err) {
            setError('Error al reenviar el código. Intente de nuevo más tarde.');
        } finally {
            setIsResending(false);
            setTimeout(() => setMessage(''), 3000); 
        }
    };

    const clubGreen = '#006633';

    // Estilo del botón (con display: flex para estabilidad)
    const buttonStyle = {
        width: "100%",
        backgroundColor: clubGreen,
        color: "#fff",
        padding: "0.7rem",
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
        opacity: (isLoading || isResending) ? 0.7 : 1,
        pointerEvents: (isLoading || isResending) ? 'none' : 'auto'
    };

    const linkStyle = {
        background: "none",
        border: "none",
        fontWeight: 500,
        fontSize: "1rem",
        textDecoration: "underline",
        cursor: "pointer",
        padding: 0
    };

    // Estilos de mensajes
    const messageBaseStyle = {
        padding: "0.5rem",
        borderRadius: "8px",
        textAlign: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "0.95rem"
    };
    
    return (
        <form onSubmit={handleSubmit} style={{ width: "100%", marginTop: "1.5rem" }}>
            
            {/* Título y Descripción */}
            <div style={{ textAlign: "center", marginBottom: "1.2rem" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                    Verificación de Código
                </h2>
                <p style={{ color: "#333", fontSize: "1rem", margin: 0 }}>
                    Se le ha enviado un código de recuperación, digite el código aquí.
                </p>
            </div>

            {/* Inputs de código */}
            <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "1.2rem" }}>
                {code.map((digit, idx) => (
                    <input
                        key={idx}
                        ref={el => inputsRef.current[idx] = el}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleChange(e, idx)}
                        onKeyDown={e => handleKeyDown(e, idx)}
                        style={{
                            width: "48px",
                            height: "48px",
                            fontSize: "2rem",
                            textAlign: "center",
                            border: "2px solid #ccc",
                            borderRadius: "8px",
                            background: "#fff",
                            outline: "none",
                            boxSizing: "border-box"
                        }}
                        disabled={isLoading || isResending}
                    />
                ))}
            </div>

            {/* Contenedor ESTABLE para Error o Mensaje (CLAVE DE LA SOLUCIÓN) */}
            <div style={{ 
                minHeight: '3.5rem', // Mantiene un espacio constante en el DOM
                marginBottom: (error || message) ? '1rem' : '0' 
            }}>
                {/* Error */}
                {error && (
                    <div style={{
                        ...messageBaseStyle,
                        color: "#b91c1c",
                        background: "#fee2e2",
                        border: "1px solid #fecaca",
                    }}>
                        <AlertTriangle style={{ marginRight: "0.5rem" }} size={20} />
                        {error}
                    </div>
                )}
                
                {/* Mensaje de Éxito */}
                {message && !error && (
                    <div style={{
                        ...messageBaseStyle,
                        color: "#166534",
                        background: "#dcfce7",
                        border: "1px solid #bbf7d0",
                    }}>
                        <Check style={{ marginRight: "0.5rem" }} size={20} />
                        {message}
                    </div>
                )}
            </div>

            {/* Botón ENVIAR */}
            <button
                type="submit"
                style={buttonStyle}
                disabled={isLoading || isResending}
            >
                {isLoading ? (
                    <>
                        <Loader2 style={{ marginRight: "0.5rem", verticalAlign: "middle" }} className="animate-spin" size={20} />
                        Validando...
                    </>
                ) : (
                    'Enviar'
                )}
            </button>
            
            {/* Enlace para reenviar código */}
            <div style={{ textAlign: "center", marginBottom: '1rem' }}>
                <button
                    type="button"
                    onClick={handleResend}
                    style={{...linkStyle, color: clubGreen, textDecoration: 'none' }} 
                    disabled={isLoading || isResending}
                >
                    {isResending ? (
                        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: 'none' }}>
                            <Loader2 className="animate-spin" size={16} style={{ marginRight: "0.5rem" }} />
                            Reenviando código...
                        </span>
                    ) : (
                        <span style={{ textDecoration: 'underline' }}>
                            No te ha llegado ningún código? Dale aquí para volver a enviarlo!
                        </span>
                    )}
                </button>
            </div>
            
            {/* Enlace para volver */}
            <div style={{ textAlign: "center" }}>
                <button
                    type="button"
                    onClick={() => navigateTo && navigateTo('forgot')}
                    style={{...linkStyle, color: '#666', textDecoration: 'underline' }} 
                    disabled={isLoading || isResending}
                >
                    Volver a colocar correo
                </button>
            </div>
        </form>
    );
};

export default VerifyCodePage;