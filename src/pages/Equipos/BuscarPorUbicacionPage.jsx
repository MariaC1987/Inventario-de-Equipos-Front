import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiService from '../../services/apiService';
import { estructurasTabla, obtenerEstructuraPorTipo } from '../../components/equipos/estructurasTabla';
import { ubicacionesPredeterminadas } from '../Dashboard/components/config/estructurasEquipos';
import ModalEmergente from '../Dashboard/components/ModalEmergente';
import ModalAgregarEquipo from '../Dashboard/components/ModalAgregarEquipo';
import ModalSeleccionEquipos from '../../components/equipos/ModalSeleccionEquipos';
import ModalOpcionesImpresion from '../../components/equipos/ModalOpcionesImpresion';
import ModalSubirFotos from '../../components/equipos/ModalSubirFotos';
import './BuscarPorUbicacionPage.css';
import { useAuth } from '../../contexts/AuthContext';

const BuscarPorUbicacionPage = () => {
    // Estados principales
    const [equipos, setEquipos] = useState([]);
    const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState('TODAS');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filtroUbicacion, setFiltroUbicacion] = useState('');
    const { user, getUserAvatar } = useAuth();

    // Filtros
    const [filtros, setFiltros] = useState({
        area: '',
        ubicacionEspecifica: '',
        responsable: '',
        serie: '',
        tipoEquipo: ''
    });

    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [itemsPorPagina] = useState(10);

    // Estados para modales
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoEditando, setEquipoEditando] = useState(null);
    const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);
    const [showModalSeleccion, setShowModalSeleccion] = useState(false);
    const [showModalOpciones, setShowModalOpciones] = useState(false);
    const [showModalSubirFotos, setShowModalSubirFotos] = useState(false);
    const [equiposSeleccionados, setEquiposSeleccionados] = useState([]);
    const [equiposParaSubirFotos, setEquiposParaSubirFotos] = useState([]);
    const [isGenerandoActa, setIsGenerandoActa] = useState(false);
    const [modalDetallesAbierto, setModalDetallesAbierto] = useState(false);
    const [equipoViendo, setEquipoViendo] = useState(null);

    // ✅ NUEVOS ESTADOS PARA MODAL DE ESTADÍSTICAS
    const [modalEstadisticaAbierto, setModalEstadisticaAbierto] = useState(false);
    const [tipoEstadistica, setTipoEstadistica] = useState('');
    const [equiposFiltradosEstadistica, setEquiposFiltradosEstadistica] = useState([]);
    const [tituloModalEstadistica, setTituloModalEstadistica] = useState('');


//--------------------------------------------------------------------------------------------------------

    // ✅ Cargar equipos desde API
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

//----------------------------------------------------------------------------------------



