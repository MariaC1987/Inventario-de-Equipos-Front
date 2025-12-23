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

    // Filtros específicos para ubicación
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

    // NUEVOS ESTADOS PARA VER DETALLES
    const [modalDetallesAbierto, setModalDetallesAbierto] = useState(false);
    const [equipoViendo, setEquipoViendo] = useState(null);

    // ✅ NUEVA FUNCIÓN: Cargar equipos desde la API REAL
    const cargarEquiposDesdeAPI = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('🔍 Cargando equipos desde API...');
            
            // Obtener todos los equipos desde la API
            const equiposAPI = await apiService.obtenerTodosLosEquipos();
            console.log('✅ Equipos cargados desde API:', equiposAPI.length);
            
            setEquipos(equiposAPI);
            
        } catch (err) {
            console.error('❌ Error cargando equipos desde API:', err);
            setError('Error al cargar los equipos: ' + err.message);
            
            // Datos de ejemplo como fallback
            const datosEjemplo = generarDatosEjemplo();
            setEquipos(datosEjemplo);
        } finally {
            setLoading(false);
        }
    };

//-------------------------------------------------------------------------------------

    // ActionMenu COMPLETO Y CORREGIDO (se mantiene igual)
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
        return () => {
          window.removeEventListener('scroll', handleScroll, true);
        };
      }, []);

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
          <button 
            ref={triggerRef}
            className={`action-menu-trigger ${isOpen ? 'active' : ''}`}
            onClick={toggleMenu}
            title="Acciones"
          >
            <span className="action-dots">⋮</span>
          </button>
          
          {isOpen && (
            <div 
              className="action-menu-dropdown izquierda"
              style={getDropdownStyle()}
            >
              <button 
                onClick={() => { 
                  onView(itemId, itemData);
                  setIsOpen(false); 
                }}
                className="action-menu-item"
              >
                👁️ Ver Detalles
              </button>
              <button 
                onClick={() => { 
                  onEdit(itemId, itemData);
                  setIsOpen(false); 
                }}
                className="action-menu-item"
              >
                ✏️ Editar
              </button>
              <button 
                onClick={() => { onPrint(itemId, itemData); setIsOpen(false); }}
                className="action-menu-item"
              >
                🚩 Dar de Baja 
              </button>
            </div>
          )}
        </div>
      );
    };

    // FUNCIÓN NUEVA: Ver detalles del equipo
    const handleViewDetails = (itemId, itemData) => {
      console.log('🔍 Abriendo modal para VER DETALLES del equipo');
      
      // Misma lógica de búsqueda que handleEditEquipo
      const equipoCompleto = equipos.find(equipo => {
        if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) return true;
        if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) return true;
        if (equipo.tipo_equipo === itemData.tipo_equipo && equipo.serie === itemData.serie) return true;
        return false;
      });

      const equipoParaVer = equipoCompleto ? { ...equipoCompleto } : { ...itemData };
      
      // Completar datos básicos si faltan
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

    // FUNCIÓN NUEVA: Cerrar modal de detalles
    const handleCerrarModalDetalles = () => {
      setModalDetallesAbierto(false);
      setEquipoViendo(null);
    };

    // ✅ FUNCIÓN MEJORADA: Obtener ubicaciones únicas desde datos reales
    const obtenerUbicacionesUnicas = () => {
        // Obtener ubicaciones de los equipos existentes (API)
        const ubicacionesEquipos = [...new Set(equipos
            .map(equipo => equipo.ubicacion)
            .filter(ubicacion => 
                ubicacion && 
                ubicacion !== 'null' && 
                ubicacion !== 'undefined' &&
                !ubicacion.toLowerCase().includes('sin ubicacion')
            )
        )];
        
        // Combinar con ubicaciones predeterminadas y eliminar duplicados
        let todasUbicaciones = [...new Set([
            'TODAS',
            ...ubicacionesPredeterminadas,
            ...ubicacionesEquipos
        ])].sort((a, b) => a.localeCompare(b, 'es'));
        
        // Aplicar filtro si existe
        if (filtroUbicacion) {
            todasUbicaciones = todasUbicaciones.filter(ubicacion =>
                ubicacion.toLowerCase().includes(filtroUbicacion.toLowerCase())
            );
        }
        
        return todasUbicaciones;
    };

    // Obtener tipos de equipo únicos para filtros
    const obtenerTiposEquipoUnicos = () => {
        return [...new Set(equipos.map(equipo => equipo.tipo_equipo).filter(Boolean))].sort();
    };

