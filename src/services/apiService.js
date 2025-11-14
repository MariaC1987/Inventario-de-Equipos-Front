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
        console.log('🔐 Token JWT agregado a la petición:', config.url);
    } else {
        console.warn('⚠️ No hay token JWT disponible para:', config.url);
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
const actualizarEquipo = async (serie, datosActualizados) => {
  const response = await axios.put(API_URL + `/equipos/${serie}`, datosActualizados);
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
    console.log('📤 Subiendo imagen:', {
        nombre: file.name,
        tipo: file.type,
        tamaño: file.size,
        token: getAuthToken() ? 'PRESENTE' : 'AUSENTE'
    });
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        // ✅ CORRECCIÓN: Obtener el token manualmente y agregarlo a los headers
        const token = getAuthToken();
        if (!token) {
            throw new Error('No hay token JWT disponible. Por favor, inicia sesión nuevamente.');
        }
        
        const response = await axios.post(API_URL + '/upload-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}` // ✅ AGREGAR MANUALMENTE EL TOKEN
            },
            timeout: 30000
        });
        
        console.log('✅ Respuesta del servidor:', response.data);
        return response.data;
        
    } catch (error) {
        console.error('❌ Error detallado en subirImagen:');
        console.error('   - Status:', error.response?.status);
        console.error('   - Data:', error.response?.data);
        console.error('   - Headers enviados:', error.config?.headers);
        
        if (error.response?.status === 401) {
            // Token expirado o inválido
            localStorage.removeItem('user');
            window.location.href = '/login';
            throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
        } else if (error.response?.status === 500) {
            throw new Error(`Error del servidor: ${error.response.data.error || 'No se pudo procesar la imagen'}`);
        } else {
            throw new Error(`Error subiendo imagen: ${error.message}`);
        }
    }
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
const imprimirActaEquipos = async (equiposSeleccionados, opciones = {}) => {
    try {
        console.log('🖨️ === INICIANDO GENERACIÓN DE PDF ===');
        console.log('📋 Equipos recibidos para PDF:', equiposSeleccionados);

        // ✅ CONVERTIR IMÁGENES A BASE64 - VERSIÓN MEJORADA
        const lista_activos = await Promise.all(
            equiposSeleccionados.map(async (equipo, index) => {
                console.log(`🔍 Procesando equipo ${index + 1}:`, {
                    serie: equipo.serie,
                    foto_url: equipo.foto_url,
                    tieneImagen: equipo.foto_url && !equipo.foto_url.startsWith('blob:')
                });

                let imagenBase64 = null;
                
                // Solo procesar si tiene imagen válida y no es blob
                if (equipo.foto_url && !equipo.foto_url.startsWith('blob:')) {
                    try {
                        console.log(`🔄 Convirtiendo imagen para ${equipo.serie}...`);
                        imagenBase64 = await convertirImagenABase64(equipo.foto_url);
                        
                        if (imagenBase64) {
                            console.log(`✅ Imagen convertida para ${equipo.serie} (${imagenBase64.length} caracteres)`);
                        } else {
                            console.warn(`⚠️ No se pudo convertir imagen para ${equipo.serie}`);
                        }
                    } catch (error) {
                        console.error(`❌ Error convirtiendo imagen para ${equipo.serie}:`, error);
                    }
                } else {
                    console.log(`⏭️  Omitiendo imagen no accesible para ${equipo.serie}: ${equipo.foto_url}`);
                }

                // ✅ ESTRUCTURA MEJORADA - ENVIAR AMBAS VERSIONES
                const activo = {
                    placa: equipo.placa || equipo.placa_2014 || equipo.placa_homologa || `PLACA-${equipo.serie || (index + 1)}`,
                    descripcion: `${equipo.tipo_equipo || 'EQUIPO'} ${equipo.marca || ''} ${equipo.modelo || ''}`.trim() || `Equipo ${index + 1}`,
                    marca: equipo.marca || 'MARCA NO ESPECIFICADA',
                    modelo: equipo.modelo || 'MODELO NO ESPECIFICADO',
                    serie: equipo.serie || `SERIE-${equipo.id || (index + 1)}`,
                    estado: equipo.estado || 'BUENO',
                    foto_url: equipo.foto_url, // URL original por compatibilidad
                    foto_base64: imagenBase64  // ✅ IMAGEN EN BASE64
                };

                console.log(`📦 Activo ${index + 1} preparado:`, {
                    placa: activo.placa,
                    tiene_base64: !!activo.foto_base64,
                    base64_length: activo.foto_base64 ? activo.foto_base64.length : 0
                });

                return activo;
            })
        );

        // ✅ CORRECCIÓN CRÍTICA: CONTAR EQUIPOS CON IMÁGENES CORRECTAMENTE
        const equiposConImagen = lista_activos.filter(activo => 
            activo.foto_base64 ||  // Tiene base64
            (activo.foto_url &&    // O tiene URL válida (no blob)
             !activo.foto_url.startsWith('blob:') &&
             activo.foto_url !== 'null' && 
             activo.foto_url !== 'undefined' &&
             activo.foto_url !== '')
        ).length;

        console.log(`📊 RESUMEN FINAL: ${equiposConImagen} equipos con imagen de ${lista_activos.length} total`);

        // ✅ PREPARAR DATOS PARA BACKEND
        // ✅ PREPARAR DATOS PARA BACKEND
const datosActa = {
    datos_responsable: {
        "FUNCIONARIO RESPONSABLE": opciones.responsable || "     ",
        "CORREO ELECTRONICO": opciones.email || "      ",
        "CEDULA": opciones.cedula || "       ",
        "ÁREA": opciones.area || "     ",
        "CARGO": opciones.cargo || "      ",
        "JEFE DE ÁREA": "HERMES ARIZA",
        "EXTENSION": opciones.extension || "N/A", 
        "UBICACIÓN ACTIVO": opciones.ubicacion || "    "
    },
    datos_entrega: {
        "DEPENDENCIA QUE REALIZA LA ENTREGA": "SISTEMAS",
        "FUNCIONARIO QUE REALIZA LA ENTREGA": "BRAYAN MANRIQUE",
        "JEFE DEPENDENCIA": "WILLMAR ROLONG",
        "CARGO": "ANALISTA DE SISTEMAS"
    },
    lista_activos: lista_activos,
    // ✅ CORRECCIÓN: SIEMPRE usar nuestras observaciones calculadas
    observaciones: `Acta generada el ${new Date().toLocaleDateString()}. ` +
                  `Incluye ${lista_activos.length} equipos (${equiposConImagen} con imágenes).`,
    usar_base64: true,
    total_equipos: lista_activos.length,
    equipos_con_imagen: equiposConImagen
};

        console.log('📤 ENVIANDO AL BACKEND:', {
            total_activos: datosActa.lista_activos.length,
            con_imagen: datosActa.equipos_con_imagen,
            observaciones: datosActa.observaciones
        });

        return await downloadActaPdf(datosActa);
    } catch (error) {
        console.error('❌ Error en imprimirActaEquipos:', error);
        throw error;
    }
};



