import React, { useRef, useState, useEffect } from 'react';
import apiService from '../../services/apiService';

const VerifyCodePage = ({ navigateTo, email }) => {
    console.log('📧 VerifyCodePage - Email recibido:', email);
    
    const initialEmail = email || '';
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const inputsRef = useRef([]);
    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    const handleChange = (e, idx) => {
        const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 1);
        const newCode = [...code];
        newCode[idx] = value;
        setCode(newCode);

        if (value && idx < 5) {
            inputsRef.current[idx + 1].focus();
        }
    };

    const handleKeyDown = (e, idx) => {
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
            await apiService.verificarCodigo(initialEmail, codeValue);
            
            if (isMounted.current) {
                setIsLoading(false);
                setMessage('¡Código verificado correctamente!');
                
                // ✅ NAVEGACIÓN INMEDIATA - Sin setTimeout
                if (navigateTo) {
                    navigateTo('reset', { 
                        email: initialEmail, 
                        code: codeValue 
                    });
                }
            }
        } catch (err) {
            if (isMounted.current) {
                setError(err.response?.data?.message || 'Código inválido o expirado. Intenta de nuevo.');
                setIsLoading(false);
            }
        }
    };

    const handleResend = async () => {
        if (isLoading || isResending) return;
        
        setError('');
        setMessage(''); 
        setIsResending(true);
        
        try {
            await apiService.recuperarContrasena(initialEmail);
            if (isMounted.current) {
                setMessage('¡Nuevo código reenviado al correo!');
            }
        } catch (err) {
            if (isMounted.current) {
                setError(err.response?.data?.message || 'Error al reenviar el código. Intente de nuevo más tarde.');
            }
        } finally {
            if (isMounted.current) {
                setIsResending(false);
            }
        }
    };

    const clubGreen = '#006633';

    return (
        <form onSubmit={handleSubmit} style={{ width: "100%", marginTop: "1.5rem" }}>
            
            <div style={{ textAlign: "center", marginBottom: "1.2rem" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#222", margin: 0 }}>
                    Verificación de Código
                </h2>
                <p style={{ color: "#333", fontSize: "1rem", margin: 0 }}>
                    Se le ha enviado un código de recuperación, digite el código aquí.
                </p>
            </div>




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
                             color: "#000000b9", // ✅ AGREGAR ESTA LÍNIA - Texto negro
                            outline: "none",
                            boxSizing: "border-box"
                        }}
                        disabled={isLoading || isResending}
                    />
                ))}
            </div>
            <div style={{ minHeight: '3.5rem', marginBottom: (error || message) ? '1rem' : '0' }}>
                {error && (
                    <div style={{
                        padding: "0.5rem",
                        borderRadius: "8px",
                        textAlign: "center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.95rem",
                        color: "#b91c1c",
                        background: "#fee2e2",
                        border: "1px solid #fecaca",
                    }}>
                        ❌ {error}
                    </div>
                )}
                
                {message && !error && (
                    <div style={{
                        padding: "0.5rem",
                        borderRadius: "8px",
                        textAlign: "center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.95rem",
                        color: "#166534",
                        background: "#dcfce7",
                        border: "1px solid #bbf7d0",
                    }}>
                        ✅ {message}
                    </div>
                )}
            </div>

            <button
                type="submit"
                style={{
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
                    display: "flex", 
                    alignItems: "center",
                    justifyContent: "center"
                }}
                disabled={isLoading || isResending}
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
                        Validando...
                    </>
                ) : (
                    'Enviar'
                )}
            </button>
            
            <div style={{ textAlign: "center", marginBottom: '1rem' }}>
                <button
                    type="button"
                    onClick={handleResend}
                    style={{
                        background: "none",
                        border: "none",
                        fontWeight: 500,
                        fontSize: "1rem",
                        textDecoration: "underline",
                        cursor: "pointer",
                        padding: 0,
                        color: "#fdfdfdff"
                    }} 
                    disabled={isLoading || isResending}
                >
                    {isResending ? (
                        <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <div style={{ 
                                marginRight: "0.5rem", 
                                width: "16px", 
                                height: "16px", 
                                border: "2px solid transparent",
                                borderTop: "2px solid currentColor",
                                borderRadius: "50%",
                                animation: "spin 1s linear infinite"
                            }}></div>
                            Reenviando código...
                        </span>
                    ) : (
                        'No te ha llegado ningún código? Dale aquí para volver a enviarlo!'
                    )}
                </button>
            </div>
            
            <div style={{ textAlign: "center" }}>
                <button
                    type="button"
                    onClick={() => navigateTo && navigateTo('forgot')}
                    style={{
                        background: "none",
                        border: "none",
                        fontWeight: 500,
                        fontSize: "1rem",
                        textDecoration: "underline",
                        cursor: "pointer",
                        padding: 0,
                        color: "#fff"
                    }} 
                    disabled={isLoading || isResending}
                >
                    Volver a colocar correo
                </button>
            </div>
        </form>
    );
};

export default VerifyCodePage;