//--------------------------------------------------------------------------------------------------------

    // ActionMenu
    const ActionMenu = ({ onView, onEdit, onPrint, itemId, itemData }) => {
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
    
    //-----    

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

    //----    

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
                    // En la definición del ActionMenu (dentro del componente)
<div className="action-menu-dropdown izquierda" style={getDropdownStyle()}>
    <button onClick={() => { onView(itemId, itemData); setIsOpen(false); }}
        className="action-menu-item">👁️ Ver Detalles</button>
    <button onClick={() => { onEdit(itemId, itemData); setIsOpen(false); }}
        className="action-menu-item">✏️ Editar</button>
    <button onClick={() => { onPrint(itemId, itemData); setIsOpen(false); }}  // ← AQUÍ se usa onPrint
        className="action-menu-item">🚩 Dar de Baja</button>
</div>
                )}
            </div>
        );
    };

    // ✅ FUNCIÓN MEJORADA: Calcular estadísticas con equipos específicos
    const calcularEstadisticas = () => {
        const equiposDeUbicacion = ubicacionSeleccionada === 'TODAS'
            ? equiposFiltrados
            : equiposFiltrados.filter(equipo =>
                equipo.ubicacion && equipo.ubicacion.includes(ubicacionSeleccionada)
            );

        const tiposUnicos = [...new Set(equiposDeUbicacion
            .map(equipo => equipo.tipo_equipo)
            .filter(Boolean)
        )].length;

        // Equipos que NO requieren responsable
        const equiposSinResponsablePermitido = [
            'RADIOS_SEGURIDAD', 'DECODIFICADOR', 'VARIOS', 'CAMARA',
            'NV_DVR', 'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH'
        ];

        // Arrays para guardar equipos específicos
        const equiposConResponsableArr = [];
        const equiposSinResponsableArr = [];
        const equiposIncompletosArr = [];

        equiposDeUbicacion.forEach(equipo => {
            const tipo = (equipo.tipo_equipo || '').toUpperCase();
            const necesitaResponsable = !equiposSinResponsablePermitido.includes(tipo);

            // Verificar responsable (solo si lo necesita)
            if (necesitaResponsable) {
                const tieneResponsable = equipo.responsable &&
                    equipo.responsable.toString().trim() !== '' &&
                    !equipo.responsable.toString().toLowerCase().includes('sin') &&
                    !equipo.responsable.toString().toLowerCase().includes('no asignado');

                if (tieneResponsable) {
                    equiposConResponsableArr.push(equipo);
                } else {
                    equiposSinResponsableArr.push(equipo);
                }
            }

            // Verificar información incompleta (excluyendo campos opcionales)
            const camposObligatorios = ['serie', 'marca', 'modelo', 'tipo_equipo', 'ubicacion'];
            if (necesitaResponsable) {
                camposObligatorios.push('responsable');
            }

            const tieneInfoIncompleta = camposObligatorios.some(campo =>
                !equipo[campo] ||
                equipo[campo].toString().trim() === '' ||
                equipo[campo].toString().toLowerCase() === 'null' ||
                equipo[campo].toString().toLowerCase() === 'undefined'
            );

            if (tieneInfoIncompleta) {
                equiposIncompletosArr.push(equipo);
            }
        });

        return {
            total: equiposDeUbicacion.length,
            tiposDiferentes: tiposUnicos,
            responsablesAsignados: equiposConResponsableArr.length,
            informacionIncompleta: equiposIncompletosArr.length,
            // ✅ NUEVO: Guardar los equipos específicos
            equipos_con_responsable: equiposConResponsableArr,
            equipos_sin_responsable: equiposSinResponsableArr,
            equipos_incompletos: equiposIncompletosArr
        };
    };

    // ✅ FUNCIÓN PARA ABRIR MODAL DE ESTADÍSTICA
    const abrirModalEstadistica = (tipo, titulo) => {
        const estadisticas = calcularEstadisticas();
        let equiposFiltrados = [];

        switch (tipo) {
            case 'informacion_incompleta':
                equiposFiltrados = estadisticas.equipos_incompletos || [];
                break;
            case 'responsables_asignados':
                equiposFiltrados = estadisticas.equipos_con_responsable || [];
                break;
            case 'sin_responsable':
                equiposFiltrados = estadisticas.equipos_sin_responsable || [];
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

    // ✅ MEJORADA: Función para formatear valores
    const formatearValorDinamico = (valor, tipo = 'texto') => {
        if (valor === null || valor === undefined || valor === '') {
            return '-';
        }

        if (typeof valor === 'string') {
            const valorLower = valor.toLowerCase().trim();
            if (valorLower === 'undefined' || valorLower === 'null' ||
                valorLower === '"undefined"' || valorLower === "'undefined'") {
                return '-';
            }
        }

        switch (tipo) {
            case 'imagen':
                return tieneImagenValida(valor) ? (
                    <img src={valor} alt="Equipo" className="imagen-tabla"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) {
                                e.target.nextSibling.style.display = 'inline';
                            }
                        }}
                    />
                ) : (
                    <span className="sin-imagen">📷</span>
                );

            case 'fecha':
                try {
                    const fecha = new Date(valor);
                    if (!isNaN(fecha.getTime())) {
                        return fecha.toLocaleDateString('es-ES');
                    }
                    return valor;
                } catch {
                    return valor;
                }

            case 'estado':
                const estado = String(valor).toLowerCase();
                if (estado.includes('activo')) return '✅ Activo';
                if (estado.includes('inactivo')) return '❌ Inactivo';
                if (estado.includes('baja')) return '🚩 Baja';
                if (estado.includes('mantenimiento')) return '🔧 Mantenimiento';
                if (estado.includes('pendiente')) return '🟡 Pendiente';
                return valor;

            case 'boolean':
                if (valor === true || valor === 'true' || valor === 'SI' || valor === 'si') return '✅ Sí';
                if (valor === false || valor === 'false' || valor === 'NO' || valor === 'no') return '❌ No';
                return valor;

            case 'ip':
                if (typeof valor === 'string' && valor.match(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/)) {
                    return valor;
                }
                return valor;

            default:
                return String(valor).trim();
        }
    };

    const tieneImagenValida = (fotoUrl) => {
        if (!fotoUrl) return false;
        if (typeof fotoUrl !== 'string') return false;
        if (fotoUrl === 'null' || fotoUrl === 'undefined' || fotoUrl === '') return false;

        const urlPattern = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
        const esUrlValida = urlPattern.test(fotoUrl) || fotoUrl.startsWith('/') || fotoUrl.startsWith('http') || fotoUrl.startsWith('blob:');

        return esUrlValida;
    };

    // ✅ Obtener ubicaciones únicas
    const obtenerUbicacionesUnicas = () => {
        const ubicacionesEquipos = [...new Set(equipos
            .map(equipo => equipo.ubicacion)
            .filter(ubicacion =>
                ubicacion &&
                ubicacion !== 'null' &&
                ubicacion !== 'undefined' &&
                !ubicacion.toLowerCase().includes('sin ubicacion')
            )
        )];

        let todasUbicaciones = [...new Set([
            'TODAS',
            ...ubicacionesPredeterminadas,
            ...ubicacionesEquipos
        ])].sort((a, b) => a.localeCompare(b, 'es'));

        if (filtroUbicacion) {
            todasUbicaciones = todasUbicaciones.filter(ubicacion =>
                ubicacion.toLowerCase().includes(filtroUbicacion.toLowerCase())
            );
        }

        return todasUbicaciones;
    };

    // Obtener tipos de equipo únicos
    const obtenerTiposEquipoUnicos = () => {
        return [...new Set(equipos.map(equipo => equipo.tipo_equipo).filter(Boolean))].sort();
    };

    // ✅ FUNCIÓN MEJORADA: Dar de baja equipo
    const handlePrintEquipo = async (itemId, itemData) => {
        console.log('🚩 Dar de baja equipo:', itemId, itemData);
        if (!itemData) {
            alert('Error: No se pudo obtener la información del equipo');
            return;
        }

        const confirmarBaja = window.confirm(
            `¿Estás seguro de que quieres dar de baja este equipo?\n\n` +
            `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
            `Serial: ${itemData.serie || 'N/A'}\n` +
            `Responsable: ${itemData.responsable || 'N/A'}\n\n` +
            `⚠️ El equipo se marcará como dado de baja en el sistema.`
        );
        if (!confirmarBaja) return;

        try {
            const fechaBaja = new Date().toISOString().split('T')[0];
            const resultado = await apiService.registrarBaja(itemData.serie, {
                fecha_baja: fechaBaja, equipo_reemplazo: ''
            });
            console.log('✅ Equipo dado de baja:', resultado);
            await cargarEquiposDesdeAPI();
            alert('✅ Equipo dado de baja correctamente');
        } catch (error) {
            console.error('❌ Error al dar de baja:', error);
            alert('❌ Error al dar de baja el equipo: ' + error.message);
        }
    };

    const handleViewDetails = (itemId, itemData) => {
        console.log('🔍 Abriendo modal para VER DETALLES del equipo');
        const equipoCompleto = equipos.find(equipo => {
            if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) return true;
            if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) return true;
            if (equipo.tipo_equipo === itemData.tipo_equipo && equipo.serie === itemData.serie) return true;
            return false;
        });

        const equipoParaVer = equipoCompleto ? { ...equipoCompleto } : { ...itemData };
        equipoParaVer.tipo_equipo = equipoParaVer.tipo_equipo || 'PC';
        equipoParaVer.responsable = equipoParaVer.responsable || '';
        equipoParaVer.ubicacion = equipoParaVer.ubicacion || '';
        equipoParaVer.serie = equipoParaVer.serie || '';
        equipoParaVer.marca = equipoParaVer.marca || '';
        equipoParaVer.modelo = equipoParaVer.modelo || '';
        equipoParaVer.observaciones = equipoParaVer.observaciones || '';
        equipoParaVer.estado = equipoParaVer.estado || 'ACTIVO';
        equipoParaVer.foto_url = equipoParaVer.foto_url || null;

        setEquipoViendo(equipoParaVer);
        setModalDetallesAbierto(true);
    };

    const handleCerrarModalDetalles = () => {
        setModalDetallesAbierto(false);
        setEquipoViendo(null);
    };

    const handleEditEquipo = (itemId, itemData) => {
        console.log('🔄 Abriendo modal para editar equipo');
        const equipoCompleto = equipos.find(equipo => {
            if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) {
                console.log('✅ Encontrado por serie:', equipo.serie);
                return true;
            }
            if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) {
                console.log('✅ Encontrado por placa:', equipo.placa);
                return true;
            }
            if (equipo.tipo_equipo === itemData.tipo_equipo && equipo.serie === itemData.serie) {
                console.log('✅ Encontrado por tipo + serie:', equipo.tipo_equipo, equipo.serie);
                return true;
            }
            return false;
        });

        let equipoParaEditar;
        if (equipoCompleto) {
            console.log('✅ Equipo COMPLETO encontrado:', equipoCompleto);
            equipoParaEditar = { ...equipoCompleto };
        } else {
            console.log('⚠️ Equipo no encontrado en lista, usando datos de tabla');
            equipoParaEditar = { ...itemData };
            equipoParaEditar.tipo_equipo = itemData.tipo_equipo || 'PC';
            equipoParaEditar.responsable = itemData.responsable || '';
            equipoParaEditar.ubicacion = itemData.ubicacion || '';
            equipoParaEditar.serie = itemData.serie || '';
            equipoParaEditar.marca = itemData.marca || '';
            equipoParaEditar.modelo = itemData.modelo || '';
            equipoParaEditar.observaciones = itemData.observaciones || '';
            equipoParaEditar.estado = itemData.estado || 'ACTIVO';
            equipoParaEditar.foto_url = itemData.foto_url || null;
        }

        console.log('🎯 Equipo listo para editar:', equipoParaEditar);
        setEquipoEditando(equipoParaEditar);
        setModalAbierto(true);
    };

    const handleCerrarModal = () => {
        setModalAbierto(false);
        setEquipoEditando(null);
    };

//--------------------------------------------------------------------------------------------------------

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

 //--------------------------------------------------------------------------------------------------------

    const handleAgregarEquipo = async (nuevoEquipo) => {
        try {
            console.log('🆕 Agregando nuevo equipo:', nuevoEquipo);
            const resultado = await apiService.registrarEquipoRapido({
                serie: nuevoEquipo.serie,
                tipo_equipo: nuevoEquipo.tipo_equipo,
                marca: nuevoEquipo.marca,
                modelo: nuevoEquipo.modelo,
                ubicacion: nuevoEquipo.ubicacion,
                foto_url: nuevoEquipo.foto_url
            });
            console.log('✅ Equipo agregado:', resultado);
            await cargarEquiposDesdeAPI();
            setModalAgregarAbierto(false);
            alert('✅ Equipo agregado correctamente');
        } catch (error) {
            console.error('❌ Error al agregar:', error);
            alert('❌ Error al agregar el equipo: ' + error.message);
        }
    };

    //--------------------------------------------------------------------------------------------------------

    // FUNCIONES DE IMPRESIÓN
const handleFotosSubidas = async (fotosSubidas) => {
    console.log('✅ Fotos subidas exitosamente:', fotosSubidas);
    
    // ✅ 1. ACTUALIZAR LOS EQUIPOS CON LAS NUEVAS FOTOS
    const equiposActualizados = [...equiposSeleccionados];
    let fotosActualizadas = false;
    
    fotosSubidas.forEach(fotoSubida => {
        if (fotoSubida.url) {
            const equipoIndex = equiposActualizados.findIndex(equipo => 
                equipo.serie === fotoSubida.equipoId || 
                equipo.id === fotoSubida.equipoId
            );
            
            if (equipoIndex !== -1) {
                equiposActualizados[equipoIndex].foto_url = fotoSubida.url;
                console.log(`🔄 Equipo ${fotoSubida.equipoId} actualizado con foto: ${fotoSubida.url}`);
                fotosActualizadas = true;
            }
        }
    });
    
    if (!fotosActualizadas) {
        console.log('⚠️ No se actualizaron fotos, mostrando opciones normales');
        setEquiposSeleccionados(equiposActualizados);
        setShowModalSubirFotos(false);
        setShowModalOpciones(true);
        return;
    }
    
    // ✅ 2. ACTUALIZAR ESTADO
    setEquiposSeleccionados(equiposActualizados);
    
    // ✅ 3. CERRAR MODAL DE SUBIR FOTOS
    setShowModalSubirFotos(false);
    
    // ✅ 4. VERIFICAR SI AHORA TODOS TIENEN FOTO
    const todosConFoto = equiposActualizados.every(equipo => {
        const tieneFoto = equipo.foto_url && 
            equipo.foto_url !== '' && 
            equipo.foto_url !== 'null' && 
            equipo.foto_url !== null;
        return tieneFoto;
    });
    
    console.log(`🔍 Después de subir: ${equiposActualizados.length} equipos, todos con foto? ${todosConFoto}`);
    
    if (todosConFoto) {
        // ✅ CASO A: TODOS TIENEN FOTO → MOSTRAR FORMULARIO DIRECTAMENTE
        console.log('🎯 TODOS tienen foto ahora - Abriendo formulario directo');
        
        // Esperar un poco para asegurar que el estado se actualice
        setTimeout(() => {
            // ✅ FORZAR modoFormularioDirecto=true
            console.log('🚀 Abriendo ModalOpciones en MODO FORMULARIO DIRECTO');
            setShowModalOpciones(true);
        }, 300);
        
    } else {
        // ✅ CASO B: AÚN HAY EQUIPOS SIN FOTO → VOLVER A OPCIONES
        console.log('⚠️ Aún hay equipos sin foto - Volviendo a opciones');
        setTimeout(() => {
            setShowModalOpciones(true);
        }, 300);
    }
};


    //--------------------------------------------------------------------------------------------------------

    const imprimirActaFinalConEquipos = async (equiposParaImprimir, conImagenes = true) => {
        try {
            setIsGenerandoActa(true);

            // Asegurar que los equipos tengan la estructura mínima requerida
            const equiposProcesados = equiposParaImprimir.map(equipo => ({
                ...equipo,
                tipo_equipo: equipo.tipo_equipo || 'IMPRESORA',
                serie: equipo.serie || 'N/A',
                marca: equipo.marca || 'N/A',
                modelo: equipo.modelo || 'N/A',
                responsable: equipo.responsable || 'Sin asignar',
                ubicacion: equipo.ubicacion || 'Sin ubicación',
                foto_url: equipo.foto_url || null
            }));

            console.log('📄 Equipos procesados para impresión:', equiposProcesados);

            await apiService.imprimirActaEquipos(equiposProcesados, {
                conImagenes,
                responsable: user?.nombre_completo || 'Usuario',
                email: user?.email || '',
                area: user?.departamento || 'Sistemas'
            });

        } catch (error) {
            console.error('❌ Error generando acta:', error);
            console.error('❌ Detalles del error:', error.response || error.message);
            alert(`Error al generar el acta: ${error.message}\n\nVer consola para más detalles.`);
        } finally {
            setIsGenerandoActa(false);
        }
    };

    //--------------------------------------------------------------------------------------------------------

// ✅ REEMPLAZA LA FUNCIÓN imprimirActaFinal COMPLETA:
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

//--------------------------------------------------------------------------------------------------------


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

//--------------------------------------------------------------------------------------------------------

// ✅ FUNCIÓN RESTAURADA: handleImprimirConImagenes
const handleImprimirConImagenes = () => {
    console.log('📸 Usuario eligió AGREGAR FOTOS faltantes');
    
    // ✅ PASO CRÍTICO: Cerrar el modal actual PRIMERO
    setShowModalOpciones(false);
    
    // ✅ ESPERAR 300ms para que React actualice el DOM
    setTimeout(() => {
        // Filtrar solo los equipos que NO tienen imagen
        const equiposSinFoto = equiposSeleccionados.filter(equipo => {
            const tieneFoto = equipo.foto_url && 
                equipo.foto_url !== '' && 
                equipo.foto_url !== 'null' && 
                equipo.foto_url !== null;
            return !tieneFoto;
        });
        
        console.log('📋 Equipos que necesitan foto:', equiposSinFoto.length);
        
        if (equiposSinFoto.length === 0) {
            console.log('✅ Todos tienen foto - Volviendo a abrir formulario');
            // Si por alguna razón no hay equipos sin foto, volver al formulario
            setShowModalOpciones(true);
        } else {
            // ✅ MOSTRAR MODAL DE SUBIR FOTOS
            console.log('📤 Abriendo ModalSubirFotos con', equiposSinFoto.length, 'equipos');
            setEquiposParaSubirFotos(equiposSinFoto);
            setShowModalSubirFotos(true);
        }
    }, 300); // ⏰ 300ms es suficiente para que React actualice
};

//--------------------------------------------------------------------------------------------------------

const handleImprimirSinImagenes = () => {
    console.log('🖨️ Usuario eligió IMPRIMIR SIN FOTOS');
    
    // ✅ Cerrar el modal de opciones
    setShowModalOpciones(false);
    
    // ✅ Imprimir directamente sin imágenes
    imprimirActaFinal(false);
};

//--------------------------------------------------------------------------------------------------------

    const limpiarFiltros = () => {
        setFiltros({
            area: '',
            ubicacionEspecifica: '',
            responsable: '',
            serie: '',
            tipoEquipo: ''
        });
        setBusqueda('');
        setPaginaActual(1);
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

        // Importar dinámicamente para evitar problemas de carga
        const ExcelJS = await import('exceljs');
        const workbook = new ExcelJS.default.Workbook();
        
        // Configurar propiedades del documento
        workbook.creator = 'Sistema de Inventario';
        workbook.lastModifiedBy = 'Sistema';
        workbook.created = new Date();
        workbook.modified = new Date();
        
        // Crear hoja de trabajo
        const nombreHoja = ubicacionSeleccionada === 'TODAS' 
            ? 'Todos_los_Equipos' 
            : `Equipos_${ubicacionSeleccionada.replace(/[^\w]/g, '_').substring(0, 30)}`;
        const worksheet = workbook.addWorksheet(nombreHoja);

        // ✅ DEFINIR COLUMNAS PARA UBICACIÓN (simplificado)
        const columnasUbicacion = [
            { label: 'UBICACIÓN', campo: 'ubicacion' },
            { label: 'TIPO EQUIPO', campo: 'tipo_equipo' },
            { label: 'SERIAL', campo: 'serie' },
            { label: 'MARCA', campo: 'marca' },
            { label: 'MODELO', campo: 'modelo' },
            { label: 'RESPONSABLE', campo: 'responsable' },
            { label: 'ÁREA DEPENDIENTE', campo: 'area_dependiente' },
            { label: 'ESTADO', campo: 'estado' },
            { label: 'OBSERVACIONES', campo: 'observaciones' }
        ];
        
        // ✅ AGREGAR ENCABEZADOS
        const headers = columnasUbicacion.map(col => col.label);
        const headerRow = worksheet.addRow(headers);
        
        // Estilizar encabezados
        headerRow.eachCell((cell) => {
            cell.font = { 
                bold: true, 
                color: { argb: 'FFFFFFFF' },
                size: 11,
                name: 'Arial'
            };
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF0D4014' } // Verde oscuro de tu tema
            };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
        });

        // ✅ AGREGAR DATOS
        equiposFiltrados.forEach((equipo) => {
            const rowData = columnasUbicacion.map(columna => {
                const valor = equipo[columna.campo] || '';
                
                // Formatear valores especiales
                if (columna.campo === 'estado') {
                    return String(valor).toUpperCase();
                }
                
                return valor;
            });
            
            worksheet.addRow(rowData);
        });

        // ✅ CONFIGURAR ANCHOS DE COLUMNA
        const columnWidths = [25, 15, 20, 15, 15, 25, 20, 12, 30];
        worksheet.columns = columnWidths.map((width, index) => ({ 
            width,
            style: {
                font: { size: 10, name: 'Arial' }
            }
        }));

        // ✅ CONGELAR PANEL (encabezados siempre visibles)
        worksheet.views = [
            { state: 'frozen', xSplit: 0, ySplit: 1, activeCell: 'A2' }
        ];

        // ✅ GENERAR Y DESCARGAR ARCHIVO
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        const fecha = new Date().toISOString().split('T')[0];
        const nombreArchivo = ubicacionSeleccionada === 'TODAS' 
            ? `Inventario_Todas_Las_Ubicaciones_${fecha}.xlsx`
            : `Inventario_${ubicacionSeleccionada.replace(/[^\w]/g, '_')}_${fecha}.xlsx`;
        
        link.download = nombreArchivo;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        alert(`✅ Exportados ${equiposFiltrados.length} equipos a Excel\n\nArchivo: ${nombreArchivo}`);
        
    } catch (error) {
        console.error('❌ Error exportando a Excel:', error);
        alert('Error al exportar a Excel: ' + error.message);
        
        // ✅ FALLBACK: Exportar como CSV si falla Excel
        exportarComoCSV();
    }
};

// ✅ FUNCIÓN DE FALLBACK: Exportar como CSV
const exportarComoCSV = () => {
    try {
        if (equiposFiltrados.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Definir columnas para CSV
        const columnasCSV = [
            { label: 'UBICACIÓN', campo: 'ubicacion' },
            { label: 'TIPO EQUIPO', campo: 'tipo_equipo' },
            { label: 'SERIAL', campo: 'serie' },
            { label: 'MARCA', campo: 'marca' },
            { label: 'MODELO', campo: 'modelo' },
            { label: 'RESPONSABLE', campo: 'responsable' },
            { label: 'ÁREA DEPENDIENTE', campo: 'area_dependiente' },
            { label: 'ESTADO', campo: 'estado' },
            { label: 'OBSERVACIONES', campo: 'observaciones' }
        ];

        const datosParaExportar = equiposFiltrados.map(equipo => {
            const fila = {};
            columnasCSV.forEach(columna => {
                fila[columna.label] = equipo[columna.campo] || '';
            });
            return fila;
        });

        const cabeceras = Object.keys(datosParaExportar[0]).join(',');
        const filas = datosParaExportar.map(obj => 
            Object.values(obj).map(val => `"${String(val).replace(/"/g, '""')}"`).join(',')
        ).join('\n');
        
        const csv = `${cabeceras}\n${filas}`;
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        const fecha = new Date().toISOString().split('T')[0];
        link.download = `equipos_ubicacion_${ubicacionSeleccionada === 'TODAS' ? 'todas' : ubicacionSeleccionada.replace(/[^\w]/g, '_')}_${fecha}.csv`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        alert(`✅ Exportados ${equiposFiltrados.length} equipos a CSV (fallback)`);
    } catch (error) {
        console.error('❌ Error exportando a CSV:', error);
        alert('Error al exportar a CSV: ' + error.message);
    }
};