// ✅ FUNCIÓN MEJORADA: Convertir imagen a base64
const convertirImagenABase64 = (imageUrl) => {
    return new Promise((resolve, reject) => {
        // Si ya es base64, retornar directamente
        if (imageUrl.startsWith('data:image')) {
            console.log('✅ Imagen ya está en base64, usando directamente');
            resolve(imageUrl);
            return;
        }

        // Si es una URL blob, no podemos convertirla
        if (imageUrl.startsWith('blob:')) {
            console.warn('⚠️ No se puede convertir URL blob a base64');
            resolve(null);
            return;
        }

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        
        img.onload = function() {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Establecer dimensiones del canvas
                canvas.width = img.width;
                canvas.height = img.height;
                
                // Dibujar imagen en canvas
                ctx.drawImage(img, 0, 0);
                
                // Convertir a base64 con compresión
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7); // 70% calidad
                console.log(`✅ Imagen convertida: ${img.width}x${img.height} -> ${dataUrl.length} chars`);
                
                resolve(dataUrl);
            } catch (error) {
                console.error('❌ Error en canvas:', error);
                reject(error);
            }
        };
        
        img.onerror = function() {
            console.error('❌ Error cargando imagen:', imageUrl);
            reject(new Error('No se pudo cargar la imagen'));
        };
        
        // Establecer src después de los event listeners
        img.src = imageUrl;
        
        // Timeout por seguridad
        setTimeout(() => {
            if (!img.complete) {
                console.warn('⏰ Timeout cargando imagen');
                reject(new Error('Timeout cargando imagen'));
            }
        }, 10000);
    });
};



// ✅ FUNCIÓN FALTANTE
const downloadActaPdf = async (datosActa) => {
    try {
        console.log('📤 Enviando datos al backend para generar PDF...');
        console.log('🔍 Datos enviados:', JSON.stringify(datosActa, null, 2));
        
        const response = await axios.post(API_URL + '/imprimir-acta', datosActa, {
            responseType: 'blob',
            timeout: 60000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Respuesta recibida del backend:', {
            status: response.status,
            type: response.headers['content-type'],
            size: response.data.size
        });

        // ✅ Crear y descargar el PDF
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `acta_asignacion_${new Date().getTime()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        return { success: true, message: 'PDF generado exitosamente' };
        
    } catch (error) {
        console.error('❌ Error en downloadActaPdf:', error);
        
        // ✅ MEJOR MANEJO DE ERRORES - OBTENER DETALLES DEL ERROR 500
        if (error.response && error.response.data instanceof Blob) {
            try {
                const errorText = await error.response.data.text();
                console.error('🔍 Contenido del error (Blob):', errorText);
                
                // Intentar parsear como JSON
                try {
                    const errorData = JSON.parse(errorText);
                    console.error('📄 Error parseado (JSON):', errorData);
                    throw new Error(errorData.error || errorData.message || 'Error del servidor al generar PDF');
                } catch (parseError) {
                    // Si no es JSON, mostrar el texto plano
                    console.error('📄 Error en texto plano:', errorText);
                    throw new Error(`Error del servidor: ${errorText.substring(0, 200)}...`);
                }
            } catch (blobError) {
                console.error('❌ Error leyendo blob de error:', blobError);
                throw new Error('Error al generar PDF - No se pudo leer el mensaje de error');
            }
        } else if (error.response) {
            // Error con respuesta del servidor
            console.error('🚨 Error del servidor:', {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data
            });
            throw new Error(`Error del servidor (${error.response.status}): ${error.response.statusText}`);
        } else if (error.request) {
            // Error de red
            console.error('🌐 Error de red:', error.request);
            throw new Error('Error de conexión con el servidor');
        } else {
            // Otros errores
            console.error('⚡ Error inesperado:', error.message);
            throw new Error('Error inesperado: ' + error.message);
        }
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