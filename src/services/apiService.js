import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

// simple getter: ajusta según donde guardes el token (localStorage / session / cookies)
const getAuthToken = () => {
    try {
        return localStorage.getItem('access_token') || null;
    } catch (e) {
        return null;
    }
};

// Request interceptor: agrega Authorization si existe token
axios.interceptors.request.use(config => {
    const token = getAuthToken();
    if (token) {
        config.headers = config.headers || {};
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
    return config;
}, error => Promise.reject(error));

// Response interceptor
axios.interceptors.response.use(
    response => response,
    error => {
        return Promise.reject(error);
    }
);

// ----------------------------------------------------------------------
// --- A. AUTENTICACIÓN Y RECUPERACIÓN ---------------------------------
// ----------------------------------------------------------------------

export const login = async (username, password) => {
    try {
        console.log('🔐 Iniciando sesión para usuario:', username);
        
        const response = await axios.post(API_URL + '/auth/login', { username, password });
        
        if (response.data.access_token) {
            const userData = {
                token: response.data.access_token,
                user: {
                    username: response.data.user?.username || username,
                    email: response.data.user?.email || '',
                    rol: response.data.user?.rol || 'Analista de Sistemas',
                    nombre_completo: response.data.user?.nombre_completo || username,
                    departamento: response.data.user?.departamento || 'Sistemas',
                    fecha_ingreso: response.data.user?.fecha_ingreso || new Date().toISOString(),
                    ...response.data.user
                }
            };
            
            sessionStorage.setItem('user', JSON.stringify(userData));
            
            console.log('✅ Login exitoso - Datos guardados:', {
                usuario: userData.user.username,
                rol: userData.user.rol,
                token: userData.token ? 'PRESENTE' : 'AUSENTE'
            });
        } else {
            console.warn('⚠️ Login exitoso pero sin token en respuesta');
        }
        
        return response.data;
        
    } catch (error) {
        console.error('❌ Error en login:', {
            usuario: username,
            status: error.response?.status,
            mensaje: error.response?.data?.message || error.message
        });
        
        if (error.response?.status === 401) {
            throw new Error('Credenciales incorrectas. Verifica tu usuario y contraseña.');
        } else if (error.response?.status === 404) {
            throw new Error('Usuario no encontrado.');
        } else if (error.response?.status === 500) {
            throw new Error('Error del servidor. Intenta nuevamente.');
        } else if (!error.response) {
            throw new Error('Error de conexión. Verifica tu internet.');
        } else {
            throw new Error(error.response?.data?.message || 'Error al iniciar sesión');
        }
    }
};

export const recuperarContrasena = async (email) => {
    try {
        console.log('🔑 Solicitando recuperación para:', email);
        const response = await axios.post(API_URL + '/auth/recuperar-contrasena', { email });
        console.log('✅ Solicitud de recuperación enviada');
        return response.data;
    } catch (error) {
        console.error('❌ Error en recuperarContrasena:', error);
        throw new Error(error.response?.data?.message || 'Error al solicitar recuperación de contraseña');
    }
};

export const verificarCodigo = async (email, code) => {
    try {
        console.log('🔢 Verificando código para:', email);
        const response = await axios.post(API_URL + '/auth/verificar-codigo', { email, code });
        console.log('✅ Código verificado correctamente');
        return response.data;
    } catch (error) {
        console.error('❌ Error en verificarCodigo:', error);
        throw new Error(error.response?.data?.message || 'Código inválido o expirado');
    }
};

export const restablecerContrasena = async (email, new_password) => {
    try {
        console.log('🔄 Restableciendo contraseña para:', email);
        const response = await axios.post(API_URL + '/auth/restablecer-contrasena', { 
            email, 
            new_password 
        });
        console.log('✅ Contraseña restablecida correctamente');
        return response.data;
    } catch (error) {
        console.error('❌ Error en restablecerContrasena:', error);
        throw new Error(error.response?.data?.message || 'Error al restablecer contraseña');
    }
};

export const obtenerUsuarioPorEmail = async (email) => {
    try {
        console.log('👤 Buscando usuario por email:', email);
        const response = await axios.get(API_URL + `/auth/usuario-por-email?email=${email}`);
        console.log('✅ Usuario encontrado:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Error en obtenerUsuarioPorEmail:', error);
        throw new Error(error.response?.data?.message || 'Usuario no encontrado');
    }
};

export const obtenerUsuarioActual = async () => {
    try {
        const userData = sessionStorage.getItem('user');
        if (!userData) {
            throw new Error('No hay usuario autenticado');
        }
        
        const user = JSON.parse(userData);
        return user.user;
    } catch (error) {
        console.error('❌ Error obteniendo usuario actual:', error);
        throw error;
    }
};

export const verificarToken = async () => {
    try {
        const token = getAuthToken();
        if (!token) {
            return { valido: false, mensaje: 'No hay token' };
        }
        
        const response = await axios.get(API_URL + '/auth/verificar-token', {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        return { valido: true, usuario: response.data.usuario };
    } catch (error) {
        console.error('❌ Token inválido:', error);
        return { valido: false, mensaje: 'Token inválido o expirado' };
    }
};

export const logout = () => {
    console.log('🚪 Cerrando sesión...');
    sessionStorage.removeItem('user');
    console.log('✅ Sesión cerrada - datos removidos de sessionStorage');
};

// ----------------------------------------------------------------------
// --- B. GESTIÓN DE EQUIPOS -------------------------------------------
// ----------------------------------------------------------------------

export const obtenerTodosLosEquipos = async () => {
    try {
        console.log('🔍 Obteniendo todos los equipos...');
        const response = await axios.get(API_URL + '/equipos');
        
        console.log('📦 Respuesta completa del backend:', response.data);
        
        let equipos = [];
        
        if (response.data && Array.isArray(response.data.equipos)) {
            equipos = response.data.equipos;
            console.log(`✅ Equipos obtenidos de estructura 'equipos': ${equipos.length}`);
        } else if (Array.isArray(response.data)) {
            equipos = response.data;
            console.log(`✅ Equipos obtenidos de array directo: ${equipos.length}`);
        } else if (response.data && typeof response.data === 'object') {
            const posiblesArrays = Object.values(response.data).filter(item => Array.isArray(item));
            if (posiblesArrays.length > 0) {
                equipos = posiblesArrays[0];
                console.log(`✅ Equipos extraídos de objeto: ${equipos.length}`);
            }
        }
        
        const equiposNormalizados = equipos.map((equipo, index) => {
            if (typeof equipo !== 'object' || equipo === null) {
                console.warn(`⚠️ Equipo ${index} no es objeto:`, equipo);
                return { 
                    serie: `equipo-${index}`, 
                    tipo_equipo: 'DESCONOCIDO',
                    marca: 'NO ESPECIFICADA',
                    modelo: 'NO ESPECIFICADO',
                    ubicacion: 'NO ESPECIFICADA',
                    id: index
                };
            }
            
            return {
                id: equipo.id || equipo.serie || index,
                serie: equipo.serie || `SERIE-${index}`,
                tipo_equipo: equipo.tipo_equipo || equipo.Tipo_Equipo || 'EQUIPO',
                marca: equipo.marca || equipo.Marca || 'MARCA NO ESPECIFICADA',
                modelo: equipo.modelo || equipo.Modelo || 'MODELO NO ESPECIFICADO',
                ubicacion: equipo.ubicacion || equipo.Ubicacion || 'UBICACIÓN NO ESPECIFICADA',
                responsable: equipo.responsable || equipo.Responsable || 'NO ASIGNADO',
                estado: equipo.estado || equipo.Estado || 'ACTIVO',
                foto_url: equipo.foto_url || equipo.foto || null,
                ...equipo
            };
        });
        
        console.log(`✅ ${equiposNormalizados.length} equipos normalizados listos para usar`);
        
        if (equiposNormalizados.length > 0) {
            console.log('🔍 Primer equipo normalizado:', equiposNormalizados[0]);
        }
        
        return equiposNormalizados;
        
    } catch (error) {
        console.error('❌ Error obteniendo todos los equipos:', error);
        
        console.log('🔄 Usando datos de ejemplo para desarrollo...');
        return [
            {
                id: 1,
                serie: 'EXAMPLE-001',
                tipo_equipo: 'PC',
                marca: 'DELL',
                modelo: 'OptiPlex 7070',
                ubicacion: 'Oficina Sistemas',
                responsable: 'Usuario Demo',
                estado: 'ACTIVO',
                foto_url: null
            },
            {
                id: 2, 
                serie: 'EXAMPLE-002',
                tipo_equipo: 'MONITOR',
                marca: 'HP',
                modelo: '24f',
                ubicacion: 'Oficina Administrativa',
                responsable: 'Usuario Demo',
                estado: 'ACTIVO',
                foto_url: null
            }
        ];
    }
};

export const obtenerEquipoPorSerie = async (serie) => {
    try {
        console.log(`🔍 Buscando equipo con serie: ${serie}`);
        const response = await axios.get(`${API_URL}/equipos/${encodeURIComponent(serie)}`);
        console.log('✅ Equipo encontrado:', response.data);
        return response.data;
    } catch (error) {
        console.error(`❌ Error obteniendo equipo con serie ${serie}:`, error);
        throw error;
    }
};

export const buscarPorResponsable = async (responsable) => {
    try {
        const response = await axios.get(API_URL + `/equipos/responsable?responsable=${responsable}`);
        const data = response.data;
        return Array.isArray(data) ? data : (data.equipos || []);
    } catch (error) {
        console.error('❌ Error buscando por responsable:', error);
        throw error;
    }
};

export const obtenerEquiposPorTipo = async (tipo_equipo) => {
    try {
        const todosEquipos = await obtenerTodosLosEquipos();
        const equiposFiltrados = todosEquipos.filter(equipo => equipo.tipo_equipo === tipo_equipo);
        console.log(`✅ Equipos de tipo ${tipo_equipo}:`, equiposFiltrados.length);
        return equiposFiltrados;
    } catch (error) {
        console.error(`❌ Error obteniendo equipos por tipo ${tipo_equipo}:`, error);
        return [];
    }
};

export const registrarEquipoRapido = async (data) => {
    try {
        const response = await axios.post(API_URL + '/registrar-rapido', data);
        return response.data;
    } catch (error) {
        console.error('❌ Error registrando equipo rápido:', error);
        throw error;
    }
};

export const registrarEquipoCompleto = async (data) => {
    try {
        const response = await axios.post(API_URL + '/registrar-completo', data);
        return response.data;
    } catch (error) {
        console.error('❌ Error registrando equipo completo:', error);
        throw error;
    }
};

export const actualizarEquipo = async (serie, datosActualizados) => {
    try {
        const response = await axios.put(API_URL + `/equipos/${serie}`, datosActualizados);
        return response.data;
    } catch (error) {
        console.error(`❌ Error actualizando equipo ${serie}:`, error);
        throw error;
    }
};

export const registrarBaja = async (serie, data) => {
    try {
        const response = await axios.delete(API_URL + `/equipos/${serie}`, { data });
        return response.data;
    } catch (error) {
        console.error(`❌ Error registrando baja para equipo ${serie}:`, error);
        throw error;
    }
};

export const subirImagen = async (file) => {
    console.log('📤 Subiendo imagen:', {
        nombre: file.name,
        tipo: file.type,
        tamaño: file.size,
        token: getAuthToken() ? 'PRESENTE' : 'AUSENTE'
    });
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error('No hay token JWT disponible. Por favor, inicia sesión nuevamente.');
        }
        
        const response = await axios.post(API_URL + '/upload-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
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
            sessionStorage.removeItem('user');
            window.location.href = '/login';
            throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
        } else if (error.response?.status === 500) {
            throw new Error(`Error del servidor: ${error.response.data.error || 'No se pudo procesar la imagen'}`);
        } else {
            throw new Error(`Error subiendo imagen: ${error.message}`);
        }
    }
};

export const subirMultiplesImagenes = async (archivos) => {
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
// --- C. IMPRESIÓN PDF ------------------------------------------------
// ----------------------------------------------------------------------

const convertirImagenABase64 = (imageUrl) => {
    return new Promise((resolve, reject) => {
        if (imageUrl.startsWith('data:image')) {
            console.log('✅ Imagen ya está en base64, usando directamente');
            resolve(imageUrl);
            return;
        }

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
                
                canvas.width = img.width;
                canvas.height = img.height;
                
                ctx.drawImage(img, 0, 0);
                
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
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
        
        img.src = imageUrl;
        
        setTimeout(() => {
            if (!img.complete) {
                console.warn('⏰ Timeout cargando imagen');
                reject(new Error('Timeout cargando imagen'));
            }
        }, 10000);
    });
};

export const downloadActaPdf = async (datosActa) => {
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
        
        if (error.response && error.response.data instanceof Blob) {
            try {
                const errorText = await error.response.data.text();
                console.error('🔍 Contenido del error (Blob):', errorText);
                
                try {
                    const errorData = JSON.parse(errorText);
                    console.error('📄 Error parseado (JSON):', errorData);
                    throw new Error(errorData.error || errorData.message || 'Error del servidor al generar PDF');
                } catch (parseError) {
                    console.error('📄 Error en texto plano:', errorText);
                    throw new Error(`Error del servidor: ${errorText.substring(0, 200)}...`);
                }
            } catch (blobError) {
                console.error('❌ Error leyendo blob de error:', blobError);
                throw new Error('Error al generar PDF - No se pudo leer el mensaje de error');
            }
        } else if (error.response) {
            console.error('🚨 Error del servidor:', {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data
            });
            throw new Error(`Error del servidor (${error.response.status}): ${error.response.statusText}`);
        } else if (error.request) {
            console.error('🌐 Error de red:', error.request);
            throw new Error('Error de conexión con el servidor');
        } else {
            console.error('⚡ Error inesperado:', error.message);
            throw new Error('Error inesperado: ' + error.message);
        }
    }
};

export const imprimirActaEquipos = async (equiposSeleccionados, opciones = {}) => {
    try {
        console.log('🖨️ === INICIANDO GENERACIÓN DE PDF ===');
        console.log('📋 Equipos recibidos para PDF:', equiposSeleccionados);

        const lista_activos = await Promise.all(
            equiposSeleccionados.map(async (equipo, index) => {
                console.log(`🔍 Procesando equipo ${index + 1}:`, {
                    serie: equipo.serie,
                    foto_url: equipo.foto_url,
                    tieneImagen: equipo.foto_url && !equipo.foto_url.startsWith('blob:')
                });

                let imagenBase64 = null;
                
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

                const activo = {
                    placa: equipo.placa || equipo.placa_2014 || equipo.placa_homologa || `PLACA-${equipo.serie || (index + 1)}`,
                    descripcion: `${equipo.tipo_equipo || 'EQUIPO'} ${equipo.marca || ''} ${equipo.modelo || ''}`.trim() || `Equipo ${index + 1}`,
                    marca: equipo.marca || 'MARCA NO ESPECIFICADA',
                    modelo: equipo.modelo || 'MODELO NO ESPECIFICADO',
                    serie: equipo.serie || `SERIE-${equipo.id || (index + 1)}`,
                    estado: equipo.estado || 'BUENO',
                    foto_url: equipo.foto_url,
                    foto_base64: imagenBase64
                };

                console.log(`📦 Activo ${index + 1} preparado:`, {
                    placa: activo.placa,
                    tiene_base64: !!activo.foto_base64,
                    base64_length: activo.foto_base64 ? activo.foto_base64.length : 0
                });

                return activo;
            })
        );

        const equiposConImagen = lista_activos.filter(activo => 
            activo.foto_base64 ||  
            (activo.foto_url &&   
             !activo.foto_url.startsWith('blob:') &&
             activo.foto_url !== 'null' && 
             activo.foto_url !== 'undefined' &&
             activo.foto_url !== '')
        ).length;

        console.log(`📊 RESUMEN FINAL: ${equiposConImagen} equipos con imagen de ${lista_activos.length} total`);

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

// ----------------------------------------------------------------------
// --- D. EQUIPOS PENDIENTES --------------------------------------------
// ----------------------------------------------------------------------

export const obtenerEstadisticasPendientes = async () => {
    try {
        console.log('🔍 Obteniendo estadísticas de equipos pendientes...');
        const response = await axios.get(API_URL + '/equipos-pendientes/estadisticas');
        console.log('✅ Estadísticas obtenidas exitosamente');
        return response.data;
    } catch (error) {
        console.error('❌ Error detallado en obtenerEstadisticasPendientes:', error);
        return {
            total: 0,
            informacionIncompleta: 0,
            responsablesPendientes: 0,
            ubicacionesPendientes: 0
        };
    }
};

export const obtenerEquiposPendientes = async () => {
    try {
        console.log('🔍 Obteniendo equipos pendientes...');
        const response = await axios.get(API_URL + '/equipos-pendientes');
        console.log('📦 Respuesta completa de pendientes:', response.data);
        
        let equipos = [];
        
        if (Array.isArray(response.data)) {
            equipos = response.data;
            console.log(`✅ Equipos pendientes de array directo: ${equipos.length}`);
        } else if (response.data && Array.isArray(response.data.equipos)) {
            equipos = response.data.equipos;
            console.log(`✅ Equipos pendientes de estructura 'equipos': ${equipos.length}`);
        } else if (response.data && typeof response.data === 'object') {
            const posiblesArrays = Object.values(response.data).filter(item => Array.isArray(item));
            if (posiblesArrays.length > 0) {
                equipos = posiblesArrays[0];
                console.log(`✅ Equipos pendientes extraídos de objeto: ${equipos.length}`);
            }
        }
        
        console.log(`✅ ${equipos.length} equipos pendientes listos`);
        return equipos;
        
    } catch (error) {
        console.error('❌ Error obteniendo equipos pendientes:', error);
        
        console.log('🔄 Usando datos de ejemplo para equipos pendientes...');
        return [
            {
                serie: 'PEND-001',
                tipo_equipo: 'PC',
                placa: 'PLACA-001',
                responsable: 'PENDIENTE',
                ubicacion: 'POR ASIGNAR',
                observaciones: 'Equipo necesita configuración inicial',
                tipo_pendiente: 'Pendiente por INSTALAR'
            }
        ];
    }
};

export const obtenerEquiposPendientesFiltrados = async (filtros = {}) => {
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

export const actualizarEquipoPendiente = async (serie, datosActualizados) => {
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

export const marcarEquipoCompletado = async (serie) => {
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

export const verificarConexionServidor = async () => {
    try {
        const response = await axios.get(API_URL + '/health', { timeout: 5000 });
        return response.status === 200;
    } catch (error) {
        console.error('❌ Servidor no disponible:', error);
        return false;
    }
};

export const obtenerTiposEquipos = async () => {
    try {
        const equipos = await obtenerTodosLosEquipos();
        const tiposUnicos = [...new Set(equipos.map(equipo => equipo.tipo_equipo))].filter(Boolean);
        return tiposUnicos;
    } catch (error) {
        console.error('❌ Error obteniendo tipos de equipos:', error);
        return ['PC', 'MONITOR', 'IMPRESORA', 'RADIO', 'UPS', 'TABLET', 'TELEFONO'];
    }
};

export const obtenerUbicaciones = async () => {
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

export const obtenerResponsables = async () => {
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

export const healthCheck = async () => {
    try {
        const response = await axios.get(API_URL + '/health', { timeout: 5000 });
        return { status: 'ok', data: response.data };
    } catch (error) {
        return { status: 'error', message: error.message };
    }
};

// ----------------------------------------------------------------------
// --- F. DIAGNÓSTICO Y DEBUG ------------------------------------------
// ----------------------------------------------------------------------

export const diagnosticarConexion = async () => {
    try {
        console.log('🔍 INICIANDO DIAGNÓSTICO DE CONEXIÓN...');
        
        console.log('📡 Probando servidor en puerto 5000...');
        const healthResponse = await axios.get('http://localhost:5000/health', { 
            timeout: 5000 
        });
        console.log('✅ Servidor responde:', healthResponse.data);
        
        console.log('🔗 Probando ruta /api/test...');
        const testResponse = await axios.get('http://localhost:5000/api/test', {
            timeout: 5000
        });
        console.log('✅ Ruta /api/test funciona:', testResponse.data);
        
        console.log('💻 Probando ruta /api/equipos...');
        const equiposResponse = await axios.get('http://localhost:5000/api/equipos', {
            timeout: 5000
        });
        console.log('✅ Ruta /api/equipos funciona:', equiposResponse.data.equipos?.length || 0, 'equipos');
        
        return { 
            success: true, 
            message: '✅ Todas las conexiones funcionan correctamente' 
        };
        
    } catch (error) {
        console.error('❌ ERROR EN DIAGNÓSTICO:');
        
        if (error.code === 'NETWORK_ERROR' || !error.response) {
            console.error('   🔴 Servidor no disponible en puerto 5000');
            console.error('   💡 Verifica que tu backend esté ejecutándose');
        } else if (error.response.status === 404) {
            console.error('   🔴 Ruta no encontrada (404)');
            console.error('   💡 Verifica las rutas en tu backend');
        } else if (error.response.status === 500) {
            console.error('   🔴 Error interno del servidor (500)');
            console.error('   📋 Detalles:', error.response.data);
        } else {
            console.error('   🔴 Error desconocido:', error.message);
        }
        
        return { 
            success: false, 
            error: error.message,
            details: error.response?.data 
        };
    }
};

// ----------------------------------------------------------------------
// --- G. Exportación Única ---------------------------------------------
// ----------------------------------------------------------------------

const apiService = {
    // Autenticación
    login,
    recuperarContrasena,
    verificarCodigo,
    restablecerContrasena,
    obtenerUsuarioPorEmail,
    obtenerUsuarioActual,
    verificarToken,
    logout,
    
    // Equipos - GENERAL
    obtenerTodosLosEquipos,
    obtenerEquipoPorSerie,
    obtenerEquiposPorTipo,
    listarEquipos: obtenerTodosLosEquipos,
    buscarPorResponsable,
    registrarEquipoRapido,
    registrarEquipoCompleto,
    actualizarEquipo,
    registrarBaja,
    subirImagen,
    subirMultiplesImagenes,
    
    // Equipos Pendientes
    obtenerEstadisticasPendientes,
    obtenerEquiposPendientes,
    obtenerEquiposPendientesFiltrados,
    actualizarEquipoPendiente,
    marcarEquipoCompletado,

    // Impresión
    downloadActaPdf,
    imprimirActaEquipos,

    // Utilidades
    getAuthToken,
    verificarConexionServidor,
    obtenerTiposEquipos,
    obtenerUbicaciones,
    obtenerResponsables,
    healthCheck,
    diagnosticarConexion
};

export default apiService;