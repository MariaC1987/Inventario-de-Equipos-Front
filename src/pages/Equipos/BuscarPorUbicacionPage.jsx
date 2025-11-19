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

const BuscarPorUbicacionPage = () => {
    // Estados principales
    const [equipos, setEquipos] = useState([]);
    const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState('TODAS');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filtroUbicacion, setFiltroUbicacion] = useState('');
    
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

    // ActionMenu COMPLETO Y CORREGIDO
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
              {/* BOTÓN NUEVO VER DETALLES */}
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
        if (equipo.id && itemData.id && equipo.id === itemData.id) return true;
        if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) return true;
        if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) return true;
        if (equipo.tipo_equipo === itemData.tipo_equipo && equipo.serie === itemData.serie) return true;
        return false;
      });

      const equipoParaVer = equipoCompleto ? { ...equipoCompleto } : { ...itemData };
      
      // Completar datos básicos si faltan
      equipoParaVer.tipo_equipo = equipoParaVer.tipo_equipo || 'PC';
      equipoParaVer.nombre_responsable = equipoParaVer.nombre_responsable || '';
      equipoParaVer.ubicacion_general = equipoParaVer.ubicacion_general || equipoParaVer.ubicacion || '';
      equipoParaVer.area_dependiente = equipoParaVer.area_dependiente || '';
      equipoParaVer.serie = equipoParaVer.serie || '';
      equipoParaVer.marca = equipoParaVer.marca || '';
      equipoParaVer.modelo = equipoParaVer.modelo || '';
      equipoParaVer.observaciones = equipoParaVer.observaciones || '';
      equipoParaVer.novedad = equipoParaVer.novedad || '';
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

    // Función simplificada ahora que los datos de ejemplo están corregidos
    const obtenerUbicacionesUnicas = () => {
        // Obtener ubicaciones de los equipos existentes
        const ubicacionesEquipos = [...new Set(equipos
            .map(equipo => equipo.ubicacion_general || equipo.ubicacion)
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

    // Función para formatear valores (la misma de EquiposPage)
    const formatearValorDinamico = (valor, tipo = 'texto') => {
        if (valor === null || valor === undefined || valor === '' || valor === 'N/A' || valor === 'No especificado') {
            switch(tipo) {
                case 'fecha':
                    return <span className="texto-vacio">Sin fecha</span>;
                case 'boolean':
                    return <span className="badge-boolean no">NO</span>;
                case 'estado':
                    return <span className="badge-estado pendiente">PENDIENTE</span>;
                case 'imagen':
                    return <span className="texto-vacio">Sin imagen</span>;
                default:
                    return <span className="texto-vacio">-</span>;
            }
        }
        
        switch(tipo) {
            case 'boolean':
                const valorBoolean = typeof valor === 'string' 
                    ? valor.toLowerCase() === 'true' || valor.toLowerCase() === 'si' || valor.toLowerCase() === 'sí' || valor === 'SI'
                    : Boolean(valor);
                return <span className={`badge-boolean ${valorBoolean ? 'si' : 'no'}`}>
                    {valorBoolean ? 'SÍ' : 'NO'}
                </span>;
                
            case 'estado':
                return <span className={`badge-estado ${String(valor).toLowerCase().replace(/\s+/g, '-')}`}>
                    {valor}
                </span>;
                
            case 'fecha':
                try {
                    const fecha = new Date(valor);
                    if (!isNaN(fecha.getTime())) {
                        return fecha.toLocaleDateString('es-ES');
                    }
                } catch (e) {}
                return valor;
                
            case 'imagen':
                return (
                    <div className="imagen-miniatura">
                        <img src={valor} alt="Equipo" className="img-thumbnail" />
                    </div>
                );
                
            default:
                return valor;
        }
    };





    // ✅ FUNCIÓN MEJORADA: Dar de baja equipo (mover a papelera)
const handlePrintEquipo = (itemId, itemData) => {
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
        `Responsable: ${itemData.nombre_responsable || 'N/A'}\n\n` +
        `⚠️ El equipo se moverá a "Equipos de Baja" y dejará de aparecer en las páginas principales.`
    );

    if (!confirmarBaja) {
        console.log('❌ Usuario canceló la baja');
        return;
    }

    try {
        // 1. Preparar equipo con datos de baja
        const equipoConBaja = {
            ...itemData,
            fecha_baja: new Date().toISOString(),
            ubicacion_anterior: itemData.ubicacion_general || itemData.ubicacion || 'No especificada',
            ubicacion_actual: 'SISTEMA',
            equipo_reemplazo: '', // El usuario puede llenarlo después
            motivo_baja: 'Baja por sistema',
            estado_baja: 'Pendiente por baja' // ← ESTADO POR DEFECTO
        };

        console.log('📦 Equipo preparado para baja:', equipoConBaja);

        // 2. Agregar a equipos_baja en localStorage
        const equiposBajaExistentes = JSON.parse(localStorage.getItem('equipos_baja') || '[]');
        const nuevosEquiposBaja = [...equiposBajaExistentes, equipoConBaja];
        localStorage.setItem('equipos_baja', JSON.stringify(nuevosEquiposBaja));

        // 3. Remover de equipos_actualizados (páginas principales)
        const equiposActuales = JSON.parse(localStorage.getItem('equipos_actualizados') || '[]');
        const equiposActualizados = equiposActuales.filter(equipo => 
            equipo.id !== itemData.id && 
            equipo.serie !== itemData.serie
        );
        localStorage.setItem('equipos_actualizados', JSON.stringify(equiposActualizados));

        // 4. Actualizar estado local
        setEquipos(equiposActualizados);

        console.log('✅ Equipo movido a baja exitosamente');
        alert(`✅ Equipo dado de baja correctamente\n\nEl equipo ha sido movido a "Equipos de Baja" y ya no aparecerá en las páginas principales.`);

    } catch (error) {
        console.error('❌ Error al dar de baja equipo:', error);
        alert('❌ Error al dar de baja el equipo. Por favor, intenta nuevamente.');
    }
}; 




    const handleEditEquipo = (itemId, itemData) => {
    console.log('🔄 Abriendo modal para editar equipo');
    console.log('📋 Datos recibidos:', { itemId, itemData });
    
    // BUSCAR EL EQUIPO CORRECTO usando múltiples identificadores
    const equipoCompleto = equipos.find(equipo => {
        // Prioridad 1: Buscar por ID si existe
        if (equipo.id && itemData.id && equipo.id === itemData.id) {
            console.log('✅ Encontrado por ID:', equipo.id);
            return true;
        }
        // Prioridad 2: Buscar por serie
        if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) {
            console.log('✅ Encontrado por serie:', equipo.serie);
            return true;
        }
        // Prioridad 3: Buscar por placa
        if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) {
            console.log('✅ Encontrado por placa:', equipo.placa);
            return true;
        }
        // Prioridad 4: Buscar por combinación de tipo + serie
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
        console.log('📊 Datos disponibles en itemData:', itemData);
        
        // Usar los datos que vienen directamente de la tabla
        equipoParaEditar = { ...itemData };
        
        // Asegurarnos de que tenga todos los campos básicos
        equipoParaEditar.tipo_equipo = itemData.tipo_equipo || 'PC';
        equipoParaEditar.nombre_responsable = itemData.nombre_responsable || '';
        equipoParaEditar.ubicacion_general = itemData.ubicacion_general || itemData.ubicacion || '';
        equipoParaEditar.area_dependiente = itemData.area_dependiente || '';
        equipoParaEditar.serie = itemData.serie || '';
        equipoParaEditar.marca = itemData.marca || '';
        equipoParaEditar.modelo = itemData.modelo || '';
        equipoParaEditar.observaciones = itemData.observaciones || '';
        equipoParaEditar.novedad = itemData.novedad || '';
        equipoParaEditar.estado = itemData.estado || 'ACTIVO';
        equipoParaEditar.foto_url = itemData.foto_url || null;
        
        // Si no tiene ID, generar uno temporal basado en la serie
        if (!equipoParaEditar.id && equipoParaEditar.serie) {
            equipoParaEditar.id = `temp-${equipoParaEditar.serie}`;
        }
    }

    console.log('🎯 Equipo listo para editar:', equipoParaEditar);
    setEquipoEditando(equipoParaEditar);
    setModalAbierto(true);
};

    const handleCerrarModal = () => {
        setModalAbierto(false);
        setEquipoEditando(null);
    };

    const handleGuardarEquipo = (equipoActualizado) => {
    console.log('💾 Guardando equipo actualizado:', equipoActualizado);
    
    setEquipos(prevEquipos => {
        const nuevosEquipos = prevEquipos.map(equipo => {
            // Buscar coincidencia por múltiples criterios
            if (equipo.id && equipoActualizado.id && equipo.id === equipoActualizado.id) {
                console.log('✅ Actualizando por ID:', equipo.id);
                return equipoActualizado;
            }
            if (equipo.serie && equipoActualizado.serie && equipo.serie === equipoActualizado.serie) {
                console.log('✅ Actualizando por serie:', equipo.serie);
                return equipoActualizado;
            }
            if (equipo.placa && equipoActualizado.placa && equipo.placa === equipoActualizado.placa) {
                console.log('✅ Actualizando por placa:', equipo.placa);
                return equipoActualizado;
            }
            return equipo;
        });
        
        // Si es un equipo nuevo (con ID temporal), agregarlo
        if (equipoActualizado.id && equipoActualizado.id.toString().startsWith('temp-')) {
            console.log('🆕 Agregando nuevo equipo con ID temporal');
            // Generar un ID real
            const nuevoId = Math.max(...nuevosEquipos.map(e => e.id || 0), 0) + 1;
            equipoActualizado.id = nuevoId;
            nuevosEquipos.push(equipoActualizado);
        }
        
        localStorage.setItem('equipos_actualizados', JSON.stringify(nuevosEquipos));
        return nuevosEquipos;
    });
    
    handleCerrarModal();
    alert('✅ Equipo actualizado correctamente');
};

    const handleAgregarEquipo = (nuevoEquipo) => {
        console.log('🆕 NUEVO EQUIPO RECIBIDO:', nuevoEquipo);
        
        setEquipos(prev => {
            const nuevosEquipos = [...prev, nuevoEquipo];
            localStorage.setItem('equipos_actualizados', JSON.stringify(nuevosEquipos));
            return nuevosEquipos;
        });

        setModalAgregarAbierto(false);
        alert('✅ Equipo agregado correctamente');
    };

    // FUNCIONES DE IMPRESIÓN (las mismas de EquiposPage)
    const tieneImagenValida = (fotoUrl) => {
        if (!fotoUrl) return false;
        if (typeof fotoUrl !== 'string') return false;
        if (fotoUrl === 'null' || fotoUrl === 'undefined' || fotoUrl === '') return false;
        
        const urlPattern = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
        const esUrlValida = urlPattern.test(fotoUrl) || fotoUrl.startsWith('/') || fotoUrl.startsWith('http') || fotoUrl.startsWith('blob:');
        
        return esUrlValida;
    };

    const handleFotosSubidas = async (fotosSubidas) => {
        try {
            console.log('🔄 Procesando fotos subidas:', fotosSubidas);

            if (!fotosSubidas || fotosSubidas.length === 0) {
                await imprimirActaFinalConEquipos(equiposSeleccionados, false);
                return;
            }

            const equiposActualizados = equiposSeleccionados.map(equipo => {
                const fotoSubida = fotosSubidas.find(foto => foto.equipoId === equipo.id);
                if (fotoSubida && fotoSubida.url) {
                    return {
                        ...equipo,
                        foto_url: fotoSubida.url,
                        fecha_actualizacion_foto: new Date().toISOString()
                    };
                }
                return equipo;
            });
            
            setEquipos(prevEquipos => {
                const nuevosEquipos = prevEquipos.map(equipo => {
                    const equipoActualizado = equiposActualizados.find(e => e.id === equipo.id);
                    return equipoActualizado || equipo;
                });
                
                localStorage.setItem('equipos_actualizados', JSON.stringify(nuevosEquipos));
                return nuevosEquipos;
            });

            setEquiposSeleccionados(equiposActualizados);
            setShowModalSubirFotos(false);
            setShowModalOpciones(true);
            
        } catch (error) {
            console.error('❌ Error procesando fotos:', error);
            alert('Error al procesar las fotos: ' + error.message);
        }
    };

    const imprimirActaFinalConEquipos = async (equiposParaImprimir, conImagenes = true) => {
        try {
            setIsGenerandoActa(true);
            
            const equiposParaPDF = equiposParaImprimir.map(equipo => {
                return {
                    ...equipo,
                    placa: equipo.placa || equipo.placa_2014 || equipo.placa_homologa || `PLACA-${equipo.serie || 'TEMP'}`,
                    descripcion: `${equipo.tipo_equipo || 'EQUIPO'} ${equipo.marca || ''} ${equipo.modelo || ''}`.trim(),
                    marca: equipo.marca || 'MARCA NO ESPECIFICADA',
                    modelo: equipo.modelo || 'MODELO NO ESPECIFICADO',
                    serie: equipo.serie || `SERIE-${equipo.id || 'TEMP'}`,
                    estado: equipo.estado || 'BUENO',
                    foto_url: conImagenes ? equipo.foto_url : null
                };
            });

            const opcionesImpresion = {
                responsable: 'FUNCIONARIO RESPONSABLE',
                area: 'SISTEMAS',
                email: 'funcionario@empresa.com',
                cedula: '123456789',
                cargo: 'EMPLEADO',
                extension: '101',
                ubicacion: 'SEDE PRINCIPAL',
                observaciones: conImagenes 
                    ? `Acta generada el ${new Date().toLocaleDateString()}. Incluye ${equiposParaImprimir.filter(e => tieneImagenValida(e.foto_url)).length} equipos con imágenes.` 
                    : `Acta generada el ${new Date().toLocaleDateString()}. Sin imágenes adjuntas.`
            };

            await apiService.imprimirActaEquipos(equiposParaPDF, opcionesImpresion);
            
            alert(`✅ Acta generada exitosamente ${conImagenes ? 'con imágenes' : 'sin imágenes'}`);
            
            setEquiposSeleccionados([]);
            setShowModalOpciones(false);
            setShowModalSubirFotos(false);
            
        } catch (error) {
            console.error('❌ Error imprimiendo acta final:', error);
            let mensajeError = '❌ Error al generar el acta: ';
            
            if (error.message.includes('No hay equipos seleccionados')) {
                mensajeError += 'No se detectaron equipos seleccionados. ';
            } else if (error.message.includes('timeout')) {
                mensajeError += 'El servidor está tardando demasiado en responder. ';
            } else if (error.message.includes('Network Error')) {
                mensajeError += 'Error de conexión. Verifique su internet. ';
            } else if (error.response?.status === 500) {
                mensajeError += 'Error interno del servidor. ';
            }
            
            mensajeError += error.message || 'Intente nuevamente.';
            alert(mensajeError);
        } finally {
            setIsGenerandoActa(false);
        }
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
        console.log('🔴🔴🔴 DEBUG handleConfirmarSeleccion INICIADO');
        
        if (!equiposSeleccionadosModal || equiposSeleccionadosModal.length === 0) {
            alert('Por favor selecciona al menos un equipo para imprimir');
            return;
        }

        const equiposSinImagen = equiposSeleccionadosModal.filter(equipo => 
            !equipo.foto_url || 
            equipo.foto_url === '' || 
            equipo.foto_url === 'null' || 
            equipo.foto_url === null
        );

        setEquiposSeleccionados(equiposSeleccionadosModal);
        setShowModalSeleccion(false);
        
        if (equiposSinImagen.length > 0) {
            console.log('🔴 MOSTRANDO ModalOpciones (hay equipos sin imagen)');
            setShowModalOpciones(true);
        } else {
            console.log('🔴 MOSTRANDO ModalOpciones en MODO FORMULARIO DIRECTO');
            setTimeout(() => {
                setShowModalOpciones(true);
            }, 100);
        }
    };

    const handleImprimirConImagenes = () => {
        console.log('📸 Usuario eligió AGREGAR FOTOS faltantes');
        
        const equiposSinFoto = equiposSeleccionados.filter(equipo => 
            !equipo.foto_url || 
            equipo.foto_url === '' || 
            equipo.foto_url === 'null' || 
            equipo.foto_url === null
        );
        
        console.log('📋 Equipos que necesitan foto:', equiposSinFoto);
        
        setShowModalOpciones(false);
        setEquiposParaSubirFotos(equiposSinFoto);
        setShowModalSubirFotos(true);
    };

    const handleImprimirSinImagenes = () => {
        console.log('🖨️ Usuario eligió imprimir SIN IMÁGENES');
        
        setShowModalOpciones(false);
        imprimirActaFinalConEquipos(equiposSeleccionados, false);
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

    // Cargar equipos
    useEffect(() => {
        const cargarEquipos = async () => {
            try {
                setLoading(true);
                
                const equiposGuardados = localStorage.getItem('equipos_actualizados');
                if (equiposGuardados) {
                    console.log('📂 Cargando equipos desde localStorage');
                    const equiposParseados = JSON.parse(equiposGuardados);
                    setEquipos(equiposParseados);
                    setLoading(false);
                    return;
                }
                
                const todosLosEquipos = await apiService.obtenerTodosLosEquipos();
                if (todosLosEquipos.length === 0) {
                    setError('No se pudieron cargar los equipos del servidor. Mostrando datos de ejemplo.');
                    const datosEjemplo = generarDatosEjemplo();
                    setEquipos(datosEjemplo);
                    localStorage.setItem('equipos_actualizados', JSON.stringify(datosEjemplo));
                } else {
                    setEquipos(todosLosEquipos);
                    localStorage.setItem('equipos_actualizados', JSON.stringify(todosLosEquipos));
                }
            } catch (err) {
                console.error('Error cargando equipos:', err);
                setError('Error al cargar los equipos. Mostrando datos de ejemplo.');
                const datosEjemplo = generarDatosEjemplo();
                setEquipos(datosEjemplo);
                localStorage.setItem('equipos_actualizados', JSON.stringify(datosEjemplo));
            } finally {
                setLoading(false);
            }
        };

        cargarEquipos();
    }, []);

    // Filtrar equipos por ubicación y filtros
    const equiposFiltrados = equipos.filter(equipo => {
        // Filtro por ubicación seleccionada
        if (ubicacionSeleccionada !== 'TODAS') {
            const ubicacionEquipo = equipo.ubicacion_general || equipo.ubicacion;
            if (!ubicacionEquipo || !ubicacionEquipo.includes(ubicacionSeleccionada)) {
                return false;
            }
        }
        
        // Búsqueda general
        if (busqueda) {
            const termino = busqueda.toLowerCase();
            return (
                (equipo.area_dependiente && equipo.area_dependiente.toLowerCase().includes(termino)) ||
                (equipo.ubicacion_general && equipo.ubicacion_general.toLowerCase().includes(termino)) ||
                (equipo.ubicacion && equipo.ubicacion.toLowerCase().includes(termino)) ||
                (equipo.nombre_responsable && equipo.nombre_responsable.toLowerCase().includes(termino)) ||
                (equipo.serie && equipo.serie.toLowerCase().includes(termino)) ||
                (equipo.marca && equipo.marca.toLowerCase().includes(termino)) ||
                (equipo.modelo && equipo.modelo.toLowerCase().includes(termino)) ||
                (equipo.tipo_equipo && equipo.tipo_equipo.toLowerCase().includes(termino))
            );
        }

        // Filtros específicos
        if (filtros.area && equipo.area_dependiente && !equipo.area_dependiente.toLowerCase().includes(filtros.area.toLowerCase())) return false;
        if (filtros.ubicacionEspecifica && (equipo.ubicacion_general && !equipo.ubicacion_general.toLowerCase().includes(filtros.ubicacionEspecifica.toLowerCase())) && 
            (equipo.ubicacion && !equipo.ubicacion.toLowerCase().includes(filtros.ubicacionEspecifica.toLowerCase()))) return false;
        if (filtros.responsable && equipo.nombre_responsable && !equipo.nombre_responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) return false;
        if (filtros.serie && equipo.serie && !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) return false;
        if (filtros.tipoEquipo && equipo.tipo_equipo && !equipo.tipo_equipo.toLowerCase().includes(filtros.tipoEquipo.toLowerCase())) return false;

        return true;
    });

    // Calcular estadísticas por ubicación
    const calcularEstadisticas = () => {
        const equiposDeUbicacion = ubicacionSeleccionada === 'TODAS' 
            ? equiposFiltrados 
            : equiposFiltrados.filter(equipo => 
                (equipo.ubicacion_general || equipo.ubicacion) === ubicacionSeleccionada
            );
        
        const tiposUnicos = [...new Set(equiposDeUbicacion.map(equipo => equipo.tipo_equipo))].length;
        const responsablesUnicos = [...new Set(equiposDeUbicacion.map(equipo => equipo.nombre_responsable).filter(Boolean))].length;
        
        const informacionIncompleta = equiposDeUbicacion.filter(equipo => 
            !equipo.nombre_responsable || 
            (!equipo.ubicacion_general && !equipo.ubicacion) || 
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

    // Paginación
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const equiposPaginados = equiposFiltrados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(equiposFiltrados.length / itemsPorPagina);

    const cambiarPagina = (numeroPagina) => {
        setPaginaActual(numeroPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Función para generar datos de ejemplo CORREGIDA
    const generarDatosEjemplo = () => {
        const timestamp = Date.now(); // Para hacer IDs únicos
        
        return [
            {
                id: timestamp + 1,
                tipo_equipo: 'PC',
                area_dependiente: 'SISTEMAS',
                ubicacion_general: 'OFICINA SISTEMAS',
                nombre_responsable: 'Admin Sistemas',
                serie: 'SN-PC-001',
                marca: 'DELL',
                modelo: 'OPTIPLEX 7070',
                placa: 'PLACA-001',
                estado: 'ACTIVO',
                observaciones: 'Equipo de trabajo para administración',
                novedad: 'ACTIVO',
                foto_url: '/static/images/pc-default.jpg'
            },
            {
                id: timestamp + 2,
                tipo_equipo: 'MONITOR',
                area_dependiente: 'SISTEMAS', 
                ubicacion_general: 'OFICINA SISTEMAS',
                nombre_responsable: 'Admin Sistemas',
                serie: 'SN-MON-001',
                marca: 'LENOVO',
                modelo: 'THINKVISION',
                placa: 'PLACA-002',
                estado: 'ACTIVO',
                observaciones: 'Monitor principal',
                novedad: 'ACTIVO',
                foto_url: null
            },
            // ... (el resto de los datos de ejemplo permanecen igual)
        ];
    };

    // Exportar a Excel (función existente)
    const exportarAExcel = async () => {
        // ... (código de exportarAExcel permanece igual)
    };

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
                        </div>
                    )}

                    {/* Selector de Ubicación - CON LISTA DESPLEGABLE */}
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
                            
                            {/* Indicador visual de la selección */}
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
                                <p>Cargando equipos...</p>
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
                                                    (!equipo.nombre_responsable || equipo.nombre_responsable === 'PENDIENTE RESPONSABLE') ? 'fila-pendiente' : ''
                                                }>
                                                    <td>{equipo.ubicacion_general || equipo.ubicacion || 'Sin ubicación'}</td>
                                                    <td>{equipo.tipo_equipo}</td>
                                                    <td>{equipo.serie}</td>
                                                    <td>{equipo.marca}</td>
                                                    <td>{equipo.modelo}</td>
                                                    <td>{equipo.nombre_responsable || 'Sin responsable'}</td>
                                                    <td>
                                                        <span className={`badge-estado ${equipo.estado?.toLowerCase() || 'pendiente'}`}>
                                                            {equipo.estado || 'PENDIENTE'}
                                                        </span>
                                                    </td>
                                                    <td className="columna-acciones">
                                                        <div className="acciones-tabla">
                                                            {/* ACTION MENU ACTUALIZADO */}
                                                            <ActionMenu 
                                                                onView={handleViewDetails}  
                                                                onEdit={handleEditEquipo}
                                                                onPrint={handlePrintEquipo}
                                                                itemId={equipo.id || equipo.serie}  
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

                {/* MODALES - ACTUALIZADOS */}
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