//-------------------------------------------------------------------------------------

    // ✅ MEJORADA: Función para formatear valores de la tabla
const formatearValorDinamico = (valor, tipo = 'texto') => {
  // Si el valor es undefined, null o vacío
  if (valor === null || valor === undefined || valor === '') {
    return '-';
  }
  
  // Si es un string "undefined" o "null"
  if (typeof valor === 'string') {
    const valorLower = valor.toLowerCase().trim();
    if (valorLower === 'undefined' || valorLower === 'null' || 
        valorLower === '"undefined"' || valorLower === "'undefined'") {
      return '-';
    }
  }
  
  // Formatear según el tipo
  switch (tipo) {
    case 'imagen':
      return tieneImagenValida(valor) ? (
        <img 
          src={valor} 
          alt="Equipo" 
          className="imagen-tabla"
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
        // Intentar parsear la fecha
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
      // Validar formato IP básico
      if (typeof valor === 'string' && valor.match(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/)) {
        return valor;
      }
      return valor;
    
    default:
      // Para cualquier otro tipo, mostrar el valor como string
      return String(valor).trim();
  }
};

//-------------------------------------------------------------------------------------

    // ✅ FUNCIÓN MEJORADA: Dar de baja equipo usando API REAL
    const handlePrintEquipo = async (itemId, itemData) => {
        console.log('🚩 Dar de baja equipo:', itemId, itemData);
        
        if (!itemData) {
            alert('Error: No se pudo obtener la información del equipo');
            return;
        }

        // Confirmar con el usuario
        const confirmarBaja = window.confirm(
            `¿Estás seguro de que quieres dar de baja este equipo?\n\n` +
            `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
            `Serial: ${itemData.serie || 'N/A'}\n` +
            `Responsable: ${itemData.responsable || 'N/A'}\n\n` +
            `⚠️ El equipo se marcará como dado de baja en el sistema.`
        );

        if (!confirmarBaja) {
            console.log('❌ Usuario canceló la baja');
            return;
        }

        try {
            // ✅ USAR LA API REAL PARA DAR DE BAJA
            const fechaBaja = new Date().toISOString().split('T')[0];
            const resultado = await apiService.registrarBaja(
                itemData.serie,
                {
                    fecha_baja: fechaBaja,
                    equipo_reemplazo: ''
                }
            );

            console.log('✅ Equipo dado de baja via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            alert('✅ Equipo dado de baja correctamente');

        } catch (error) {
            console.error('❌ Error al dar de baja equipo:', error);
            alert('❌ Error al dar de baja el equipo: ' + error.message);
        }
    };

    const handleEditEquipo = (itemId, itemData) => {
        console.log('🔄 Abriendo modal para editar equipo');
        
        // BUSCAR EL EQUIPO CORRECTO usando múltiples identificadores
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
            
            // Usar los datos que vienen directamente de la tabla
            equipoParaEditar = { ...itemData };
            
            // Asegurarnos de que tenga todos los campos básicos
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

    // ✅ CORREGIDA: Función para guardar equipo usando API REAL
    const handleGuardarEquipo = async (equipoActualizado) => {
        try {
            console.log('💾 Guardando equipo actualizado via API:', equipoActualizado);
            
            if (!equipoActualizado.serie) {
                throw new Error('No se puede actualizar equipo sin serie');
            }

            // ✅ USAR LA API REAL PARA ACTUALIZAR
            const resultado = await apiService.actualizarEquipo(
                equipoActualizado.serie,
                {
                    nueva_ubicacion: equipoActualizado.ubicacion,
                    responsable: equipoActualizado.responsable,
                    foto_url: equipoActualizado.foto_url
                }
            );

            console.log('✅ Equipo actualizado via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            handleCerrarModal();
            alert('✅ Equipo actualizado correctamente');
            
        } catch (error) {
            console.error('❌ Error al guardar equipo:', error);
            alert('❌ Error al actualizar el equipo: ' + error.message);
        }
    };

    // ✅ CORREGIDA: Función para agregar equipo usando API REAL
    const handleAgregarEquipo = async (nuevoEquipo) => {
        try {
            console.log('🆕 Agregando nuevo equipo via API:', nuevoEquipo);

            // ✅ USAR LA API REAL PARA CREAR
            const resultado = await apiService.registrarEquipoRapido({
                serie: nuevoEquipo.serie,
                tipo_equipo: nuevoEquipo.tipo_equipo,
                marca: nuevoEquipo.marca,
                modelo: nuevoEquipo.modelo,
                ubicacion: nuevoEquipo.ubicacion,
                foto_url: nuevoEquipo.foto_url
            });

            console.log('✅ Equipo agregado via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            setModalAgregarAbierto(false);
            alert('✅ Equipo agregado correctamente');
            
        } catch (error) {
            console.error('❌ Error al agregar equipo:', error);
            alert('❌ Error al agregar el equipo: ' + error.message);
        }
    };

    // FUNCIONES DE IMPRESIÓN (las mismas de EquiposPage - ya usan apiService)
    const tieneImagenValida = (fotoUrl) => {
        // ... (código igual que antes)
    };

    const handleFotosSubidas = async (fotosSubidas) => {
        // ... (código igual que antes, ya usa apiService)
    };

    const imprimirActaFinalConEquipos = async (equiposParaImprimir, conImagenes = true) => {
        // ... (código igual que antes, ya usa apiService)
    };

    const imprimirActaFinal = async (conImagenes = true) => {
        await imprimirActaFinalConEquipos(equiposSeleccionados, conImagenes);
    };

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
        // ... (código igual que antes)
    };

    const handleImprimirConImagenes = () => {
        // ... (código igual que antes)
    };

    const handleImprimirSinImagenes = () => {
        // ... (código igual que antes)
    };

    // Limpiar filtros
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

    // ✅ EFECTO: Cargar equipos desde API al montar el componente
    useEffect(() => {
        cargarEquiposDesdeAPI();
    }, []);

    // ✅ ACTUALIZADA: Filtrar equipos por ubicación y filtros (con campos reales)
    const equiposFiltrados = equipos.filter(equipo => {
        // Filtro por ubicación seleccionada
        if (ubicacionSeleccionada !== 'TODAS') {
            const ubicacionEquipo = equipo.ubicacion;
            if (!ubicacionEquipo || !ubicacionEquipo.includes(ubicacionSeleccionada)) {
                return false;
            }
        }
        
        // Búsqueda general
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

        // Filtros específicos
        if (filtros.responsable && equipo.responsable && !equipo.responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) return false;
        if (filtros.serie && equipo.serie && !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) return false;
        if (filtros.tipoEquipo && equipo.tipo_equipo && !equipo.tipo_equipo.toLowerCase().includes(filtros.tipoEquipo.toLowerCase())) return false;

        return true;
    });

    // ✅ ACTUALIZADA: Calcular estadísticas por ubicación (con campos reales)
    const calcularEstadisticas = () => {
        const equiposDeUbicacion = ubicacionSeleccionada === 'TODAS' 
            ? equiposFiltrados 
            : equiposFiltrados.filter(equipo => 
                equipo.ubicacion === ubicacionSeleccionada
            );
        
        const tiposUnicos = [...new Set(equiposDeUbicacion.map(equipo => equipo.tipo_equipo))].length;
        const responsablesUnicos = [...new Set(equiposDeUbicacion.map(equipo => equipo.responsable).filter(Boolean))].length;
        
        const informacionIncompleta = equiposDeUbicacion.filter(equipo => 
            !equipo.responsable || 
            !equipo.ubicacion || 
            !equipo.serie || 
            !equipo.marca
        ).length;

        return {
            total: equiposDeUbicacion.length,
            tiposDiferentes: tiposUnicos,
            responsablesAsignados: responsablesUnicos,
            informacionIncompleta
        };
    };

    // Paginación (se mantiene igual)
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const equiposPaginados = equiposFiltrados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(equiposFiltrados.length / itemsPorPagina);

    const cambiarPagina = (numeroPagina) => {
        setPaginaActual(numeroPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Función para generar datos de ejemplo (se mantiene igual)
    const generarDatosEjemplo = () => {
        // ... (código igual que antes)
    };

    // ✅ FUNCIÓN MEJORADA: Exportar a Excel con datos reales
    const exportarAExcel = async () => {
        try {
            // ... (código similar al de EquiposPage, adaptado para ubicación)
        } catch (error) {
            console.error('❌ Error exportando a Excel:', error);
            alert('Error al exportar a Excel: ' + error.message);
            // Puedes agregar un fallback a CSV aquí si quieres
        }
    };

    const estadisticas = calcularEstadisticas();
    const ubicaciones = obtenerUbicacionesUnicas();
    const tiposEquipo = obtenerTiposEquipoUnicos();

    // ✅ EL JSX SE MANTIENE IGUAL - solo cambia la lógica interna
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
                            <button 
                                className="btn-reintentar"
                                onClick={cargarEquiposDesdeAPI}
                            >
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
                            <select
                                value={ubicacionSeleccionada}
                                onChange={(e) => {
                                    setUbicacionSeleccionada(e.target.value);
                                    setPaginaActual(1);
                                }}
                                className="selector-ubicacion-desplegable"
                            >
                                <option value="TODAS">🌍 TODAS LAS UBICACIONES</option>
                                {ubicaciones
                                    .filter(ubicacion => ubicacion !== 'TODAS')
                                    .map(ubicacion => (
                                        <option key={ubicacion} value={ubicacion}>
                                            {ubicacion}
                                        </option>
                                    ))
                                }
                            </select>
                            
                            <div className="indicador-seleccion">
                                <span className="badge-ubicacion">
                                    📍 {ubicacionSeleccionada === 'TODAS' ? 'Todas las ubicaciones' : ubicacionSeleccionada}
                                </span>
                            </div>
                        </div>
                        
                        {/* Filtro rápido para buscar en la lista */}
                        <div className="filtro-rapido-ubicacion">
                            <input
                                type="text"
                                placeholder="🔍 Filtrar ubicaciones..."
                                value={filtroUbicacion}
                                onChange={(e) => setFiltroUbicacion(e.target.value)}
                                className="input-filtro-ubicacion"
                            />
                        </div>
                    </section>

                    {/* Estadísticas */}
                    <section className="estadisticas-section">
                        <div className="estadisticas-grid">
                            <div className="stat-card ">
                                <div className="stat-number">{estadisticas.total}</div>
                                <div className="stat-label">Total Equipos</div>
                            </div>
                            <div className="stat-card responsable">
                                <div className="stat-number">{estadisticas.responsablesAsignados}</div>
                                <div className="stat-label">Responsables</div>
                            </div>
                            <div className="stat-card warning">
                                <div className="stat-number">{estadisticas.informacionIncompleta}</div>
                                <div className="stat-label">Información Incompleta</div>
                            </div>
                        </div>
                    </section>

                    {/* Filtros y Búsqueda */}
                    <section className="filtros-section">
                        <div className="filtros-header">
                            <h3>Filtros y Búsqueda</h3>
                            <div className="filtros-actions">
                                <button className="btn-limpiar" onClick={limpiarFiltros}>
                                    🗑️ Limpiar Filtros
                                </button>
                                <button className="btn-exportar" onClick={exportarAExcel}>
                                    📊 Exportar a Excel
                                </button>
                            </div>
                        </div>
                        
                        <div className="busqueda-rapida">
                            <input
                                type="text"
                                placeholder="🔍 Buscar en todos los campos..."
                                value={busqueda}
                                onChange={(e) => {
                                    setBusqueda(e.target.value);
                                    setPaginaActual(1);
                                }}
                                className="input-busqueda"
                            />
                        </div>

                        <div className="filtros-avanzados">
                            <div className="filtro-group">
                                <label>Responsable:</label>
                                <input
                                    type="text"
                                    value={filtros.responsable}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, responsable: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por responsable..."
                                />
                            </div>
                            <div className="filtro-group">
                                <label>Serial:</label>
                                <input
                                    type="text"
                                    value={filtros.serie}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, serie: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por serial..."
                                />
                            </div>
                            <div className="filtro-group">
                                <label>Tipo de Equipo:</label>
                                <select
                                    value={filtros.tipoEquipo}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, tipoEquipo: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                >
                                    <option value="">Todos los tipos</option>
                                    {tiposEquipo.map(tipo => (
                                        <option key={tipo} value={tipo}>{tipo}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Acciones Rápidas */}
                    <section className="acciones-rapidas-section">
                        <div className="acciones-card">
                            <h3>¿Deseas Agregar otro Equipo? O Imprimir un Acta?</h3>
                            <div className="acciones-buttons">
                                <button 
                                    className="btn-agregar"
                                    onClick={() => setModalAgregarAbierto(true)}
                                    disabled={isGenerandoActa}
                                >
                                    ➕ Agregar Equipo
                                </button>
                                <button 
                                    className="btn-imprimir"
                                    onClick={handleImprimirClick}
                                    disabled={isGenerandoActa || equiposFiltrados.length === 0}
                                >
                                    {isGenerandoActa ? '🔄 Generando...' : '🖨️ Imprimir Acta'}
                                </button>
                            </div>
                            {isGenerandoActa && (
                                <div className="generando-info">
                                    ⏳ Generando acta, por favor espere...
                                </div>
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
                                                <tr key={index} className={
                                                    (!equipo.responsable) ? 'fila-pendiente' : ''
                                                }>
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
                                                                onPrint={handlePrintEquipo}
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

                                {/* Paginación */}
                                {totalPaginas > 1 && (
                                    <div className="paginacion-mejorada">
                                        <div className="info-paginacion">
                                            Página {paginaActual} de {totalPaginas} • 
                                            Equipos {indexPrimerItem + 1}-{Math.min(indexUltimoItem, equiposFiltrados.length)} de {equiposFiltrados.length}
                                        </div>
                                        
                                        <div className="controles-paginacion">
                                            <button 
                                                onClick={() => cambiarPagina(paginaActual - 1)}
                                                disabled={paginaActual === 1}
                                                className="btn-paginacion"
                                            >
                                                ◀ Anterior
                                            </button>
                                            
                                            <div className="numeros-pagina">
                                                {Array.from({ length: Math.min(totalPaginas, 5) }, (_, i) => {
                                                    let pagina;
                                                    if (totalPaginas <= 5) {
                                                        pagina = i + 1;
                                                    } else if (paginaActual <= 3) {
                                                        pagina = i + 1;
                                                    } else if (paginaActual >= totalPaginas - 2) {
                                                        pagina = totalPaginas - 4 + i;
                                                    } else {
                                                        pagina = paginaActual - 2 + i;
                                                    }
                                                    
                                                    return (
                                                        <button
                                                            key={pagina}
                                                            onClick={() => cambiarPagina(pagina)}
                                                            className={`btn-pagina ${paginaActual === pagina ? 'active' : ''}`}
                                                        >
                                                            {pagina}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            
                                            <button 
                                                onClick={() => cambiarPagina(paginaActual + 1)}
                                                disabled={paginaActual === totalPaginas}
                                                className="btn-paginacion"
                                            >
                                                Siguiente ▶
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>

                {/* MODALES */}
                <ModalEmergente
                    isOpen={modalAbierto}
                    onClose={handleCerrarModal}
                    equipo={equipoEditando}
                    modo="gestionar"
                    onGuardar={handleGuardarEquipo}
                />

                {/* NUEVO MODAL PARA VER DETALLES */}
                <ModalEmergente
                    isOpen={modalDetallesAbierto}
                    onClose={handleCerrarModalDetalles}
                    equipo={equipoViendo}
                    modo="ver"  
                    onGuardar={null}
                />

                <ModalAgregarEquipo
                    isOpen={modalAgregarAbierto}
                    onClose={() => setModalAgregarAbierto(false)}
                    onGuardar={handleAgregarEquipo}
                    tipoEquipoSeleccionado={filtros.tipoEquipo || 'PC'}
                />

                <ModalSeleccionEquipos
                    isOpen={showModalSeleccion}
                    onClose={handleCancelarImpresion}
                    equipos={equiposFiltrados}
                    onConfirm={handleConfirmarSeleccion}
                />

                <ModalOpcionesImpresion
                    isOpen={showModalOpciones}
                    onClose={handleCancelarImpresion}
                    equipos={equiposSeleccionados}
                    onImprimir={handleImprimirConImagenes}
                    onContinuarSinImagen={handleImprimirSinImagenes}
                    modoFormularioDirecto={equiposSeleccionados.length > 0 && equiposSeleccionados.every(equipo => 
                        equipo.foto_url && 
                        equipo.foto_url !== '' && 
                        equipo.foto_url !== 'null' && 
                        equipo.foto_url !== null
                    )}
                />

                <ModalSubirFotos
                    isOpen={showModalSubirFotos}
                    onClose={handleCancelarImpresion}
                    equipos={equiposParaSubirFotos}
                    onFotosSubidas={handleFotosSubidas}
                />
            </div>
        </DashboardLayout>
    );
};

export default BuscarPorUbicacionPage;