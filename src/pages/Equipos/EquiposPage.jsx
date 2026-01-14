import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiService from '../../services/apiService';
import { estructurasTabla, obtenerEstructuraPorTipo } from '../../components/equipos/estructurasTabla';
import ModalEmergente from '../Dashboard/components/ModalEmergente';
import ModalAgregarEquipo from '../Dashboard/components/ModalAgregarEquipo';
import ModalSeleccionEquipos from '../../components/equipos/ModalSeleccionEquipos';
import ModalOpcionesImpresion from '../../components/equipos/ModalOpcionesImpresion';
import ModalSubirFotos from '../../components/equipos/ModalSubirFotos';
import './EquiposPage.css';
import { useAuth } from '../../contexts/AuthContext';

// ✅ IMPORTAR LAS FUNCIONES DE MAPEO
import { 
  mapearTipoBDaInterfaz, 
  obtenerEstructuraMapeada 
} from '../Dashboard/components/config/estructurasEquipos';

const EquiposPage = () => {
    // Estados principales
    const [equipos, setEquipos] = useState([]);
    const [tipoSeleccionado, setTipoSeleccionado] = useState('PC');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user, getUserAvatar } = useAuth();
    
    // ✅ ACTUALIZADO: Agregar filtro IP
    const [filtros, setFiltros] = useState({
        area: '',
        ubicacion: '',
        responsable: '',
        serie: '',
        ip: ''
    });
    
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [itemsPorPagina] = useState(10);

    // ✅ ESTADOS PARA MODALES
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoEditando, setEquipoEditando] = useState(null);
    const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);
    const [showModalSeleccion, setShowModalSeleccion] = useState(false);
    const [showModalOpciones, setShowModalOpciones] = useState(false);
    const [showModalSubirFotos, setShowModalSubirFotos] = useState(false);
    const [equiposSeleccionados, setEquiposSeleccionados] = useState([]);
    const [equiposParaSubirFotos, setEquiposParaSubirFotos] = useState([]);
    const [isGenerandoActa, setIsGenerandoActa] = useState(false);

    // ✅ NUEVOS ESTADOS PARA MODAL DE ESTADÍSTICAS
    const [modalEstadisticaAbierto, setModalEstadisticaAbierto] = useState(false);
    const [tipoEstadistica, setTipoEstadistica] = useState('');
    const [equiposFiltradosEstadistica, setEquiposFiltradosEstadistica] = useState([]);
    const [tituloModalEstadistica, setTituloModalEstadistica] = useState('');

    const tiposEquipos = ['PC', 'RADIO', 'RADIOS_SEGURIDAD', 'IMPRESORA', 'MONITOR', 
        'UPS', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 'NV_DVR',
        'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH',
        'TELEFONO', 'TABLET', 'LECTOR_CODIGOS'];

    const tipoEquipoTieneIP = () => {
        const tiposConIP = ['PC', 'SERVIDOR', 'IMPRESORA', 'ROUTER_INTERNET', 'SWITCH', 'TELEFONO', 'ACCESS POINT', 'FIREWALL'];
        return tiposConIP.includes(tipoSeleccionado);
    };

//-------------------------------------------------------------------------------------------------------------

//REEMPLAZA toda tu función actual cargarEquiposDesdeAPI con esta versión depurada

const cargarEquiposDesdeAPI = async (forzarRecarga = false) => {
    try {
        setLoading(true);
        setError('');
        
        console.log('🔍 Cargando equipos desde API...' + (forzarRecarga ? ' (forzado)' : ''));
        
        // ✅ LLAMAR A LA API con opción de forzar recarga
        const equiposAPI = await apiService.obtenerTodosLosEquipos(forzarRecarga);
        
        console.log('✅ Equipos cargados desde API:', equiposAPI.length);
        
        // ✅ CRÍTICO: Filtrar equipos eliminados/duplicados
        const equiposUnicos = [];
        const seriesVistas = new Set();
        
        equiposAPI.forEach(equipo => {
            // Verificar que el equipo sea válido
            if (!equipo.serie || 
                equipo.serie === 'null' || 
                equipo.serie === 'undefined' ||
                equipo.serie.trim() === '') {
                console.warn(`⚠️ Ignorando equipo sin serie válida:`, equipo);
                return;
            }
            
            // Verificar que no sea un duplicado
            if (seriesVistas.has(equipo.serie)) {
                console.warn(`⚠️ Ignorando equipo duplicado: ${equipo.serie}`);
                return;
            }
            
            // Verificar que no esté eliminado
            if (equipo.estado === 'ELIMINADO' || 
                equipo.estado === 'BAJA_PERMANENTE' ||
                (equipo.fuente === 'localStorage' && equipo.estado === 'BAJA')) {
                console.log(`🗑️ Ignorando equipo eliminado: ${equipo.serie}`);
                return;
            }
            
            seriesVistas.add(equipo.serie);
            equiposUnicos.push(equipo);
        });
        
        console.log(`✅ ${equiposUnicos.length} equipos únicos y válidos`);
        
        setEquipos(equiposUnicos);
        
    } catch (err) {
        console.error('❌ Error cargando equipos:', err);
        setError('Error al cargar los equipos: ' + err.message);
        
        // ✅ En caso de error, solo usar localStorage
        const equiposPendientes = JSON.parse(localStorage.getItem('equipos_pendientes_completar') || '[]');
        const equiposValidos = equiposPendientes.filter(equipo => 
            equipo.estado !== 'ELIMINADO'
        );
        
        console.log(`⚠️ Usando ${equiposValidos.length} equipos de respaldo`);
        setEquipos(equiposValidos);
    } finally {
        setLoading(false);
    }
};


//-----------------------------------------------------------------------------



//-------------------------------------------------------------------------------------------------------------