//--------------------------------------------------------------------------------------------------------

    // ✅ Filtrar equipos
    const equiposFiltrados = equipos.filter(equipo => {
        if (ubicacionSeleccionada !== 'TODAS') {
            const ubicacionEquipo = equipo.ubicacion;
            if (!ubicacionEquipo || !ubicacionEquipo.includes(ubicacionSeleccionada)) {
                return false;
            }
        }

        if (busqueda) {
            const termino = busqueda.toLowerCase();
            return (
                (equipo.ubicacion && equipo.ubicacion.toLowerCase().includes(termino)) ||
                (equipo.responsable && equipo.responsable.toLowerCase().includes(termino)) ||
                (equipo.serie && equipo.serie.toLowerCase().includes(termino)) ||
                (equipo.marca && equipo.marca.toLowerCase().includes(termino)) ||
                (equipo.modelo && equipo.modelo.toLowerCase().includes(termino)) ||
                (equipo.tipo_equipo && equipo.tipo_equipo.toLowerCase().includes(termino))
            );
        }

        if (filtros.responsable && equipo.responsable && !equipo.responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) return false;
        if (filtros.serie && equipo.serie && !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) return false;
        if (filtros.tipoEquipo && equipo.tipo_equipo && !equipo.tipo_equipo.toLowerCase().includes(filtros.tipoEquipo.toLowerCase())) return false;

        return true;
    });

    // Paginación
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const equiposPaginados = equiposFiltrados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(equiposFiltrados.length / itemsPorPagina);

    const cambiarPagina = (numeroPagina) => {
        setPaginaActual(numeroPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Función para generar datos de ejemplo
    const generarDatosEjemplo = () => {
        const tipos = ['PC', 'MONITOR', 'IMPRESORA', 'TELEFONO', 'RADIO'];
        const marcas = ['DELL', 'HP', 'LENOVO', 'SAMSUNG', 'CANON'];
        const modelos = ['OptiPlex 7070', 'ProBook 450', 'ThinkPad T14', 'S24F', 'MF244dw'];
        const ubicaciones = ['Oficina Sistemas', 'Recepción', 'Gerencia', 'Contabilidad', 'Recursos Humanos'];
        const responsables = ['Ana García', 'Carlos López', 'María Rodríguez', 'Pedro Martínez', 'Laura Hernández'];

        return Array.from({ length: 50 }, (_, i) => ({
            id: i + 1,
            tipo_equipo: tipos[Math.floor(Math.random() * tipos.length)],
            serie: `SERIE-${1000 + i}`,
            marca: marcas[Math.floor(Math.random() * marcas.length)],
            modelo: modelos[Math.floor(Math.random() * modelos.length)],
            ubicacion: ubicaciones[Math.floor(Math.random() * ubicaciones.length)],
            responsable: responsables[Math.floor(Math.random() * responsables.length)],
            estado: 'ACTIVO',
            area_dependiente: 'Sistemas',
            ip: i % 3 === 0 ? `192.168.1.${100 + i}` : null,
            observaciones: i % 5 === 0 ? 'Equipo en mantenimiento preventivo' : '',
            foto_url: i % 4 === 0 ? '/static/images/equipo-ejemplo.jpg' : null
        }));
    };

    // Efectos
    useEffect(() => {
        cargarEquiposDesdeAPI();
    }, []);

    const estadisticas = calcularEstadisticas();
    const ubicaciones = obtenerUbicacionesUnicas();
    const tiposEquipo = obtenerTiposEquipoUnicos();

    return (
        <DashboardLayout>
            <div className="buscar-ubicacion-container">
                <h1 className="buscar-ubicacion-title">📍 Buscar por Ubicación 🧭</h1>
                <p className="buscar-ubicacion-subtitle">
                    Selecciona una ubicación para ver los equipos asignados
                </p>

                <div className="buscar-ubicacion-content">
                    {error && (
                        <div className="warning-banner">
                            <p>⚠️ {error}</p>
                            <button className="btn-reintentar" onClick={cargarEquiposDesdeAPI}>
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* Selector de Ubicación */}
                    <section className="selector-ubicacion-section">
                        <div className="selector-header">
                            <h3>🗺️ Seleccionar Ubicación</h3>
                            <div className="contador-ubicacion">
                                {ubicacionSeleccionada === 'TODAS'
                                    ? `Mostrando todas las ubicaciones (${ubicaciones.length - 1})`
                                    : `Ubicación seleccionada: ${ubicacionSeleccionada}`
                                }
                            </div>
                        </div>

                        <div className="selector-desplegable-container">
                            <select value={ubicacionSeleccionada}
                                onChange={(e) => { setUbicacionSeleccionada(e.target.value); setPaginaActual(1); }}
                                className="selector-ubicacion-desplegable">
                                <option value="TODAS">🌍 TODAS LAS UBICACIONES</option>
                                {ubicaciones.filter(ubicacion => ubicacion !== 'TODAS').map(ubicacion => (
                                    <option key={ubicacion} value={ubicacion}>{ubicacion}</option>
                                ))}
                            </select>

                            <div className="indicador-seleccion">
                                <span className="badge-ubicacion">
                                    📍 {ubicacionSeleccionada === 'TODAS' ? 'Todas las ubicaciones' : ubicacionSeleccionada}
                                </span>
                            </div>
                        </div>

                        <div className="filtro-rapido-ubicacion">
                            <input type="text" placeholder="🔍 Filtrar ubicaciones..."
                                value={filtroUbicacion} onChange={(e) => setFiltroUbicacion(e.target.value)}
                                className="input-filtro-ubicacion" />
                        </div>
                    </section>

                    {/* Estadísticas - CON BOTONES CLICKEABLES */}
                    <section className="estadisticas-section">
                        <div className="estadisticas-grid">
                            <div className="stat-card ">
                                <div className="stat-number">{estadisticas.total}</div>
                                <div className="stat-label">Total Equipos</div>
                            </div>
                            <div className="stat-card responsable clickable"
                                onClick={() => abrirModalEstadistica('responsables_asignados', 'Equipos con Responsable Asignado')}>
                                <div className="stat-number">{estadisticas.responsablesAsignados}</div>
                                <div className="stat-label">Responsables <span className="click-icon">👁️</span></div>
                            </div>
                            <div className="stat-card warning clickable"
                                onClick={() => abrirModalEstadistica('informacion_incompleta', 'Equipos con Información Incompleta')}>
                                <div className="stat-number">{estadisticas.informacionIncompleta}</div>
                                <div className="stat-label">Información Incompleta <span className="click-icon">👁️</span></div>
                            </div>
                            <div className="stat-card info clickable"
                                onClick={() => abrirModalEstadistica('sin_responsable', 'Equipos sin Responsable')}>
                                <div className="stat-number">{estadisticas.equipos_sin_responsable?.length || 0}</div>
                                <div className="stat-label">Sin Responsable <span className="click-icon">👁️</span></div>
                            </div>
                        </div>
                    </section>

                    {/* Filtros y Búsqueda */}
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
                                className="input-busqueda" />
                        </div>

                        <div className="filtros-avanzados">
                            <div className="filtro-group"><label>Responsable:</label>
                                <input type="text" value={filtros.responsable}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, responsable: e.target.value })); setPaginaActual(1); }}
                                    placeholder="Filtrar por responsable..." /></div>
                            <div className="filtro-group"><label>Serial:</label>
                                <input type="text" value={filtros.serie}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, serie: e.target.value })); setPaginaActual(1); }}
                                    placeholder="Filtrar por serial..." /></div>
                            <div className="filtro-group"><label>Tipo de Equipo:</label>
                                <select value={filtros.tipoEquipo}
                                    onChange={(e) => { setFiltros(prev => ({ ...prev, tipoEquipo: e.target.value })); setPaginaActual(1); }}>
                                    <option value="">Todos los tipos</option>
                                    {tiposEquipo.map(tipo => (
                                        <option key={tipo} value={tipo}>{tipo}</option>
                                    ))}
                                </select></div>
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
                            <h2>LISTA DE EQUIPOS - {ubicacionSeleccionada}</h2>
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
                                <p>No hay equipos que coincidan con los filtros seleccionados.</p>
                            </div>
                        ) : (
                            <>
                                <div className="tabla-container-fijo">
                                    <table className="tabla-equipos-mejorada">
                                        <thead>
                                            <tr>
                                                <th>UBICACIÓN</th>
                                                <th>TIPO</th>
                                                <th>SERIAL</th>
                                                <th>MARCA</th>
                                                <th>MODELO</th>
                                                <th>RESPONSABLE</th>
                                                <th>ESTADO</th>
                                                <th className="columna-acciones">ACCIONES</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {equiposPaginados.map((equipo, index) => (
                                                <tr key={index} className={(!equipo.responsable) ? 'fila-pendiente' : ''}>
                                                    <td>{equipo.ubicacion || 'Sin ubicación'}</td>
                                                    <td>{equipo.tipo_equipo}</td>
                                                    <td>{equipo.serie}</td>
                                                    <td>{equipo.marca}</td>
                                                    <td>{equipo.modelo}</td>
                                                    <td>{equipo.responsable || 'Sin responsable'}</td>
                                                    <td>{formatearValorDinamico(equipo.estado || 'PENDIENTE', 'estado')}</td>
                                                    <td className="columna-acciones">
                                                        <div className="acciones-tabla">
                                                            <ActionMenu
                                                                onView={handleViewDetails}
                                                                onEdit={handleEditEquipo}
                                                                onPrint={handlePrintEquipo}  // ← CORRECTO: Usar la función que SÍ existe
                                                                itemId={equipo.serie}
                                                                itemData={equipo}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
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
                    equipo={equipoEditando} modo="gestionar" onGuardar={handleGuardarEquipo} />
                <ModalEmergente isOpen={modalDetallesAbierto} onClose={handleCerrarModalDetalles}
                    equipo={equipoViendo} modo="ver" onGuardar={null} />
                <ModalAgregarEquipo isOpen={modalAgregarAbierto} onClose={() => setModalAgregarAbierto(false)}
                    onGuardar={handleAgregarEquipo} tipoEquipoSeleccionado={filtros.tipoEquipo || 'PC'} />
                <ModalSeleccionEquipos isOpen={showModalSeleccion} onClose={handleCancelarImpresion}
                    equipos={equiposFiltrados} onConfirm={handleConfirmarSeleccion} />
<ModalOpcionesImpresion
    isOpen={showModalOpciones}
    onClose={handleCancelarImpresion}
    equipos={equiposSeleccionados}
    onImprimir={handleImprimirConImagenes}
    onContinuarSinImagen={handleImprimirSinImagenes}
    modoFormularioDirecto={
        // ✅ VERIFICACIÓN MEJORADA
        equiposSeleccionados.length > 0 && 
        equiposSeleccionados.every(equipo => {
            // Depuración
            const tieneFoto = equipo.foto_url && 
                equipo.foto_url !== '' && 
                equipo.foto_url !== 'null' && 
                equipo.foto_url !== null;
            
            console.log(`📸 ${equipo.serie || equipo.id}: foto_url="${equipo.foto_url}" → tieneFoto=${tieneFoto}`);
            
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
                                            let color = '';
                                            if (tipoEstadistica === 'informacion_incompleta') {
                                                problema = 'Información incompleta';
                                                color = '#f59e0b';
                                            } else if (tipoEstadistica === 'responsables_asignados') {
                                                problema = 'Con responsable';
                                                color = '#10b981';
                                            } else if (tipoEstadistica === 'sin_responsable') {
                                                problema = 'Sin responsable';
                                                color = '#ef4444';
                                            }

                                            return (
                                                <div key={index} className="equipo-item-estadistica">
                                                    <div className="equipo-item-header">
                                                        <h4>{equipo.tipo_equipo || 'EQUIPO'}</h4>
                                                        <span className="badge-estadistica" style={{ backgroundColor: color }}>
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
                                                        <button className="btn-accion-pequeno"
                                                            onClick={() => {
                                                                cerrarModalEstadistica();
                                                                handleViewDetails(equipo.serie, equipo);
                                                            }}>
                                                            👁️ Ver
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

export default BuscarPorUbicacionPage;