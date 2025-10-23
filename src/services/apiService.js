import axios from 'axios';

// Obtiene la URL base de tu archivo .env
const API_URL = import.meta.env.VITE_API_BASE_URL; // Debe ser "http://127.0.0.1:5000/api"

// --- Configuración de Interceptor (Token JWT) ---

// Función que se encarga de obtener el token del almacenamiento local
const getAuthToken = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    // Asume que el token se guarda como: { token: "JWT_TOKEN" }
    return user ? user.token : null; 
};

// Interceptor de Axios: Agrega el token JWT a todas las peticiones (excepto login)
axios.interceptors.request.use(config => {
    const token = getAuthToken();
    if (token) {
        // Formato requerido por Flask-JWT-Extended: Bearer [TOKEN]
        config.headers.Authorization = `Bearer ${token}`; 
    }
    return config;
}, error => {
    return Promise.reject(error);
});


// ----------------------------------------------------------------------
// --- A. AUTENTICACIÓN Y RECUPERACIÓN (auth_routes.py) -----------------
// ----------------------------------------------------------------------

// POST /api/auth/login
const login = async (username, password) => {
    // Nota: Esta llamada NO usa el interceptor porque aún no hay token.
    const response = await axios.post(API_URL + '/auth/login', { username, password });
    
    if (response.data.access_token) {
        // ✅ MEJORADO: Guardar tanto token como datos del usuario
        const userData = {
            token: response.data.access_token,
            user: response.data.user // ← Asumiendo que tu backend devuelve datos del usuario
        };
        localStorage.setItem('user', JSON.stringify(userData));
        console.log('✅ Token guardado en localStorage');
    }
    return response.data;
};

// POST /api/auth/recuperar-contrasena
const recuperarContrasena = async (email) => {
    return await axios.post(API_URL + '/auth/recuperar-contrasena', { email });
};

// POST /api/auth/verificar-codigo
const verificarCodigo = async (email, code) => {
    return await axios.post(API_URL + '/auth/verificar-codigo', { email, code });
};

// POST /api/auth/restablecer-contrasena
const restablecerContrasena = async (email, new_password) => {
    return await axios.post(API_URL + '/auth/restablecer-contrasena', { email, new_password });
};

// ✅ NUEVA: GET /api/auth/usuario-por-email
const obtenerUsuarioPorEmail = async (email) => {
    const response = await axios.get(API_URL + `/auth/usuario-por-email?email=${email}`);
    return response.data;
};

// Cierre de sesión (simple eliminación del token local)
const logout = () => {
    localStorage.removeItem('user');
};


// ----------------------------------------------------------------------
// --- B. GESTIÓN DE EQUIPOS (API.py) -----------------------------------
// ----------------------------------------------------------------------

// GET /api/equipos
const listarEquipos = async () => {
    // Retorna la lista de equipos activos
    const response = await axios.get(API_URL + '/equipos');
    return response.data.equipos; 
};

// GET /api/equipos/responsable?responsable=...
const buscarPorResponsable = async (responsable) => {
    const response = await axios.get(API_URL + `/equipos/responsable?responsable=${responsable}`);
    return response.data.equipos;
};

// POST /api/registrar-rapido
const registrarEquipoRapido = async (data) => {
    // data debe contener: { serie, tipo_equipo, marca, modelo, ubicacion, foto_url }
    return await axios.post(API_URL + '/registrar-rapido', data);
};

// POST /api/registrar-completo
const registrarEquipoCompleto = async (data) => {
    // data debe contener: { "Tipo_Equipo": "PC", "datos_detallados": [...] }
    return await axios.post(API_URL + '/registrar-completo', data);
};

// PUT /api/equipos/<serie>
const actualizarEquipo = async (serie, data) => {
    // data debe contener: { "nueva_ubicacion", "responsable", "foto_url" }
    return await axios.put(API_URL + `/equipos/${serie}`, data);
};

// DELETE /api/equipos/<serie>
const registrarBaja = async (serie, data) => {
    // data debe contener: { "fecha_baja", "equipo_reemplazo" }
    // En peticiones DELETE con cuerpo, Axios requiere la data en la opción 'data'.
    return await axios.delete(API_URL + `/equipos/${serie}`, { data });
};

// POST /api/upload-image (Manejo de archivos)
const subirImagen = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(API_URL + '/upload-image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data' // Encabezado CLAVE para subir archivos
        }
    });
    return response.data; // Devuelve la URL relativa de la imagen
};


// ----------------------------------------------------------------------
// --- C. DESCARGA PDF (/api/imprimir-acta) -----------------------------
// ----------------------------------------------------------------------

// POST /api/imprimir-acta
const downloadActaPdf = async (datosActa) => {
    try {
        const response = await axios.post(
            API_URL + '/imprimir-acta', 
            datosActa, // El backend espera el JSON complejo
            {
                responseType: 'blob', // CLAVE para recibir un archivo binario
            }
        );
        
        // Lógica para forzar la descarga en el navegador
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'asignacion_activos.pdf'); 
        document.body.appendChild(link);
        link.click();
        link.remove(); 
        window.URL.revokeObjectURL(url); // Liberar memoria

        return { success: true };

    } catch (error) {
        console.error("Error al descargar el acta:", error.response || error);
        throw new Error("No se pudo descargar el acta. Intenta de nuevo.");
    }
};