// ✅ CORREGIDA: Filtrar equipos usando el mapeo - CON DEPURACIÓN
const equiposFiltrados = equipos.filter(equipo => {
    if (tipoSeleccionado !== 'TODOS') {
        const tipoNormalizado = mapearTipoBDaInterfaz(equipo.tipo_equipo);
        if (tipoSeleccionado && tipoNormalizado !== tipoSeleccionado) {
            return false;
        }
    }
        
        if (busqueda) {
            const termino = busqueda.toLowerCase();
            const camposBusqueda = [
                equipo.area_dependiente,
                equipo.ubicacion,
                equipo.responsable,
                equipo.serie,
                equipo.marca,
                equipo.modelo,
                equipo.ip
            ];
            
            return camposBusqueda.some(campo => 
                campo && campo.toString().toLowerCase().includes(termino)
            );
        }

        // Aplicar filtros individuales
        if (filtros.area && equipo.area_dependiente && 
            !equipo.area_dependiente.toLowerCase().includes(filtros.area.toLowerCase())) {
            return false;
        }
        if (filtros.ubicacion && equipo.ubicacion && 
            !equipo.ubicacion.toLowerCase().includes(filtros.ubicacion.toLowerCase())) {
            return false;
        }
        if (filtros.responsable && equipo.responsable && 
            !equipo.responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) {
            return false;
        }
        if (filtros.serie && equipo.serie && 
            !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) {
            return false;
        }
        if (filtros.ip && equipo.ip && 
            !equipo.ip.toLowerCase().includes(filtros.ip.toLowerCase())) {
            return false;
        }

        return true;
    });

    // ✅ FUNCIÓN MEJORADA: Calcular estadísticas con equipos específicos
    const calcularEstadisticas = () => {
        const equiposDelTipo = equiposFiltrados;
        
        // Equipos que NO requieren responsable
        const equiposSinResponsablePermitido = [
            'RADIOS_SEGURIDAD', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 
            'NV_DVR', 'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH'
        ];

        // Arrays para guardar equipos específicos
        const equiposIncompletosArr = [];
        const equiposSinResponsableArr = [];
        const equiposSinUbicacionArr = [];

        equiposDelTipo.forEach(equipo => {
            const tipo = (equipo.tipo_equipo || '').toUpperCase();
            const necesitaResponsable = !equiposSinResponsablePermitido.includes(tipo);
            
            // Campos obligatorios base
            const camposObligatoriosBase = ['serie', 'marca', 'modelo', 'tipo_equipo', 'ubicacion'];
            if (necesitaResponsable) {
                camposObligatoriosBase.push('responsable');
            }
            
            // Verificar si tiene información incompleta
            const tieneInfoIncompleta = camposObligatoriosBase.some(campo => {
                const valor = equipo[campo];
                return !valor || 
                       valor.toString().trim() === '' ||
                       valor.toString().toLowerCase() === 'null' ||
                       valor.toString().toLowerCase() === 'undefined';
            });
            
            if (tieneInfoIncompleta) {
                equiposIncompletosArr.push(equipo);
            }
            
            // Verificar responsable (solo si lo necesita)
            if (necesitaResponsable) {
                const tieneResponsable = equipo.responsable && 
                    equipo.responsable.toString().trim() !== '' &&
                    !equipo.responsable.toString().toLowerCase().includes('sin') &&
                    !equipo.responsable.toString().toLowerCase().includes('no asignado');
                
                if (!tieneResponsable) {
                    equiposSinResponsableArr.push(equipo);
                }
            }
            
            // Verificar ubicación
            const tieneUbicacion = equipo.ubicacion && 
                equipo.ubicacion.toString().trim() !== '' &&
                !equipo.ubicacion.toString().toLowerCase().includes('sin') &&
                !equipo.ubicacion.toString().toLowerCase().includes('no asignada');
            
            if (!tieneUbicacion) {
                equiposSinUbicacionArr.push(equipo);
            }
        });

        return {
            total: equiposDelTipo.length,
            informacionIncompleta: equiposIncompletosArr.length,
            responsablesPendientes: equiposSinResponsableArr.length,
            ubicacionesPendientes: equiposSinUbicacionArr.length,
            // ✅ NUEVO: Guardar los equipos específicos
            equipos_incompletos: equiposIncompletosArr,
            equipos_sin_responsable: equiposSinResponsableArr,
            equipos_sin_ubicacion: equiposSinUbicacionArr
        };
    };

    // ✅ FUNCIÓN PARA ABRIR MODAL DE ESTADÍSTICA
    const abrirModalEstadistica = (tipo, titulo) => {
        const estadisticas = calcularEstadisticas();
        let equiposFiltrados = [];
        
        switch(tipo) {
            case 'informacion_incompleta':
                equiposFiltrados = estadisticas.equipos_incompletos || [];
                break;
            case 'responsables_pendientes':
                equiposFiltrados = estadisticas.equipos_sin_responsable || [];
                break;
            case 'ubicaciones_pendientes':
                equiposFiltrados = estadisticas.equipos_sin_ubicacion || [];
                break;
            default:
                equiposFiltrados = [];
        }
        
        setTipoEstadistica(tipo);
        setEquiposFiltradosEstadistica(equiposFiltrados);
        setTituloModalEstadistica(titulo);
        setModalEstadisticaAbierto(true);
    };

    // ✅ FUNCIÓN PARA CERRAR MODAL DE ESTADÍSTICA
    const cerrarModalEstadistica = () => {
        setModalEstadisticaAbierto(false);
        setEquiposFiltradosEstadistica([]);
        setTituloModalEstadistica('');
    };

    // ActionMenu (se mantiene igual)
    const ActionMenu = ({ onView, onEdit, onPrint, onDelete, itemId, itemData }) => {
      const [isOpen, setIsOpen] = useState(false);
      const menuRef = useRef(null);
      const triggerRef = useRef(null);

      const toggleMenu = (e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
      };

      useEffect(() => {
        const handleClickOutside = (event) => {
          if (menuRef.current && !menuRef.current.contains(event.target)) {
            setIsOpen(false);
          }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
      }, []);

      useEffect(() => {
        const handleScroll = () => {
          setIsOpen(false);
        };
        window.addEventListener('scroll', handleScroll, true);
        return () => window.removeEventListener('scroll', handleScroll, true);
      }, []);
    
    //-------

        useEffect(() => {
        // Escuchar evento de actualización de equipo
            const handleEquipoActualizado = async (event) => {
                console.log('🔄 Evento recibido: equipoActualizado', event.detail);
                // Recargar los datos desde la API
                await cargarEquiposDesdeAPI();
            };

            window.addEventListener('equipoActualizado', handleEquipoActualizado);
  
            return () => {
                window.removeEventListener('equipoActualizado', handleEquipoActualizado);
            };
        }, []);

    //-------

useEffect(() => {
    // Escuchar evento de equipo dado de baja
    const handleEquipoDadoDeBaja = async (event) => {
        console.log('🚩 Evento recibido: equipoDadoDeBaja', event.detail);
        await cargarEquiposDesdeAPI(true);
    };

    // Escuchar evento de equipo eliminado permanentemente
    const handleEquipoEliminadoPermanentemente = async (event) => {
        console.log('🗑️ Evento recibido: equipoEliminadoPermanentemente', event.detail);
        
        // Limpiar de localStorage
        const equiposPendientes = JSON.parse(localStorage.getItem('equipos_pendientes_completar') || '[]');
        const nuevosPendientes = equiposPendientes.filter(equipo => 
            equipo.serie !== event.detail.serie
        );
        localStorage.setItem('equipos_pendientes_completar', JSON.stringify(nuevosPendientes));
        
        await cargarEquiposDesdeAPI(true);
    };

    window.addEventListener('equipoDadoDeBaja', handleEquipoDadoDeBaja);
    window.addEventListener('equipoEliminadoPermanentemente', handleEquipoEliminadoPermanentemente);
    
    return () => {
        window.removeEventListener('equipoDadoDeBaja', handleEquipoDadoDeBaja);
        window.removeEventListener('equipoEliminadoPermanentemente', handleEquipoEliminadoPermanentemente);
    };
}, []);


    //-------


      const getDropdownStyle = () => {
        if (!triggerRef.current || !isOpen) return {};
        const rect = triggerRef.current.getBoundingClientRect();
        const scrollY = window.scrollY || window.pageYOffset;
        return {
          position: 'fixed',
          top: rect.top + scrollY - 10,
          left: Math.max(20, rect.left - 180),
          zIndex: 99999
        };
      };

      return (
        <div className="action-menu-container" ref={menuRef}>
          <button ref={triggerRef} className={`action-menu-trigger ${isOpen ? 'active' : ''}`}
            onClick={toggleMenu} title="Acciones">
            <span className="action-dots">⋮</span>
          </button>
          
          {isOpen && (
            <div className="action-menu-dropdown izquierda" style={getDropdownStyle()}>
                <button onClick={() => { onEdit(itemId, itemData); setIsOpen(false); }}
                    className="action-menu-item">✏️ Editar</button>
  
                    {/* ✅ OPCIÓN PARA TODOS: Dar de baja */}
                <button onClick={() => { onPrint(itemId, itemData); setIsOpen(false); }}
                    className="action-menu-item warning">🚩 Dar de Baja</button>
  
                    {/* ✅ OPCIÓN SOLO PARA DESARROLLADORA: Eliminar permanentemente */}
                    {user?.rol === 'Desarrolladora' && (
                <button onClick={() => { onDelete(itemId, itemData); setIsOpen(false); }}
                    className="action-menu-item danger">🗑️ Eliminar</button>
                    )}
            </div>
          )}
        </div>
      );
    };

    // Resto de funciones (se mantienen igual)
    const handleViewEquipo = (itemId, itemData) => {
        console.log('Ver equipo:', itemId, itemData);
    };

//-------------------------------------------------------------------------------------------------------------




// ✅ FUNCIÓN 1: Dar de baja (para TODOS los usuarios)
const handleDarDeBaja = async (itemId, itemData) => {
    console.log('🚩 Dando de baja equipo:', itemId, itemData);
    if (!itemData) return;
    
    const confirmarBaja = window.confirm(
        `¿Estás seguro de que quieres dar de baja este equipo?\n\n` +
        `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
        `Serial: ${itemData.serie || 'N/A'}\n` +
        `Responsable: ${itemData.responsable || 'N/A'}\n\n` +
        `⚠️ El equipo se marcará como "BAJA" y aparecerá en la página de Equipos de Baja.`
    );
    if (!confirmarBaja) return;

    try {
        const fechaBaja = new Date().toISOString().split('T')[0];
        const resultado = await apiService.darDeBajaEquipo(itemData.serie, {
            fecha_baja: fechaBaja,
            equipo_reemplazo: ''
        });
        
        console.log('✅ Equipo dado de baja:', resultado);
        
        // Disparar evento para notificar a otras páginas
        const event = new CustomEvent('equipoDadoDeBaja', { 
            detail: { 
                serie: itemData.serie,
                resultado 
            }
        });
        window.dispatchEvent(event);
        
        // Recargar datos
        await cargarEquiposDesdeAPI();
        
        alert('✅ Equipo dado de baja correctamente. Aparecerá en la página de Equipos de Baja.');
        
    } catch (error) {
        console.error('❌ Error al dar de baja:', error);
        
        let mensajeError = 'Error al dar de baja el equipo: ';
        if (error.response?.status === 403) {
            mensajeError += 'No tienes permisos.';
        } else if (error.response?.status === 404) {
            mensajeError += 'El equipo no fue encontrado.';
        } else {
            mensajeError += error.message;
        }
        
        alert('❌ ' + mensajeError);
    }
};

// ✅ FUNCIÓN 2: Eliminar permanentemente (SOLO para Desarrolladora)
const handleEliminarPermanentemente = async (itemId, itemData) => {
    console.log('🗑️ Eliminando PERMANENTEMENTE equipo:', itemId, itemData);
    
    // Verificar rol (doble verificación)
    if (user?.rol !== 'Desarrolladora') {
        alert('❌ No tienes permisos para eliminar equipos permanentemente. Solo la Desarrolladora puede realizar esta acción.');
        return;
    }
    
    if (!itemData) return;

    const confirmarEliminacion = window.confirm(
        `🚨 ¿ESTÁS ABSOLUTAMENTE SEGURO de que quieres ELIMINAR PERMANENTEMENTE este equipo?\n\n` +
        `Esta acción NO se puede deshacer. El equipo será BORRADO COMPLETAMENTE de la base de datos.\n\n` +
        `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
        `Serial: ${itemData.serie || 'N/A'}\n` +
        `Responsable: ${itemData.responsable || 'N/A'}\n\n` +
        `⚠️ EL EQUIPO DESAPARECERÁ DE TODAS LAS LISTAS`
    );
    if (!confirmarEliminacion) return;

    const segundaConfirmacion = window.confirm(
        `🚨 ÚLTIMA ADVERTENCIA:\n\n` +
        `Vas a ELIMINAR PERMANENTEMENTE de la base de datos:\n` +
        `• ${itemData.tipo_equipo} - ${itemData.serie}\n` +
        `• ${itemData.marca} ${itemData.modelo}\n` +
        `• Responsable: ${itemData.responsable}\n\n` +
        `¿Continuar con la ELIMINACIÓN PERMANENTE?`
    );
    if (!segundaConfirmacion) return;

    try {
        console.log('🗑️ Iniciando eliminación permanente...');
        
        // ✅ PRIMERO: Limpiar de localStorage si existe allí
        const equiposPendientes = JSON.parse(localStorage.getItem('equipos_pendientes_completar') || '[]');
        const nuevosPendientes = equiposPendientes.filter(equipo => 
            equipo.serie !== itemData.serie
        );
        localStorage.setItem('equipos_pendientes_completar', JSON.stringify(nuevosPendientes));
        console.log('✅ Limpiado de localStorage');
        
        // ✅ LUEGO: Eliminar PERMANENTEMENTE de la BD
        const resultado = await apiService.eliminarEquipoPermanentemente(itemData.serie);
        
        console.log('✅ Equipo eliminado permanentemente:', resultado);
        
        // Disparar evento para notificar a otras páginas
        const event = new CustomEvent('equipoEliminadoPermanentemente', { 
            detail: { 
                serie: itemData.serie,
                resultado 
            }
        });
        window.dispatchEvent(event);
        
        // Recargar datos
        await cargarEquiposDesdeAPI(true);
        
        alert('✅ ' + (resultado.message || 'Equipo eliminado permanentemente de la base de datos'));
        
    } catch (error) {
        console.error('❌ Error al eliminar permanentemente:', error);
        
        let mensajeError = 'Error al eliminar el equipo: ';
        if (error.response?.status === 403) {
            mensajeError += 'No tienes permisos para eliminar equipos. Solo la Desarrolladora puede realizar esta acción.';
        } else if (error.response?.status === 404) {
            mensajeError += 'El equipo no fue encontrado en la base de datos.';
        } else if (error.response?.status === 500) {
            mensajeError += 'Error del servidor. Verifica que el backend tenga el endpoint /eliminar implementado.';
        } else if (error.message) {
            mensajeError += error.message;
        }
        
        alert('❌ ' + mensajeError);
    }
};





//-------------------------------------------------------------------------------------------------------------    

const handleEditEquipo = (itemId, itemData) => {
  console.log('🔄 Abriendo modal para editar equipo');
  
  // ✅ Buscar primero en equipos completos
  let equipoParaEditar = equipos.find(equipo => 
    equipo.serie === itemData.serie || 
    (equipo.id_temporal && equipo.id_temporal === itemData.id_temporal)
  );
  
  // ✅ Si no se encuentra, usar los datos de la tabla
  if (!equipoParaEditar) {
    console.log('⚠️ Equipo no encontrado en lista, usando datos de tabla');
    equipoParaEditar = { ...itemData };
  }
  
  // ✅ Asegurar campos básicos
  equipoParaEditar = {
    id: equipoParaEditar.id || equipoParaEditar.id_temporal || Date.now(),
    serie: equipoParaEditar.serie || itemData.serie || '',
    tipo_equipo: equipoParaEditar.tipo_equipo || itemData.tipo_equipo || 'PC',
    marca: equipoParaEditar.marca || itemData.marca || '',
    modelo: equipoParaEditar.modelo || itemData.modelo || '',
    ubicacion: equipoParaEditar.ubicacion || itemData.ubicacion || '',
    responsable: equipoParaEditar.responsable || itemData.responsable || '',
    estado: equipoParaEditar.estado || 'ACTIVO',
    
    // Campos específicos de la estructura
    ...equipoParaEditar
  };
  
// 

  console.log('🎯 Equipo listo para editar:', equipoParaEditar);
  setEquipoEditando(equipoParaEditar);
  setModalAbierto(true);
};

//-------------------------------------------------------------------------------------------------------------

const handleCerrarModal = () => {
        setModalAbierto(false);
        setEquipoEditando(null);
    };

//-------------------------------------------------------------------------------------------------------------

const handleGuardarEquipo = async (equipoActualizado) => {
  try {
    console.log('💾 Guardando equipo actualizado:', equipoActualizado);
    
    // ✅ SIMPLIFICADO: Solo manejar caso de edición exitosa
    if (equipoActualizado.success && equipoActualizado.message?.includes('actualizado')) {
      console.log('✅ Ya editado por editarEquipoUniversal');
      
      // Recargar datos
      await cargarEquiposDesdeAPI();
      
      // Cerrar modal
      handleCerrarModal();
      
      alert('✅ ' + equipoActualizado.message);
      return;
    }
    
    // ✅ Si llegamos aquí, es una edición manual que necesita procesarse
    if (!equipoActualizado.serie) {
      throw new Error('No se puede actualizar equipo sin serie');
    }
    
    // Usar la función de edición universal
    const resultado = await apiService.editarEquipoUniversal(equipoActualizado);
    
    console.log('✅ Equipo actualizado:', resultado);
    
    // Recargar datos
    await cargarEquiposDesdeAPI();
    
    // Cerrar modal
    handleCerrarModal();
    
    alert('✅ Equipo actualizado correctamente');
    
  } catch (error) {
    console.error('❌ Error actualizando equipo:', error);
    alert('❌ Error al actualizar el equipo: ' + error.message);
  }
};

//-------------------------------------------------------------------------------------------------------------

const handleAgregarEquipo = async (nuevoEquipo) => {
  try {
    console.log('🆕 Agregando equipo con registro universal:', nuevoEquipo);
    
    // ✅ Validar campos mínimos
    if (!nuevoEquipo.serie) {
      alert('❌ Error: El número de serie es obligatorio');
      return;
    }
    if (!nuevoEquipo.tipo_equipo) {
      alert('❌ Error: El tipo de equipo es obligatorio');
      return;
    }
    
    // ✅ Usar el NUEVO método de registro universal
    const resultado = await apiService.registrarEquipoUniversal(nuevoEquipo);
    console.log('✅ Equipo agregado:', resultado);
    
    // ✅ Recargar la lista de equipos
    await cargarEquiposDesdeAPI();
    
    // ✅ Cerrar modal y mostrar mensaje
    setModalAgregarAbierto(false);
    alert(`✅ ${resultado.message}\n\nEquipo listo para usar.`);
    
  } catch (error) {
    console.error('❌ Error al agregar equipo:', error);
    alert(`❌ Error: ${error.message}\n\nVerifica que el número de serie no esté duplicado.`);
  }
};

//-------------------------------------------------------------------------------------------------------------

    const tieneImagenValida = (fotoUrl) => {
        if (!fotoUrl) return false;
        if (typeof fotoUrl !== 'string') return false;
        if (fotoUrl === 'null' || fotoUrl === 'undefined' || fotoUrl === '') return false;
        const urlPattern = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
        return urlPattern.test(fotoUrl) || fotoUrl.startsWith('/') || fotoUrl.startsWith('http') || fotoUrl.startsWith('blob:');
    };




const handleFotosSubidas = async (fotosSubidas) => {
    console.log('✅ Fotos subidas exitosamente:', fotosSubidas);
    
    // ✅ 1. ACTUALIZAR LOS EQUIPOS CON LAS NUEVAS FOTOS
    const equiposActualizados = [...equiposSeleccionados];
    
    fotosSubidas.forEach(fotoSubida => {
        if (fotoSubida.url) {
            // Buscar equipo por ID o serie
            const equipoIndex = equiposActualizados.findIndex(equipo => 
                equipo.serie === fotoSubida.equipoId || 
                equipo.id === fotoSubida.equipoId
            );
            
            if (equipoIndex !== -1) {
                equiposActualizados[equipoIndex].foto_url = fotoSubida.url;
                console.log(`🔄 Equipo ${fotoSubida.equipoId} actualizado con nueva foto`);
            }
        }
    });
    
    // ✅ 2. ACTUALIZAR EL ESTADO
    setEquiposSeleccionados(equiposActualizados);
    
    // ✅ 3. CERRAR MODAL DE SUBIR FOTOS (ya debería estar cerrado)
    setShowModalSubirFotos(false);
    
    // ✅ 4. ESPERAR Y MOSTRAR FORMULARIO - ESTO ES CRÍTICO
    console.log('📋 Mostrando formulario después de subir fotos');
    
    // ❌ VERIFICA: ¿Está configurando el estado correctamente?
    setTimeout(() => {
        console.log('🎯 Abriendo ModalOpciones en 300ms...');
        console.log('   equiposSeleccionados:', equiposActualizados.length);
        console.log('   showModalOpciones se establecerá a: true');
        
        // ✅ FORZAR LA ACTUALIZACIÓN
        setShowModalOpciones(true);
    }, 300);
};




    const imprimirActaFinalConEquipos = async (equiposParaImprimir, conImagenes = true) => {
        try {
            setIsGenerandoActa(true);
            await apiService.imprimirActaEquipos(equiposParaImprimir, {
                conImagenes,
                responsable: user?.nombre_completo || 'Usuario',
                email: user?.email || '',
                area: user?.departamento || 'Sistemas'
            });
        } catch (error) {
            console.error('Error generando acta:', error);
            alert('Error al generar el acta: ' + error.message);
        } finally {
            setIsGenerandoActa(false);
        }
    };

//-------------------------------------------------------------------------------------------------------------

const imprimirActaFinal = async (conImagenes = true) => {
    try {
        console.log('🖨️ === INICIANDO PROCESO DE IMPRESIÓN ===');
        console.log(`📊 ${equiposSeleccionados.length} equipos seleccionados`);
        
        // ✅ PREPARAR LOS EQUIPOS
        const equiposProcesados = equiposSeleccionados.map(equipo => {
            return {
                ...equipo,
                tipo_equipo: equipo.tipo_equipo || 'PC',
                serie: equipo.serie || 'N/A',
                marca: equipo.marca || 'N/A',
                modelo: equipo.modelo || 'N/A',
                responsable: equipo.responsable || 'Sin asignar',
                ubicacion: equipo.ubicacion || 'Sin ubicación',
                foto_url: equipo.foto_url || null,
                estado: equipo.estado || 'BUENO',
                placa: equipo.placa || `PLACA-${equipo.serie || 'N/A'}`
            };
        });
        
        console.log('✅ Equipos procesados para impresión:', equiposProcesados.length);
        
        if (conImagenes) {
            console.log('📸 Modo: IMPRIMIR CON IMÁGENES');
            
            const equiposSinFoto = equiposProcesados.filter(equipo => {
                const tieneFoto = equipo.foto_url && 
                    equipo.foto_url !== '' && 
                    equipo.foto_url !== 'null' && 
                    equipo.foto_url !== null;
                return !tieneFoto;
            });
            
            console.log(`📊 ${equiposSinFoto.length} equipos sin foto de ${equiposProcesados.length} total`);
            
            // ✅ CRÍTICO: Solo mostrar ModalOpciones si hay equipos sin foto
            if (equiposSinFoto.length > 0) {
                console.log('⚠️ Hay equipos sin foto - Mostrando opciones');
                setEquiposSeleccionados(equiposProcesados);
                setShowModalOpciones(true);
            } else {
                console.log('✅ Todos tienen foto - Ir directamente al formulario');
                // Ir directamente al formulario
                setEquiposSeleccionados(equiposProcesados);
                setShowModalOpciones(true);
            }
            
        } else {
            console.log('🖨️ Modo: IMPRIMIR SIN IMÁGENES');
            // Para sin imágenes, usar la función existente
            await imprimirActaFinalConEquipos(equiposProcesados, false);
        }
        
    } catch (error) {
        console.error('❌ Error en imprimirActaFinal:', error);
        alert('Error al preparar la impresión: ' + error.message);
    }
};

//-------------------------------------------------------------------------------------------------------------

    const handleImprimirClick = () => {
        if (equiposFiltrados.length === 0) {
            alert('No hay equipos para imprimir con los filtros actuales');
            return;
        }
        setShowModalSeleccion(true);
    };

    const handleCancelarImpresion = () => {
        setEquiposSeleccionados([]);
        setShowModalSeleccion(false);
        setShowModalOpciones(false);
        setShowModalSubirFotos(false);
        setIsGenerandoActa(false);
    };

const handleConfirmarSeleccion = (equiposSeleccionadosModal) => {
    console.log('🔴🔴🔴 DEBUG handleConfirmarSeleccion INICIADO');
    console.log('🔴 Equipos recibidos:', equiposSeleccionadosModal);
    
    if (!equiposSeleccionadosModal || equiposSeleccionadosModal.length === 0) {
        alert('Por favor selecciona al menos un equipo para imprimir');
        return;
    }

    // Verificar si hay equipos sin imagen
    const equiposSinImagen = equiposSeleccionadosModal.filter(equipo => {
        const tieneFoto = equipo.foto_url && 
            equipo.foto_url !== '' && 
            equipo.foto_url !== 'null' && 
            equipo.foto_url !== null;
        return !tieneFoto;
    });

    console.log('🔴 Total equipos:', equiposSeleccionadosModal.length);
    console.log('🔴 Equipos sin imagen:', equiposSinImagen.length);

    setEquiposSeleccionados(equiposSeleccionadosModal);
    setShowModalSeleccion(false);
    
    // ✅ CRÍTICO: Si hay equipos sin imagen, mostrar modal de opciones
    if (equiposSinImagen.length > 0) {
        console.log('🔴 MOSTRANDO ModalOpciones (hay equipos sin imagen)');
        setShowModalOpciones(true);
    } else {
        // ✅ Si todos tienen imagen, mostrar FORMULARIO primero
        console.log('🔴 TODOS tienen imagen - Mostrando formulario directo');
        
        // Forzar que se muestre el formulario
        setTimeout(() => {
            console.log('🔴 Abriendo ModalOpciones con modoFormularioDirecto=true');
            setShowModalOpciones(true);
        }, 100);
    }
};

//-------------------------------------------------------------------------------------------------------------

// ✅ FUNCIÓN RESTAURADA: handleImprimirConImagenes
const handleImprimirConImagenes = () => {
    console.log('📸 Usuario eligió AGREGAR FOTOS faltantes');
    
    // Filtrar solo los equipos que NO tienen imagen
    const equiposSinFoto = equiposSeleccionados.filter(equipo => {
        const tieneFoto = equipo.foto_url && 
            equipo.foto_url !== '' && 
            equipo.foto_url !== 'null' && 
            equipo.foto_url !== null;
        return !tieneFoto;
    });
    
    console.log('📋 Equipos que necesitan foto:', equiposSinFoto);
    
    // Cerrar modal de opciones
    setShowModalOpciones(false);
    
    // ✅ CRÍTICO: Mostrar modal para SUBIR FOTOS
    setEquiposParaSubirFotos(equiposSinFoto);
    setShowModalSubirFotos(true);
};

// ✅ FUNCIÓN RESTAURADA: handleImprimirSinImagenes
const handleImprimirSinImagenes = () => {
    console.log('🖨️ Usuario eligió imprimir SIN IMÁGENES');
    
    // Cerrar modal de opciones
    setShowModalOpciones(false);
    
    // Usar la función que recibe equipos directamente
    imprimirActaFinalConEquipos(equiposSeleccionados, false);
};






//-------------------------------------------------------------------------------------------------------------

    const limpiarFiltros = () => {
        setFiltros({
            area: '',
            ubicacion: '',
            responsable: '',
            serie: '',
            ip: ''
        });
        setBusqueda('');
        setPaginaActual(1);
    };

    const formatearValorDinamico = (valor, tipo = 'texto') => {
        if (valor === null || valor === undefined || valor === '') {
            return '-';
        }
        switch (tipo) {
            case 'imagen':
                return tieneImagenValida(valor) ? (
                    <img src={valor} alt="Equipo" className="imagen-tabla"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'inline';
                        }}
                    />
                ) : (
                    <span className="sin-imagen">📷</span>
                );
            case 'fecha':
                try {
                    return new Date(valor).toLocaleDateString('es-ES');
                } catch {
                    return valor;
                }
            case 'estado':
                const estado = valor?.toLowerCase();
                if (estado === 'activo') return '✅ Activo';
                if (estado === 'inactivo') return '❌ Inactivo';
                if (estado === 'baja') return '🚩 Baja';
                if (estado === 'mantenimiento') return '🔧 Mantenimiento';
                return valor;
            case 'ip':
                return valor && typeof valor === 'string' ? valor : '-';
            default:
                return valor && typeof valor === 'string' ? valor : String(valor || '-');
        }
    };

