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

const login = async (username, password) => {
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

// En apiService.js, en la función normalizarCamposEquipo, agrega esto al mapeo:
const normalizarCamposEquipo = (equipo) => {
  if (!equipo || typeof equipo !== 'object') return equipo || {};
  
  const normalizado = {};
  
  // 1. Copiar TODOS los campos
  Object.keys(equipo).forEach(key => {
    const valor = equipo[key];
    if (valor === undefined || valor === null) {
      normalizado[key] = '';
    } else if (valor === 'null' || valor === 'undefined') {
      normalizado[key] = '';
    } else {
      normalizado[key] = valor;
    }
  });
  
  // 2. Mapeo de nombres - ¡AGREGA IP AQUÍ!
  const mapeoCampos = {
    // Backend → Frontend
    'Ubicacion': 'ubicacion',
    'ubicacion': 'ubicacion_general',
    'Responsable': 'responsable',
    'Tipo_Equipo': 'tipo_equipo',
    'Marca': 'marca',
    'Modelo': 'modelo',
    'Serie': 'serie',
    'Estado': 'estado',
    'Observaciones': 'observaciones',
    'Novedad': 'novedad',
    'IP': 'ip',  // ← ¡AGREGADO!
    'Placa': 'placa',
    'area_dependiente': 'area_dependiente',
    'Area_Dependiente': 'area_dependiente',
    'usuario_red': 'usuario_red',
    'Usuario_Red': 'usuario_red',
    'office': 'office',
    'Office': 'office',
    'Nombre_Equipo': 'nombre_equipo',  // ← ¡AGREGADO!
    'ubicacion_general': 'ubicacion_general',  // ← ¡AGREGADO!
    'Ubicacion_General': 'ubicacion_general'  // ← ¡AGREGADO!
  };
  
  // Aplicar mapeo
  Object.keys(mapeoCampos).forEach(backendKey => {
    if (equipo[backendKey] !== undefined) {
      const valor = equipo[backendKey];
      const campoFrontend = mapeoCampos[backendKey];
      
      if (valor !== undefined && valor !== null && 
          valor !== 'undefined' && valor !== 'null') {
        normalizado[campoFrontend] = valor;
      }
    }
  });
  
  // 3. Para PC específicamente, asegurar campos incluyendo IP
  const tipo = (equipo.tipo_equipo || '').toUpperCase();
  if (tipo === 'PC' || tipo === 'CPU') {
    const camposPC = [
      'nombre_equipo', 'ip', 'ubicacion_especifica', 'ubicacion_anterior',
      'usuario_red3', 'correo', 'nombre_quien_entrega', 'dominio',
      'sistema_operativo', 'licencia_windows', 'software_zeus', 'antivirus',
      'version2', 'verificacion_antiv', 'activado', 'version', 'ram',
      'disco_duro', 'tipo_disco', 'procesador', 'backup_claro',
      'limpieza_temporales', 'actualizacion_general', 'actualizacion_antivirus',
      'fecha_inicio_garantia', 'tiempo_garantia', 'fin_garantia',
      'formato_entrega', 'formato_traslado', 'novedad', 'observaciones',
      'activo', 'foto_url'
    ];
    
    camposPC.forEach(campo => {
      if (normalizado[campo] === undefined) {
        normalizado[campo] = '';
      }
    });
  }
  
  return normalizado;
};


// --------------------------------------------------------------------------------------------


export const obtenerTodosLosEquipos = async (forzarRecarga = false) => {
    try {
        console.log('🔍 Obteniendo todos los equipos...' + (forzarRecarga ? ' (forzado)' : ''));
        
        // ✅ AGREGAR timestamp para evitar caché del navegador
        const timestamp = forzarRecarga ? `?t=${Date.now()}` : '';
        const response = await axios.get(API_URL + '/equipos' + timestamp);
        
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
        
        // ✅ CRÍTICO: VERIFICAR QUE LOS EQUIPOS TENGAN SERIE VÁLIDA
        const equiposValidos = equipos.filter(equipo => {
            const tieneSerieValida = equipo.serie && 
                equipo.serie !== 'null' && 
                equipo.serie !== 'undefined' && 
                equipo.serie.trim() !== '';
            
            const noEsEliminado = equipo.estado !== 'ELIMINADO' && 
                equipo.estado !== 'BAJA_PERMANENTE';
            
            return tieneSerieValida && noEsEliminado;
        });
        
        console.log(`✅ ${equiposValidos.length} equipos válidos de ${equipos.length} totales`);
        
        // ✅ NORMALIZAR campos de cada equipo
        const equiposNormalizados = equiposValidos.map((equipo, index) => {
            let equipoNormalizado = normalizarCamposEquipo(equipo);
            
            // Si aún no tiene campos básicos después de normalizar
            equipoNormalizado = {
                id: equipoNormalizado.id || equipoNormalizado.serie || `temp-${index}`,
                serie: equipoNormalizado.serie || '',
                tipo_equipo: equipoNormalizado.tipo_equipo || equipoNormalizado.Tipo_Equipo || 'EQUIPO',
                marca: equipoNormalizado.marca || equipoNormalizado.Marca || '',
                modelo: equipoNormalizado.modelo || equipoNormalizado.Modelo || '',
                ubicacion: equipoNormalizado.ubicacion || equipoNormalizado.Ubicacion || '',
                ubicacion_general: equipoNormalizado.ubicacion_general || equipoNormalizado.ubicacion || '',
                responsable: equipoNormalizado.responsable || equipoNormalizado.Responsable || '',
                estado: equipoNormalizado.estado || equipoNormalizado.Estado || 'ACTIVO',
                foto_url: equipoNormalizado.foto_url || equipoNormalizado.foto || null,
                // Marcar como proveniente de la BD
                fuente: 'bd',
                ...equipoNormalizado
            };
            
            return equipoNormalizado;
        });
        
        console.log(`✅ ${equiposNormalizados.length} equipos normalizados listos para usar`);
        
        // ✅ IMPORTANTE: LIMPIAR localStorage si la API responde correctamente
        if (equiposNormalizados.length > 0) {
            console.log('🧹 Limpiando equipos pendientes obsoletos...');
            
            // Obtener equipos pendientes actuales
            const equiposPendientes = JSON.parse(localStorage.getItem('equipos_pendientes_completar') || '[]');
            
            // Filtrar solo los que NO existen en la BD
            const pendientesFiltrados = equiposPendientes.filter(pendiente => {
                const existeEnBD = equiposNormalizados.some(bdEquipo => 
                    bdEquipo.serie === pendiente.serie
                );
                return !existeEnBD && pendiente.estado !== 'ELIMINADO';
            });
            
            // Guardar solo los pendientes válidos
            localStorage.setItem('equipos_pendientes_completar', JSON.stringify(pendientesFiltrados));
            console.log(`🧹 Mantenidos ${pendientesFiltrados.length} equipos pendientes válidos`);
        }
        
        return equiposNormalizados;
        
    } catch (error) {
        console.error('❌ Error obteniendo todos los equipos:', error);
        
        // ✅ MODIFICADO: NO usar datos de ejemplo, solo localStorage
        console.log('⚠️ API no disponible, usando solo equipos pendientes...');
        
        const equiposPendientes = JSON.parse(localStorage.getItem('equipos_pendientes_completar') || '[]');
        const equiposValidos = equiposPendientes.filter(equipo => 
            equipo.estado !== 'ELIMINADO' && 
            equipo.estado !== 'BAJA_PERMANENTE'
        );
        
        console.log(`📦 ${equiposValidos.length} equipos pendientes válidos`);
        
        return equiposValidos.map(equipo => ({
            ...equipo,
            fuente: 'localStorage'
        }));
    }
};

// --------------------------------------------------------------------------------------------
// En apiService.js, agrega esta función de diagnóstico:
export const diagnosticarEndpointsEquipos = async () => {
    try {
        console.log('🔍 DIAGNÓSTICO DE ENDPOINTS DISPONIBLES...');
        
        const endpoints = [
            '/equipos',
            '/equipos-pendientes',
            '/equipos-baja',  // Este probablemente no existe
            '/auth/login',
            '/health'
        ];
        
        const resultados = [];
        
        for (const endpoint of endpoints) {
            try {
                const response = await axios.get(API_URL + endpoint, { timeout: 3000 });
                resultados.push({
                    endpoint,
                    status: response.status,
                    exists: true,
                    data: response.data?.equipos?.length || response.data?.length || 'OK'
                });
            } catch (error) {
                resultados.push({
                    endpoint,
                    status: error.response?.status || 'NO RESPONSE',
                    exists: false,
                    error: error.message
                });
            }
        }
        
        console.table(resultados);
        return resultados;
        
    } catch (error) {
        console.error('Error en diagnóstico:', error);
        return [];
    }
};

// ------------------------------------------------------------------------------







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

//-----------------------------------------------------------------------------------------------------



// ----------------------------------------------------------------------

// ✅ CORREGIDO: Dar de baja (para TODOS los usuarios)
export const darDeBajaEquipo = async (serie, data) => {
    try {
        console.log(`📉 Dando de baja equipo ${serie}:`, data);
        
        // Validar datos requeridos
        if (!data.fecha_baja) {
            throw new Error('Se requiere fecha de baja');
        }
        
        // Datos completos para enviar
        const datosCompletos = {
            fecha_baja: data.fecha_baja,
            equipo_reemplazo: data.equipo_reemplazo || "",
            motivo_baja: data.motivo_baja || "Baja registrada"
        };
        
        const response = await axios.post(
            `${API_URL}/equipos/${serie}/baja`, 
            datosCompletos,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✅ Equipo dado de baja:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error dando de baja equipo ${serie}:`, error);
        
        let mensajeError = 'Error al dar de baja: ';
        if (error.response?.data?.error) {
            mensajeError += error.response.data.error;
        } else if (error.message) {
            mensajeError += error.message;
        }
        
        throw new Error(mensajeError);
    }
};



// ✅ CORREGIDO: Eliminar permanentemente (solo Desarrollador)
export const eliminarEquipoPermanentemente = async (serie) => {
    try {
        console.log(`🗑️ Eliminando PERMANENTEMENTE equipo ${serie}`);
        
        // ✅ Verificar que sea desarrolladora (frontend)
        const userData = sessionStorage.getItem('user');
        if (userData) {
            const user = JSON.parse(userData);
            if (user.user?.rol !== 'Desarrolladora') {
                throw new Error('Solo la Desarrolladora puede eliminar equipos permanentemente');
            }
        }
        
        const response = await axios.delete(
            `${API_URL}/equipos/${serie}/eliminar`,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✅ Equipo eliminado permanentemente:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error eliminando equipo ${serie} permanentemente:`, error);
        
        let mensajeError = 'Error al eliminar: ';
        if (error.response?.data?.error) {
            mensajeError += error.response.data.error;
        } else if (error.message) {
            mensajeError += error.message;
        }
        
        throw new Error(mensajeError);
    }
};

// ⚠️ MANTÉN la función original registrarbaja por compatibilidad (o elimínala si no se usa)
export const registrarBaja = darDeBajaEquipo; // Para compatibilidad con código existente


// ----------------------------------------------------------------------

// ✅ FUNCIONES PARA EQUIPOS DE BAJA

export const restaurarEquipoDeBaja = async (serie) => {
    try {
        console.log(`🔄 Restaurando equipo de baja: ${serie}`);
        
        const response = await axios.post(
            `${API_URL}/equipos-baja/restaurar`,
            { serie },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✅ Equipo restaurado:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error restaurando equipo ${serie}:`, error);
        
        let mensajeError = 'Error al restaurar equipo: ';
        if (error.response?.data?.error) {
            mensajeError += error.response.data.error;
        } else if (error.message) {
            mensajeError += error.message;
        }
        
        throw new Error(mensajeError);
    }
};

export const asignarReemplazoEquipoBaja = async (serieBaja, serieReemplazo) => {
    try {
        console.log(`🔄 Asignando reemplazo: ${serieReemplazo} a ${serieBaja}`);
        
        const response = await axios.post(
            `${API_URL}/equipos-baja/asignar-reemplazo`,
            { 
                serie_baja: serieBaja,
                serie_reemplazo: serieReemplazo
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✅ Reemplazo asignado:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error asignando reemplazo:`, error);
        
        let mensajeError = 'Error al asignar reemplazo: ';
        if (error.response?.data?.error) {
            mensajeError += error.response.data.error;
        } else if (error.message) {
            mensajeError += error.message;
        }
        
        throw new Error(mensajeError);
    }
};




// En apiService.js, modifica actualizarEquipoBaja:
export const actualizarEquipoBaja = async (serie, datos) => {
    try {
        console.log(`📝 Actualizando equipo de baja ${serie}:`, datos);
        
        // Preparar datos según lo que el backend acepta
        const datosParaEnviar = {
            serie: serie,
            observaciones: `[${datos.estado_baja}] ${datos.motivo_baja || ''}`.trim()
        };
        
        const response = await axios.put(
            `${API_URL}/equipos-baja/actualizar`,
            datosParaEnviar,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✅ Equipo de baja actualizado:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error actualizando equipo de baja:`, error);
        throw error;
    }
};

// ----------------------------------------------------------------------

const subirImagen = async (file) => {
    console.log('📤 Subiendo imagen:', {
        nombre: file.name,
        tipo: file.type,
        tamaño: file.size
    });
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        // ✅ VERSIÓN SIMPLIFICADA - SIN JWT
        const response = await axios.post(API_URL + '/upload-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
                // ⚠️ NO incluir Authorization - Deja que el interceptor lo maneje
            },
            timeout: 30000
        });
        
        console.log('✅ Imagen subida exitosamente:', response.data);
        return response.data;
        
    } catch (error) {
        console.error('❌ Error subiendo imagen:', error);
        
        // ✅ MANEJO DE ERRORES SIMPLIFICADO
        if (error.response?.status === 401) {
            // Si el backend realmente requiere autenticación
            localStorage.removeItem('user');
            window.location.href = '/login';
            throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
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

// REEMPLAZA la función convertirImagenABase64 con esta versión CORREGIDA:
const convertirImagenABase64 = (imageUrl) => {
    return new Promise((resolve, reject) => {
        console.log('🔄 Convirtiendo imagen a base64:', {
            url: imageUrl,
            tipo: typeof imageUrl,
            esBase64: imageUrl?.startsWith('data:image')
        });
        
        // ✅ 1. Si ya es base64, validar y retornar CORREGIDO
        if (imageUrl?.startsWith('data:image')) {
            console.log('✅ Imagen ya está en base64, validando...');
            
            // EXTRAER solo la parte base64 (sin el prefijo)
            const base64Part = imageUrl.split(',')[1];
            
            if (!base64Part) {
                console.warn('⚠️ Base64 mal formado (sin parte después de la coma)');
                resolve(null);
                return;
            }
            
            // 🔧 CORREGIR: Asegurar que sea múltiplo de 4
            let correctedBase64 = base64Part;
            const padLength = base64Part.length % 4;
            
            if (padLength > 0) {
                correctedBase64 = base64Part + '='.repeat(4 - padLength);
                console.log(`🔧 Base64 corregido: ${base64Part.length} -> ${correctedBase64.length} chars`);
            }
            
            // Reconstruir URL completa
            const dataUrl = `data:image/jpeg;base64,${correctedBase64}`;
            console.log(`✅ Base64 validado/corregido: ${dataUrl.length} chars total`);
            resolve(dataUrl);
            return;
        }

        // ❌ 2. Si es blob, no se puede convertir (omitir)
        if (imageUrl?.startsWith('blob:')) {
            console.warn('⚠️ No se puede convertir URL blob a base64');
            resolve(null);
            return;
        }

        // 🖼️ 3. Si es URL normal, cargar y convertir
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        
        img.onload = function() {
            try {
                console.log(`🖼️ Imagen cargada: ${img.width}x${img.height}`);
                
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Redimensionar si es muy grande (para evitar PDFs enormes)
                const maxWidth = 800;
                const maxHeight = 600;
                
                let width = img.width;
                let height = img.height;
                
                if (width > maxWidth || height > maxHeight) {
                    const ratio = Math.min(maxWidth / width, maxHeight / height);
                    width = Math.floor(width * ratio);
                    height = Math.floor(height * ratio);
                    console.log(`📏 Redimensionada a: ${width}x${height}`);
                }
                
                canvas.width = width;
                canvas.height = height;
                
                ctx.drawImage(img, 0, 0, width, height);
                
                // ✅ CONVERTIR con calidad media y formato JPEG
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                
                console.log(`✅ Conversión exitosa: ${dataUrl.length} caracteres`);
                
                // 🔍 VERIFICAR base64 generado
                const base64Part = dataUrl.split(',')[1];
                if (base64Part && base64Part.length % 4 !== 0) {
                    console.warn(`⚠️ Base64 generado con longitud incorrecta: ${base64Part.length} (debe ser múltiplo de 4)`);
                    // Autocorregir
                    const padLength = base64Part.length % 4;
                    const correctedBase64 = base64Part + '='.repeat(4 - padLength);
                    const correctedDataUrl = `data:image/jpeg;base64,${correctedBase64}`;
                    console.log(`🔧 Base64 autocorregido a: ${correctedBase64.length} chars`);
                    resolve(correctedDataUrl);
                    return;
                }
                
                resolve(dataUrl);
            } catch (error) {
                console.error('❌ Error en canvas:', error);
                reject(error);
            }
        };
        
        img.onerror = function(error) {
            console.error('❌ Error cargando imagen:', imageUrl, error);
            reject(new Error('No se pudo cargar la imagen'));
        };
        
        // ⏰ Timeout de 10 segundos
        setTimeout(() => {
            if (!img.complete) {
                console.warn('⏰ Timeout cargando imagen');
                reject(new Error('Timeout cargando imagen'));
            }
        }, 10000);
        
        // Iniciar carga
        img.src = imageUrl;
    });
};

// ----------------------------------------------------------------------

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

// ----------------------------------------------------------------------
// --- H. EQUIPOS DE BAJA ----------------------------------------------
// ----------------------------------------------------------------------

export const listarEquiposBaja = async () => {
    try {
        console.log('🔍 Obteniendo equipos de baja desde API...');
        
        // ✅ USAR EL ENDPOINT ESPECÍFICO QUE CREAMOS
        const response = await axios.get(API_URL + '/equipos-baja');
        
        console.log('📦 Respuesta de equipos-baja:', response.data);
        
        let equipos = [];
        
        if (Array.isArray(response.data)) {
            equipos = response.data;
            console.log(`✅ Equipos de baja obtenidos: ${equipos.length}`);
        } else if (response.data && Array.isArray(response.data.equipos)) {
            equipos = response.data.equipos;
            console.log(`✅ Equipos de baja de estructura 'equipos': ${equipos.length}`);
        } else if (response.data && typeof response.data === 'object') {
            // Intentar encontrar el array
            const keys = Object.keys(response.data);
            for (const key of keys) {
                if (Array.isArray(response.data[key])) {
                    equipos = response.data[key];
                    break;
                }
            }
        }
        
        // ✅ DEBUG: Verificar si vienen con estado_baja
        if (equipos.length > 0) {
            console.log('🔍 Primer equipo recibido del backend:', {
                serie: equipos[0].serie,
                estado_baja_desde_backend: equipos[0].estado_baja,
                tiene_estado_baja: 'estado_baja' in equipos[0],
                todos_campos: Object.keys(equipos[0])
            });
        }
        
        // ✅ CORREGIDO: No forzar 'Baja total', usar lo que viene del backend
        const equiposNormalizados = equipos.map(equipo => {
            // Determinar estado_baja basado en:
            // 1. Lo que envía el backend (si viene)
            // 2. Las observaciones (si contiene "BAJA TOTAL")
            // 3. Por defecto: "Pendiente por baja"
            
            let estado_baja_final = equipo.estado_baja;
            
            if (!estado_baja_final) {
                // Si no viene del backend, buscar en observaciones
                const observaciones = (equipo.observaciones || equipo.Observaciones || '').toUpperCase();
                if (observaciones.includes('BAJA TOTAL') || observaciones.includes('[BAJA TOTAL]')) {
                    estado_baja_final = 'Baja total';
                } else {
                    estado_baja_final = 'Pendiente por baja';
                }
            }
            
            return {
                id: equipo.id || equipo.serie,
                serie: equipo.serie || `SERIE-BAJA-${Math.random().toString(36).substr(2, 9)}`,
                tipo_equipo: equipo.tipo_equipo || equipo.Tipo_Equipo || 'EQUIPO',
                marca: equipo.marca || equipo.Marca || 'MARCA NO ESPECIFICADA',
                modelo: equipo.modelo || equipo.Modelo || 'MODELO NO ESPECIFICADO',
                ubicacion: equipo.ubicacion || equipo.Ubicacion || 'UBICACIÓN NO ESPECIFICADA',
                ubicacion_anterior: equipo.ubicacion_anterior || equipo.Ubicacion_Anterior || equipo.ubicacion || 'UBICACIÓN NO ESPECIFICADA',
                responsable: equipo.responsable || equipo.Responsable || 'NO ASIGNADO',
                fecha_baja: equipo.fecha_baja || equipo.Fecha_Baja || null,
                estado_baja: estado_baja_final, // ✅ USAR EL ESTADO CORRECTO, NO FORZAR
                motivo_baja: equipo.motivo_baja || equipo.Motivo_Baja || '',
                equipo_reemplazo: equipo.equipo_reemplazo || equipo.Equipo_Reemplazo || null,
                estado: 'BAJA',
                placa: equipo.placa || equipo.Placa || null,
                observaciones: equipo.observaciones || equipo.Observaciones || '',
                foto_url: equipo.foto_url || null
            };
        });
        
        // ✅ DEBUG: Ver distribución de estados
        console.log(`✅ ${equiposNormalizados.length} equipos de baja normalizados`);
        console.log('📊 Distribución de estados_baja:', {
            pendientes: equiposNormalizados.filter(e => e.estado_baja === 'Pendiente por baja').length,
            bajaTotal: equiposNormalizados.filter(e => e.estado_baja === 'Baja total').length,
            otros: equiposNormalizados.filter(e => !['Pendiente por baja', 'Baja total'].includes(e.estado_baja)).length
        });
        
        return equiposNormalizados;
        
    } catch (error) {
        console.error('❌ Error obteniendo equipos de baja:', error);
        
        // Si el endpoint no existe, intentar obtener desde /equipos filtrados
        if (error.response?.status === 404) {
            console.log('⚠️ Endpoint /equipos-baja no encontrado. Intentando obtener desde /equipos...');
            
            try {
                const todosEquipos = await obtenerTodosLosEquipos();
                const equiposBaja = todosEquipos.filter(equipo => 
                    equipo.estado === 'BAJA'
                );
                
                console.log(`✅ ${equiposBaja.length} equipos de baja encontrados por filtrado`);
                
                // Para equipos filtrados localmente, determinar estado
                const equiposConEstado = equiposBaja.map(equipo => {
                    const observaciones = (equipo.observaciones || '').toUpperCase();
                    const estado_baja = observaciones.includes('BAJA TOTAL') ? 'Baja total' : 'Pendiente por baja';
                    
                    return {
                        ...equipo,
                        estado_baja: estado_baja
                    };
                });
                
                return equiposConEstado;
                
            } catch (innerError) {
                console.error('❌ Error en filtrado local:', innerError);
            }
        }
        
        // Datos de ejemplo para desarrollo
        console.log('🔄 Usando datos de ejemplo para desarrollo...');
        return [];
    }
};

// ----------------------------------------------------------------------

// Función auxiliar para normalizar equipos de baja
/*
const normalizarEquipoBaja = (equipo) => {
    return {
        id: equipo.id || equipo.serie,
        serie: equipo.serie || `SERIE-${Math.random().toString(36).substr(2, 9)}`,
        tipo_equipo: equipo.tipo_equipo || equipo.Tipo_Equipo || 'EQUIPO',
        marca: equipo.marca || equipo.Marca || 'MARCA NO ESPECIFICADA',
        modelo: equipo.modelo || equipo.Modelo || 'MODELO NO ESPECIFICADO',
        ubicacion: equipo.ubicacion || equipo.Ubicacion || 'UBICACIÓN NO ESPECIFICADA',
        ubicacion_anterior: equipo.ubicacion_anterior || equipo.Ubicacion_Anterior || equipo.ubicacion || 'UBICACIÓN NO ESPECIFICADA',
        responsable: equipo.responsable || equipo.Responsable || 'NO ASIGNADO',
        fecha_baja: equipo.fecha_baja || equipo.Fecha_Baja || null,
        estado_baja: equipo.estado_baja || (equipo.estado === 'BAJA' ? 'Baja total' : 'Pendiente por baja'), // ← ¡PROBLEMA AQUÍ!
        motivo_baja: equipo.motivo_baja || equipo.Motivo_Baja || '',
        equipo_reemplazo: equipo.equipo_reemplazo || equipo.Equipo_Reemplazo || null,
        estado: 'BAJA', // Forzar estado a BAJA
        placa: equipo.placa || equipo.Placa || null,
        observaciones: equipo.observaciones || equipo.Observaciones || '',
        foto_url: equipo.foto_url || null
    };
};
*/

//----------------------------------------------------------------------

export const restaurarEquipoBaja = async (serie) => {
    try {
        console.log(`🔄 Restaurando equipo de baja: ${serie}`);
        
        const response = await axios.post(API_URL + `/equipos/${serie}/restaurar`);
        
        console.log('✅ Equipo restaurado:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error restaurando equipo ${serie}:`, error);
        
        // Si el endpoint no existe, simular respuesta
        if (error.response?.status === 404) {
            console.log('⚠️ Endpoint de restauración no implementado. Simulando...');
            return { 
                success: true, 
                message: `Equipo ${serie} restaurado exitosamente (simulado)`,
                equipo: { 
                    serie,
                    estado: 'ACTIVO',
                    fecha_baja: null,
                    equipo_reemplazo: null
                }
            };
        }
        
        throw new Error(error.response?.data?.message || 'Error al restaurar equipo');
    }
};

export const registrarBajaEquipo = async (serie, datosBaja) => {
    try {
        console.log(`📉 Registrando baja para equipo ${serie}:`, datosBaja);
        
        const response = await axios.post(API_URL + `/equipos/${serie}/baja`, datosBaja);
        
        console.log('✅ Baja registrada:', response.data);
        return response.data;
        
    } catch (error) {
        console.error(`❌ Error registrando baja para ${serie}:`, error);
        
        // Si el endpoint no existe, simular respuesta
        if (error.response?.status === 404) {
            console.log('⚠️ Endpoint de baja no implementado. Simulando...');
            return { 
                success: true, 
                message: `Baja registrada para equipo ${serie} (simulado)`,
                equipo: { 
                    serie,
                    ...datosBaja,
                    estado: 'BAJA',
                    fecha_baja: new Date().toISOString().split('T')[0]
                }
            };
        }
        
        throw new Error(error.response?.data?.message || 'Error al registrar baja');
    }
};




//----------------------------------------------------------------------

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


//=============================================================================================


export const registrarEquipoUniversal = async (data) => {
    try {
        console.log('🌍 REGISTRO UNIVERSAL - Enviando datos:', data);
        
        if (!data.serie) throw new Error('El número de serie es obligatorio');
        if (!data.tipo_equipo) throw new Error('El tipo de equipo es obligatorio');
        
        const tipo = data.tipo_equipo.toUpperCase();
        let datosParaEnviar = {};
        
        // 📝 CAMPOS BÁSICOS PARA TODOS (¡IMPORTANTE!)
        datosParaEnviar.serie = data.serie || '';
        datosParaEnviar.tipo_equipo = tipo;
        datosParaEnviar.marca = data.marca || '';
        datosParaEnviar.modelo = data.modelo || '';
        datosParaEnviar.ubicacion = data.ubicacion_general || data.ubicacion || '';
        datosParaEnviar.estado = data.estado || 'ACTIVO';
        datosParaEnviar.foto_url = data.foto_url || null;
        datosParaEnviar.observaciones = data.observaciones || '';
        
        // 📍 CAMPOS CRÍTICOS QUE TODOS DEBERÍAN TENER
        datosParaEnviar.responsable = data.responsable || ''; // Para tabla Equipos
        datosParaEnviar.nombre_responsable = data.responsable || data.nombre_responsable || ''; // Para tablas específicas
        
        // 📍 Campos de ubicación
        datosParaEnviar.ubicacion_general = data.ubicacion_general || data.ubicacion || '';
        datosParaEnviar.ubicacion_especifica = data.ubicacion_especifica || '';
        datosParaEnviar.ubicacion_anterior = data.ubicacion_anterior || '';
        
        // 📍 Campos de placas (para los que los necesiten)
        datosParaEnviar.placa = data.placa || '';
        datosParaEnviar.placa_2014 = data.placa_2014 || '';
        datosParaEnviar.placa_homologada = data.placa_homologada || '';
        
        // 🖥️ 1. CAMPOS ESPECÍFICOS PARA PC (ya funciona)
        if (tipo === 'PC') {
            datosParaEnviar.nombre_equipo = data.nombre_equipo || '';
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.usuario_red = data.usuario_red || '';
            datosParaEnviar.usuario_red3 = data.usuario_red3 || '';
            datosParaEnviar.sistema_operativo = data.sistema_operativo || '';
            datosParaEnviar.office = data.office || '';
            datosParaEnviar.ram = data.ram || '';
            datosParaEnviar.disco_duro = data.disco_duro || '';
            datosParaEnviar.procesador = data.procesador || '';
            datosParaEnviar.antivirus = data.antivirus || '';
            datosParaEnviar.licencia_windows = data.licencia_windows || '';
            datosParaEnviar.software_zeus = data.software_zeus || '';
            datosParaEnviar.dominio = data.dominio || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.correo = data.correo || '';
            datosParaEnviar.nombre_quien_entrega = data.nombre_quien_entrega || '';
            datosParaEnviar.version = data.version || '';
            datosParaEnviar.version2 = data.version2 || '';
            datosParaEnviar.verificacion_antiv = data.verificacion_antiv || '';
            datosParaEnviar.activado = data.activado || 'NO';
            datosParaEnviar.activo = data.activo || 'SI';
            datosParaEnviar.tipo_disco = data.tipo_disco || '';
            datosParaEnviar.backup_claro = data.backup_claro || 'NO';
            datosParaEnviar.limpieza_temporales = data.limpieza_temporales || '';
            datosParaEnviar.actualizacion_general = data.actualizacion_general || '';
            datosParaEnviar.actualizacion_antivirus = data.actualizacion_antivirus || '';
            datosParaEnviar.fecha_inicio_garantia = data.fecha_inicio_garantia || '';
            datosParaEnviar.tiempo_garantia = data.tiempo_garantia || '';
            datosParaEnviar.fin_garantia = data.fin_garantia || '';
            datosParaEnviar.formato_entrega = data.formato_entrega || 'NO';
            datosParaEnviar.formato_traslado = data.formato_traslado || 'NO';
            datosParaEnviar.novedad = data.novedad || 'PENDIENTE';
            datosParaEnviar.verificado = data.verificado || 'PENDIENTE';
        }
        
        // 📻 2. CAMPOS PARA RADIO GENERAL
        else if (tipo === 'RADIO') {
            datosParaEnviar.nombre = data.nombre || '';
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.traslado = data.traslado || '';
            datosParaEnviar.para_revisar_placa = data.para_revisar_placa || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            // ✅ nombre_responsable YA está definido arriba para TODOS
        }
        
        // 🔒 3. CAMPOS PARA RADIOS SEGURIDAD
        else if (tipo === 'RADIOS_SEGURIDAD') {
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
        }
        
        // 🖨️ 4. CAMPOS PARA IMPRESORAS
        else if (tipo === 'IMPRESORA') {
            datosParaEnviar.nombre = data.nombre || '';
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.acta_traslado = data.acta_traslado || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ placa_2014 y placa_homologada YA están definidos arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 🖥️ 5. CAMPOS PARA MONITOR
        else if (tipo === 'MONITOR') {
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ placa_2014 y placa_homologada YA están definidos arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 🔌 6. CAMPOS PARA UPS
        else if (tipo === 'UPS') {
            datosParaEnviar.cabidades = data.cabidades || '';
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.verificado = data.verificado || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            // ✅ placa_2014 y placa_homologada YA están definidos arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 📺 7. CAMPOS PARA DECODIFICADOR
        else if (tipo === 'DECODIFICADOR') {
            datosParaEnviar.numero_tarjeta = data.numero_tarjeta || '';
            datosParaEnviar.id = data.id || '';
            datosParaEnviar.suscripcion = data.suscripcion || '';
            datosParaEnviar.placa_2014 = data.placa_2014 || '';
            datosParaEnviar.placa_homologada = data.placa_homologada || '';
        }
        
        // 🎯 8. CAMPOS PARA VARIOS
        else if (tipo === 'VARIOS') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.dependencia = data.dependencia || data.area_dependiente || '';
        }
        
        // 📹 9. CAMPOS PARA CÁMARAS
        else if (tipo === 'CAMARA') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 📼 10. CAMPOS PARA NV_DVR
        else if (tipo === 'NV_DVR') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.dependencia = data.dependencia || data.area_dependiente || '';
        }
        
        // 🔗 11. CAMPOS PARA HUB_RECEPTOR_VIDEO
        else if (tipo === 'HUB_RECEPTOR_VIDEO' || tipo === 'HUB') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 🌐 12. CAMPOS PARA RAICECOM
        else if (tipo === 'RAICECOM') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 🌐 13. CAMPOS PARA ROUTER_INTERNET
        else if (tipo === 'ROUTER_INTERNET' || tipo === 'ROUTER') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 🔌 14. CAMPOS PARA SWITCH
        else if (tipo === 'SWITCH') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.sistema_operativo = data.sistema_operativo || '';
            datosParaEnviar.verificado = data.verificado || '';
            datosParaEnviar.placa_homologada = data.placa_homologada || '';
        }
        
        // 📞 15. CAMPOS PARA TELEFONOS
        else if (tipo === 'TELEFONO' || tipo === 'TELEFONOS') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.placa_2014 = data.placa_2014 || '';
        }
        
        // 📱 16. CAMPOS PARA TABLETS
        else if (tipo === 'TABLET' || tipo === 'TABLETS') {
            datosParaEnviar.nombre = data.nombre || '';
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.imei = data.imei || '';
            datosParaEnviar.ram = data.ram || '';
            datosParaEnviar.disco_duro = data.disco_duro || '';
            datosParaEnviar.tipo_disco = data.tipo_disco || '';
            datosParaEnviar.sistema_operativo = data.sistema_operativo || '';
            datosParaEnviar.licencia_windows = data.licencia_windows || '';
            datosParaEnviar.software = data.software || '';
            datosParaEnviar.office = data.office || '';
            datosParaEnviar.version = data.version || '';
            datosParaEnviar.antivirus = data.antivirus || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ placa_homologada YA está definido arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 📊 17. CAMPOS PARA LECTOR_CODIGOS
        else if (tipo === 'LECTOR_CODIGOS') {
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.traslado = data.traslado || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 🔍 DEPURACIÓN: Verificar campos críticos
        console.log(`✅ Campos críticos para ${tipo}:`);
        console.log(`   - responsable: ${datosParaEnviar.responsable}`);
        console.log(`   - nombre_responsable: ${datosParaEnviar.nombre_responsable}`);
        console.log(`   - placa_2014: ${datosParaEnviar.placa_2014}`);
        console.log(`   - placa_homologada: ${datosParaEnviar.placa_homologada}`);
        
        const response = await axios.post(
            API_URL + '/equipos/registro-universal',
            datosParaEnviar,
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000
            }
        );
        
        console.log('✅ Registro universal exitoso:', response.data);
        return response.data;
        
    } catch (error) {
        console.error('❌ Error en registro universal:', error);
        throw error;
    }
};


//--------------------------------------------------------------

//=============================================================================================
//--- G. EDICIÓN UNIVERSAL DE EQUIPOS -------------------------------------------------------
//=============================================================================================

// Función para editar equipo universal
export const editarEquipoUniversal = async (data) => {
    try {
        console.log('🔄 EDICIÓN UNIVERSAL - Enviando datos:', data);
        
        // ✅ Validar campos obligatorios
        if (!data.serie) throw new Error('El número de serie es obligatorio');
        if (!data.tipo_equipo) throw new Error('El tipo de equipo es obligatorio');
        
        const tipo = data.tipo_equipo.toUpperCase();
        let datosParaEnviar = {};
        
        // 📝 CAMPOS BÁSICOS (igual que en registro)
        datosParaEnviar.serie = data.serie || '';
        datosParaEnviar.tipo_equipo = tipo;
        datosParaEnviar.marca = data.marca || '';
        datosParaEnviar.modelo = data.modelo || '';
        datosParaEnviar.ubicacion = data.ubicacion_general || data.ubicacion || '';
        datosParaEnviar.estado = data.estado || 'ACTIVO';
        datosParaEnviar.foto_url = data.foto_url || null;
        datosParaEnviar.observaciones = data.observaciones || '';
        
        // 📍 Campos críticos que todos deberían tener
        datosParaEnviar.responsable = data.responsable || data.nombre_responsable || '';
        datosParaEnviar.nombre_responsable = data.responsable || data.nombre_responsable || '';
        
        datosParaEnviar.placa = data.placa || '';
        datosParaEnviar.placa_2014 = data.placa_2014 || '';
        datosParaEnviar.placa_homologada = data.placa_homologada || '';
        
        // 📍 Campos de ubicación
        datosParaEnviar.ubicacion_general = data.ubicacion_general || data.ubicacion || '';
        datosParaEnviar.ubicacion_especifica = data.ubicacion_especifica || '';
        datosParaEnviar.ubicacion_anterior = data.ubicacion_anterior || '';
        
        // 🖥️ 1. CAMPOS ESPECÍFICOS PARA PC
        if (tipo === 'PC') {
            datosParaEnviar.nombre_equipo = data.nombre_equipo || '';
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.usuario_red = data.usuario_red || '';
            datosParaEnviar.usuario_red3 = data.usuario_red3 || '';
            datosParaEnviar.sistema_operativo = data.sistema_operativo || '';
            datosParaEnviar.office = data.office || '';
            datosParaEnviar.ram = data.ram || '';
            datosParaEnviar.disco_duro = data.disco_duro || '';
            datosParaEnviar.procesador = data.procesador || '';
            datosParaEnviar.antivirus = data.antivirus || '';
            datosParaEnviar.licencia_windows = data.licencia_windows || '';
            datosParaEnviar.software_zeus = data.software_zeus || '';
            datosParaEnviar.dominio = data.dominio || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.correo = data.correo || '';
            datosParaEnviar.nombre_quien_entrega = data.nombre_quien_entrega || '';
            datosParaEnviar.version = data.version || '';
            datosParaEnviar.version2 = data.version2 || '';
            datosParaEnviar.verificacion_antiv = data.verificacion_antiv || '';
            datosParaEnviar.activado = data.activado || 'NO';
            datosParaEnviar.activo = data.activo || 'SI';
            datosParaEnviar.tipo_disco = data.tipo_disco || '';
            datosParaEnviar.backup_claro = data.backup_claro || 'NO';
            datosParaEnviar.limpieza_temporales = data.limpieza_temporales || '';
            datosParaEnviar.actualizacion_general = data.actualizacion_general || '';
            datosParaEnviar.actualizacion_antivirus = data.actualizacion_antivirus || '';
            datosParaEnviar.fecha_inicio_garantia = data.fecha_inicio_garantia || '';
            datosParaEnviar.tiempo_garantia = data.tiempo_garantia || '';
            datosParaEnviar.fin_garantia = data.fin_garantia || '';
            datosParaEnviar.formato_entrega = data.formato_entrega || 'NO';
            datosParaEnviar.formato_traslado = data.formato_traslado || 'NO';
            datosParaEnviar.novedad = data.novedad || 'PENDIENTE';
            datosParaEnviar.verificado = data.verificado || 'PENDIENTE';
        }
        
        // 📻 2. CAMPOS PARA RADIO GENERAL
        else if (tipo === 'RADIO') {
            datosParaEnviar.nombre = data.nombre || '';
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.traslado = data.traslado || '';
            datosParaEnviar.para_revisar_placa = data.para_revisar_placa || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            // ✅ nombre_responsable YA está definido arriba para TODOS
        }
        
        // 🔒 3. CAMPOS PARA RADIOS SEGURIDAD
        else if (tipo === 'RADIOS_SEGURIDAD') {
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
        }
        
        // 🖨️ 4. CAMPOS PARA IMPRESORAS
        else if (tipo === 'IMPRESORA') {
            datosParaEnviar.nombre = data.nombre || '';
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.acta_traslado = data.acta_traslado || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ placa_2014 y placa_homologada YA están definidos arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 🖥️ 5. CAMPOS PARA MONITOR
        else if (tipo === 'MONITOR') {
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ placa_2014 y placa_homologada YA están definidos arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 🔌 6. CAMPOS PARA UPS
        else if (tipo === 'UPS') {
            datosParaEnviar.cabidades = data.cabidades || '';
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.verificado = data.verificado || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            // ✅ placa_2014 y placa_homologada YA están definidos arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 📺 7. CAMPOS PARA DECODIFICADOR
        else if (tipo === 'DECODIFICADOR') {
            datosParaEnviar.numero_tarjeta = data.numero_tarjeta || '';
            datosParaEnviar.id = data.id || '';
            datosParaEnviar.suscripcion = data.suscripcion || '';
            datosParaEnviar.placa_2014 = data.placa_2014 || '';
            datosParaEnviar.placa_homologada = data.placa_homologada || '';
        }
        
        // 🎯 8. CAMPOS PARA VARIOS
        else if (tipo === 'VARIOS') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.dependencia = data.dependencia || data.area_dependiente || '';
        }
        
        // 📹 9. CAMPOS PARA CÁMARAS
        else if (tipo === 'CAMARA') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 📼 10. CAMPOS PARA NV_DVR
        else if (tipo === 'NV_DVR') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.dependencia = data.dependencia || data.area_dependiente || '';
        }
        
        // 🔗 11. CAMPOS PARA HUB_RECEPTOR_VIDEO
        else if (tipo === 'HUB_RECEPTOR_VIDEO' || tipo === 'HUB') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 🌐 12. CAMPOS PARA RAICECOM
        else if (tipo === 'RAICECOM') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 🌐 13. CAMPOS PARA ROUTER_INTERNET
        else if (tipo === 'ROUTER_INTERNET' || tipo === 'ROUTER') {
            datosParaEnviar.ip = data.ip || '';
        }
        
        // 🔌 14. CAMPOS PARA SWITCH
        else if (tipo === 'SWITCH') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.sistema_operativo = data.sistema_operativo || '';
            datosParaEnviar.verificado = data.verificado || '';
            datosParaEnviar.placa_homologada = data.placa_homologada || '';
        }
        
        // 📞 15. CAMPOS PARA TELEFONOS
        else if (tipo === 'TELEFONO' || tipo === 'TELEFONOS') {
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.placa_2014 = data.placa_2014 || '';
        }
        
        // 📱 16. CAMPOS PARA TABLETS
        else if (tipo === 'TABLET' || tipo === 'TABLETS') {
            datosParaEnviar.nombre = data.nombre || '';
            datosParaEnviar.ip = data.ip || '';
            datosParaEnviar.imei = data.imei || '';
            datosParaEnviar.ram = data.ram || '';
            datosParaEnviar.disco_duro = data.disco_duro || '';
            datosParaEnviar.tipo_disco = data.tipo_disco || '';
            datosParaEnviar.sistema_operativo = data.sistema_operativo || '';
            datosParaEnviar.licencia_windows = data.licencia_windows || '';
            datosParaEnviar.software = data.software || '';
            datosParaEnviar.office = data.office || '';
            datosParaEnviar.version = data.version || '';
            datosParaEnviar.antivirus = data.antivirus || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ placa_homologada YA está definido arriba
            // ✅ nombre_responsable YA está definido arriba
        }
        
        // 📊 17. CAMPOS PARA LECTOR_CODIGOS
        else if (tipo === 'LECTOR_CODIGOS') {
            datosParaEnviar.acta_entrega = data.acta_entrega || '';
            datosParaEnviar.traslado = data.traslado || '';
            datosParaEnviar.area_dependiente = data.area_dependiente || '';
            datosParaEnviar.verificado_por_activos = data.verificado_por_activos || '';
            // ✅ nombre_responsable YA está definido arriba
        }
        
        console.log(`📤 Datos para edición "${tipo}":`, {
            totalCampos: Object.keys(datosParaEnviar).length,
            campos: Object.keys(datosParaEnviar)
        });
        
        const response = await axios.put(
            API_URL + '/equipos/editar-universal',
            datosParaEnviar,
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000
            }
        );
        
        console.log('✅ Edición universal exitosa:', response.data);
        return response.data;
        
    } catch (error) {
        console.error('❌ Error en edición universal:', error);
        
        if (error.response?.status === 404) {
            throw new Error('No existe un equipo con este número de serie');
        } else if (error.response?.status === 400) {
            throw new Error(`Datos inválidos: ${error.response.data.error || 'Faltan campos obligatorios'}`);
        } else if (error.response?.data?.error) {
            throw new Error(error.response.data.error);
        } else {
            throw new Error(`Error al editar equipo: ${error.message}`);
        }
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
    
    // Equipos - EDICIÓN UNIVERSAL

    editarEquipoUniversal,
    registrarEquipoUniversal,

    // Dar de baja / eliminar

    darDeBajaEquipo,          // ✅ NUEVA: Para dar de baja
    eliminarEquipoPermanentemente, // ✅ NUEVA: Para eliminar permanentemente
    registrarBaja: darDeBajaEquipo, // ✅ MANTENER compatibilidad
    restaurarEquipoDeBaja,
    asignarReemplazoEquipoBaja,
    actualizarEquipoBaja,

    // Equipos - IMÁGENES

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
    diagnosticarConexion,
    registrarEquipoUniversal,

    // Equipos - BAJAS (nuevas)
    listarEquiposBaja,
    restaurarEquipoBaja,
    registrarBajaEquipo


};

export default apiService;