// ----------------------------------------------------------------------
// --- D. EQUIPOS PENDIENTES --------------------------------------------
// ----------------------------------------------------------------------

// GET /api/equipos-pendientes/estadisticas
const obtenerEstadisticasPendientes = async () => {
    try {
        console.log('🔍 Obteniendo estadísticas de equipos pendientes...');
        
        const token = getAuthToken();
        console.log('🔐 Token disponible:', token ? 'Sí' : 'No');
        
        const response = await axios.get(API_URL + '/equipos-pendientes/estadisticas');
        
        console.log('✅ Estadísticas obtenidas exitosamente');
        return response.data;
        
    } catch (error) {
        console.error('❌ Error detallado en obtenerEstadisticasPendientes:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            url: error.config?.url
        });
        throw error;
    }
};

// GET /api/equipos-pendientes - ✅ CORREGIDA
const obtenerEquiposPendientes = async () => {
  try {
    console.log('🔍 Obteniendo equipos pendientes...');
    
    // Debug del token
    const token = getAuthToken();
    console.log('🔐 Token disponible:', token ? 'Sí' : 'No');
    
    const response = await axios.get(API_URL + '/equipos-pendientes');
    
    console.log('✅ Equipos pendientes obtenidos:', response.data);
    return response.data;
    
  } catch (error) {
    console.log('🚨🚨🚨 ERROR 422 DETALLADO 🚨🚨🚨');
    console.log('📡 URL:', error.config?.url);
    console.log('🔧 Método:', error.config?.method);
    console.log('📊 Status:', error.response?.status);
    console.log('📝 Mensaje del servidor:', error.response?.data);
    console.log('🔑 Headers enviados:', error.config?.headers);
    console.log('💬 Error completo:', error);
    
    // Lanzar el error para que DashboardPage pueda manejarlo
    throw error;
  }
};

// ✅ NUEVA: Función para obtener equipos pendientes con filtros opcionales
const obtenerEquiposPendientesFiltrados = async (filtros = {}) => {
  try {
    console.log('🔍 Obteniendo equipos pendientes filtrados...', filtros);
    
    const params = new URLSearchParams();
    
    // Agregar filtros si existen
    if (filtros.tipo_equipo) params.append('tipo_equipo', filtros.tipo_equipo);
    if (filtros.responsable) params.append('responsable', filtros.responsable);
    if (filtros.ubicacion) params.append('ubicacion', filtros.ubicacion);
    if (filtros.estado) params.append('estado', filtros.estado);
    
    const url = params.toString() 
      ? `${API_URL}/equipos-pendientes?${params.toString()}`
      : `${API_URL}/equipos-pendientes`;
    
    const response = await axios.get(url);
    
    console.log('✅ Equipos pendientes filtrados obtenidos:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error obteniendo equipos pendientes filtrados:', error);
    throw error;
  }
};

// ✅ NUEVA: Función para actualizar equipo pendiente
const actualizarEquipoPendiente = async (serie, datosActualizados) => {
  try {
    console.log('🔄 Actualizando equipo pendiente:', serie, datosActualizados);
    
    const response = await axios.put(
      `${API_URL}/equipos-pendientes/${serie}`, 
      datosActualizados
    );
    
    console.log('✅ Equipo pendiente actualizado exitosamente');
    return response.data;
  } catch (error) {
    console.error('❌ Error actualizando equipo pendiente:', error);
    throw error;
  }
};

// ✅ NUEVA: Función para marcar equipo como completado
const marcarEquipoCompletado = async (serie) => {
  try {
    console.log('✅ Marcando equipo como completado:', serie);
    
    const response = await axios.patch(
      `${API_URL}/equipos-pendientes/${serie}/completar`
    );
    
    console.log('✅ Equipo marcado como completado exitosamente');
    return response.data;
  } catch (error) {
    console.error('❌ Error marcando equipo como completado:', error);
    throw error;
  }
};


// ----------------------------------------------------------------------
// --- E. Exportación Única ---------------------------------------------
// ----------------------------------------------------------------------

const apiService = {
    // Autenticación
    login,
    recuperarContrasena,
    verificarCodigo,
    restablecerContrasena,
    obtenerUsuarioPorEmail,
    logout,
    
    // Equipos
    listarEquipos,
    buscarPorResponsable,
    registrarEquipoRapido,
    registrarEquipoCompleto,
    actualizarEquipo,
    registrarBaja,
    subirImagen,
    
    // Equipos Pendientes
    obtenerEstadisticasPendientes,
    obtenerEquiposPendientes,
    obtenerEquiposPendientesFiltrados, // ✅ NUEVA
    actualizarEquipoPendiente, // ✅ NUEVA
    marcarEquipoCompletado, // ✅ NUEVA

    // Impresión
    downloadActaPdf,

    // Utilidades
    getAuthToken // ✅ NUEVA: Para usar en componentes si es necesario
};

export default apiService;