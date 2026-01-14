import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ModalEmergente from '../Dashboard/components/ModalEmergente';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/apiService';
import './EquiposBajaPage.css';

const EquiposBajaPage = () => {
    const { user } = useAuth();
    const [equiposBaja, setEquiposBaja] = useState([]);
    const [equiposActivos, setEquiposActivos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [modalDetallesAbierto, setModalDetallesAbierto] = useState(false);
    const [modalReemplazoAbierto, setModalReemplazoAbierto] = useState(false);
    const [modalEstadoAbierto, setModalEstadoAbierto] = useState(false);
    const [equipoViendo, setEquipoViendo] = useState(null);
    const [equipoEditandoReemplazo, setEquipoEditandoReemplazo] = useState(null);
    const [equipoEditandoEstado, setEquipoEditandoEstado] = useState(null);

    // ✅ NUEVA FUNCIÓN: Cargar equipos de baja desde API REAL
const cargarEquiposBajaDesdeAPI = async (forzar = true) => {
    try {
        setLoading(true);
        setError('');
        
        console.log('🔍 Cargando equipos de baja desde API...' + (forzar ? ' (forzado)' : ''));
        
        // ✅ Usar apiService en lugar de axios directamente
        const equiposBajaAPI = await apiService.listarEquiposBaja();
        
        console.log('📦 Respuesta de API:', equiposBajaAPI);
        
        // ✅ DEBUG: Verificar estados
        if (equiposBajaAPI.length > 0) {
            console.log('📊 Estados recibidos:', 
                equiposBajaAPI.slice(0, 3).map(e => ({ 
                    serie: e.serie, 
                    estado_baja: e.estado_baja,
                    observaciones: e.observaciones?.substring(0, 50) 
                }))
            );
            
            // Contar distribución
            const conteoEstados = equiposBajaAPI.reduce((acc, eq) => {
                const estado = eq.estado_baja || 'Pendiente por baja';
                acc[estado] = (acc[estado] || 0) + 1;
                return acc;
            }, {});
            
            console.log('📈 Distribución:', conteoEstados);
        }
        
        // ✅ Asegurar que todos tengan estado_baja
        const equiposConEstado = equiposBajaAPI.map(equipo => ({
            ...equipo,
            estado_baja: equipo.estado_baja || 'Pendiente por baja'
        }));
        
        // ✅ Actualizar estado
        setEquiposBaja(equiposConEstado);
        
        console.log(`✅ ${equiposConEstado.length} equipos cargados`);
        
    } catch (err) {
        console.error('❌ Error cargando equipos de baja:', err);
        setError('Error: ' + err.message);
        
        // En caso de error, mostrar array vacío
        setEquiposBaja([]);
    } finally {
        setLoading(false);
    }
};




    // ✅ NUEVA FUNCIÓN: Cargar equipos activos desde API REAL
const cargarEquiposActivosDesdeAPI = async () => {
    try {
        console.log('🔍 Cargando equipos activos desde API para reemplazo...');
        
        const equiposActivosAPI = await apiService.obtenerTodosLosEquipos(true); // Forzar recarga
        
        console.log('✅ Equipos activos cargados:', {
            total: equiposActivosAPI.length,
            primeros: equiposActivosAPI.slice(0, 3),
            tipos: [...new Set(equiposActivosAPI.map(e => e.tipo_equipo))]
        });
        
        setEquiposActivos(equiposActivosAPI);
        
    } catch (err) {
        console.error('❌ Error cargando equipos activos:', err);
        // Mostrar error específico
        setError('Error al cargar equipos para reemplazo: ' + err.message);
    }
};

    // Cargar equipos de baja y activos
    useEffect(() => {
        const cargarDatos = async () => {
            await cargarEquiposBajaDesdeAPI();
            await cargarEquiposActivosDesdeAPI();
        };

        cargarDatos();
    }, []);

// ✅ REMOVIDO: useEffect de recarga automática cada 30 segundos
// Ahora el usuario puede recargar manualmente cuando lo necesite


// En equipoBajapage.jsx, justo después de los estados:
useEffect(() => {
    console.log('🔄 equiposBaja actualizado:', {
        total: equiposBaja.length,
        estados: equiposBaja.reduce((acc, eq) => {
            acc[eq.estado_baja] = (acc[eq.estado_baja] || 0) + 1;
            return acc;
        }, {})
    });
    
    if (equiposBaja.length > 0) {
        console.log('🔍 Muestra de equipos:',
            equiposBaja.slice(0, 3).map(e => ({
                serie: e.serie,
                estado_baja: e.estado_baja,
                observaciones: e.observaciones?.substring(0, 50)
            }))
        );
    }
}, [equiposBaja]); // Se ejecuta cada vez que equiposBaja cambia

    // ActionMenu MEJORADO con operaciones API REAL
    const ActionMenu = ({ itemId, itemData }) => {
        const [isOpen, setIsOpen] = useState(false);
        const menuRef = React.useRef(null);
        const triggerRef = React.useRef(null);

        const toggleMenu = (e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
        };

        React.useEffect(() => {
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
                left: Math.max(20, rect.left - 220),
                zIndex: 99999
            };
        };

        const handleViewDetails = () => {
            setEquipoViendo(itemData);
            setModalDetallesAbierto(true);
            setIsOpen(false);
        };

        const handleAsignarReemplazo = () => {
            setEquipoEditandoReemplazo(itemData);
            setModalReemplazoAbierto(true);
            setIsOpen(false);
        };

        const handleCambiarEstado = () => {
            setEquipoEditandoEstado(itemData);
            setModalEstadoAbierto(true);
            setIsOpen(false);
        };

// ------- ACCIÓN MEJORADA: Quitar de baja (restaurar) -------

        // ✅ FUNCIÓN MEJORADA: Restaurar equipo usando API REAL
    const handleQuitarBaja = async () => {
    const confirmar = window.confirm(
        `¿Estás seguro de que quieres restaurar este equipo?\n\n` +
        `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
        `Serial: ${itemData.serie || 'N/A'}\n\n` +
        `El equipo volverá a aparecer en las páginas principales.`
    );

    if (!confirmar) return;

    try {
        // ✅ USAR LA NUEVA FUNCIÓN API
        const resultado = await apiService.restaurarEquipoDeBaja(itemData.serie);

        console.log('✅ Equipo restaurado via API:', resultado);
        
        // Recargar las listas
        await cargarEquiposBajaDesdeAPI();
        await cargarEquiposActivosDesdeAPI();
        
        setIsOpen(false);
        alert('✅ Equipo restaurado correctamente. Volverá a aparecer en las páginas principales.');

    } catch (error) {
        console.error('❌ Error restaurando equipo:', error);
        alert('❌ Error al restaurar el equipo: ' + error.message);
    }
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
                        className="action-menu-dropdown-baja izquierda"
                        style={getDropdownStyle()}
                    >
                        <button onClick={handleViewDetails} className="action-menu-item-baja">
                            👁️ Ver Detalles
                        </button>
                        
                        <button onClick={handleAsignarReemplazo} className="action-menu-item-baja">
                            🔄 Asignar Reemplazo
                        </button>
                        
                        <button onClick={handleCambiarEstado} className="action-menu-item-baja">
                            📊 Cambiar Estado
                        </button>
                        
                        <button onClick={handleQuitarBaja} className="action-menu-item-baja restaurar">
                            ↩️ Quitar de Baja
                        </button>
                    </div>
                )}
            </div>
        );
    };

    // ✅ MODAL MEJORADO: Asignar reemplazo usando API REAL
    const ModalReemplazo = ({ isOpen, onClose, equipo, equiposDisponibles }) => {
        const [equipoSeleccionado, setEquipoSeleccionado] = useState('');
        const [filtroBusqueda, setFiltroBusqueda] = useState('');
        const [filtroTipo, setFiltroTipo] = useState('');
        const [mostrarSoloMismoTipo, setMostrarSoloMismoTipo] = useState(true);
        const [guardando, setGuardando] = useState(false);
        
        if (!isOpen || !equipo) return null;

        // Filtrar equipos disponibles de forma inteligente
        const equiposFiltrados = equiposDisponibles.filter(equipoDisponible => {
            // Filtro por tipo (si está activado)
            if (mostrarSoloMismoTipo && equipoDisponible.tipo_equipo !== equipo.tipo_equipo) {
                return false;
            }
            
            // Filtro por búsqueda
            if (filtroBusqueda) {
                const termino = filtroBusqueda.toLowerCase();
                return (
                    (equipoDisponible.serie && equipoDisponible.serie.toLowerCase().includes(termino)) ||
                    (equipoDisponible.placa && equipoDisponible.placa.toLowerCase().includes(termino)) ||
                    (equipoDisponible.marca && equipoDisponible.marca.toLowerCase().includes(termino)) ||
                    (equipoDisponible.modelo && equipoDisponible.modelo.toLowerCase().includes(termino)) ||
                    (equipoDisponible.ubicacion && equipoDisponible.ubicacion.toLowerCase().includes(termino))
                );
            }
            
            return true;
        });

        // Ordenar equipos: primero los del mismo tipo, luego por serie
        const equiposOrdenados = [...equiposFiltrados].sort((a, b) => {
            // Priorizar equipos del mismo tipo
            if (a.tipo_equipo === equipo.tipo_equipo && b.tipo_equipo !== equipo.tipo_equipo) return -1;
            if (a.tipo_equipo !== equipo.tipo_equipo && b.tipo_equipo === equipo.tipo_equipo) return 1;
            
            // Luego ordenar por serie
            return (a.serie || '').localeCompare(b.serie || '');
        });

        // Obtener tipos únicos para el filtro
        const tiposUnicos = [...new Set(equiposDisponibles.map(e => e.tipo_equipo))].sort();

// ------- FUNCIÓN MEJORADA: Asignar reemplazo -------

        // ✅ FUNCIÓN MEJORADA: Guardar reemplazo usando API REAL
        const handleGuardarReemplazo = async () => {
    if (!equipoSeleccionado) {
        alert('Por favor selecciona un equipo reemplazante');
        return;
    }

    try {
        setGuardando(true);
        
        // ✅ USAR LA NUEVA FUNCIÓN API
        const resultado = await apiService.asignarReemplazoEquipoBaja(
            equipo.serie,
            equipoSeleccionado
        );

        console.log('✅ Reemplazo asignado via API:', resultado);
        
        // Recargar la lista de equipos de baja
        await cargarEquiposBajaDesdeAPI();
        
        onClose();
        setEquipoSeleccionado('');
        setFiltroBusqueda('');
        setFiltroTipo('');
        alert('✅ Reemplazo asignado correctamente');
        
    } catch (error) {
        console.error('❌ Error asignando reemplazo:', error);
        alert('❌ Error al asignar el reemplazo: ' + error.message);
    } finally {
        setGuardando(false);
    }
};




        // Función para obtener badge de tipo
        const getBadgeTipo = (tipoEquipo) => {
            const esMismoTipo = tipoEquipo === equipo.tipo_equipo;
            return (
                <span className={`badge-tipo ${esMismoTipo ? 'badge-tipo-coincide' : 'badge-tipo-diferente'}`}>
                    {tipoEquipo} {esMismoTipo && '✅'}
                </span>
            );
        };

        // Función para formatear información del equipo
        const getInfoEquipo = (equipoDisponible) => {
            return {
                ubicacion: equipoDisponible.ubicacion || 'No especificada',
                responsable: equipoDisponible.responsable || 'No asignado',
                placa: equipoDisponible.placa || null
            };
        };

        return (
            <div className="baja-modal-overlay" onClick={onClose}>
                <div className="baja-modal-contenido modal-reemplazo-mejorado" onClick={(e) => e.stopPropagation()}>
                    <div className="baja-modal-header">
                        <h2>🔄 Asignar Equipo Reemplazante</h2>
                        <button className="baja-modal-cerrar" onClick={onClose}>✕</button>
                    </div>
                    
                    <div className="baja-modal-body">
                        <div className="info-equipo-baja destacado">
                            <h4>🔄 EQUIPO A REEMPLAZAR:</h4>
                            <div className="info-grid">
                                <div><strong>Tipo:</strong> {equipo.tipo_equipo}</div>
                                <div><strong>Marca/Modelo:</strong> {equipo.marca} {equipo.modelo}</div>
                                <div><strong>Serial:</strong> {equipo.serie}</div>
                                <div><strong>Ubicación anterior:</strong> {equipo.ubicacion_anterior || equipo.ubicacion}</div>
                            </div>
                        </div>
                        
                        {/* Filtros de búsqueda */}
                        <div className="filtros-reemplazo">
                            <h4>🔍 BUSCAR EQUIPO REEMPLAZANTE</h4>
                            
                            <div className="filtro-principal">
                                <input
                                    type="text"
                                    placeholder="🔍 Buscar por serial, placa, marca, modelo, ubicación..."
                                    value={filtroBusqueda}
                                    onChange={(e) => setFiltroBusqueda(e.target.value)}
                                    className="input-busqueda-reemplazo"
                                />
                            </div>
                            
                            <div className="filtros-avanzados">
                                <label className="checkbox-filtro">
                                    <input
                                        type="checkbox"
                                        checked={mostrarSoloMismoTipo}
                                        onChange={(e) => setMostrarSoloMismoTipo(e.target.checked)}
                                    />
                                    <span>Mostrar solo equipos de tipo: <strong>{equipo.tipo_equipo}</strong></span>
                                </label>
                                
                                <div className="filtro-tipo">
                                    <label>Tipo de equipo:</label>
                                    <select 
                                        value={filtroTipo}
                                        onChange={(e) => setFiltroTipo(e.target.value)}
                                        className="select-tipo-reemplazo"
                                    >
                                        <option value="">Todos los tipos</option>
                                        {tiposUnicos.map(tipo => (
                                            <option key={tipo} value={tipo}>{tipo}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Contador de resultados */}
                        <div className="contador-resultados">
                            {equiposOrdenados.length === 0 ? (
                                <div className="sin-resultados">
                                    ❌ No se encontraron equipos con los filtros actuales
                                </div>
                            ) : (
                                <div className="con-resultados">
                                    📋 Se encontraron {equiposOrdenados.length} equipo{equiposOrdenados.length !== 1 ? 's' : ''} disponible{equiposOrdenados.length !== 1 ? 's' : ''}
                                </div>
                            )}
                        </div>

                        {/* Lista de equipos disponibles */}
                        <div className="lista-equipos-reemplazo">
                            {equiposOrdenados.map(equipoDisponible => {
                                const info = getInfoEquipo(equipoDisponible);
                                return (
                                    <div 
                                        key={equipoDisponible.serie} 
                                        className={`card-equipo-reemplazo ${
                                            equipoSeleccionado === equipoDisponible.serie ? 'seleccionado' : ''
                                        } ${
                                            equipoDisponible.tipo_equipo === equipo.tipo_equipo ? 'mismo-tipo' : 'tipo-diferente'
                                        }`}
                                        onClick={() => setEquipoSeleccionado(equipoDisponible.serie)}
                                    >
                                        <div className="card-header">
                                            <div className="info-principal">
                                                <strong>{equipoDisponible.marca} {equipoDisponible.modelo}</strong>
                                                <span className="serial">{equipoDisponible.serie}</span>
                                            </div>
                                            <div className="badges">
                                                {getBadgeTipo(equipoDisponible.tipo_equipo)}
                                            </div>
                                        </div>
                                        
                                        <div className="card-details">
                                            <div className="detalle">
                                                <span className="label">📍 Ubicación:</span>
                                                <span className="valor">{info.ubicacion}</span>
                                            </div>
                                            <div className="detalle">
                                                <span className="label">👤 Responsable:</span>
                                                <span className="valor">{info.responsable}</span>
                                            </div>
                                            {info.placa && (
                                                <div className="detalle">
                                                    <span className="label">🏷️ Placa:</span>
                                                    <span className="valor">{info.placa}</span>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="card-seleccion">
                                            <input
                                                type="radio"
                                                name="equipoReemplazo"
                                                checked={equipoSeleccionado === equipoDisponible.serie}
                                                onChange={() => setEquipoSeleccionado(equipoDisponible.serie)}
                                            />
                                            <span>Seleccionar como reemplazo</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        <div className="botones-modal-reemplazo">
                            <button onClick={onClose} className="btn-cancelar-baja">
                                Cancelar
                            </button>
                            <button 
                                onClick={handleGuardarReemplazo} 
                                className="btn-guardar-baja"
                                disabled={!equipoSeleccionado || guardando}
                            >
                                {guardando ? '🔄 Guardando...' : '✅ Asignar Reemplazo'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // ✅ MODAL MEJORADO: Cambiar Estado usando API REAL
    const ModalEstado = ({ isOpen, onClose, equipo }) => {
        const [nuevoEstado, setNuevoEstado] = useState('');
        const [motivo, setMotivo] = useState('');
        const [guardando, setGuardando] = useState(false);
        
        if (!isOpen || !equipo) return null;

        // Inicializar con el estado actual
        React.useEffect(() => {
            setNuevoEstado(equipo.estado_baja || 'Pendiente por baja');
            setMotivo(equipo.motivo_baja || '');
        }, [equipo]);



        // ✅ FUNCIÓN MEJORADA: Guardar estado usando API REAL
const handleGuardarEstado = async () => {
    if (!nuevoEstado) {
        alert('Por favor selecciona un estado');
        return;
    }

    if (nuevoEstado === 'Baja total' && !motivo.trim()) {
        alert('Por favor ingresa el motivo de la baja total');
        return;
    }

    try {
        setGuardando(true);

        // ✅ Enviar datos en el formato correcto
        const resultado = await apiService.actualizarEquipoBaja(equipo.serie, {
            estado_baja: nuevoEstado,
            motivo_baja: motivo
        });

        console.log('✅ Estado actualizado:', resultado);
        
        // ✅ Forzar recarga de datos
        await cargarEquiposBajaDesdeAPI();
        
        // ✅ Actualizar también localmente (opcional)
        setEquiposBaja(prev => 
            prev.map(eq => 
                eq.serie === equipo.serie 
                    ? { 
                        ...eq, 
                        estado_baja: nuevoEstado,
                        observaciones: eq.observaciones 
                            ? `${eq.observaciones} | [${nuevoEstado}] ${motivo}`
                            : `[${nuevoEstado}] ${motivo}`
                    }
                    : eq
            )
        );
        
        onClose();
        alert(`✅ Estado actualizado: ${nuevoEstado}`);
        
    } catch (error) {
        console.error('❌ Error actualizando estado:', error);
        alert('❌ Error al actualizar: ' + error.message);
    } finally {
        setGuardando(false);
    }
};




        return (
            <div className="baja-modal-overlay" onClick={onClose}>
                <div className="baja-modal-contenido" onClick={(e) => e.stopPropagation()}>
                    <div className="baja-modal-header">
                        <h2>📊 Cambiar Estado de Baja</h2>
                        <button className="baja-modal-cerrar" onClick={onClose}>✕</button>
                    </div>
                    
                    <div className="baja-modal-body">
                        <div className="info-equipo-baja">
                            <h4>Equipo:</h4>
                            <p><strong>Tipo:</strong> {equipo.tipo_equipo}</p>
                            <p><strong>Marca/Modelo:</strong> {equipo.marca} {equipo.modelo}</p>
                            <p><strong>Serial:</strong> {equipo.serie}</p>
                            <p><strong>Estado actual:</strong> {equipo.estado_baja || 'Pendiente por baja'}</p>
                        </div>
                        
                        <div className="selector-estado">
                            <label>Nuevo estado:</label>
                            <select 
                                value={nuevoEstado}
                                onChange={(e) => setNuevoEstado(e.target.value)}
                                className="select-estado"
                            >
                                <option value="Pendiente por baja">⏳ Pendiente por baja</option>
                                <option value="Baja total">✅ Baja total</option>
                            </select>
                        </div>

                        {nuevoEstado === 'Baja total' && (
                            <div className="campo-motivo">
                                <label>Motivo de la baja total:</label>
                                <textarea
                                    value={motivo}
                                    onChange={(e) => setMotivo(e.target.value)}
                                    placeholder="Describe el motivo de la baja total (obligatorio)..."
                                    rows="4"
                                    className="textarea-motivo"
                                />
                                <small className="hint-motivo">
                                    💡 Ejemplos: "Equipo obsoleto", "Daño irreparable", "Sustitución por nueva tecnología"
                                </small>
                            </div>
                        )}
                        
                        <div className="botones-modal-estado">
                            <button onClick={onClose} className="btn-cancelar-baja">
                                Cancelar
                            </button>
                            <button 
                                onClick={handleGuardarEstado} 
                                className="btn-guardar-baja"
                                disabled={(nuevoEstado === 'Baja total' && !motivo.trim()) || guardando}
                            >
                                {guardando ? '🔄 Guardando...' : '💾 Guardar Estado'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const handleCerrarModalDetalles = () => {
        setModalDetallesAbierto(false);
        setEquipoViendo(null);
    };

    const handleCerrarModalReemplazo = () => {
        setModalReemplazoAbierto(false);
        setEquipoEditandoReemplazo(null);
    };

    const handleCerrarModalEstado = () => {
        setModalEstadoAbierto(false);
        setEquipoEditandoEstado(null);
    };

    // Función para formatear fecha
    const formatearFecha = (fechaString) => {
        if (!fechaString) return 'No especificada';
        try {
            return new Date(fechaString).toLocaleDateString('es-ES');
        } catch {
            return fechaString;
        }
    };

    // Función para obtener badge de estado
// Busca esta función en equipoBajapage.jsx:
const getBadgeEstado = (estado) => {
    console.log('🎨 Creando badge para estado:', estado); // ← Agrega esto
    
    const estados = {
        'Pendiente por baja': { clase: 'badge-pendiente', texto: '⏳ Pendiente' },
        'Baja total': { clase: 'badge-baja-total', texto: '✅ Baja Total' }
    };
    
    const config = estados[estado] || { clase: 'badge-pendiente', texto: '⏳ Pendiente' };
    
    console.log('🎨 Config badge:', config); // ← Agrega esto
    
    return <span className={`badge-estado-baja ${config.clase}`}>{config.texto}</span>;
};

    return (
        <DashboardLayout>
            <div className="equipos-baja-container">
                <div className="equipos-baja-header">
                    <h1 className="equipos-baja-title">📉 Equipos de Baja 🔴</h1>
                    <p className="equipos-baja-subtitle">
                        Lista de equipos que han sido dados de baja del sistema
                    </p>
                    <button 
                        className="btn-recargar-manual"
                        onClick={() => {
                            setLoading(true);
                            cargarEquiposBajaDesdeAPI();
                        }}
                        title="Recargar datos manualmente"
                    >
                        🔄 Recargar
                    </button>
                </div>

                <div className="equipos-baja-content">
                    {error && (
                        <div className="warning-banner">
                            <p>⚠️ {error}</p>
                            <button 
                                className="btn-reintentar"
                                onClick={cargarEquiposBajaDesdeAPI}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* Estadísticas */}
                    <section className="estadisticas-section-baja">
                        <div className="estadisticas-grid-baja">
                            <div className="stat-card-baja total">
                                <div className="stat-number-baja">{equiposBaja.length}</div>
                                <div className="stat-label-baja">Total Bajas</div>
                            </div>
                            <div className="stat-card-baja pendientes">
                                <div className="stat-number-baja">
                                    {equiposBaja.filter(e => e.estado_baja === 'Pendiente por baja').length}
                                </div>
                                <div className="stat-label-baja">Pendientes</div>
                            </div>
                            <div className="stat-card-baja completadas">
                                <div className="stat-number-baja">
                                    {equiposBaja.filter(e => e.estado_baja === 'Baja total').length}
                                </div>
                                <div className="stat-label-baja">Bajas Totales</div>
                            </div>
                        </div>
                    </section>

                    {/* Lista de Equipos de Baja */}
                    <section className="lista-equipos-baja-section">
                        <div className="section-header-baja">
                            <h2>HISTORIAL DE EQUIPOS DADOS DE BAJA</h2>
                            <div className="resultados-info-baja">
                                Mostrando {equiposBaja.length} equipos de baja
                            </div>
                        </div>
                        
                        {loading ? (
                            <div className="loading-baja">
                                <div className="spinner-baja"></div>
                                <p>Cargando equipos de baja desde el servidor...</p>
                            </div>
                        ) : equiposBaja.length === 0 ? (
                            <div className="no-equipos-baja">
                                <div className="empty-state-baja">
                                    <div className="empty-icon">📭</div>
                                    <h3>No hay equipos de baja</h3>
                                    <p>Los equipos que des de baja aparecerán aquí</p>
                                </div>
                            </div>
                        ) : (
                            <div className="tabla-container-baja">
                                <table className="tabla-equipos-baja">
                                    <thead>
                                        <tr>
                                            <th>TIPO</th>
                                            <th>MARCA</th>
                                            <th>MODELO</th>
                                            <th>SERIAL</th>
                                            <th>UBICACIÓN ANTERIOR</th>
                                            <th>FECHA DE BAJA</th>
                                            <th>REEMPLAZO</th>
                                            <th>ESTADO</th>
                                            <th className="columna-acciones-baja">ACCIONES</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {equiposBaja.map((equipo, index) => (
                                            <tr key={equipo.serie || index} className="fila-equipo-baja">
                                                <td>{equipo.tipo_equipo || 'No especificado'}</td>
                                                <td>{equipo.marca || 'No especificado'}</td>
                                                <td>{equipo.modelo || 'No especificado'}</td>
                                                <td>{equipo.serie || 'No especificado'}</td>
                                                <td>{equipo.ubicacion_anterior || equipo.ubicacion || 'No especificada'}</td>
                                                <td>{formatearFecha(equipo.fecha_baja)}</td>
                                                <td>
                                                    {equipo.equipo_reemplazo ? (
                                                        <span className="reemplazo-asignado">✅ {equipo.equipo_reemplazo}</span>
                                                    ) : (
                                                        <span className="reemplazo-pendiente">❌ Sin asignar</span>
                                                    )}
                                                </td>
                                                <td>
                                                    {getBadgeEstado(equipo.estado_baja || 'Pendiente por baja')}
                                                    {equipo.motivo_baja && (
                                                        <div className="motivo-tooltip">
                                                            ℹ️
                                                            <span className="tooltip-text">{equipo.motivo_baja}</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="columna-acciones-baja">
                                                    <ActionMenu 
                                                        itemId={equipo.serie} 
                                                        itemData={equipo}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>

                {/* Modal para Ver Detalles */}
                <ModalEmergente
                    isOpen={modalDetallesAbierto}
                    onClose={handleCerrarModalDetalles}
                    equipo={equipoViendo}
                    modo="ver"
                    onGuardar={null}
                />

                {/* Modal para Asignar Reemplazo */}
                <ModalReemplazo
                    isOpen={modalReemplazoAbierto}
                    onClose={handleCerrarModalReemplazo}
                    equipo={equipoEditandoReemplazo}
                    equiposDisponibles={equiposActivos}
                />

                {/* Modal para Cambiar Estado */}
                <ModalEstado
                    isOpen={modalEstadoAbierto}
                    onClose={handleCerrarModalEstado}
                    equipo={equipoEditandoEstado}
                />
            </div>
        </DashboardLayout>
    );
};

export default EquiposBajaPage;