import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
// import { AuthProvider } from './contexts/AuthContext' // ← COMENTA ESTA LÍNEA
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* <AuthProvider> */} {/* ← COMENTA ESTA LÍNEA */}
      <App />
    {/* </AuthProvider> */} {/* ← COMENTA ESTA LÍNEA */}
  </React.StrictMode>,
)
