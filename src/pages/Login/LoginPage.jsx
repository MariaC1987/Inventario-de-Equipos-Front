import React, { useState } from "react";
// Importamos TODOS los componentes de página necesarios
import LoginForm from "./LoginForm";
import ForgotPasswordPage from "./ForgotPasswordPage";
import VerifyCodePage from "./VerifyCodePage";
import ResetPasswordPage from "./ResetPasswordPage";

import backgroundImage from "../../assets/images/FSeccion.png";
import LogoGuaymaral from '../../assets/images/logoBH.png';

const LoginPage = () => {
  // 1. Estado para controlar qué formulario se está mostrando
  const [currentView, setCurrentView] = useState('login'); 
  // 2. NUEVO: Estado para pasar datos entre componentes
  const [viewProps, setViewProps] = useState({});
  
  // 3. MODIFICADA: Función de navegación que acepta props
  const navigateTo = (view, props = {}) => {
    // DEBUG: Verificar qué se recibe
    console.log('🎯 LoginPage - Navegando a:', view, 'con props:', props);
    setCurrentView(view);
    setViewProps(props); // ← GUARDAR LOS PROPS
  };
  
  // 4. MODIFICADA: Función para renderizar el componente con props
  const renderView = () => {
    switch (currentView) {
      case 'login':
        return <LoginForm navigateTo={navigateTo} />;
      case 'forgot':
        return <ForgotPasswordPage navigateTo={navigateTo} />;
      case 'verify':
        return <VerifyCodePage navigateTo={navigateTo} email={viewProps.email} />; // ← PASAR EMAIL
      case 'reset':
        return <ResetPasswordPage navigateTo={navigateTo} email={viewProps.email} code={viewProps.code} />; // ← PASAR EMAIL Y CÓDIGO
      default:
        return <LoginForm navigateTo={navigateTo} />;
    }
  };

  // ----------------------------------------------------
  // ESTILOS EN LÍNEA (Mantenidos de tu código original)
  // ----------------------------------------------------
  
  // Estilo del fondo
  const backgroundStyle = {
    backgroundImage: `url(${backgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    minHeight: "100vh",
    minWidth: "100vw",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: 0,
    backgroundColor: 'rgba(138, 138, 138, 0.4)',
    backgroundBlendMode: 'overlay',
  };

  // Estilo del centrado
  const centerStyle = { 
    minHeight: "100vh", 
    minWidth: "100vw", 
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center" 
  };

  // Estilo de la tarjeta glassmorphism
  const cardStyle = {
    background: "rgba(255, 255, 255, 0.25)",
    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    padding: "2.5rem 2rem",
    width: "100%",
    maxWidth: "370px",
    zIndex: 2,
  };
  
  // Estilo del título
  const titleContainerStyle = { 
      textAlign: "center", 
      marginBottom: "1.5rem" 
  };
  
  const h1Style = {
    fontSize: "2rem",
    fontWeight: "bold",
    color: "#222",
    marginBottom: "0.5rem",
    letterSpacing: "-1px",
  };
  
  const pStyle = { 
      color: "#444", 
      fontSize: "1rem" 
  };
  
  // ----------------------------------------------------
  // RENDERIZADO DEL COMPONENTE
  // ----------------------------------------------------

  return (
    <div style={backgroundStyle}>
      <div style={centerStyle}>
        <div style={cardStyle}>
          
          {/* Título de Acceso (Común a todas las vistas) */}
          <div style={titleContainerStyle}>
            {/* Logo centrado y pequeño */}
            <img
              src={LogoGuaymaral}
              alt="Logo Guaymaral"
              style={{
                width: "280px",
                objectFit: "contain",
                display: "block",
                margin: "0 auto 1rem auto"
              }}
            />
            <h1 style={h1Style}>Acceso a Inventario</h1>
          </div>
          
          {/* Renderiza el formulario seleccionado (Login, Forgot, Verify, Reset) */}
          {renderView()}
          
        </div>
      </div>
    </div>
  );
};

export default LoginPage;