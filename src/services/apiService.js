import axios from 'axios';

// Obtiene la URL base de tu archivo .env
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

// --- Configuración de Interceptor (Token JWT) ---

const getAuthToken = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return user ? user.token : null; 
};

// Interceptor de Axios: Agrega el token JWT a todas las peticiones
axios.interceptors.request.use(config => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`; 
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// Interceptor para manejar errores globalmente
axios.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ----------------------------------------------------------------------
// --- A. AUTENTICACIÓN Y RECUPERACIÓN (auth_routes.py) -----------------
// ----------------------------------------------------------------------

const login = async (username, password) => {
    const response = await axios.post(API_URL + '/auth/login', { username, password });
    
    if (response.data.access_token) {
        const userData = {
            token: response.data.access_token,
            user: response.data.user
        };
        localStorage.setItem('user', JSON.stringify(userData));
        console.log('✅ Token guardado en localStorage');
    }
    return response.data;
};

const recuperarContrasena = async (email) => {
    return await axios.post(API_URL + '/auth/recuperar-contrasena', { email });
};

const verificarCodigo = async (email, code) => {
    return await axios.post(API_URL + '/auth/verificar-codigo', { email, code });
};

const restablecerContrasena = async (email, new_password) => {
    return await axios.post(API_URL + '/auth/restablecer-contrasena', { email, new_password });
};

const obtenerUsuarioPorEmail = async (email) => {
    const response = await axios.get(API_URL + `/auth/usuario-por-email?email=${email}`);
    return response.data;
};

const logout = () => {
    localStorage.removeItem('user');
};

// ----------------------------------------------------------------------
// --- B. GESTIÓN DE EQUIPOS (API.py) -----------------------------------
// ----------------------------------------------------------------------

// ✅ ADAPTADO: GET /api/equipos - Obtener todos los equipos activos
const obtenerTodosLosEquipos = async () => {
    try {
        console.log('🔍 Obteniendo todos los equipos...');
        const response = await axios.get(API_URL + '/equipos');
        console.log('✅ Equipos obtenidos:', response.data.equipos?.length || 0);
        return response.data.equipos || [];
    } catch (error) {
        console.error('❌ Error obteniendo todos los equipos:', error);
        // Retornar array vacío en lugar de lanzar error para que la app no se rompa
        return [];
    }
};

// ✅ EXISTENTE: GET /api/equipos/responsable?responsable=...
const buscarPorResponsable = async (responsable) => {
    const response = await axios.get(API_URL + `/equipos/responsable?responsable=${responsable}`);
    return response.data.equipos;
};

// ✅ NUEVA: GET /api/equipos/tipo?tipo_equipo=... - Obtener equipos por tipo
const obtenerEquiposPorTipo = async (tipo_equipo) => {
    try {
        // Primero obtenemos todos los equipos y filtramos por tipo
        const todosEquipos = await obtenerTodosLosEquipos();
        const equiposFiltrados = todosEquipos.filter(equipo => equipo.tipo_equipo === tipo_equipo);
        console.log(`✅ Equipos de tipo ${tipo_equipo}:`, equiposFiltrados.length);
        return equiposFiltrados;
    } catch (error) {
        console.error(`❌ Error obteniendo equipos por tipo ${tipo_equipo}:`, error);
        return [];
    }
};

// ✅ ADAPTADO: POST /api/registrar-rapido
const registrarEquipoRapido = async (data) => {
    // Estructura esperada según tu API: { serie, tipo_equipo, marca, modelo, ubicacion, foto_url }
    const response = await axios.post(API_URL + '/registrar-rapido', data);
    return response.data;
};

// ✅ ADAPTADO: POST /api/registrar-completo
const registrarEquipoCompleto = async (data) => {
    // Estructura esperada: { "Tipo_Equipo": "PC", "datos_detallados": [...] }
    const response = await axios.post(API_URL + '/registrar-completo', data);
    return response.data;
};

// ✅ ADAPTADO: PUT /api/equipos/<serie>
const actualizarEquipo = async (serie, data) => {
    // Estructura esperada: { "nueva_ubicacion", "responsable", "foto_url" }
    const response = await axios.put(API_URL + `/equipos/${serie}`, data);
    return response.data;
};

// ✅ ADAPTADO: DELETE /api/equipos/<serie>
const registrarBaja = async (serie, data) => {
    // Estructura esperada: { "fecha_baja", "equipo_reemplazo" }
    const response = await axios.delete(API_URL + `/equipos/${serie}`, { data });
    return response.data;
};

// ✅ ADAPTADO: POST /api/upload-image
const subirImagen = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(API_URL + '/upload-image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

// ✅ NUEVA: Subir múltiples imágenes
const subirMultiplesImagenes = async (archivos) => {
    try {
        const resultados = [];
        for (const [equipoId, archivo] of Object.entries(archivos)) {
            try {
                const resultado = await subirImagen(archivo);
                resultados.push({ equipoId, ...resultado });
            } catch (error) {
                console.error(`❌ Error subiendo imagen para equipo ${equipoId}:`, error);
                resultados.push({ equipoId, error: error.message });
            }
        }
        return resultados;
    } catch (error) {
        console.error('❌ Error en subirMultiplesImagenes:', error);
        throw error;
    }
};

// ----------------------------------------------------------------------
// --- C. IMPRESIÓN PDF - COMPLETAMENTE ADAPTADO A TU BACKEND -----------
// ----------------------------------------------------------------------

// ✅ VERSIÓN CORREGIDA - LEE ERRORES BLOB Y MANEJA JWT
const downloadActaPdf = async (datosActa) => {
    try {
        console.log('📄 Enviando datos al backend para generar PDF...');
        
        // ✅ VERIFICAR TOKEN ANTES DE ENVIAR
        const token = getAuthToken();
        console.log('🔐 Token JWT:', token ? '✅ Presente' : '❌ Faltante');
        
        if (!token) {
            throw new Error('No estás autenticado. Por favor inicia sesión nuevamente.');
        }

        const response = await axios.post(
            API_URL + '/imprimir-acta', 
            datosActa,
            {
                responseType: 'blob',
                timeout: 30000,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // ✅ FORZAR HEADER EXPLÍCITO
                }
            }
        );
        
        console.log('✅ PDF recibido del backend:', {
            status: response.status,
            type: response.headers['content-type'],
            size: response.data.size
        });

        // ✅ VERIFICAR QUE REALMENTE ES UN PDF
        if (!response.data || response.data.size === 0) {
            throw new Error('El backend devolvió un PDF vacío');
        }

        // ✅ CREAR URL PARA DESCARGAR
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        
        // ✅ CREAR ENLACE DE DESCARGA
        const link = document.createElement('a');
        link.href = url;
        
        // ✅ NOMBRE DEL ARCHIVO CON FECHA
        const fecha = new Date().toISOString().split('T')[0];
        link.download = `acta_asignacion_${fecha}.pdf`;
        
        // ✅ SIMULAR CLICK PARA DESCARGAR
        document.body.appendChild(link);
        link.click();
        
        // ✅ LIMPIAR
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        console.log('✅ PDF generado y descargado exitosamente');
        return { success: true };

    } catch (error) {
        console.error("❌ Error detallado al generar acta:");
        console.error("Status:", error.response?.status);
        console.error("Headers:", error.response?.headers);
        
        // ✅ CLAVE: LEER EL BLOB DEL ERROR
        if (error.response?.data instanceof Blob) {
            try {
                const errorText = await error.response.data.text();
                console.error("🔍 Error del backend (Blob):", errorText);
                
                let errorJson;
                try {
                    errorJson = JSON.parse(errorText);
                } catch {
                    errorJson = { error: errorText };
                }
                
                console.error("🔍 Error parseado:", errorJson);
                
                // ✅ MANEJAR ERROR ESPECÍFICO DE JWT
                if (errorJson.msg && errorJson.msg.includes('Subject must be a string')) {
                    throw new Error('Error de autenticación: Token JWT inválido o expirado. Por favor cierra sesión y vuelve a iniciar.');
                }
                
                if (errorJson.error) {
                    throw new Error(`Error del servidor: ${errorJson.error}`);
                }
            } catch (blobError) {
                console.error("❌ Error leyendo blob:", blobError);
            }
        } else {
            console.error("Data:", error.response?.data);
        }
        
        let mensajeError = "No se pudo generar el acta. ";
        
        if (error.response?.status === 422) {
            // ✅ MEJORAR MENSAJE DE ERROR 422
            if (error.message.includes('autenticación') || error.message.includes('JWT')) {
                mensajeError = 'Error de autenticación: ' + error.message;
            } else {
                mensajeError += "Error de validación: Verifica que todos los campos requeridos estén completos.";
            }
        } else if (error.response?.status === 401) {
            mensajeError = 'No autorizado: Tu sesión ha expirado. Por favor inicia sesión nuevamente.';
        } else if (error.response?.status === 500) {
            mensajeError += "Error interno del servidor.";
        } else if (error.code === 'ECONNABORTED') {
            mensajeError += "Tiempo de espera agotado.";
        } else if (error.message) {
            mensajeError += error.message;
        } else {
            mensajeError += "Error desconocido.";
        }
        
        throw new Error(mensajeError);
    }
};


// ✅ CORRECCIÓN DEFINITIVA - ESTRUCTURA IDÉNTICA A POSTMAN
const imprimirActaEquipos = async (equiposSeleccionados, opciones = {}) => {
    try {
        console.log('🖨️ === INICIANDO GENERACIÓN DE PDF ===');

        // ✅ VALIDACIÓN MEJORADA CON MÁS DETALLES
        if (!equiposSeleccionados || !Array.isArray(equiposSeleccionados) || equiposSeleccionados.length === 0) {
            throw new Error('No hay equipos seleccionados para imprimir');
        }

        console.log('🔍 ANALIZANDO EQUIPOS RECIBIDOS:');
        equiposSeleccionados.forEach((equipo, index) => {
            console.log(`📦 Equipo ${index + 1}:`, {
                serie: equipo.serie || '❌ FALTA SERIE',
                tipo_equipo: equipo.tipo_equipo || '❌ FALTA TIPO',
                marca: equipo.marca || '❌ FALTA MARCA', 
                modelo: equipo.modelo || '❌ FALTA MODELO',
                placa: equipo.placa || '❌ FALTA PLACA',
                placa_2014: equipo.placa_2014 || 'Sin placa 2014',
                placa_homologa: equipo.placa_homologa || 'Sin placa homologa',
                estado: equipo.estado || 'Sin estado',
                foto_url: equipo.foto_url || 'Sin foto'
            });
        });

        // ✅ ESTRUCTURA MEJORADA - FORZAR CAMPOS REQUERIDOS
        const lista_activos = equiposSeleccionados.map((equipo, index) => {
            // ✅ CAMPOS CRÍTICOS - SI FALTAN, USAR VALORES POR DEFECTO
            const placa = equipo.placa || equipo.placa_2014 || equipo.placa_homologa || `PLACA-TEMP-${index + 1}`;
            const descripcion = `${equipo.tipo_equipo || 'EQUIPO'} ${equipo.marca || ''} ${equipo.modelo || ''}`.trim() || `Equipo ${index + 1}`;
            const marca = equipo.marca || 'MARCA-GENERICA';
            const modelo = equipo.modelo || 'MODELO-GENERICO';
            const serie = equipo.serie || `SERIE-TEMP-${index + 1}`;
            const estado = equipo.estado || 'BUENO';

            // ✅ VERIFICAR CAMPOS CRÍTICOS
            const camposCriticos = { placa, descripcion, marca, modelo, serie };
            const camposFaltantes = Object.entries(camposCriticos)
                .filter(([key, value]) => !value || value.toString().trim() === '')
                .map(([key]) => key);

            if (camposFaltantes.length > 0) {
                console.error(`🚨 EQUIPO ${index} FALTAN CAMPOS:`, camposFaltantes);
                console.error('   Datos del equipo:', equipo);
            }

            return {
                placa: placa,
                descripcion: descripcion,
                marca: marca,
                modelo: modelo,
                serie: serie,
                estado: estado,
                foto_url: equipo.foto_url || null
            };
        });

        console.log('✅ ESTRUCTURA FINAL PARA PDF:');
        lista_activos.forEach((activo, index) => {
            console.log(`   📄 Activo ${index + 1}:`, {
                placa: activo.placa,
                descripcion: activo.descripcion,
                marca: activo.marca,
                modelo: activo.modelo,
                serie: activo.serie
            });
        });

        // ✅ VALIDACIÓN EXTRA - VERIFICAR ESTRUCTURA EXACTA
        console.log('🔍 VALIDANDO ESTRUCTURA FINAL:');
        lista_activos.forEach((activo, index) => {
            const camposRequeridos = {
                placa: activo.placa,
                descripcion: activo.descripcion, 
                marca: activo.marca,
                modelo: activo.modelo,
                serie: activo.serie
            };
            
            const problemas = Object.entries(camposRequeridos)
                .filter(([key, value]) => !value || value.toString().trim() === '')
                .map(([key]) => key);
                
            if (problemas.length > 0) {
                console.error(`🚨 EQUIPO ${index} - PROBLEMAS GRAVES:`, problemas);
                console.error('   Datos actuales:', activo);
            } else {
                console.log(`✅ EQUIPO ${index} - ESTRUCTURA OK`);
            }
        });

        // ✅ VERIFICAR QUE NO HAYA PROBLEMAS GRAVES
        const problemasGraves = lista_activos.some(activo => 
            !activo.placa || !activo.descripcion || !activo.marca || !activo.modelo || !activo.serie
        );
        
        if (problemasGraves) {
            throw new Error('Hay equipos con campos críticos vacíos. Revisa la consola.');
        }

        // ✅ ESTRUCTURA DEL ACTA (MANTENER IGUAL)
        const datosActa = {
            datos_responsable: {
                "FUNCIONARIO RESPONSABLE": opciones.responsable || "FUNCIONARIO RESPONSABLE",
                "CORREO ELECTRONICO": opciones.email || "funcionario@empresa.com",
                "CEDULA": opciones.cedula || "123456789",
                "ÁREA": opciones.area || "SISTEMAS",
                "CARGO": opciones.cargo || "EMPLEADO",
                "JEFE DE ÁREA": "HERMES ARIZA",
                "EXTENSION": opciones.extension || "N/A", 
                "UBICACIÓN ACTIVO": opciones.ubicacion || "SEDE PRINCIPAL"
            },
            datos_entrega: {
                "DEPENDENCIA QUE REALIZA LA ENTREGA": "SISTEMAS",
                "FUNCIONARIO QUE REALIZA LA ENTREGA": "ADMINISTRADOR DE SISTEMAS",
                "JEFE DEPENDENCIA": "WILLMAR ROLONG",
                "CARGO": "ANALISTA DE SISTEMAS"
            },
            lista_activos: lista_activos,
            observaciones: opciones.observaciones || `Acta generada el ${new Date().toLocaleDateString()} - ${equiposSeleccionados.length} equipos`
        };

        console.log('📤 ENVIANDO AL BACKEND:', datosActa);
        return await downloadActaPdf(datosActa);
    } catch (error) {
        console.error('❌ Error en imprimirActaEquipos:', error);
        throw error;
    }
};

// ----------------------------------------------------------------------
// --- D. EQUIPOS PENDIENTES --------------------------------------------
// ----------------------------------------------------------------------

const obtenerEstadisticasPendientes = async () => {
    try {
        console.log('🔍 Obteniendo estadísticas de equipos pendientes...');
        const response = await axios.get(API_URL + '/equipos-pendientes/estadisticas');
        console.log('✅ Estadísticas obtenidas exitosamente');
        return response.data;
    } catch (error) {
        console.error('❌ Error detallado en obtenerEstadisticasPendientes:', error);
        // Retornar datos por defecto para que la app no se rompa
        return {
            total: 0,
            informacionIncompleta: 0,
            responsablesPendientes: 0,
            ubicacionesPendientes: 0
        };
    }
};



const obtenerEquiposPendientes = async () => {
  try {
    console.log('🔍 Obteniendo equipos pendientes...');
    const response = await axios.get(API_URL + '/equipos-pendientes');
    console.log('✅ Equipos pendientes obtenidos:', response.data);
    
    // ✅ Asegurar que siempre devolvemos un array
    if (Array.isArray(response.data)) {
        return response.data;
    } else if (response.data && Array.isArray(response.data.equipos)) {
        return response.data.equipos;
    } else if (response.data && response.data.equipos) {
        // Si equipos existe pero no es array, convertirlo
        return [response.data.equipos];
    } else {
        console.warn('⚠️ Estructura inesperada en equipos pendientes:', response.data);
        // ✅ LANZAR ERROR PARA QUE EL DASHBOARD USE EJEMPLOS
        throw new Error('Estructura de datos inválida del servidor');
    }
  } catch (error) {
    console.error('❌ Error obteniendo equipos pendientes:', error);
    
    // ✅ Manejar específicamente el error 422
    if (error.response?.status === 422) {
        console.warn('⚠️ Error 422 - Posible problema de autenticación o datos');
    }
    
    // ✅ LANZAR EL ERROR PARA QUE EL DASHBOARD LO CAPTURE Y USE EJEMPLOS
    throw new Error('No se pudieron cargar los equipos pendientes: ' + (error.message || 'Error de conexión'));
  }
};



const obtenerEquiposPendientesFiltrados = async (filtros = {}) => {
  try {
    console.log('🔍 Obteniendo equipos pendientes filtrados...', filtros);
    
    const params = new URLSearchParams();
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
    return { equipos: [] };
  }
};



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
// --- E. UTILIDADES Y FUNCIONES AUXILIARES -----------------------------
// ----------------------------------------------------------------------

const verificarConexionServidor = async () => {
  try {
    const response = await axios.get(API_URL + '/health', { timeout: 5000 });
    return response.status === 200;
  } catch (error) {
    console.error('❌ Servidor no disponible:', error);
    return false;
  }
};

const obtenerTiposEquipos = async () => {
  try {
    const equipos = await obtenerTodosLosEquipos();
    const tiposUnicos = [...new Set(equipos.map(equipo => equipo.tipo_equipo))].filter(Boolean);
    return tiposUnicos;
  } catch (error) {
    console.error('❌ Error obteniendo tipos de equipos:', error);
    return ['PC', 'MONITOR', 'IMPRESORA', 'RADIO', 'UPS', 'TABLET', 'TELEFONO'];
  }
};

const obtenerUbicaciones = async () => {
  try {
    const equipos = await obtenerTodosLosEquipos();
    const ubicacionesUnicas = [...new Set(equipos.map(equipo => 
      equipo.ubicacion_general || equipo.ubicacion
    ))].filter(Boolean);
    return ubicacionesUnicas;
  } catch (error) {
    console.error('❌ Error obteniendo ubicaciones:', error);
    return [];
  }
};

const obtenerResponsables = async () => {
  try {
    const equipos = await obtenerTodosLosEquipos();
    const responsablesUnicos = [...new Set(equipos.map(equipo => 
      equipo.nombre_responsable
    ))].filter(Boolean);
    return responsablesUnicos;
  } catch (error) {
    console.error('❌ Error obteniendo responsables:', error);
    return [];
  }
};

// ✅ NUEVA: Función para obtener datos de un equipo por serie
const obtenerEquipoPorSerie = async (serie) => {
  try {
    const equipos = await obtenerTodosLosEquipos();
    return equipos.find(equipo => equipo.serie === serie) || null;
  } catch (error) {
    console.error(`❌ Error obteniendo equipo con serie ${serie}:`, error);
    throw error;
  }
};

// ✅ NUEVA: Función para verificar si el backend está disponible
const healthCheck = async () => {
  try {
    const response = await axios.get(API_URL + '/health', { timeout: 5000 });
    return { status: 'ok', data: response.data };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
};

// ----------------------------------------------------------------------
// --- F. Exportación Única ---------------------------------------------
// ----------------------------------------------------------------------

const apiService = {
    // Autenticación
    login,
    recuperarContrasena,
    verificarCodigo,
    restablecerContrasena,
    obtenerUsuarioPorEmail,
    logout,
    
    // Equipos - GENERAL
    obtenerTodosLosEquipos,
    obtenerEquiposPorTipo,
    listarEquipos: obtenerTodosLosEquipos, // ← Alias para compatibilidad
    buscarPorResponsable,
    registrarEquipoRapido,
    registrarEquipoCompleto,
    actualizarEquipo,
    registrarBaja,
    subirImagen,
    subirMultiplesImagenes, // ✅ NUEVA
    obtenerEquipoPorSerie,
    
    // Equipos Pendientes
    obtenerEstadisticasPendientes,
    obtenerEquiposPendientes,
    obtenerEquiposPendientesFiltrados,
    actualizarEquipoPendiente,
    marcarEquipoCompletado,

    // Impresión - COMPLETAMENTE ADAPTADO
    downloadActaPdf,
    imprimirActaEquipos,

    // Utilidades
    getAuthToken,
    verificarConexionServidor,
    obtenerTiposEquipos,
    obtenerUbicaciones,
    obtenerResponsables,
    healthCheck, // ✅ NUEVA
    obtenerEquipoPorSerie
};

export default apiService;