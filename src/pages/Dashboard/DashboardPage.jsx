import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import './DashboardPage.css';

const DashboardPage = () => {
    const { isAuthenticated, user, loading: authLoading, getToken } = useAuth();
    const navigate = useNavigate();
    const [estadisticas, setEstadisticas] = useState(null);
    const [equiposPendientes, setEquiposPendientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // ✅ NUEVOS ESTADOS PARA EL MODAL
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [modoModal, setModoModal] = useState(''); // 'ver' o 'gestionar'

    // ✅ MANTENER TODAS TUS FUNCIONES EXISTENTES
    const calcularEstadisticasDesdeEquipos = (equipos) => {
        if (!equipos || equipos.length === 0) {
            return {
                con_responsable: 0,
                sin_responsable: 0,
                con_ubicacion: 0,
                sin_ubicacion: 0,
                completas: 0,
                incompletas: 0,
                total: 0
            };
        }

        const conResponsable = equipos.filter(e => e.responsable && e.responsable.trim() !== '').length;
        const sinResponsable = equipos.length - conResponsable;
        
        const conUbicacion = equipos.filter(e => e.ubicacion && e.ubicacion.trim() !== '').length;
        const sinUbicacion = equipos.length - conUbicacion;
        
        const completas = equipos.filter(e => 
            e.responsable && e.responsable.trim() !== '' && 
            e.ubicacion && e.ubicacion.trim() !== ''
        ).length;
        const incompletas = equipos.length - completas;

        return {
            con_responsable: conResponsable,
            sin_responsable: sinResponsable,
            con_ubicacion: conUbicacion,
            sin_ubicacion: sinUbicacion,
            completas: completas,
            incompletas: incompletas,
            total: equipos.length
        };
    };

    const generarDatosEjemplo = () => {
        return [
            {
                tipo_equipo: 'Lector de código',
                serie: 'SN-001',
                placa: 'PL-001',
                responsable: 'Freddy Fazbear',
                ubicacion: 'Bodega A',
                observaciones: 'Le hace falta asignar ubicación, Le hace falta información reciente',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Monitor', 
                serie: 'SN-002',
                placa: 'PL-002',
                responsable: 'Poppy Playtime Inc.',
                ubicacion: 'Oficina 1',
                observaciones: 'Le falta instalar el Zeva y las impresoras para aceitar',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Impresora',
                serie: 'SN-003',
                placa: 'PL-003',
                responsable: 'Undertale',
                ubicacion: 'Área de producción',
                observaciones: 'No está funcionando correctamente, necesita mantenimiento urgente',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Radio',
                serie: 'SN-004', 
                placa: 'PL-004',
                responsable: '',
                ubicacion: '',
                observaciones: 'Equipo obsoleto, requiere baja y reemplazo',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Tablet',
                serie: 'SN-005',
                placa: 'PL-005', 
                responsable: 'Bendy and the Ink Machine',
                ubicacion: 'Almacén B',
                observaciones: 'Requiere configuración de software especializado',
                novedad: 'PENDIENTE'
            }
        ];
    };

    const determinarTipoPendiente = (observaciones, novedad, tipoEquipo) => {
        if (!observaciones && !novedad) return 'SIN ESPECIFICAR';
        
        const obsLower = (observaciones || '').toLowerCase();
        const novedadLower = (novedad || '').toLowerCase();
        const tipoLower = (tipoEquipo || '').toLowerCase();

        // ✅ PRIORIZAR LAS OBSERVACIONES SOBRE LA NOVEDAD
        if (obsLower.includes('instalar') || obsLower.includes('zeva')) {
            return 'Pendiente por INSTALAR';
        } else if (obsLower.includes('mantenimiento') || obsLower.includes('funcionando') || obsLower.includes('reparar') || obsLower.includes('correctamente')) {
            return 'Pendiente por MANTENIMIENTO';
        } else if (obsLower.includes('baja') || obsLower.includes('reemplazo') || obsLower.includes('sustituir')) {
            return 'Pendiente por BAJA/REEMPLAZO';
        } else if (obsLower.includes('revisar') || obsLower.includes('asignar') || obsLower.includes('información') || obsLower.includes('faltante')) {
            return 'Pendiente por REVISAR';
        }
    
        // ✅ SI NO HAY OBSERVACIONES ESPECÍFICAS, USAR LA NOVEDAD
        else if (novedadLower.includes('revisar') || novedadLower === 'pendiente') {
            return 'Pendiente por REVISAR';
        }
    
        // ✅ FALLBACK AL TIPO DE EQUIPO
        else {
            switch(tipoLower) {
                case 'lector_codigo':
                case 'lector de codigo':
                    return 'Pendiente por REVISAR';
                case 'monitor':
                    return 'Pendiente por INSTALAR';
                case 'impresora':
                case 'radio':
                case 'tablet':
                    return 'Pendiente por MANTENIMIENTO';
                default:
                    return 'Pendiente por REVISAR';
            }
        }
    };

    const obtenerColorPendiente = (tipoPendiente) => {
        switch(tipoPendiente) {
            case 'Pendiente por REVISAR': return '#f59e0b';
            case 'Pendiente por INSTALAR': return '#3b82f6';
            case 'Pendiente por MANTENIMIENTO': return '#8b5cf6';
            case 'Pendiente por BAJA/REEMPLAZO': return '#ef4444';
            default: return '#6b7280';
        }
    };

    // ✅ FUNCIONES PARA EL MODAL
    const abrirModalVer = (equipo) => {
        setEquipoSeleccionado(equipo);
        setModoModal('ver');
        setModalAbierto(true);
    };

    const abrirModalGestionar = (equipo) => {
        setEquipoSeleccionado(equipo);
        setModoModal('gestionar');
        setModalAbierto(true);
    };

    const cerrarModal = () => {
        setModalAbierto(false);
        setEquipoSeleccionado(null);
        setModoModal('');
    };

    // ✅ useEffect PARA CARGAR DATOS (MANTENER IGUAL)
    useEffect(() => {
        const cargarDatos = async () => {
            if (authLoading) {
                console.log('⏳ Dashboard - Esperando autenticación...');
                return;
            }

            if (!isAuthenticated) {
                console.log('❌ Dashboard - Usuario no autenticado');
                setError('Usuario no autenticado');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError('');
                
                console.log('🔄 Dashboard - Cargando datos...');
                console.log('🔐 Usuario:', user);
                console.log('🔑 Token disponible:', getToken() ? 'Sí' : 'No');

                let equiposCargados = [];
                
                try {
                    const equipos = await apiService.obtenerEquiposPendientes();
                    equiposCargados = equipos;
                    console.log('✅ Equipos pendientes cargados:', equipos.length);
                    
                } catch (equiposError) {
                    console.error('❌ Error cargando equipos reales:', equiposError);
                    equiposCargados = generarDatosEjemplo();
                    setError('No se pudieron cargar los datos reales. Mostrando datos de ejemplo.');
                }
                
                setEquiposPendientes(equiposCargados);
                const statsCalculadas = calcularEstadisticasDesdeEquipos(equiposCargados);
                setEstadisticas(statsCalculadas);
                console.log('✅ Estadísticas calculadas:', statsCalculadas);
                
            } catch (err) {
                console.error('❌ Error general cargando dashboard:', err);
                setError('Error al cargar el dashboard: ' + (err.message || 'Error desconocido'));
            } finally {
                setLoading(false);
            }
        };

        cargarDatos();
    }, [user, isAuthenticated, authLoading, getToken]);

    // ✅ MANTENER LOS MISMOS ESTADOS DE CARGA
    if (authLoading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Verificando autenticación...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="auth-error">
                <h2>No autenticado</h2>
                <p>Por favor, inicia sesión para acceder al dashboard.</p>
                <button 
                    onClick={() => window.location.href = '/login'}
                    className="btn-login"
                >
                    Ir al Login
                </button>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Cargando dashboard...</p>
            </div>
        );
    }

    // ✅ NUEVO DISEÑO CON BARRA LATERAL Y SCROLL HABILITADO
    return (
        <div className="dashboard-container">
            {/* Sidebar Navigation */}
            <div className="sidebar">
                <div className="sidebar-header">
                    <img src="/src/assets/images/logoBH.png" alt="Logo" className="sidebar-logo" />
                    <h2>Inventario de Equipos</h2>
                </div>
                
                <nav className="sidebar-nav">
                    <ul>
                        <li className="nav-item active">
                            <button onClick={() => navigate('/dashboard')}>
                                📊 Dashboard
                            </button>
                        </li>
                        <li className="nav-item">
                            <button onClick={() => navigate('/equipos')}>
                                💻 Equipos
                            </button>
                        </li>
                        <li className="nav-item">
                            <button onClick={() => navigate('/equipos-pendientes')}>
                                ⚠️ Pendientes
                            </button>
                        </li>
                        <li className="nav-item">
                            <button onClick={() => navigate('/registro-rapido')}>
                                ➕ Registro Rápido
                            </button>
                        </li>
                        <li className="nav-item">
                            <button onClick={() => navigate('/registro-completo')}>
                                📝 Registro Completo
                            </button>
                        </li>
                        <li className="nav-item">
                            <button onClick={() => navigate('/impresion')}>
                                🖨️ Impresión
                            </button>
                        </li>
                        <li className="nav-item">
                            <button onClick={() => navigate('/equipos-baja')}>
                                📉 Equipos de Baja
                            </button>
                        </li>
                    </ul>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info-sidebar">
                        <strong>{user?.username || 'Usuario'}</strong>
                    </div>
                    <button className="btn-change-user">
                        🔄 Cambiar Usuario
                    </button>
                    <button className="btn-logout">
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                {/* Header - Se mantiene fijo */}
                <header className="dashboard-header">
                    <h1>¡Bienvenido al Inventario!</h1>
                    <div className="user-info-main">
                        <span>Usuario: {user?.username || 'Admin'}</span>
                    </div>
                </header>

                {/* ✅ CONTENEDOR CON SCROLL - AQUÍ VA TODO EL CONTENIDO */}
                <div className="content-area">
                    {/* ✅ MOSTRAR ADVERTENCIA SI SON DATOS DE EJEMPLO */}
                    {error && (
                        <div className="warning-banner">
                            <p>⚠️ {error}</p>
                        </div>
                    )}

                    {/* Progress Section */}
                    <section className="progress-section">
                        <h2>PROGRESO DE EQUIPOS PENDIENTES</h2>
                        
                        <div className="progress-grid">
                            <div className="progress-card">
                                <h3>Asignación de Responsable</h3>
                                <div className="progress-bar-container">
                                    <div 
                                        className="progress-bar" 
                                        style={{
                                            width: estadisticas && estadisticas.total > 0 
                                                ? `${(estadisticas.con_responsable / estadisticas.total) * 100}%`
                                                : '0%'
                                        }}
                                    ></div>
                                </div>
                                <div className="progress-stats">
                                    <span>Con Responsable: <strong>[{estadisticas?.con_responsable || 0}]</strong></span>
                                    <span>Sin Responsable: <strong>[{estadisticas?.sin_responsable || 0}]</strong></span>
                                </div>
                            </div>

                            <div className="progress-card">
                                <h3>Información Incompleta</h3>
                                <div className="progress-bar-container">
                                    <div 
                                        className="progress-bar" 
                                        style={{
                                            width: estadisticas && estadisticas.total > 0 
                                                ? `${(estadisticas.completas / estadisticas.total) * 100}%`
                                                : '0%'
                                        }}
                                    ></div>
                                </div>
                                <div className="progress-stats">
                                    <span>Completas: <strong>[{estadisticas?.completas || 0}]</strong></span>
                                    <span>Incompletas: <strong>[{estadisticas?.incompletas || 0}]</strong></span>
                                </div>
                            </div>

                            <div className="progress-card">
                                <h3>Asignación de Ubicación</h3>
                                <div className="progress-bar-container">
                                    <div 
                                        className="progress-bar" 
                                        style={{
                                            width: estadisticas && estadisticas.total > 0 
                                                ? `${(estadisticas.con_ubicacion / estadisticas.total) * 100}%`
                                                : '0%'
                                        }}
                                    ></div>
                                </div>
                                <div className="progress-stats">
                                    <span>Con Ubicación: <strong>[{estadisticas?.con_ubicacion || 0}]</strong></span>
                                    <span>Sin Ubicación: <strong>[{estadisticas?.sin_ubicacion || 0}]</strong></span>
                                </div>
                            </div>

                            <div className="total-card">
                                <h3>Total Equipos Pendientes</h3>
                                <div className="total-number">{estadisticas?.total || equiposPendientes.length}</div>
                            </div>
                        </div>
                    </section>

                    {/* Equipos Pendientes Section */}
                    <section className="pendientes-section">
                        <div className="section-header">
                            <h2>Equipos con Pendientes ({equiposPendientes.length})</h2>
                            <p className="reminder">¡Recuerda que estos son los equipos que tienen pendientes!</p>
                        </div>

                        <div className="equipos-grid">
                            {equiposPendientes.length === 0 ? (
                                <div className="no-equipos">
                                    <p>No hay equipos pendientes en este momento. ¡Excelente trabajo!</p>
                                </div>
                            ) : (
                                equiposPendientes.map((equipo, index) => {
                                    const tipoPendiente = determinarTipoPendiente(
                                        equipo.observaciones, 
                                        equipo.novedad, 
                                        equipo.tipo_equipo
                                    );
                                    const colorPendiente = obtenerColorPendiente(tipoPendiente);
                                    
                                    return (
                                        <div key={index} className="equipo-card">
                                            <div className="equipo-header">
                                                <h3>{equipo.tipo_equipo || 'EQUIPO'}</h3>
                                                <span 
                                                    className="estado-badge"
                                                    style={{ backgroundColor: colorPendiente }}
                                                >
                                                    {tipoPendiente}
                                                </span>
                                            </div>
                                            
                                            <div className="equipo-info">
                                                <div className="info-row">
                                                    <span className="label">Número de serie:</span>
                                                    <span className="value">{equipo.serie || 'Sin serie'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Placa:</span>
                                                    <span className="value">{equipo.placa || 'No asignada'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Responsable:</span>
                                                    <span className="value">{equipo.responsable || 'No asignado'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Ubicación:</span>
                                                    <span className="value">{equipo.ubicacion || 'No asignada'}</span>
                                                </div>
                                            </div>

                                            {(equipo.observaciones || equipo.novedad) && (
                                                <div className="observaciones">
                                                    {equipo.observaciones && (
                                                        <p><strong>Observación:</strong> {equipo.observaciones}</p>
                                                    )}
                                                    {equipo.novedad && equipo.novedad !== 'PENDIENTE' && (
                                                        <p><strong>Novedad:</strong> {equipo.novedad}</p>
                                                    )}
                                                </div>
                                            )}

                                            {/* ✅ BOTONES ACTUALIZADOS */}
                                            <div className="equipo-actions">
                                                <button 
                                                    className="btn-ver" 
                                                    onClick={() => abrirModalVer(equipo)}
                                                >
                                                    👁️ Ver Detalles
                                                </button>
                                                <button 
                                                    className="btn-gestionar"
                                                    onClick={() => abrirModalGestionar(equipo)}
                                                >
                                                    ✏️ Gestionar
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </div>

            {/* ✅ MODAL EMERGENTE - AL FINAL DEL COMPONENTE */}
            {modalAbierto && equipoSeleccionado && (
                <div className="modal-overlay" onClick={cerrarModal}>
                    <div className="modal-contenido" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>
                                {modoModal === 'ver' ? 'Información del Equipo' : 'Gestionar Equipo'}
                            </h2>
                            <button className="modal-cerrar" onClick={cerrarModal}>✕</button>
                        </div>

                        <div className="modal-body">
                            {modoModal === 'ver' ? (
                                // ✅ VISTA DE INFORMACIÓN (como tu boceto)
                                <div className="vista-informacion">
                                    <h3>{equipoSeleccionado.tipo_equipo}</h3>
                                    
                                    <div className="informacion-grid">
                                        <div className="columna-vista">
                                            <h4>Vista de Información</h4>
                                            <div className="info-item">
                                                <strong>Tipo de Equipo:</strong>
                                                <span>{equipoSeleccionado.tipo_equipo}</span>
                                            </div>
                                            <div className="info-item">
                                                <strong>Número de Serie:</strong>
                                                <span>{equipoSeleccionado.serie}</span>
                                            </div>
                                            <div className="info-item">
                                                <strong>Placa:</strong>
                                                <span>{equipoSeleccionado.placa}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="columna-editor">
                                            <h4>Información Completa</h4>
                                            <div className="info-item">
                                                <strong>Responsable:</strong>
                                                <span>{equipoSeleccionado.responsable || 'No asignado'}</span>
                                            </div>
                                            <div className="info-item">
                                                <strong>Ubicación:</strong>
                                                <span>{equipoSeleccionado.ubicacion || 'No asignada'}</span>
                                            </div>
                                            <div className="info-item">
                                                <strong>Observaciones:</strong>
                                                <span>{equipoSeleccionado.observaciones || 'Ninguna'}</span>
                                            </div>
                                            <div className="info-item">
                                                <strong>Estado:</strong>
                                                <span className={`estado ${equipoSeleccionado.novedad?.toLowerCase()}`}>
                                                    {equipoSeleccionado.novedad}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                // ✅ VISTA DE GESTIÓN (formulario para editar)
                                <div className="vista-gestion">
                                    <h3>Editar Información - {equipoSeleccionado.tipo_equipo}</h3>
                                    
                                    <form className="formulario-gestion">
                                        <div className="form-group">
                                            <label>Responsable:</label>
                                            <input 
                                                type="text" 
                                                defaultValue={equipoSeleccionado.responsable}
                                                placeholder="Nombre del responsable"
                                            />
                                        </div>
                                        
                                        <div className="form-group">
                                            <label>Ubicación:</label>
                                            <input 
                                                type="text" 
                                                defaultValue={equipoSeleccionado.ubicacion}
                                                placeholder="Ubicación del equipo"
                                            />
                                        </div>
                                        
                                        <div className="form-group">
                                            <label>Observaciones:</label>
                                            <textarea 
                                                defaultValue={equipoSeleccionado.observaciones}
                                                placeholder="Observaciones adicionales..."
                                                rows="3"
                                            />
                                        </div>
                                        
                                        <div className="form-group">
                                            <label>Estado:</label>
                                            <select defaultValue={equipoSeleccionado.novedad}>
                                                <option value="PENDIENTE">Pendiente</option>
                                                <option value="COMPLETADO">Completado</option>
                                                <option value="EN_PROCESO">En Proceso</option>
                                            </select>
                                        </div>
                                        
                                        <div className="form-actions">
                                            <button type="button" className="btn-cancelar" onClick={cerrarModal}>
                                                Cancelar
                                            </button>
                                            <button type="submit" className="btn-guardar">
                                                💾 Guardar Cambios
                                            </button>
                                            <button type="button" className="btn-completar-definitivo">
                                                ✅ Marcar como Completado
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;