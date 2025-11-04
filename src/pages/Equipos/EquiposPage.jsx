// src/pages/Equipos/EquiposPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiService from '../../services/apiService';
import { estructurasTabla, obtenerEstructuraPorTipo } from '../../components/equipos/estructurasTabla';
import ModalEmergente from '../Dashboard/components/ModalEmergente';
import ModalAgregarEquipo from '../Dashboard/components/ModalAgregarEquipo';
import './EquiposPage.css';

const EquiposPage = () => {
    // Estados principales
    const [equipos, setEquipos] = useState([]);
    const [tipoSeleccionado, setTipoSeleccionado] = useState('MONITOR');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filtros, setFiltros] = useState({
        area: '',
        ubicacion: '',
        responsable: '',
        serie: ''
    });
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [itemsPorPagina] = useState(10);

    // ✅ ESTADOS PARA LOS MODALES
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoEditando, setEquipoEditando] = useState(null);
    const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);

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

    // ✅ FUNCIONES PARA EL MODAL DE EDICIÓN
    const handleViewEquipo = (itemId, itemData) => {
        console.log('Ver equipo:', itemId, itemData);
    };

    const handleEditEquipo = (itemId, itemData) => {
        console.log('Abrir modal para editar equipo:', itemId, itemData);
        
        // ✅ ASEGURAR QUE EL EQUIPO TENGA TODOS LOS CAMPOS NECESARIOS
        const equipoCompleto = {
            // Primero los datos básicos del equipo
            ...itemData,
            
            // ✅ Asegurar campos críticos que podrían faltar
            tipo_equipo: itemData.tipo_equipo || tipoSeleccionado,
            nombre_responsable: itemData.nombre_responsable || '',
            ubicacion_general: itemData.ubicacion_general || '',
            area_dependiente: itemData.area_dependiente || '',
            serie: itemData.serie || '',
            marca: itemData.marca || '',
            modelo: itemData.modelo || '',
            
            // ✅ Campos de "Información Adicional" que podrían faltar
            observaciones: itemData.observaciones || '',
            novedad: itemData.novedad || '',
            estado: itemData.estado || 'PENDIENTE',
            foto_url: itemData.foto_url || null
        };
        
        setEquipoEditando(equipoCompleto);
        setModalAbierto(true);
    };

    const handlePrintEquipo = (itemId, itemData) => {
        console.log('Imprimir acta:', itemId, itemData);
    };

    const handleCerrarModal = () => {
        setModalAbierto(false);
        setEquipoEditando(null);
    };

    const handleGuardarEquipo = (equipoActualizado) => {
        console.log('Equipo actualizado:', equipoActualizado);
        
        // Actualizar el estado local
        setEquipos(prevEquipos => 
            prevEquipos.map(equipo => 
                equipo.id === equipoActualizado.id ? equipoActualizado : equipo
            )
        );
        
        // Cerrar el modal
        handleCerrarModal();
        
        // Mostrar mensaje de éxito
        alert('Equipo actualizado correctamente');
    };

    // ✅ FUNCIONES PARA EL MODAL DE AGREGAR
    const handleAgregarEquipo = (nuevoEquipo) => {
        console.log('🆕 NUEVO EQUIPO RECIBIDO:', nuevoEquipo);
        console.log('📍 Ubicación del nuevo equipo:', nuevoEquipo.ubicacion_general);


        // Agregar a la lista de equipos
        setEquipos(prev => {
            const nuevosEquipos = [...prev, nuevoEquipo];
            console.log('📊 Total de equipos después de agregar:', nuevosEquipos.length);
            return nuevosEquipos;
        });

        // Cerrar modal
        setModalAgregarAbierto(false);
        
        // Mostrar mensaje de éxito
        alert('Equipo agregado correctamente');
    };

    // Obtener todos los equipos
    useEffect(() => {
        const cargarEquipos = async () => {
            try {
                setLoading(true);
                const todosLosEquipos = await apiService.obtenerTodosLosEquipos();
                setEquipos(todosLosEquipos);
            } catch (err) {
                console.error('Error cargando equipos:', err);
                setError('Error al cargar los equipos');
                setEquipos(generarDatosEjemplo());
            } finally {
                setLoading(false);
            }
        };

        cargarEquipos();
    }, []);

    // Tipos de equipos disponibles
    const tiposEquipos = [
        'PC', 'RADIO', 'RADIOS_SEGURIDAD', 'IMPRESORA', 'MONITOR', 
        'UPS', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 'NV_DVR',
        'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH',
        'TELEFONO', 'TABLET', 'LECTOR_CODIGOS'
    ];

    // Función para formatear valores dinámicos según el tipo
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

    // Función para formatear valores vacíos
    const formatearValor = (valor, tipo = 'texto') => {
        return formatearValorDinamico(valor, tipo);
    };

    // Filtrar equipos por tipo seleccionado y filtros
    const equiposFiltrados = equipos.filter(equipo => {
        if (equipo.tipo_equipo !== tipoSeleccionado) return false;
        
        if (busqueda) {
            const termino = busqueda.toLowerCase();
            return (
                (equipo.area_dependiente && equipo.area_dependiente.toLowerCase().includes(termino)) ||
                (equipo.ubicacion_general && equipo.ubicacion_general.toLowerCase().includes(termino)) ||
                (equipo.ubicacion && equipo.ubicacion.toLowerCase().includes(termino)) ||
                (equipo.nombre_responsable && equipo.nombre_responsable.toLowerCase().includes(termino)) ||
                (equipo.serie && equipo.serie.toLowerCase().includes(termino)) ||
                (equipo.marca && equipo.marca.toLowerCase().includes(termino)) ||
                (equipo.modelo && equipo.modelo.toLowerCase().includes(termino))
            );
        }

        if (filtros.area && equipo.area_dependiente && !equipo.area_dependiente.toLowerCase().includes(filtros.area.toLowerCase())) return false;
        if (filtros.ubicacion && equipo.ubicacion_general && !equipo.ubicacion_general.toLowerCase().includes(filtros.ubicacion.toLowerCase())) return false;
        if (filtros.ubicacion && equipo.ubicacion && !equipo.ubicacion.toLowerCase().includes(filtros.ubicacion.toLowerCase())) return false;
        if (filtros.responsable && equipo.nombre_responsable && !equipo.nombre_responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) return false;
        if (filtros.serie && equipo.serie && !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) return false;

        return true;
    });

    // Calcular estadísticas para el tipo seleccionado
    const calcularEstadisticas = () => {
        const equiposDelTipo = equiposFiltrados;
        
        const informacionIncompleta = equiposDelTipo.filter(equipo => 
            !equipo.nombre_responsable || 
            (!equipo.ubicacion_general && !equipo.ubicacion) || 
            !equipo.serie || 
            !equipo.marca
        ).length;

        const responsablesPendientes = equiposDelTipo.filter(equipo => 
            !equipo.nombre_responsable || 
            equipo.nombre_responsable === 'PENDIENTE RESPONSABLE'
        ).length;

        const ubicacionesPendientes = equiposDelTipo.filter(equipo => 
            (!equipo.ubicacion_general && !equipo.ubicacion) || 
            (equipo.ubicacion_general === 'SIN UBICACION' || equipo.ubicacion === 'SIN UBICACION')
        ).length;

        return {
            total: equiposDelTipo.length,
            informacionIncompleta,
            responsablesPendientes,
            ubicacionesPendientes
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

    // Función para generar datos de ejemplo - ACTUALIZADA CON CAMPOS DE INFORMACIÓN ADICIONAL
    const generarDatosEjemplo = () => {
        return [
            {
                id: 1,
                tipo_equipo: 'RADIO',
                area_dependiente: 'ALMACEN GENERAL',
                ubicacion_general: 'SIN UBICACION',
                nombre_responsable: 'Elmo Muppet Plaza Sésamo',
                serie: 'QP63153642280159',
                marca: 'LENOVO',
                modelo: 'THINKVISION 20T',
                estado: 'ACTIVO',
                verificado_por_activos: 'SI',
                // ✅ CAMPOS DE INFORMACIÓN ADICIONAL AÑADIDOS
                observaciones: 'Equipo en buen estado, requiere mantenimiento preventivo',
                novedad: 'PENDIENTE',
                foto_url: null
            },
            {
                id: 2,
                tipo_equipo: 'UPS',
                area_dependiente: 'ALMACEN GENERAL', 
                ubicacion_general: 'COCINA - OFICINA CALIDAD ALIMENTARIA',
                nombre_responsable: 'Elmo Muppet Plaza Sésamo',
                serie: 'QP63153642280159',
                marca: 'LENOVO',
                modelo: 'THINKVISION 20T',
                estado: 'ACTIVO',
                verificado_por_activos: 'SI',
                // ✅ CAMPOS DE INFORMACIÓN ADICIONAL AÑADIDOS
                observaciones: 'Funcionando correctamente',
                novedad: 'ACTIVO',
                foto_url: null
            },
            {
                id: 3,
                tipo_equipo: 'DECODIFICADOR',
                area_dependiente: 'ALMACEN GENERAL',
                ubicacion_general: 'COCINA - OFICINA CALIDAD ALIMENTARIA',
                nombre_responsable: 'PENDIENTE RESPONSABLE',
                serie: 'QP63153642280159', 
                marca: 'LENOVO',
                modelo: 'THINKVISION 20T',
                estado: 'PENDIENTE',
                verificado_por_activos: 'NO',
                // ✅ CAMPOS DE INFORMACIÓN ADICIONAL AÑADIDOS
                observaciones: 'Falta asignar responsable y ubicación definitiva',
                novedad: 'PENDIENTE',
                foto_url: null
            },
            {
                id: 4,
                tipo_equipo: 'PC',
                area_dependiente: 'OFICINA SISTEMAS',
                ubicacion_general: 'OFICINA PRINCIPAL',
                nombre_responsable: 'Admin Sistemas',
                serie: 'SN-PC-001',
                marca: 'DELL',
                modelo: 'OPTIPLEX 7070',
                ip: '192.168.1.100',
                sistema_operativo: 'Windows 10',
                ram: '16GB',
                disco_duro: '512GB SSD',
                estado: 'ACTIVO',
                antivirus: 'SI',
                software_zeus: 'SI',
                // ✅ CAMPOS DE INFORMACIÓN ADICIONAL AÑADIDOS
                observaciones: 'Equipo de trabajo para administración de sistemas',
                novedad: 'ACTIVO',
                foto_url: null
            },
            ...Array.from({ length: 15 }, (_, i) => ({
                id: i + 5,
                tipo_equipo: 'MONITOR',
                area_dependiente: `AREA ${i + 1}`,
                ubicacion_general: i % 3 === 0 ? 'SIN UBICACION' : `UBICACION ${i + 1}`,
                nombre_responsable: i % 4 === 0 ? 'PENDIENTE RESPONSABLE' : `RESPONSABLE ${i + 1}`,
                serie: `SERIE-${i + 1000}`,
                marca: i % 2 === 0 ? 'LENOVO' : 'DELL',
                modelo: `MODELO-${i + 1}`,
                estado: i % 5 === 0 ? 'PENDIENTE' : 'ACTIVO',
                verificado_por_activos: i % 3 === 0 ? 'NO' : 'SI',
                // ✅ CAMPOS DE INFORMACIÓN ADICIONAL AÑADIDOS
                observaciones: i % 3 === 0 ? 'Requiere verificación de estado' : 'Equipo operativo',
                novedad: i % 5 === 0 ? 'PENDIENTE' : 'ACTIVO',
                foto_url: null
            }))
        ];
    };

    // Función para exportar a Excel
    const exportarAExcel = () => {
        const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
        const datosParaExportar = equiposFiltrados.map(equipo => {
            const fila = {};
            estructura.forEach(columna => {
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
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `equipos_${tipoSeleccionado}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
    };

    // Función para limpiar filtros
    const limpiarFiltros = () => {
        setFiltros({
            area: '',
            ubicacion: '',
            responsable: '',
            serie: ''
        });
        setBusqueda('');
        setPaginaActual(1);
    };

    const estadisticas = calcularEstadisticas();

    return (
        <DashboardLayout>
            <div className="equipos-container">
                <h1 className="equipos-title">Buscar por Equipos</h1>
                <p className="equipos-subtitle">
                    Selecciona un tipo de equipo para ver el inventario detallado
                </p>
                
                <div className="equipos-content">
                    {error && (
                        <div className="warning-banner">
                            <p>⚠️ {error}</p>
                        </div>
                    )}

                    {/* Selector de Tipo de Equipo */}
                    <section className="selector-tipo-section">
                        <div className="tipos-grid">
                            {tiposEquipos.map(tipo => (
                                <button
                                    key={tipo}
                                    className={`tipo-btn ${tipo === tipoSeleccionado ? 'active' : ''}`}
                                    onClick={() => {
                                        setTipoSeleccionado(tipo);
                                        setPaginaActual(1);
                                    }}
                                >
                                    {tipo.replace(/_/g, ' ')}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Estadísticas */}
                    <section className="estadisticas-section">
                        <div className="estadisticas-grid">
                            <div className="stat-card">
                                <div className="stat-number">{estadisticas.total}</div>
                                <div className="stat-label">Total {tipoSeleccionado.replace(/_/g, ' ')}</div>
                            </div>
                            <div className="stat-card warning">
                                <div className="stat-number">{estadisticas.informacionIncompleta}</div>
                                <div className="stat-label">Información Incompleta</div>
                            </div>
                            <div className="stat-card danger">
                                <div className="stat-number">{estadisticas.responsablesPendientes}</div>
                                <div className="stat-label">Responsables pendientes</div>
                            </div>
                            <div className="stat-card info">
                                <div className="stat-number">{estadisticas.ubicacionesPendientes}</div>
                                <div className="stat-label">Ubicaciones pendientes</div>
                            </div>
                        </div>
                    </section>

                    {/* Barra de Búsqueda y Filtros */}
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
                                <label>Ubicación:</label>
                                <input
                                    type="text"
                                    value={filtros.ubicacion}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, ubicacion: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por ubicación..."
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
                                >
                                    ➕ Agregar Equipo
                                </button>
                                <button className="btn-imprimir">
                                    🖨️ Imprimir Acta
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Lista de Equipos - TABLA CON ALTURA FIJA */}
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
                                <p>Cargando equipos...</p>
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
                                                    <th 
                                                        key={`col-${index}`} 
                                                        className={columna.fija ? 'columna-fija' : 'columna-dinamica'}
                                                        title={columna.label}
                                                    >
                                                        {columna.label}
                                                    </th>
                                                ))}
                                                <th className="columna-acciones">ACCIONES</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {equiposPaginados.map((equipo, index) => (
                                                <tr key={index} className={
                                                    (!equipo.nombre_responsable || equipo.nombre_responsable === 'PENDIENTE RESPONSABLE') ? 'fila-pendiente' : ''
                                                }>
                                                    {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, colIndex) => (
                                                        <td 
                                                            key={`celda-${index}-${colIndex}`} 
                                                            className={columna.fija ? 'columna-fija' : 'columna-dinamica'}
                                                        >
                                                            {formatearValorDinamico(equipo[columna.campo], columna.tipo)}
                                                        </td>
                                                    ))}
                                                    <td className="columna-acciones">
                                                        <div className="acciones-tabla">
                                                            <ActionMenu 
                                                                onView={handleViewEquipo}
                                                                onEdit={handleEditEquipo}
                                                                onPrint={handlePrintEquipo}
                                                                itemId={index}
                                                                itemData={equipo}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            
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
                                                
                                                {totalPaginas > 5 && (
                                                    <>
                                                        <span className="puntos-suspensivos">...</span>
                                                        <button
                                                            onClick={() => cambiarPagina(totalPaginas)}
                                                            className={`btn-pagina ${paginaActual === totalPaginas ? 'active' : ''}`}
                                                        >
                                                            {totalPaginas}
                                                        </button>
                                                    </>
                                                )}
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

                {/* ✅ MODAL DE EDICIÓN */}
                <ModalEmergente
                    isOpen={modalAbierto}
                    onClose={handleCerrarModal}
                    equipo={equipoEditando}
                    modo="gestionar"
                    onGuardar={handleGuardarEquipo}
                />

                {/* ✅ MODAL DE AGREGAR EQUIPO */}
                <ModalAgregarEquipo
                    isOpen={modalAgregarAbierto}
                    onClose={() => setModalAgregarAbierto(false)}
                    onGuardar={handleAgregarEquipo}
                    tipoEquipoSeleccionado={tipoSeleccionado}
                />
            </div>
        </DashboardLayout>
    );
};

export default EquiposPage;