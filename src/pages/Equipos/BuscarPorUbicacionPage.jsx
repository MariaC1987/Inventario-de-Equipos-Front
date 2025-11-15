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

    // ActionMenu (el mismo de EquiposPage)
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

    // Obtener ubicaciones únicas COMBINANDO predeterminadas + las de los equipos
    const obtenerUbicacionesUnicas = () => {
        // Obtener ubicaciones de los equipos existentes
        const ubicacionesEquipos = [...new Set(equipos
            .map(equipo => equipo.ubicacion_general || equipo.ubicacion)
            .filter(Boolean)
        )];
        
        // Combinar con ubicaciones predeterminadas y eliminar duplicados
        let todasUbicaciones = [...new Set([
            'TODAS',
            ...ubicacionesPredeterminadas,
            ...ubicacionesEquipos
        ])].sort();
        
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

    // FUNCIONES PARA MODALES (las mismas de EquiposPage)
    const handleViewEquipo = (itemId, itemData) => {
        console.log('Ver equipo:', itemId, itemData);
    };

    const handlePrintEquipo = (itemId, itemData) => {
        console.log('🚩 Dar de baja equipo:', itemId, itemData);
        alert(`Función "Dar de baja" para equipo: ${itemData.serie}`);
    };  

    const handleEditEquipo = (itemId, itemData) => {
        console.log('🔄 Abriendo modal para editar equipo');
        
        const estructuraCompleta = obtenerEstructuraPorTipo(itemData.tipo_equipo);
        const equipoCompleto = equipos.find(equipo => {
            if (equipo.id && itemData.id && equipo.id === itemData.id) return true;
            if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) return true;
            if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) return true;
            return false;
        });

        let equipoParaEditar;

        if (equipoCompleto) {
            console.log('✅ Equipo COMPLETO encontrado en lista original');
            equipoParaEditar = { ...equipoCompleto };
        } else {
            console.log('⚠️ Usando datos de tabla + completando con estructura');
            equipoParaEditar = { ...itemData };
            
            estructuraCompleta.forEach(columna => {
                if (equipoParaEditar[columna.campo] === undefined || equipoParaEditar[columna.campo] === null) {
                    equipoParaEditar[columna.campo] = '';
                }
            });

            equipoParaEditar.tipo_equipo = itemData.tipo_equipo;
            equipoParaEditar.nombre_responsable = equipoParaEditar.nombre_responsable || '';
            equipoParaEditar.ubicacion_general = equipoParaEditar.ubicacion_general || '';
            equipoParaEditar.area_dependiente = equipoParaEditar.area_dependiente || '';
            equipoParaEditar.serie = equipoParaEditar.serie || '';
            equipoParaEditar.marca = equipoParaEditar.marca || '';
            equipoParaEditar.modelo = equipoParaEditar.modelo || '';
            equipoParaEditar.observaciones = equipoParaEditar.observaciones || '';
            equipoParaEditar.novedad = equipoParaEditar.novedad || '';
            equipoParaEditar.estado = equipoParaEditar.estado || 'PENDIENTE';
            equipoParaEditar.foto_url = equipoParaEditar.foto_url || null;
        }

        console.log('✅ Equipo listo para editar:', equipoParaEditar);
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
            const nuevosEquipos = prevEquipos.map(equipo => 
                equipo.id === equipoActualizado.id ? equipoActualizado : equipo
            );
            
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

    // Función para generar datos de ejemplo
    const generarDatosEjemplo = () => {
        return [
            {
                id: 1,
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
                id: 2,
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
            {
                id: 3,
                tipo_equipo: 'IMPRESORA',
                area_dependiente: 'RECEPCIÓN',
                ubicacion_general: 'RECEPCIÓN PRINCIPAL',
                nombre_responsable: 'Recepcionista',
                serie: 'SN-IMP-001',
                marca: 'HP',
                modelo: 'LASERJET',
                placa: 'PLACA-003',
                estado: 'ACTIVO',
                observaciones: 'Impresora de recibos',
                novedad: 'ACTIVO',
                foto_url: null
            }
        ];
    };


    
    // Exportar a Excel
    // ✅ FUNCIÓN MEJORADA: Exportar a Excel con formato profesional
const exportarAExcel = async () => {
    try {
        // Verificar si hay datos
        if (equiposFiltrados.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Importar dinámicamente para evitar problemas de carga
        const ExcelJS = (await import('exceljs')).default;
        const workbook = new ExcelJS.Workbook();
        
        // Configurar propiedades del documento
        workbook.creator = 'Sistema de Inventario';
        workbook.lastModifiedBy = 'Sistema';
        workbook.created = new Date();
        workbook.modified = new Date();
        
        // Crear hoja de trabajo
        const nombreHoja = ubicacionSeleccionada === 'TODAS' 
            ? 'Todos_los_Equipos' 
            : `Equipos_${ubicacionSeleccionada.replace(/[^\w]/g, '_')}`;
        const worksheet = workbook.addWorksheet(nombreHoja);

        // ✅ DEFINIR COLUMNAS PARA UBICACIÓN (en lugar de estructura por tipo)
        const columnasUbicacion = [
            { label: 'UBICACIÓN', campo: 'ubicacion_general', tipo: 'texto' },
            { label: 'TIPO EQUIPO', campo: 'tipo_equipo', tipo: 'texto' },
            { label: 'SERIAL', campo: 'serie', tipo: 'texto' },
            { label: 'MARCA', campo: 'marca', tipo: 'texto' },
            { label: 'MODELO', campo: 'modelo', tipo: 'texto' },
            { label: 'RESPONSABLE', campo: 'nombre_responsable', tipo: 'texto' },
            { label: 'ÁREA DEPENDIENTE', campo: 'area_dependiente', tipo: 'texto' },
            { label: 'ESTADO', campo: 'estado', tipo: 'estado' },
            { label: 'PLACA', campo: 'placa', tipo: 'texto' },
            { label: 'PLACA 2014', campo: 'placa_2014', tipo: 'texto' },
            { label: 'PLACA HOMOLOGA', campo: 'placa_homologa', tipo: 'texto' },
            { label: 'OBSERVACIONES', campo: 'observaciones', tipo: 'texto' },
            { label: 'NOVEDAD', campo: 'novedad', tipo: 'texto' }
        ];
        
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

        // ✅ CONFIGURAR ANCHO DE COLUMNAS
        const columnWidths = {
            'UBICACIÓN': 25,
            'RESPONSABLE': 25,
            'ÁREA DEPENDIENTE': 20,
            'SERIAL': 15,
            'MARCA': 12,
            'MODELO': 15,
            'ESTADO': 12,
            'OBSERVACIONES': 30,
            'NOVEDAD': 15,
            'default': 12
        };

        // ✅ AGREGAR ENCABEZADOS
        const headers = columnasUbicacion.map(col => col.label);
        const headerRow = worksheet.addRow(headers);
        
        // Aplicar estilos a los encabezados
        headerRow.eachCell((cell, colNumber) => {
            cell.style = styles.header;
        });

        // ✅ AGREGAR DATOS CON FORMATO CONDICIONAL
        equiposFiltrados.forEach((equipo, rowIndex) => {
            const rowData = columnasUbicacion.map(columna => {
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
                
                return valor;
            });
            
            const row = worksheet.addRow(rowData);
            
            // ✅ APLICAR ESTILOS CONDICIONALES
            const esPendiente = !equipo.nombre_responsable || 
                               equipo.nombre_responsable === 'PENDIENTE RESPONSABLE' ||
                               (!equipo.ubicacion_general && !equipo.ubicacion);
            
            // Estilo base para la fila
            row.eachCell((cell, colNumber) => {
                cell.style = esPendiente ? { ...styles.normalRow, ...styles.pendienteRow } : styles.normalRow;
                
                // Resaltar filas pares
                if (rowIndex % 2 === 0 && !esPendiente) {
                    cell.style = { ...cell.style, ...styles.highlight };
                }
                
                // Alineación específica por tipo de dato
                const columna = columnasUbicacion[colNumber - 1];
                if (columna.tipo === 'boolean' || columna.tipo === 'estado') {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' };
                }
            });
        });

        // ✅ CONFIGURAR ANCHOS DE COLUMNA
        worksheet.columns = headers.map((header, index) => {
            const width = columnWidths[header] || columnWidths.default;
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
        const infoRow = worksheet.addRow([]);
        const infoCell = worksheet.mergeCells(`A${worksheet.rowCount + 1}:${String.fromCharCode(64 + headers.length)}${worksheet.rowCount + 1}`);
        
        worksheet.getCell(`A${worksheet.rowCount}`).value = 
            `Reporte generado el ${new Date().toLocaleDateString('es-ES')} - ` +
            `Ubicación: ${ubicacionSeleccionada} - ` +
            `Total de equipos: ${equiposFiltrados.length}`;
        worksheet.getCell(`A${worksheet.rowCount}`).font = { 
            italic: true, 
            size: 9, 
            color: { argb: 'FF666666' } 
        };
        worksheet.getCell(`A${worksheet.rowCount}`).alignment = { horizontal: 'center' };

        // ✅ GENERAR Y DESCARGAR ARCHIVO
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Inventario_Ubicacion_${ubicacionSeleccionada === 'TODAS' ? 'Todas' : ubicacionSeleccionada.replace(/[^\w]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Excel exportado exitosamente');
        
    } catch (error) {
        console.error('❌ Error exportando a Excel:', error);
        alert('Error al exportar a Excel: ' + error.message);
        
        // ✅ FALLBACK: Exportar como CSV si falla Excel
        exportarComoCSV();
    }
};

// ✅ FUNCIÓN DE FALLBACK: Exportar como CSV
const exportarComoCSV = () => {
    // Definir columnas para CSV
    const columnasCSV = [
        { label: 'UBICACIÓN', campo: 'ubicacion_general' },
        { label: 'TIPO EQUIPO', campo: 'tipo_equipo' },
        { label: 'SERIAL', campo: 'serie' },
        { label: 'MARCA', campo: 'marca' },
        { label: 'MODELO', campo: 'modelo' },
        { label: 'RESPONSABLE', campo: 'nombre_responsable' },
        { label: 'ÁREA DEPENDIENTE', campo: 'area_dependiente' },
        { label: 'ESTADO', campo: 'estado' },
        { label: 'PLACA', campo: 'placa' },
        { label: 'PLACA 2014', campo: 'placa_2014' },
        { label: 'PLACA HOMOLOGA', campo: 'placa_homologa' },
        { label: 'OBSERVACIONES', campo: 'observaciones' },
        { label: 'NOVEDAD', campo: 'novedad' }
    ];

    const datosParaExportar = equiposFiltrados.map(equipo => {
        const fila = {};
        columnasCSV.forEach(columna => {
            fila[columna.label] = equipo[columna.campo] || '';
        });
        return fila;
    });

    if (datosParaExportar.length === 0) {
        alert('No hay datos para exportar');
        return;
    }

    const cabeceras = Object.keys(datosParaExportar[0]).join(',');
    const filas = datosParaExportar.map(obj => 
        Object.values(obj).map(val => `"${val}"`).join(',')
    ).join('\n');
    
    const csv = `${cabeceras}\n${filas}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `equipos_ubicacion_${ubicacionSeleccionada === 'TODAS' ? 'todas' : ubicacionSeleccionada.replace(/[^\w]/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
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
                            <div className="stat-card">
                                <div className="stat-number">{estadisticas.total}</div>
                                <div className="stat-label">Total Equipos</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-number">{estadisticas.tiposDiferentes}</div>
                                <div className="stat-label">Tipos de Equipo</div>
                            </div>
                            <div className="stat-card">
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
                                <label>Área Dependiente:</label>
                                <input
                                    type="text"
                                    value={filtros.area}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, area: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por área..."
                                />
                            </div>
                            <div className="filtro-group">
                                <label>Ubicación Específica:</label>
                                <input
                                    type="text"
                                    value={filtros.ubicacionEspecifica}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, ubicacionEspecifica: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por ubicación específica..."
                                />
                            </div>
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
                                                            <ActionMenu 
                                                                onView={handleViewEquipo}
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

                {/* MODALES */}
                <ModalEmergente
                    isOpen={modalAbierto}
                    onClose={handleCerrarModal}
                    equipo={equipoEditando}
                    modo="gestionar"
                    onGuardar={handleGuardarEquipo}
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