//----- EXPORTAR A EXCEL ----//

// ✅ FUNCIÓN MEJORADA: Exportar a Excel con formato profesional
const exportarAExcel = async () => {
    try {
        // Verificar si hay datos
        if (equiposFiltrados.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // ✅ IMPORTACIÓN CORREGIDA
        let ExcelJS;
        try {
            const excelModule = await import('exceljs');
            ExcelJS = excelModule.default || excelModule;
        } catch (importError) {
            console.error('❌ Error importando exceljs:', importError);
            alert('Error: No se pudo cargar la librería Excel. Usando formato CSV...');
            exportarComoCSV();
            return;
        }

        const workbook = new ExcelJS.Workbook();
        
        // Configurar propiedades del documento
        workbook.creator = 'Sistema de Inventario';
        workbook.lastModifiedBy = 'Sistema';
        workbook.created = new Date();
        workbook.modified = new Date();
        
        // Crear hoja de trabajo
        const worksheet = workbook.addWorksheet(`Equipos ${tipoSeleccionado}`);

        // Obtener estructura de columnas
        const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
        
        // ✅ VERIFICAR QUE TENEMOS ESTRUCTURA
        if (!estructura || estructura.length === 0) {
            console.warn('⚠️ No se encontró estructura para el tipo:', tipoSeleccionado);
            // Usar estructura básica por defecto
            const estructuraBasica = [
                { label: 'TIPO', campo: 'tipo_equipo', tipo: 'texto' },
                { label: 'SERIAL', campo: 'serie', tipo: 'texto' },
                { label: 'MARCA', campo: 'marca', tipo: 'texto' },
                { label: 'MODELO', campo: 'modelo', tipo: 'texto' },
                { label: 'UBICACIÓN', campo: 'ubicacion', tipo: 'texto' },
                { label: 'RESPONSABLE', campo: 'responsable', tipo: 'texto' },
                { label: 'ESTADO', campo: 'estado', tipo: 'estado' }
            ];
            return crearExcelConEstructura(workbook, worksheet, estructuraBasica);
        }
        
        return crearExcelConEstructura(workbook, worksheet, estructura);
        
    } catch (error) {
        console.error('❌ Error exportando a Excel:', error);
        alert('Error al exportar a Excel: ' + error.message);
        
        // ✅ FALLBACK: Exportar como CSV si falla Excel
        exportarComoCSV();
    }
};

// ✅ FUNCIÓN AUXILIAR PARA CREAR EXCEL
const crearExcelConEstructura = async (workbook, worksheet, estructura) => {
    try {
        // ✅ DEFINIR ESTILOS PROFESIONALES CON TUS COLORES
        const styles = {
            header: {
                fill: {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF0D4014' } // Verde oscuro de tu tema
                },
                font: {
                    color: { argb: 'FFFFFFFF' },
                    bold: true,
                    size: 11,
                    name: 'Arial'
                },
                border: {
                    top: { style: 'thin', color: { argb: 'FF728C14' } },
                    left: { style: 'thin', color: { argb: 'FF728C14' } },
                    bottom: { style: 'thin', color: { argb: 'FF728C14' } },
                    right: { style: 'thin', color: { argb: 'FF728C14' } }
                },
                alignment: {
                    vertical: 'middle',
                    horizontal: 'center'
                }
            },
            normalRow: {
                font: {
                    size: 10,
                    name: 'Arial'
                },
                border: {
                    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
                }
            },
            pendienteRow: {
                fill: {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFFF9E6' } // Amarillo claro para pendientes
                },
                font: {
                    size: 10,
                    name: 'Arial',
                    color: { argb: 'FF92400E' }
                }
            },
            highlight: {
                fill: {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF0F4F8' } // Gris azulado claro
                }
            }
        };

        // ✅ AGREGAR ENCABEZADOS
        const headers = estructura.map(col => col.label);
        const headerRow = worksheet.addRow(headers);
        
        // Aplicar estilos a los encabezados
        headerRow.eachCell((cell) => {
            cell.style = styles.header;
        });

        // ✅ AGREGAR DATOS CON FORMATO CONDICIONAL
        equiposFiltrados.forEach((equipo, rowIndex) => {
            const rowData = estructura.map(columna => {
                const valor = equipo[columna.campo] || '';
                
                // Formatear valores especiales
                if (columna.tipo === 'boolean') {
                    return valor === true || valor === 'SI' || valor === 'Si' || valor === 'si' ? 'SÍ' : 'NO';
                }
                
                if (columna.tipo === 'fecha' && valor) {
                    try {
                        return new Date(valor).toLocaleDateString('es-ES');
                    } catch {
                        return valor;
                    }
                }
                
                if (columna.tipo === 'estado') {
                    return String(valor).toUpperCase();
                }
                
                return valor;
            });
            
            const row = worksheet.addRow(rowData);
            
            // ✅ APLICAR ESTILOS CONDICIONALES
            const esPendiente = !equipo.responsable || 
                               equipo.responsable === 'PENDIENTE' ||
                               !equipo.ubicacion;
            
            // Estilo base para la fila
            row.eachCell((cell, colNumber) => {
                const cellStyle = esPendiente ? 
                    { ...styles.normalRow, ...styles.pendienteRow } : 
                    styles.normalRow;
                
                // Aplicar estilo base
                Object.assign(cell.style, cellStyle);
                
                // Resaltar filas pares (pero no las pendientes)
                if (rowIndex % 2 === 0 && !esPendiente) {
                    cell.fill = styles.highlight.fill;
                }
                
                // Alineación específica por tipo de dato
                const columna = estructura[colNumber - 1];
                if (columna && (columna.tipo === 'boolean' || columna.tipo === 'estado')) {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' };
                }
            });
        });

        // ✅ CONFIGURAR ANCHOS DE COLUMNA AUTOMÁTICAMENTE
        const minWidth = 10;
        const maxWidth = 30;
        
        worksheet.columns = headers.map((header, index) => {
            // Calcular ancho basado en el contenido
            let maxLength = header.length;
            
            // Buscar la celda más larga en esta columna
            worksheet.eachRow({ includeEmpty: false }, (row) => {
                const cell = row.getCell(index + 1);
                if (cell.value) {
                    const cellLength = String(cell.value).length;
                    if (cellLength > maxLength) {
                        maxLength = cellLength;
                    }
                }
            });
            
            const width = Math.min(Math.max(maxLength, minWidth), maxWidth);
            
            return { 
                width, 
                style: styles.normalRow 
            };
        });

        // ✅ CONGELAR PANEL (encabezados siempre visibles)
        worksheet.views = [
            {
                state: 'frozen',
                xSplit: 0,
                ySplit: 1,
                activeCell: 'A2'
            }
        ];

        // ✅ AGREGAR INFORMACIÓN ADICIONAL
        const lastRow = worksheet.rowCount;
        worksheet.mergeCells(`A${lastRow + 1}:${String.fromCharCode(64 + headers.length)}${lastRow + 1}`);
        
        const infoCell = worksheet.getCell(`A${lastRow + 1}`);
        infoCell.value = `Reporte generado el ${new Date().toLocaleDateString('es-ES')} - Total de equipos: ${equiposFiltrados.length}`;
        infoCell.font = { 
            italic: true, 
            size: 9, 
            color: { argb: 'FF666666' } 
        };
        infoCell.alignment = { horizontal: 'center' };

        // ✅ GENERAR Y DESCARGAR ARCHIVO
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        const fecha = new Date().toISOString().split('T')[0];
        const nombreArchivo = `Inventario_${tipoSeleccionado}_${fecha}.xlsx`;
        
        link.download = nombreArchivo;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log(`✅ Excel exportado exitosamente: ${nombreArchivo}`);
        alert(`✅ Exportados ${equiposFiltrados.length} equipos a Excel\n\nArchivo: ${nombreArchivo}`);
        
    } catch (error) {
        console.error('❌ Error creando Excel:', error);
        throw error;
    }
};

// ✅ FUNCIÓN DE FALLBACK: Exportar como CSV (simplificada)
const exportarComoCSV = () => {
    try {
        if (equiposFiltrados.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        const estructura = obtenerEstructuraPorTipo(tipoSeleccionado) || [
            { label: 'TIPO', campo: 'tipo_equipo' },
            { label: 'SERIAL', campo: 'serie' },
            { label: 'MARCA', campo: 'marca' },
            { label: 'MODELO', campo: 'modelo' },
            { label: 'UBICACIÓN', campo: 'ubicacion' },
            { label: 'RESPONSABLE', campo: 'responsable' },
            { label: 'ESTADO', campo: 'estado' }
        ];

        const datosParaExportar = equiposFiltrados.map(equipo => {
            const fila = {};
            estructura.forEach(columna => {
                if (columna.campo !== 'acciones' && columna.tipo !== 'imagen') {
                    fila[columna.label] = equipo[columna.campo] || '';
                }
            });
            return fila;
        });

        if (datosParaExportar.length === 0) {
            alert('No hay datos válidos para exportar');
            return;
        }

        const cabeceras = Object.keys(datosParaExportar[0]);
        const filas = datosParaExportar.map(obj => 
            cabeceras.map(header => {
                const valor = obj[header] || '';
                return `"${String(valor).replace(/"/g, '""')}"`;
            }).join(',')
        ).join('\n');
        
        const csv = `${cabeceras.join(',')}\n${filas}`;
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        const fecha = new Date().toISOString().split('T')[0];
        link.download = `equipos_${tipoSeleccionado}_${fecha}.csv`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        alert(`✅ Exportados ${equiposFiltrados.length} equipos a CSV\n\nArchivo: equipos_${tipoSeleccionado}_${fecha}.csv`);
        
    } catch (error) {
        console.error('❌ Error exportando a CSV:', error);
        alert('Error al exportar a CSV: ' + error.message);
    }
};


//----- FIN EXPORTAR A EXCEL ----//

    // Paginación
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const equiposPaginados = equiposFiltrados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(equiposFiltrados.length / itemsPorPagina);

    const cambiarPagina = (numeroPagina) => {
        setPaginaActual(numeroPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Efectos
    useEffect(() => {
        cargarEquiposDesdeAPI();
    }, []);

    useEffect(() => {
        if (tipoSeleccionado) {
            const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
            console.log('🔍 Estructura para', tipoSeleccionado, ':', estructura);
        }
    }, [tipoSeleccionado]);

    useEffect(() => {
        if (!loading && equiposFiltrados.length > 0) {
            console.log('📊 Tabla lista con', equiposFiltrados.length, 'equipos');
        }
    }, [equiposFiltrados, equiposPaginados, tipoSeleccionado, loading]);

    const estadisticas = calcularEstadisticas();

    return (
        <DashboardLayout>
            <div className="equipos-container">
                <h1 className="equipos-title">💻 Buscar Equipos 🔍</h1>
                <p className="equipos-subtitle">
                    Selecciona un tipo de equipo para ver el inventario detallado
                </p>
                
                <div className="equipos-content">
                    {error && (
                        <div className="warning-banner">
                            <p>⚠️ {error}</p>
                            <button className="btn-reintentar" onClick={cargarEquiposDesdeAPI}>
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* Selector de Tipo de Equipo */}
                    <section className="selector-tipo-section">
                        <div className="tipos-grid">
                            {tiposEquipos.map(tipo => (
                                <button key={tipo}
                                    className={`tipo-btn ${tipo === tipoSeleccionado ? 'active' : ''} ${tipoEquipoTieneIP() && ['PC', 'LAPTOP', 'ROUTER_INTERNET', 'SWITCH'].includes(tipo) ? 'con-ip' : ''}`}
                                    onClick={() => { setTipoSeleccionado(tipo); setPaginaActual(1); }}
                                >
                                    {tipo.replace(/_/g, ' ')}
                                    {tipoEquipoTieneIP() && ['PC', 'LAPTOP', 'ROUTER_INTERNET', 'SWITCH'].includes(tipo) && (
                                        <span style={{fontSize: '0.7rem', marginLeft: '5px'}}>🌐</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Estadísticas - CON BOTONES CLICKEABLES */}
                    <section className="estadisticas-section">
                        <div className="estadisticas-grid">
                            <div className="stat-card">
                                <div className="stat-number">{estadisticas.total}</div>
                                <div className="stat-label">Total {tipoSeleccionado.replace(/_/g, ' ')}</div>
                            </div>
                            <div className="stat-card warning clickable" 
                                 onClick={() => abrirModalEstadistica('informacion_incompleta', 'Equipos con Información Incompleta')}>
                                <div className="stat-number">{estadisticas.informacionIncompleta}</div>
                                <div className="stat-label">Información Incompleta <span className="click-icon">👁️</span></div>
                            </div>
                            <div className="stat-card danger clickable"
                                 onClick={() => abrirModalEstadistica('responsables_pendientes', 'Equipos sin Responsable')}>
                                <div className="stat-number">{estadisticas.responsablesPendientes}</div>
                                <div className="stat-label">Responsables pendientes <span className="click-icon">👁️</span></div>
                            </div>
                            <div className="stat-card info clickable"
                                 onClick={() => abrirModalEstadistica('ubicaciones_pendientes', 'Equipos sin Ubicación')}>
                                <div className="stat-number">{estadisticas.ubicacionesPendientes}</div>
                                <div className="stat-label">Ubicaciones pendientes <span className="click-icon">👁️</span></div>
                            </div>
                        </div>
                    </section>

                    {/* Resto del código (filtros, tabla, paginación) se mantiene igual */}
                    <section className="filtros-section">
                        <div className="filtros-header">
                            <h3>Filtros y Búsqueda</h3>
                            <div className="filtros-actions">
                                <button className="btn-limpiar" onClick={limpiarFiltros}>🗑️ Limpiar Filtros</button>
                                <button className="btn-exportar" onClick={exportarAExcel}>📊 Exportar a Excel</button>
                            </div>
                        </div>
                        
                        <div className="busqueda-rapida">
                            <input type="text" placeholder="🔍 Buscar en todos los campos..."
                                value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPaginaActual(1); }}
                                className="input-busqueda"/>
                        </div>

                        <div className="filtros-avanzados">
                            <div className="filtro-group"><label>Área Dependiente:</label>
                                <input type="text" value={filtros.area}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, area: e.target.value })); setPaginaActual(1); }}
                                    placeholder="Filtrar por área..."/></div>
                            <div className="filtro-group"><label>Ubicación:</label>
                                <input type="text" value={filtros.ubicacion}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, ubicacion: e.target.value })); setPaginaActual(1); }}
                                    placeholder="Filtrar por ubicación..."/></div>
                            <div className="filtro-group"><label>Responsable:</label>
                                <input type="text" value={filtros.responsable}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, responsable: e.target.value })); setPaginaActual(1); }}
                                    placeholder="Filtrar por responsable..."/></div>
                            <div className="filtro-group"><label>Serial:</label>
                                <input type="text" value={filtros.serie}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, serie: e.target.value })); setPaginaActual(1); }}
                                    placeholder="Filtrar por serial..."/></div>
                            
                            {tipoEquipoTieneIP() && (
                                <div className="filtro-group"><label>Dirección IP:</label>
                                    <input type="text" value={filtros.ip}
                                        onChange={(e) => { setFiltros(prev => ({ ...prev, ip: e.target.value })); setPaginaActual(1); }}
                                        placeholder="Filtrar por IP..." className="filtro-ip"/></div>
                            )}
                        </div>
                    </section>



                    {/* Acciones Rápidas */}
                    <section className="acciones-rapidas-section">
                        <div className="acciones-card">
                            <h3>¿Deseas Agregar otro Equipo? O Imprimir un Acta?</h3>
                            <div className="acciones-buttons">
                                <button className="btn-agregar" onClick={() => setModalAgregarAbierto(true)}
                                    disabled={isGenerandoActa}>➕ Agregar Equipo</button>
                                <button className="btn-imprimir" onClick={handleImprimirClick}
                                    disabled={isGenerandoActa || equiposFiltrados.length === 0}>
                                    {isGenerandoActa ? '🔄 Generando...' : '🖨️ Imprimir Acta'}
                                </button>
                            </div>
                            {isGenerandoActa && (
                                <div className="generando-info">⏳ Generando acta, por favor espere...</div>
                            )}
                        </div>
                    </section>



                    {/* Lista de Equipos */}
                    <section className="lista-equipos-section">
                        <div className="section-header">
                            <h2>LISTA DE EQUIPOS - {tipoSeleccionado.replace(/_/g, ' ')}</h2>
                            <div className="resultados-info">
                                Mostrando {equiposPaginados.length} de {equiposFiltrados.length} equipos
                                <span className="scroll-hint">← Desliza horizontalmente para ver más columnas →</span>
                            </div>
                        </div>
                        
                        {loading ? (
                            <div className="loading">
                                <div className="spinner"></div>
                                <p>Cargando equipos desde el servidor...</p>
                            </div>
                        ) : equiposFiltrados.length === 0 ? (
                            <div className="no-equipos">
                                <p>No hay equipos de tipo {tipoSeleccionado} que coincidan con los filtros.</p>
                            </div>
                        ) : (
                            <>
                                <div className="tabla-container-fijo">
                                    <table className="tabla-equipos-mejorada">
                                        <thead>
                                            <tr>
                                                {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, index) => (
                                                    <th key={`col-${index}`} 
                                                        className={columna.fija ? 'columna-fija' : 'columna-dinamica'}
                                                        title={columna.label}>
                                                        {columna.label}
                                                    </th>
                                                ))}
                                                <th className="columna-acciones">ACCIONES</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {equiposPaginados.map((equipo, index) => {
                                                return (
                                                <tr key={index} className={(!equipo.responsable) ? 'fila-pendiente' : ''}>
                                                    {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, colIndex) => (
                                                        <td key={`celda-${index}-${colIndex}`} 
                                                            className={columna.fija ? 'columna-fija' : 'columna-dinamica'}>
                                                            {formatearValorDinamico(equipo[columna.campo], columna.tipo)}
                                                        </td>
                                                    ))}
                                                    <td className="columna-acciones">
                                                        <div className="acciones-tabla">
                                                            <ActionMenu 
                                                                onView={handleViewEquipo}
                                                                onEdit={handleEditEquipo}
                                                                onPrint={handleDarDeBaja}          // ← CAMBIADO AQUÍ
                                                                onDelete={handleEliminarPermanentemente}  // ← CAMBIADO AQUÍ
                                                                itemId={equipo.serie}  
                                                                itemData={equipo}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                                );
                                            })}
                                            
                                            {equiposPaginados.length < itemsPorPagina && 
                                                Array.from({ length: itemsPorPagina - equiposPaginados.length }).map((_, index) => (
                                                    <tr key={`empty-${index}`} className="fila-vacia">
                                                        {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, colIndex) => (
                                                            <td key={`empty-${index}-${colIndex}`}>&nbsp;</td>
                                                        ))}
                                                        <td className="columna-acciones">&nbsp;</td>
                                                    </tr>
                                                ))
                                            }
                                        </tbody>
                                    </table>
                                </div>

                                {totalPaginas > 1 && (
                                    <div className="paginacion-mejorada">
                                        <div className="info-paginacion">
                                            Página {paginaActual} de {totalPaginas} • 
                                            Equipos {indexPrimerItem + 1}-{Math.min(indexUltimoItem, equiposFiltrados.length)} de {equiposFiltrados.length}
                                        </div>
                                        
                                        <div className="controles-paginacion">
                                            <button onClick={() => cambiarPagina(paginaActual - 1)}
                                                disabled={paginaActual === 1} className="btn-paginacion">◀ Anterior</button>
                                            
                                            <div className="numeros-pagina">
                                                {Array.from({ length: Math.min(totalPaginas, 5) }, (_, i) => {
                                                    let pagina;
                                                    if (totalPaginas <= 5) pagina = i + 1;
                                                    else if (paginaActual <= 3) pagina = i + 1;
                                                    else if (paginaActual >= totalPaginas - 2) pagina = totalPaginas - 4 + i;
                                                    else pagina = paginaActual - 2 + i;
                                                    
                                                    return (
                                                        <button key={pagina} onClick={() => cambiarPagina(pagina)}
                                                            className={`btn-pagina ${paginaActual === pagina ? 'active' : ''}`}>
                                                            {pagina}
                                                        </button>
                                                    );
                                                })}
                                                
                                                {totalPaginas > 5 && (<>
                                                    <span className="puntos-suspensivos">...</span>
                                                    <button onClick={() => cambiarPagina(totalPaginas)}
                                                        className={`btn-pagina ${paginaActual === totalPaginas ? 'active' : ''}`}>
                                                        {totalPaginas}
                                                    </button>
                                                </>)}
                                            </div>
                                            
                                            <button onClick={() => cambiarPagina(paginaActual + 1)}
                                                disabled={paginaActual === totalPaginas} className="btn-paginacion">
                                                Siguiente ▶
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>

                {/* MODALES EXISTENTES */}
                <ModalEmergente isOpen={modalAbierto} onClose={handleCerrarModal}
                    equipo={equipoEditando} modo="gestionar" onGuardar={handleGuardarEquipo}/>
                <ModalAgregarEquipo isOpen={modalAgregarAbierto} onClose={() => setModalAgregarAbierto(false)}
                    onGuardar={handleAgregarEquipo} tipoEquipoSeleccionado={tipoSeleccionado}/>
                <ModalSeleccionEquipos isOpen={showModalSeleccion} onClose={handleCancelarImpresion}
                    equipos={equiposFiltrados} onConfirm={handleConfirmarSeleccion}/>
                <ModalOpcionesImpresion 
                    isOpen={showModalOpciones} 
                    onClose={handleCancelarImpresion}
                    equipos={equiposSeleccionados} 
                    onImprimir={handleImprimirConImagenes}
                    onContinuarSinImagen={handleImprimirSinImagenes}
                    modoFormularioDirecto={
                        equiposSeleccionados.length > 0 && 
                        equiposSeleccionados.every(equipo => {
                            const tieneFoto = equipo.foto_url && 
                                equipo.foto_url !== '' && 
                                equipo.foto_url !== 'null' && 
                                equipo.foto_url !== null;
                            return tieneFoto;
                        })
                    } 
                />
                {/* ✅ VERIFICA QUE ESTÉ BIEN CONECTADO */}
<ModalSubirFotos
    isOpen={showModalSubirFotos}
    onClose={handleCancelarImpresion}
    equipos={equiposParaSubirFotos}
    onFotosSubidas={handleFotosSubidas}
/>

                {/* ✅ NUEVO MODAL PARA ESTADÍSTICAS */}
                {modalEstadisticaAbierto && (
                    <div className="modal-estadistica-overlay">
                        <div className="modal-estadistica-contenedor">
                            <div className="modal-estadistica-header">
                                <h3>{tituloModalEstadistica} ({equiposFiltradosEstadistica.length})</h3>
                                <button className="btn-cerrar-modal" onClick={cerrarModalEstadistica}>×</button>
                            </div>
                            
                            <div className="modal-estadistica-body">
                                {equiposFiltradosEstadistica.length === 0 ? (
                                    <div className="sin-equipos">
                                        <p>🎉 ¡Excelente! No hay equipos en esta categoría.</p>
                                    </div>
                                ) : (
                                    <div className="lista-equipos-estadistica">
                                        {equiposFiltradosEstadistica.map((equipo, index) => {
                                            // Determinar tipo de problema
                                            let problema = '';
                                            if (tipoEstadistica === 'informacion_incompleta') {
                                                problema = 'Información incompleta';
                                            } else if (tipoEstadistica === 'responsables_pendientes') {
                                                problema = 'Sin responsable asignado';
                                            } else if (tipoEstadistica === 'ubicaciones_pendientes') {
                                                problema = 'Sin ubicación asignada';
                                            }
                                            
                                            return (
                                                <div key={index} className="equipo-item-estadistica">
                                                    <div className="equipo-item-header">
                                                        <h4>{equipo.tipo_equipo || 'EQUIPO'}</h4>
                                                        <span className="badge-estadistica" style={{ 
                                                            backgroundColor: tipoEstadistica === 'informacion_incompleta' ? '#f59e0b' : 
                                                                           tipoEstadistica === 'responsables_pendientes' ? '#ef4444' : '#f97316'
                                                        }}>
                                                            {problema}
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="equipo-item-info">
                                                        <div><strong>Serial:</strong> {equipo.serie || 'N/A'}</div>
                                                        <div><strong>Marca/Modelo:</strong> {equipo.marca || 'N/A'} {equipo.modelo || 'N/A'}</div>
                                                        <div><strong>Responsable:</strong> {equipo.responsable || 'No asignado'}</div>
                                                        <div><strong>Ubicación:</strong> {equipo.ubicacion || 'No asignada'}</div>
                                                        {equipo.observaciones && (
                                                            <div><strong>Observaciones:</strong> {equipo.observaciones}</div>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="equipo-item-actions">
                                                        <button className="btn-accion-pequeno"
                                                            onClick={() => {
                                                                cerrarModalEstadistica();
                                                                handleEditEquipo(equipo.serie, equipo);
                                                            }}>
                                                            ✏️ Editar
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                            
                            <div className="modal-estadistica-footer">
                                <button className="btn-cerrar" onClick={cerrarModalEstadistica}>
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default EquiposPage;