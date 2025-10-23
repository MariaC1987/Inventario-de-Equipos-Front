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
                responsable: 'Juan Pérez',
                ubicacion: 'Bodega A',
                observaciones: 'Le hace falta asignar ubicación, Le hace falta información reciente',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Monitor', 
                serie: 'SN-002',
                placa: 'PL-002',
                responsable: 'María García',
                ubicacion: 'Oficina 1',
                observaciones: 'Le falta instalar el Zeva y las impresoras para aceitar, No está funcionando correctamente',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Impresora',
                serie: 'SN-003',
                placa: 'PL-003',
                responsable: 'Carlos López',
                ubicacion: 'Área de producción',
                observaciones: 'No está funcionando correctamente',
                novedad: 'PENDIENTE'
            },
            {
                tipo_equipo: 'Radio',
                serie: 'SN-004', 
                placa: 'PL-004',
                responsable: '',
                ubicacion: '',
                observaciones: 'No está funcionando correctamente',
                novedad: 'PENDIENTE'
            }
        ];
    };

    const determinarTipoPendiente = (observaciones, novedad, tipoEquipo) => {
        if (!observaciones && !novedad) return 'SIN ESPECIFICAR';
        
        const obsLower = (observaciones || '').toLowerCase();
        const novedadLower = (novedad || '').toLowerCase();
        const tipoLower = (tipoEquipo || '').toLowerCase();

        if (novedadLower.includes('revisar') || novedadLower === 'pendiente') {
            return 'Pendiente por REVISAR';
        }
        
        if (obsLower.includes('revisar') || obsLower.includes('asignar') || obsLower.includes('información') || obsLower.includes('faltante')) {
            return 'Pendiente por REVISAR';
        } else if (obsLower.includes('instalar') || obsLower.includes('zeva') || obsLower.includes('impresora') || obsLower.includes('configurar')) {
            return 'Pendiente por INSTALAR';
        } else if (obsLower.includes('mantenimiento') || obsLower.includes('funcionando') || obsLower.includes('reparar') || obsLower.includes('correctamente')) {
            return 'Pendiente por MANTENIMIENTO';
        } else if (obsLower.includes('baja') || obsLower.includes('reemplazo') || obsLower.includes('sustituir')) {
            return 'Pendiente por BAJA/REEMPLAZO';
        }
        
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
                return 'Pendiente por BAJA/REEMPLAZO';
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

                                            <div className="equipo-actions">
                                                <button className="btn-editar">Editar</button>
                                                <button className="btn-completar">Completar</button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;